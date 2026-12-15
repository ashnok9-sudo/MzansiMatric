// Run: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.window = undefined;
require('../js/core.js'); require('../js/ai.js');
const MM = globalThis.MM;
const DAY = 86400000;

test('spaced repetition: unfamiliar -> familiar -> mastered, and a miss drops to learning', () => {
  const c = MM.newItem(); const t0 = 1_000_000;
  MM.review(c, true, t0);   assert.equal(MM.masteryOf(c), 'familiar'); assert.equal(c.due, t0 + 2 * DAY);
  MM.review(c, true, t0);   assert.equal(MM.masteryOf(c), 'mastered'); assert.equal(c.due, t0 + 7 * DAY);
  MM.review(c, true, t0);   assert.equal(c.due, t0 + 14 * DAY);
  MM.review(c, false, t0);  assert.equal(MM.masteryOf(c), 'learning'); assert.equal(c.streak, 0); assert.equal(c.lapses, 1);
  assert.ok(c.due - t0 <= 10 * 60000);
  for (let i = 0; i < 12; i++) MM.review(c, true, t0);
  assert.ok(c.due - t0 <= 60 * DAY, 'interval is capped at 60 days');
});

test('study queue: due cards first, weakest first; nothing due means empty', () => {
  const now = 5 * DAY;
  const mk = (box, due) => Object.assign(MM.newItem(), { id: box + '-' + due, box, due });
  const items = [mk(3, now + DAY), mk(2, now - 1), mk(0, 0), mk(1, now - 5)];
  const q = MM.buildQueue(items, 'due', now);
  assert.deepEqual(q.map((i) => i.box), [0, 1, 2]);
  assert.equal(MM.buildQueue([mk(3, now + DAY)], 'due', now).length, 0);
  assert.equal(MM.buildQueue(items, 'all', now).length, 4);
  assert.deepEqual(MM.buildQueue(items, 'weak', now).map((i) => i.box).sort(), [0, 1]);
});

test('streak counts consecutive days and survives a not-yet-started today', () => {
  const s = MM.defaults(); const now = new Date(2026, 11, 14, 10).getTime();
  const key = (n) => MM.dayKey(new Date(2026, 11, 14 - n));
  s.stats.days[key(1)] = { cards: 3 }; s.stats.days[key(2)] = { questions: 1 }; s.stats.days[key(4)] = { cards: 9 };
  assert.equal(MM.streak(s, now), 2);
  s.stats.days[key(0)] = { cards: 1 };
  assert.equal(MM.streak(s, now), 3);
});

test('exam countdown', () => {
  const now = new Date(2026, 11, 14, 15).getTime();
  assert.equal(MM.daysUntil('2026-12-24', now), 10);
  assert.equal(MM.daysUntil('2026-12-14', now), 0);
  assert.equal(MM.daysUntil('', now), null);
});

test('AI questions are cleaned: letters, text answers, true/false, junk dropped', () => {
  const q = MM.normQuestions([
    { type: 'mcq', marks: 2, question: 'Q1', options: ['A. one', 'B. two', 'C. three', 'D. four'], correct_answer: 'C', memo: 'm' },
    { type: 'mcq', question: 'Q2', options: ['red', 'green'], correct_answer: 'green' },
    { type: 'true_false', question: 'Q3', correct_answer: 'False' },
    { type: 'TrueFalse', question: 'Q3b', correct_answer: 'true' },
    { type: 'written', marks: 4, question: 'Q4', correct_answer: '48 000 N', memo: 'steps' },
    { type: 'mcq', question: 'bad answer', options: ['a', 'b'], correct_answer: 'Z' },
    { type: 'mcq', question: 'one option', options: ['a'], correct_answer: 'A' },
    { question: '' }, null, 'nonsense',
  ]);
  assert.equal(q.length, 5);
  assert.deepEqual([q[0].type, q[0].answer, q[0].options[2]], ['mcq', 2, 'three']);
  assert.equal(q[1].answer, 1);
  assert.deepEqual([q[2].options, q[2].answer, q[3].answer], [['True', 'False'], 1, 0]);
  assert.deepEqual([q[4].type, q[4].marks], ['written', 4]);
});

test('flashcards from AI: accepts alternate field names, drops empties', () => {
  const c = MM.normCards([{ front: 'a', back: 'b', hint: 'h' }, { question: 'q', answer: 'r' }, { front: 'x' }, {}, null]);
  assert.equal(c.length, 2); assert.equal(c[1].front, 'q'); assert.equal(c[0].box, 0);
});

test('bulk typing of cards with ::, tab or |', () => {
  const c = MM.parseBulkCards('Momentum :: mass times velocity\nImpulse\tforce times time\nNo separator here\nElastic | KE conserved\n');
  assert.deepEqual(c.map((x) => x.front), ['Momentum', 'Impulse', 'Elastic']);
});

test('quick quiz from own cards (no AI): 4 options, one correct, needs 4+ cards', () => {
  const cards = MM.normCards(['a', 'b', 'c', 'd', 'e'].map((x) => ({ front: 'Q ' + x, back: 'Answer ' + x })));
  const qs = MM.quickQuiz(cards, 5, () => 0.3);
  assert.equal(qs.length, 5);
  qs.forEach((q) => { assert.equal(q.options.length, 4); assert.equal(new Set(q.options).size, 4); assert.equal(q.options[q.answer], q.memo.length > 170 ? q.options[q.answer] : q.memo); });
  assert.equal(MM.quickQuiz(cards.slice(0, 3), 5).length, 0);
});

test('share code round-trips and never leaks progress, chat or keys', async () => {
  const set = MM.makeSet({ title: 'Momentum', subject: 'Physical Sciences', notes: 'n', cards: MM.normCards([{ front: 'p', back: 'mv' }, { front: 'J', back: 'FΔt' }]), questions: MM.normQuestions([{ type: 'mcq', question: 'q', options: ['a', 'b'], correct_answer: 'B' }]) });
  set.cards[0].box = 3; set.chat = [{ role: 'user', content: 'secret chat' }];
  const code = await MM.encodeShare(set);
  assert.match(code, /^MM1\./);
  assert.ok(!Buffer.from(code.slice(4), 'base64url').toString('latin1').includes('secret'));
  const back = await MM.decodeShare('https://x.github.io/mm/#import=' + code);
  assert.equal(back.title, 'Momentum'); assert.equal(back.cards.length, 2); assert.equal(back.cards[0].box, 0); assert.equal(back.chat.length, 0);
  assert.equal(back.questions[0].answer, 1); assert.notEqual(back.id, set.id);
});

test('bad or hostile share codes are rejected cleanly', async () => {
  await assert.rejects(MM.decodeShare('hello'), /not valid/);
  await assert.rejects(MM.decodeShare('MM0.' + Buffer.from('{not json').toString('base64url')), /damaged/);
  await assert.rejects(MM.decodeShare('MM0.' + Buffer.from('{"mm":1,"kind":"other"}').toString('base64url')), /not a MzansiMatric/);
  await assert.rejects(MM.decodeShare('MM0.' + Buffer.from('{"mm":1,"kind":"set","title":"t","cards":[]}').toString('base64url')), /empty/);
  const evil = MM.sanitizeSet({ mm: 1, kind: 'set', title: '<img src=x onerror=alert(1)>', subject: 'Hacking', cards: [{ front: '<script>', back: 'x' }] });
  assert.equal(evil.subject, 'Other / General');      // stored as plain text; the interface escapes it on display
});

test('AI JSON parsing copes with fences, chatter and trailing commas', () => {
  assert.deepEqual(MM.parseJSON('```json\n[{"a":1}]\n```'), [{ a: 1 }]);
  assert.deepEqual(MM.parseJSON('Sure! Here you go:\n{"a":[1,2,],}\nHope this helps'), { a: [1, 2] });
  assert.throws(() => MM.parseJSON('no json here'), /could not read/);
});

// ----- AI providers against a pretend network -----
const reply = (status, body) => ({ ok: status < 400, status, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) });
function withNetwork(handler, fn) {
  const calls = []; globalThis.fetch = async (url, init) => { calls.push({ url, init, body: init && init.body ? JSON.parse(init.body) : null }); return handler(url, init, calls); };
  MM.AI.resetDiscovery();
  return fn(calls).finally(() => { MM.AI._override = null; });
}
const geminiText = (t) => reply(200, { candidates: [{ content: { parts: [{ text: t }] } }] });

test('AI is off by default and refuses politely', async () => {
  MM.AI._override = { provider: 'none' };
  assert.equal(MM.AI.available(), false);
  await assert.rejects(MM.AI.text('hi'), (e) => e.kind === 'off');
  MM.AI._override = { provider: 'gemini', key: '' }; assert.equal(MM.AI.available(), false);
  MM.AI._override = { provider: 'ollama' }; assert.equal(MM.AI.available(), true);
  MM.AI._override = null;
});

test('Gemini: finds the newest flash model itself, sends the key in a header, uses CAPS rules', async () => {
  MM.AI._override = { provider: 'gemini', key: 'KEY123', model: 'auto' };
  await withNetwork((url) => {
    if (url.includes('/models?')) return reply(200, { models: [
      { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
      { name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] },
      { name: 'models/gemini-3.8-flash-live', supportedGenerationMethods: ['bidiGenerateContent'] },
      { name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent'] },
      { name: 'models/text-embedding-9', supportedGenerationMethods: ['embedContent'] }] });
    return geminiText('hello');
  }, async (calls) => {
    assert.equal(await MM.AI.text('Say hi'), 'hello');
    const gen = calls[calls.length - 1];
    assert.match(gen.url, /models\/gemini-3\.8-flash:generateContent$/);
    assert.equal(gen.init.headers['x-goog-api-key'], 'KEY123');
    assert.ok(!gen.url.includes('KEY123'), 'key must not be in the URL');
    assert.match(gen.body.systemInstruction.parts[0].text, /CAPS/);
  });
});

test('Gemini: a retired model falls back to the next one automatically', async () => {
  MM.AI._override = { provider: 'gemini', key: 'K', model: 'auto' };
  await withNetwork((url) => {
    if (url.includes('/models?')) return reply(500, 'down');
    return url.includes('gemini-3.8-flash:') ? reply(404, { error: { message: 'not found' } }) : geminiText('ok');
  }, async (calls) => {
    assert.equal(await MM.AI.text('x'), 'ok');
    const used = calls.filter((c) => c.url.includes(':generateContent')).map((c) => c.url.match(/models\/([^:]+):/)[1]);
    assert.deepEqual(used, ['gemini-3.8-flash', 'gemini-3.6-flash']);
  });
});

test('errors are explained in plain language', async () => {
  const gem = { provider: 'gemini', key: 'K', model: 'gemini-3.8-flash' };
  for (const [status, kind, re] of [[429, 'quota', /free allowance/], [403, 'auth', /did not accept the key/], [400, 'auth', /did not accept the key/], [503, 'busy', /busy/]]) {
    MM.AI._override = gem;
    await withNetwork(() => reply(status, { error: { message: status === 400 ? 'API key not valid' : 'x' } }), async () => {
      await assert.rejects(MM.AI.text('x'), (e) => e.kind === kind && re.test(e.message));
    });
  }
  MM.AI._override = gem;
  await withNetwork(() => { throw new TypeError('Failed to fetch'); }, async () => { await assert.rejects(MM.AI.text('x'), (e) => e.kind === 'network'); });
});

test('Groq-style and Ollama use the OpenAI format; local Ollama needs no key', async () => {
  MM.AI._override = { provider: 'openai', key: 'gsk_abc', model: 'some-model', baseUrl: '' };
  await withNetwork(() => reply(200, { choices: [{ message: { content: 'fine' } }] }), async (calls) => {
    assert.equal(await MM.AI.text('q'), 'fine');
    assert.equal(calls[0].url, 'https://api.groq.com/openai/v1/chat/completions');
    assert.equal(calls[0].init.headers.Authorization, 'Bearer gsk_abc');
    assert.equal(calls[0].body.messages[0].role, 'system');
  });
  MM.AI._override = { provider: 'ollama', model: '' };
  await withNetwork((url) => url.endsWith('/models') ? reply(200, { data: [{ id: 'nomic-embed-text' }, { id: 'llama3.2' }] }) : reply(200, { choices: [{ message: { content: 'local' } }] }), async (calls) => {
    assert.equal(await MM.AI.text('q'), 'local');
    assert.equal(calls[1].url, 'http://localhost:11434/v1/chat/completions');
    assert.equal(calls[1].body.model, 'llama3.2');
    assert.equal(calls[1].init.headers.Authorization, undefined);
  });
});

test('json() retries once when the first reply is not JSON', async () => {
  MM.AI._override = { provider: 'gemini', key: 'K', model: 'm' };
  let n = 0;
  await withNetwork(() => geminiText(++n === 1 ? 'oops not json' : '[{"front":"a","back":"b"}]'), async () => {
    assert.deepEqual(await MM.AI.json('p'), [{ front: 'a', back: 'b' }]); assert.equal(n, 2);
  });
});

test('prompts carry the CAPS rules, the helpline and the learner material', () => {
  const p = MM.Prompts.cards('Physical Sciences', 'Momentum', 'p = mv', 8);
  assert.match(p, /8 flashcards/); assert.match(p, /p = mv/);
  assert.match(MM.GUARDRAIL, /0800 567 567/); assert.match(MM.GUARDRAIL, /116/); assert.match(MM.GUARDRAIL, /Never invent/);
  assert.ok(MM.Prompts.cards('x', 'y', 'z'.repeat(50000), 5).length < 17000);
});
