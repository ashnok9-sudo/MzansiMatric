/**
 * MzansiMatric Shared AI Gateway (Cloudflare Worker - Free Tier)
 * Features:
 *  - Shared KV cache (SHA-256 normalized prompt -> 30-day cache so 1,000 learners share 1 AI call)
 *  - Multi-provider failover (Gemini Flash -> Groq) with 12s per-provider timeout
 *  - Per-device daily quota (default 25 AI calls/day) so free tier isn't abused
 *  - Zero learner API keys required (keys live in Worker Secrets: GEMINI_API_KEY, GROQ_API_KEY)
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Device-Id',
};

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS, ...extra },
  });

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function fetchWithTimeout(url, init, ms = 12000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(env, body) {
  if (!env.GEMINI_API_KEY) throw new Error('No Gemini key');
  const model = body.image ? 'gemini-2.5-flash' : 'gemini-2.5-flash-lite';
  const parts = [];
  if (body.image) parts.push({ inline_data: { mime_type: body.image.mime, data: body.image.base64 } });
  parts.push({ text: body.prompt });

  const payload = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      temperature: body.json ? 0.3 : 0.5,
      thinkingConfig: { thinkingBudget: 0 },
      ...(body.json ? { responseMimeType: 'application/json' } : {}),
    },
    ...(body.system ? { systemInstruction: { parts: [{ text: body.system }] } } : {}),
  };

  const res = await fetchWithTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify(payload),
    },
    body.json ? 22000 : 12000
  );
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const data = await res.json();
  const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
  if (!text) throw new Error('Empty Gemini reply');
  return text;
}

async function callGroq(env, body) {
  if (!env.GROQ_API_KEY || body.image) throw new Error('Groq skipped');
  const modelsRes = await fetchWithTimeout('https://api.groq.com/openai/v1/models', {
    headers: { Authorization: `Bearer ${env.GROQ_API_KEY}` },
  }, 6000);
  if (!modelsRes.ok) throw new Error(`Groq models ${modelsRes.status}`);
  const modelsData = await modelsRes.json();
  const skip = /embed|whisper|guard|tts|transcri|moderation|rerank|orpheus|playai/i;
  const model = (modelsData.data || []).map((m) => m.id).find((id) => id && !skip.test(id));
  if (!model) throw new Error('No Groq chat model');

  const messages = [
    ...(body.system ? [{ role: 'system', content: body.system }] : []),
    { role: 'user', content: body.prompt },
  ];
  const res = await fetchWithTimeout(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.GROQ_API_KEY}` },
      body: JSON.stringify({ model, messages, temperature: body.json ? 0.3 : 0.5 }),
    },
    12000
  );
  if (!res.ok) throw new Error(`Groq ${res.status}`);
  const data = await res.json();
  const text = String(data.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new Error('Empty Groq reply');
  return text;
}

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
    const url = new URL(req.url);
    if (url.pathname === '/health') return json({ ok: true, service: 'mzansimatric-gateway' });
    if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

    const body = await req.json().catch(() => null);
    if (!body || !body.prompt) return json({ error: 'Missing prompt' }, 400);

    // 1. Check shared KV cache (for text prompts)
    const cacheKey = !body.image && env.CACHE_KV
      ? await sha256(`${body.json ? 'J' : 'T'}:${String(body.prompt).trim().toLowerCase()}`)
      : null;

    if (cacheKey) {
      const hit = await env.CACHE_KV.get(cacheKey, 'json');
      if (hit && hit.text) return json({ text: hit.text, cached: true }, 200, { 'X-Cache': 'HIT' });
    }

    // 2. Per-device daily quota (25 calls/day)
    if (env.CACHE_KV) {
      const dev = req.headers.get('X-Device-Id') || req.headers.get('CF-Connecting-IP') || 'anon';
      const qKey = `q:${new Date().toISOString().slice(0, 10)}:${dev}`;
      const used = Number(await env.CACHE_KV.get(qKey)) || 0;
      if (used >= 25) return json({ error: 'Daily free AI limit (25) reached. Come back tomorrow or use offline mode!' }, 429);
      ctx.waitUntil(env.CACHE_KV.put(qKey, String(used + 1), { expirationTtl: 86400 }));
    }

    // 3. Failover chain: Groq (ultra-fast for text) -> Gemini (supports vision + text)
    const chain = body.image ? [callGemini] : [callGroq, callGemini];
    for (const provider of chain) {
      try {
        const text = await provider(env, body);
        if (cacheKey && env.CACHE_KV) {
          ctx.waitUntil(env.CACHE_KV.put(cacheKey, JSON.stringify({ text }), { expirationTtl: 60 * 60 * 24 * 30 }));
        }
        return json({ text, cached: false }, 200, { 'X-Cache': 'MISS' });
      } catch (e) {
        // try next provider
      }
    }

    return json({ error: 'All cloud AI providers are busy right now. Try again in a moment.' }, 503);
  },
};
