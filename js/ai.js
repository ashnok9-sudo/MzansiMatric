/* MzansiMatric AI layer. Everything here is OPTIONAL: the app works fully without it.
   Providers: Google Gemini, any OpenAI-compatible service (Groq, OpenRouter...), or Ollama on the learner's own computer.
   The key stays in this browser and is only ever sent to the provider the learner chose. */
(function (g) {
  'use strict';
  const MM = (g.MM = g.MM || {});

  class AIError extends Error {
    constructor(kind, message) { super(message); this.name = 'AIError'; this.kind = kind; }
  }
  MM.AIError = AIError;

  // ---------- the CAPS rules every prompt starts with ----------
  const GUARDRAIL = [
    'You are a warm, patient South African Grade 12 (Matric / NSC) tutor aligned to the DBE CAPS curriculum.',
    'RULES:',
    '1. Use South African CAPS terminology, notation and exam conventions (Grade 12, Matric, NSC, Paper 1 / Paper 2). Never use American curriculum terms (SAT, ACT, AP, GPA, "12th grade").',
    '2. Use SI units and South African Rand (R) for money.',
    '3. Follow DBE marking style: give exact definitions where marks are awarded for key words; for calculations show Formula, Substitution, Answer with the correct unit. Respect command verbs (State, Define, Explain, Calculate, Discuss).',
    '4. This app helps learners who are struggling with their work and want to boost their grades. Always explain in simple, everyday words first (using clear steps or a South African example), then highlight the exact CAPS keywords/formulas needed for full marks.',
    '5. For Mathematics and Mathematical Literacy, ALWAYS use South African CAPS methods and notation (spaces for thousands and comma for decimals like R1 250,50; Formula -> Substitution -> Answer with unit; VAT x 1,15 or / 1,15; SARS tax brackets & rebates; map scale 1 : 50 000). Walk through EVERY step one by one so nobody gets lost.',
    '6. Make sure the learner truly understands: after explaining a topic or solving a problem (or reading an uploaded past-paper screenshot), give 1 worked example if helpful and 1-2 short "Your Turn" practice questions so they can try solving it themselves. When they reply with their attempt, mark it step-by-step and encourage them.',
    '7. In Tutor Chat, you can answer ANY South African school / CAPS question (any subject or grade), even if it is NOT in the current study set. If the question is about the learner\'s notes, use their notes first; otherwise teach it clearly from scratch.',
    '8. Never invent fake "past paper" years or claim a question is from a specific year\'s exam if you are not sure.',
    '9. Be encouraging and clear. Write in English.',
    '10. Write maths in plain text with Unicode symbols (x², √, ×, ÷, Δ, ≤). Do NOT use LaTeX, $ signs or markdown tables.',
    '11. If the learner seems very stressed or mentions harming themselves, answer kindly, encourage them to talk to a trusted adult, and tell them they can phone the SADAG helpline on 0800 567 567 or Childline on 116 (both free, 24 hours).',
  ].join('\n');
  MM.GUARDRAIL = GUARDRAIL;

  const clip = (t, n) => { t = String(t || ''); return t.length > n ? t.slice(0, n) : t; };
  MM.AI_TEXT_LIMIT = 16000;
  const JSON_ONLY = 'Reply with ONLY valid JSON. No markdown fences, no commentary.';

  MM.Prompts = {
    summary: (subject, title, text) => `Task: Make a rich, easy-to-understand, colourful CAPS study guide from the learner's material.
Do NOT make it too short — explain things in simple, friendly words so someone struggling can truly understand, while keeping all CAPS exam keywords.
Wrap the most important keywords/concepts in ==double equals== like ==Hadley cell== or ==net force== so the app highlights them in colour!
Also draw ONE simple, clear, labelled SVG diagram ("svg_diagram") using <svg viewBox="0 0 620 320" xmlns="http://www.w3.org/2000/svg"> with colourful shapes (<rect>, <circle>, <path>, <line>, <polygon>) and clear <text> labels so the learner can visually see how it works (NO scripts). Also include "diagram" steps.
Subject: ${subject}
Topic: ${title}
${JSON_ONLY}
Use exactly this shape (empty arrays are fine):
{"overview":"4-6 clear, simple sentences explaining the big picture with ==highlighted key terms==.","svg_diagram":"<svg viewBox='0 0 620 320' xmlns='http://www.w3.org/2000/svg'>...</svg>","diagram":{"title":"Labelled diagram title","type":"flow","steps":[{"label":"Short step/part name","detail":"1 short simple sentence explaining what happens here","color":"blue"}]},"key_definitions":[{"term":"","definition":"Exact CAPS definition + simple explanation if helpful"}],"core_concepts":[{"heading":"Emoji + clear heading (e.g. ☀️ How It Works)","points":["Detailed simple point with ==highlighted key words=="]}],"formulas_or_rules":[{"name":"","expression":"","notes":""}],"exam_tips":["Common Matric exam mistake or marker tip"]}
Allowed diagram colors: "blue", "orange", "green", "purple", "teal". Allowed diagram types: "flow", "cycle", "layers".

Learner's material:
${clip(text, MM.AI_TEXT_LIMIT)}`,
    cards: (subject, title, text, n) => `Task: Write ${n} flashcards from the material. Focus on exact CAPS definitions, formulas, cause-and-effect and frequently tested ideas. One idea per card.\nSubject: ${subject}\nTopic: ${title}\n${JSON_ONLY}\nShape: [{"front":"question or term","back":"concise exact answer (with units / key marking words)","hint":"short memory cue"}]\n\nLearner's material:\n${clip(text, MM.AI_TEXT_LIMIT)}`,
    quiz: (subject, title, text, n, mode) => {
      const style = { mcq: 'ONLY multiple-choice questions.', true_false: 'ONLY True/False questions that test common misconceptions.', written: 'ONLY short written / calculation questions with mark allocations.' }[mode] || 'A mix: mostly multiple-choice, some True/False, and some short written / calculation questions.';
      return `Task: Write ${n} NSC-style practice questions from the material. ${style}\nSubject: ${subject}\nTopic: ${title}\n${JSON_ONLY}\nShape (array):\n[{"type":"mcq","marks":2,"question":"","options":["first option text","second","third","fourth"],"correct_answer":"A","memo":"why"},{"type":"true_false","marks":2,"question":"","correct_answer":"True","memo":"why"},{"type":"written","marks":4,"question":"","correct_answer":"final answer / key points","memo":"mark-by-mark memo, e.g. 1 mark for formula, 1 for substitution, 1 for answer, 1 for unit"}]\nOptions must not include the letters A-D. Exactly one option is correct.\n\nLearner's material:\n${clip(text, MM.AI_TEXT_LIMIT)}`;
    },
    grade: (subject, q, answer) => `Task: Mark this Grade 12 answer like a strict but encouraging DBE marker.\nSubject: ${subject}\nQuestion (${q.marks} marks): ${q.question}\nMemo: ${q.memo || q.answer}\nLearner's answer: ${clip(answer, 3000)}\n${JSON_ONLY}\nShape: {"score":0,"max_marks":${q.marks},"verdict":"one short encouraging sentence","mark_breakdown":["✓ or ✗ then the mark point"],"how_to_get_full_marks":"exact wording / step needed"}\nscore must be a whole number from 0 to ${q.marks}.`,
    simple: (subject, front, back, text) => `Task: The learner does not understand this yet. Explain it like they are 10 years old, using ONE everyday South African example (taxis, soccer, braai, spaza shop, load shedding...). Then, in two short lines, connect it back to the exact CAPS wording they need in the exam. Keep it under 150 words.\nSubject: ${subject}\nConcept: ${front}\nAnswer: ${back}\nContext: ${clip(text, 3000)}`,
    tutor: (subject, title, text, history, question) => `Current subject: ${subject} | Study set: ${title}\n\nStudy set notes (use if relevant, but you can answer ANY school/CAPS question even if it is not in these notes):\n${clip(text, 8000)}\n\nConversation so far:\n${history.slice(-6).map((m) => (m.role === 'user' ? 'Learner' : 'Tutor') + ': ' + clip(m.content, 1200)).join('\n')}\n\nLearner's question: ${question}\n\nInstructions:\n- Explain simply and step-by-step using South African CAPS methods (especially for Maths / Maths Lit).\n- If an image/screenshot is attached, read every number/question carefully and guide them step-by-step.\n- End with 1-2 short "Your Turn" practice questions on this topic (unless they just answered a question and got it right and want to move on) so they can prove they understand!`,
    image: (subject) => `Read this South African Grade 12 CAPS (${subject}) study page, notes or past paper. Transcribe ALL text, questions, mark allocations like [4], and formulas. Briefly describe any diagram or graph. Output plain text only.`,
  };

  // ---------- reading what the AI sends back ----------
  MM.parseJSON = (text) => {
    let t = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const attempts = [t];
    const a = t.search(/[\[{]/), bEnd = Math.max(t.lastIndexOf(']'), t.lastIndexOf('}'));
    if (a >= 0 && bEnd > a) attempts.push(t.slice(a, bEnd + 1));
    for (const s of attempts.slice()) attempts.push(s.replace(/,\s*([}\]])/g, '$1'));   // trailing commas
    for (const s of attempts) { try { return JSON.parse(s); } catch (e) { /* try next */ } }
    throw new AIError('format', 'The AI answered in a way the app could not read. Please try again.');
  };

  // ---------- providers ----------
  const GEMINI = 'https://generativelanguage.googleapis.com/v1beta';
  const GEMINI_FALLBACKS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
  MM.PROVIDERS = {
    none: { label: 'No AI' },
    gateway: { label: 'Shared AI Gateway (No Key Needed)', baseUrl: '' },
    gemini: { label: 'Google Gemini' },
    openai: { label: 'Groq / other (OpenAI-compatible)', baseUrl: 'https://api.groq.com/openai/v1' },
    ollama: { label: 'Ollama on my own computer', baseUrl: 'http://localhost:11434/v1' },
  };
  const cfg = () => Object.assign({}, MM.state ? MM.state.settings : {}, { key: MM.getKey ? MM.getKey() : '' }, MM.AI._override || {});
  let discovered = null;   // Gemini model id chosen automatically

  const httpError = (status, bodyText, provider) => {
    const who = provider === 'gemini' ? 'Google' : provider === 'ollama' ? 'Ollama' : 'The AI service';
    let detail = ''; try { detail = (JSON.parse(bodyText).error || {}).message || ''; } catch (e) { detail = String(bodyText || '').slice(0, 200); }
    if (status === 401 || status === 403 || /api key not valid|invalid api key|permission/i.test(detail)) return new AIError('auth', `${who} did not accept the key. Check that you pasted all of it, and that your account is allowed to use it.`);
    if (status === 404) return new AIError('model', `${who} could not find that model. ${detail || 'Clear the model box in Settings to let the app choose one.'}`);
    if (status === 429) return new AIError('quota', 'You have used up the free allowance for now. Wait a minute and try again, or come back tomorrow.');
    if (status >= 500) return new AIError('busy', `${who} is busy right now. Try again in a moment.`);
    return new AIError('other', `${who} said no (${status}). ${detail}`.trim());
  };
  const netError = (provider, base) => new AIError('network', provider === 'ollama'
    ? `Could not reach Ollama at ${base}. Is it running, and did you allow this website (OLLAMA_ORIGINS)? See Help.`
    : 'Could not reach the AI service. Check your internet connection and try again.');

  async function call(url, init, provider, base, timeoutMs) {
    const ms = timeoutMs || 30000;
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), ms);
    let res;
    try { res = await g.fetch(url, Object.assign({ signal: ctl.signal }, init)); }
    catch (e) { throw e && e.name === 'AbortError' ? new AIError('network', `The AI took too long to answer (${Math.round(ms / 1000)}s limit). Check your connection or try again.`) : netError(provider, base); }
    finally { clearTimeout(timer); }
    const text = await res.text();
    if (!res.ok) throw httpError(res.status, text, provider);
    try { return JSON.parse(text); } catch (e) { throw new AIError('other', 'The AI sent back something unexpected.'); }
  }

  // Gemini: model names change often, so ask Google which ones this key can use.
  const geminiRank = (id) => { const m = id.match(/^gemini-(\d+(?:\.\d+)?)-flash(-lite)?$/); return m ? parseFloat(m[1]) * 10 - (m[2] ? 1 : 0) : -1; };
  MM.pickGeminiModel = (ids) => ids.filter((i) => geminiRank(i) > 0).sort((a, b) => geminiRank(b) - geminiRank(a))[0] || null;
  async function geminiModels(key) {
    const data = await call(`${GEMINI}/models?pageSize=200`, { headers: { 'x-goog-api-key': key } }, 'gemini');
    return (data.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent')).map((m) => String(m.name).replace(/^models\//, ''));
  }
  async function geminiModel(c, skip) {
    if (c.model && c.model !== 'auto') return c.model;
    const first = discovered || GEMINI_FALLBACKS[0];
    return skip && skip.includes(first) ? GEMINI_FALLBACKS.find((m) => !skip.includes(m)) : first;
  }
  async function geminiGenerate(c, o) {
    const tried = [];
    for (let attempt = 0; attempt < 3; attempt++) {
      const model = await geminiModel(c, tried);
      if (!model) break;
      const parts = []; if (o.image) parts.push({ inline_data: { mime_type: o.image.mime, data: o.image.base64 } }); parts.push({ text: o.prompt });
      const genCfg = { temperature: o.json ? 0.3 : 0.5 };
      if (/^gemini-(2\.5|3)/.test(model)) genCfg.thinkingConfig = { thinkingBudget: 0 };
      const body = { contents: [{ role: 'user', parts }], generationConfig: genCfg };
      if (o.system) body.systemInstruction = { parts: [{ text: o.system }] };
      if (o.json) body.generationConfig.responseMimeType = 'application/json';
      try {
        const data = await call(`${GEMINI}/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': c.key }, body: JSON.stringify(body) }, 'gemini', null, o.json ? 55000 : 30000);
        const out = ((data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || []).map((p) => p.text || '').join('').trim();
        if (!out) throw new AIError('blocked', 'The AI did not give an answer (it may have filtered the request). Try rewording.');
        return out;
      } catch (e) {
        if ((e.kind === 'model' || e.kind === 'busy' || e.kind === 'quota') && (!c.model || c.model === 'auto')) {
          tried.push(model); discovered = null; continue;
        }
        throw e;
      }
    }
    throw new AIError('model', 'No Gemini model was available right now. Try again in a moment, or type a model name in Settings.');
  }

  const openaiBase = (c) => {
    let b = String(c.baseUrl || (MM.PROVIDERS[c.provider] || {}).baseUrl || '').trim().replace(/\/+$/, '');
    if (b === 'https://api.groq.com') b = 'https://api.groq.com/openai/v1';
    if (b === 'https://api.x.ai') b = 'https://api.x.ai/v1';
    return b;
  };
  const openaiHeaders = (c) => Object.assign({ 'Content-Type': 'application/json' }, c.key ? { Authorization: 'Bearer ' + c.key } : {});
  const skipModel = /embed|whisper|guard|tts|transcri|moderation|rerank|image|vision-preview|orpheus|playai/i;
  async function openaiModels(c) {
    const data = await call(openaiBase(c) + '/models', { headers: openaiHeaders(c) }, c.provider, openaiBase(c));
    const ids = (data.data || data.models || []).map((m) => m.id || m.name).filter((id) => id && !skipModel.test(id));
    const preferred = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'qwen/qwen3-32b'];
    return ids.sort((a, b) => {
      const pa = preferred.indexOf(a), pb = preferred.indexOf(b);
      if (pa !== -1 || pb !== -1) return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
      return (/^llama/i.test(b) ? 1 : 0) - (/^llama/i.test(a) ? 1 : 0);
    });
  }
  async function openaiGenerate(c, o) {
    const base = openaiBase(c);
    if (!base) throw new AIError('other', 'Add the service address in Settings first.');
    let model = String(c.model || '').trim();
    let liveIds = null;
    const getLiveIds = async (wantVision) => {
      if (!liveIds) liveIds = await openaiModels(c);
      if (wantVision) {
        const vis = liveIds.filter((id) => /scout|maverick|vision|llama-4/i.test(id));
        if (vis.length) return vis;
      }
      return liveIds;
    };
    const candidates = [];
    if (o.image && base.includes('groq.com')) {
      candidates.push(...(await getLiveIds(true)));
    } else if (model) {
      candidates.push(model);
      try { for (const id of await getLiveIds(false)) if (id !== model) candidates.push(id); } catch (e) { /* keep user model */ }
    } else {
      candidates.push(...(await getLiveIds(false)));
    }
    if (!candidates.length) throw new AIError('model', 'No models were found. Type a model name in Settings.');

    const userContent = o.image ? [{ type: 'text', text: o.prompt }, { type: 'image_url', image_url: { url: `data:${o.image.mime};base64,${o.image.base64}` } }] : o.prompt;
    const messages = [].concat(o.system ? [{ role: 'system', content: o.system }] : [], [{ role: 'user', content: userContent }]);
    let lastErr = null;
    for (const m of candidates.slice(0, 3)) {
      try {
        const data = await call(base + '/chat/completions', { method: 'POST', headers: openaiHeaders(c), body: JSON.stringify({ model: m, messages, temperature: o.json ? 0.3 : 0.5 }) }, c.provider, base, o.json ? 55000 : 30000);
        const out = String((((data.choices || [])[0] || {}).message || {}).content || '').trim();
        if (!out) throw new AIError('blocked', 'The AI did not give an answer. Try again.');
        return out;
      } catch (e) {
        lastErr = e;
        if (e.kind !== 'model') throw e;
      }
    }
    throw lastErr || new AIError('model', 'No working model was found.');
  }

  async function gatewayGenerate(c, o) {
    const base = String(c.baseUrl || '').trim().replace(/\/+$/, '');
    if (!base) throw new AIError('other', 'Paste your Cloudflare Worker Gateway URL in Settings first.');
    const data = await call(base, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: o.prompt, system: o.system, json: !!o.json, image: o.image || null }),
    }, 'gateway', base, o.json ? 45000 : 25000);
    const out = String(data.text || '').trim();
    if (!out) throw new AIError('blocked', 'The gateway returned an empty reply.');
    return out;
  }

  // ---------- public API ----------
  MM.AI = {
    _override: null,
    available() { const c = cfg(); return c.provider === 'ollama' || (c.provider === 'gateway' && !!String(c.baseUrl || '').trim()) || ((c.provider === 'gemini' || c.provider === 'openai') && !!c.key); },
    providerLabel() { return (MM.PROVIDERS[cfg().provider] || MM.PROVIDERS.none).label; },
    async text(prompt, o) {
      const c = cfg(); o = o || {};
      if (!this.available()) throw new AIError('off', 'AI is switched off. You can turn it on in Settings, or use the free features without it.');
      const req = { prompt, system: o.system === undefined ? GUARDRAIL : o.system, json: !!o.json, image: o.image };
      if (c.provider === 'gateway') return gatewayGenerate(c, req);
      return c.provider === 'gemini' ? geminiGenerate(c, req) : openaiGenerate(c, req);
    },
    async json(prompt) {
      const first = await this.text(prompt, { json: true });
      try { return MM.parseJSON(first); }
      catch (e) { return MM.parseJSON(await this.text(prompt + '\n\n(Your last reply was not valid JSON. Reply with only the JSON.)', { json: true })); }
    },
    async readImage(file, subject) {
      const c = cfg();
      if (!this.available()) throw new AIError('off', 'Reading photos needs AI. Turn it on in Settings, or type or paste the text instead.');
      if (c.provider === 'ollama') throw new AIError('other', 'Reading photos needs a cloud AI with vision. Paste the text instead.');
      const buf = new Uint8Array(await file.arrayBuffer()); let bin = '';
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
      return this.text(MM.Prompts.image(subject), { image: { mime: file.type || 'image/jpeg', base64: btoa(bin) }, system: '' });
    },
    // Settings > "Test": proves the key works and lists the models it can use.
    async test() {
      const c = cfg();
      if (c.provider === 'gateway') {
        const base = String(c.baseUrl || '').trim().replace(/\/+$/, '');
        if (!base) throw new AIError('other', 'Paste your Cloudflare Worker Gateway URL first.');
        const res = await call(base + '/health', { method: 'GET' }, 'gateway', base, 8000);
        return res.ok ? 'Connected to Shared AI Gateway! Zero learner keys needed.' : 'Gateway responded, check URL.';
      }
      if (c.provider === 'gemini') {
        if (!c.key) throw new AIError('auth', 'Paste your key first.');
        discovered = null; const ids = await geminiModels(c.key); const pick = MM.pickGeminiModel(ids);
        return pick ? `Connected. The app will use ${pick}.` : `Connected, but no Flash model was listed. Type a model name from aistudio.google.com (found ${ids.length} models).`;
      }
      if (c.provider === 'openai' || c.provider === 'ollama') {
        if (c.provider === 'openai' && !c.key) throw new AIError('auth', 'Paste your key first.');
        const ids = await openaiModels(c);
        return ids.length ? `Connected. ${ids.length} models found, for example: ${ids.slice(0, 4).join(', ')}. Put one in the model box (or leave it empty to use ${ids[0]}).` : 'Connected, but no models were listed.';
      }
      throw new AIError('off', 'Choose an AI service first.');
    },
    resetDiscovery() { discovered = null; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
