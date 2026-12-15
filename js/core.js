/* MzansiMatric core: utilities, saved data, spaced repetition, deck sharing.
   No DOM access in this file, so it can be tested on its own. */
(function (g) {
  'use strict';
  const MM = (g.MM = g.MM || {});
  const DAY = 86400000, MINUTE = 60000;

  MM.SUBJECTS = [
    'Mathematics', 'Mathematical Literacy', 'Physical Sciences', 'Life Sciences', 'Accounting',
    'Business Studies', 'Economics', 'Geography', 'History', 'English Home Language',
    'English First Additional Language', 'Afrikaans Huistaal', 'Afrikaans Eerste Addisionele Taal',
    'isiZulu Home Language', 'Information Technology', 'Computer Applications Technology',
    'Life Orientation', 'Tourism', 'Consumer Studies', 'Agricultural Sciences', 'Religion Studies',
    'Dramatic Arts', 'Visual Arts', 'Engineering Graphics and Design', 'Other / General',
  ];
  MM.MASTERY = ['unfamiliar', 'learning', 'familiar', 'mastered'];
  MM.MASTERY_LABEL = { unfamiliar: 'Unfamiliar', learning: 'Learning', familiar: 'Familiar', mastered: 'Mastered' };

  // ---------- small helpers ----------
  MM.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  MM.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const str = (v, max) => String(v == null ? '' : v).replace(/\u0000/g, '').trim().slice(0, max || 4000);
  MM.str = str;
  MM.dayKey = (d) => {
    d = d || new Date();
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  };
  MM.daysUntil = (dateStr, now) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    const start = new Date(now || Date.now()); start.setHours(0, 0, 0, 0);
    return Math.round((new Date(y, m - 1, d) - start) / DAY);
  };
  MM.shuffle = (arr, rnd) => {
    const a = arr.slice(); rnd = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  // ---------- saved data (this device only) ----------
  const DATA_KEY = 'mm.data.v1', SECRET_KEY = 'mm.key';
  const mem = {};
  const store = {
    get(k) { try { const v = g.localStorage.getItem(k); return v == null ? (mem[k] == null ? null : mem[k]) : v; } catch (e) { return mem[k] == null ? null : mem[k]; } },
    set(k, v) { try { g.localStorage.setItem(k, v); delete mem[k]; return true; } catch (e) { mem[k] = v; return false; } },
    remove(k) { try { g.localStorage.removeItem(k); } catch (e) { /* ignore */ } delete mem[k]; },
  };
  MM.storageOk = true;

  MM.defaults = () => ({
    v: 1, sets: [], stats: { days: {}, totalSeconds: 0, unlocked: {} },
    settings: { theme: 'auto', provider: 'none', model: '', baseUrl: '', dailyGoal: 20, examDate: '', voice: '', rate: 1, welcomed: false },
  });
  MM.load = () => {
    const base = MM.defaults();
    try {
      const raw = store.get(DATA_KEY);
      if (!raw) return base;
      const d = JSON.parse(raw);
      base.sets = Array.isArray(d.sets) ? d.sets.filter((s) => s && s.id && Array.isArray(s.cards)) : [];
      base.sets.forEach((s) => { s.questions = Array.isArray(s.questions) ? s.questions : []; s.chat = Array.isArray(s.chat) ? s.chat : []; });
      base.stats = d.stats && d.stats.days ? d.stats : base.stats;
      base.stats.totalSeconds = Math.max(0, Number(base.stats.totalSeconds) || 0);
      base.stats.unlocked = (base.stats.unlocked && typeof base.stats.unlocked === 'object') ? base.stats.unlocked : {};
      Object.assign(base.settings, d.settings || {});
    } catch (e) { /* corrupt data: start fresh rather than crash */ }
    return base;
  };
  MM.save = (state) => { MM.storageOk = store.set(DATA_KEY, JSON.stringify(state)); return MM.storageOk; };
  let saveTimer = null;
  MM.saveSoon = (state) => { clearTimeout(saveTimer); saveTimer = setTimeout(() => MM.save(state), 250); };
  MM.getKey = () => store.get(SECRET_KEY) || '';
  MM.setKey = (k) => { if (k) store.set(SECRET_KEY, k); else store.remove(SECRET_KEY); };
  MM.wipeAll = () => { store.remove(DATA_KEY); store.remove(SECRET_KEY); };

  // ---------- activity and streaks ----------
  MM.bump = (state, kind, n) => {
    const k = MM.dayKey();
    const day = (state.stats.days[k] = state.stats.days[k] || { cards: 0, questions: 0 });
    day[kind] = (day[kind] || 0) + (n || 1);
  };
  MM.todayCount = (state) => { const d = state.stats.days[MM.dayKey()]; return d ? (d.cards || 0) + (d.questions || 0) : 0; };
  MM.bumpTime = (state, sec) => {
    sec = Math.max(0, sec | 0);
    if (!sec) return;
    const k = MM.dayKey();
    const day = (state.stats.days[k] = state.stats.days[k] || { cards: 0, questions: 0, seconds: 0 });
    day.seconds = (day.seconds || 0) + sec;
    state.stats.totalSeconds = (state.stats.totalSeconds || 0) + sec;
  };
  MM.todaySeconds = (state) => { const d = state.stats.days[MM.dayKey()]; return d ? (d.seconds || 0) : 0; };
  MM.totalSeconds = (state) => state.stats.totalSeconds || 0;
  MM.formatDuration = (sec) => {
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m`;
    return `${s}s`;
  };
  MM.formatClock = (sec) => {
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const p = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
  };
  MM.ACHIEVEMENTS = [
    { id: 'first_min', icon: '🌱', title: 'First Step', desc: 'Study for 1 minute', check: (st) => MM.totalSeconds(st) >= 60 },
    { id: 'focus_15', icon: '⏱️', title: 'Focus Mode', desc: 'Study for 15 minutes total', check: (st) => MM.totalSeconds(st) >= 900 },
    { id: 'hero_30', icon: '🔥', title: 'Half-Hour Hero', desc: 'Study for 30 minutes total', check: (st) => MM.totalSeconds(st) >= 1800 },
    { id: 'grinder_60', icon: '📚', title: 'Study Grinder', desc: 'Study for 1 hour total', check: (st) => MM.totalSeconds(st) >= 3600 },
    { id: 'matric_180', icon: '🏆', title: 'Matric Machine', desc: 'Study for 3 hours total', check: (st) => MM.totalSeconds(st) >= 10800 },
    { id: 'cards_10', icon: '🧠', title: 'Card Master', desc: 'Master 10 flashcards', check: (st) => st.sets.reduce((a, s) => a + s.cards.filter((c) => (c.box || 0) === 3).length, 0) >= 10 },
    { id: 'goal_hit', icon: '🎯', title: 'Goal Crusher', desc: 'Reach your daily goal', check: (st) => MM.todayCount(st) >= Math.max(1, st.settings.dailyGoal | 0) },
    { id: 'streak_3', icon: '📆', title: '3-Day Streak', desc: 'Study 3 days in a row', check: (st) => MM.streak(st) >= 3 },
  ];
  MM.checkAchievements = (state, now) => {
    now = now || Date.now();
    state.stats.unlocked = state.stats.unlocked || {};
    const newly = [];
    MM.ACHIEVEMENTS.forEach((a) => {
      if (!state.stats.unlocked[a.id] && a.check(state)) {
        state.stats.unlocked[a.id] = now;
        newly.push(a);
      }
    });
    return newly;
  };
  MM.streak = (state, now) => {
    const d = new Date(now || Date.now());
    const active = (dt) => { const x = state.stats.days[MM.dayKey(dt)]; return x && (x.cards || x.questions); };
    if (!active(d)) d.setDate(d.getDate() - 1);   // today not started yet: the streak is still alive
    let n = 0;
    while (active(d)) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };

  // ---------- spaced repetition ----------
  // box: 0 unfamiliar, 1 learning, 2 familiar, 3 mastered
  MM.newItem = () => ({ box: 0, streak: 0, seen: 0, lapses: 0, due: 0 });
  MM.review = (item, knew, now) => {
    now = now || Date.now();
    item.seen = (item.seen || 0) + 1; item.last = now;
    if (!knew) {
      item.box = 1; item.streak = 0; item.lapses = (item.lapses || 0) + 1; item.due = now + 10 * MINUTE;
    } else {
      item.streak = (item.streak || 0) + 1;
      item.box = (item.box || 0) < 2 ? 2 : 3;
      const days = item.box === 2 ? 2 : Math.min(60, 7 * Math.pow(2, Math.max(0, item.streak - 2)));
      item.due = now + days * DAY;
    }
    return item;
  };
  MM.masteryOf = (item) => MM.MASTERY[Math.max(0, Math.min(3, item.box || 0))];
  MM.counts = (items) => {
    const c = { unfamiliar: 0, learning: 0, familiar: 0, mastered: 0 };
    items.forEach((i) => { c[MM.masteryOf(i)]++; });
    return c;
  };
  MM.isDue = (item, now) => (item.due || 0) <= (now || Date.now());
  MM.buildQueue = (items, mode, now, rnd) => {
    now = now || Date.now();
    let list = items.slice();
    if (mode === 'due') list = list.filter((i) => MM.isDue(i, now)).sort((a, b) => (a.box || 0) - (b.box || 0) || (a.due || 0) - (b.due || 0));
    else if (mode === 'weak') list = MM.shuffle(list.filter((i) => (i.box || 0) <= 1), rnd);
    else list = MM.shuffle(list, rnd);
    return list;
  };
  MM.setProgress = (set) => {
    const all = set.cards.concat(set.questions);
    if (!all.length) return 0;
    const pts = all.reduce((a, i) => a + (i.box || 0), 0);
    return Math.round((pts / (all.length * 3)) * 100);
  };

  // ---------- cards and questions: cleaning anything from AI, imports or the keyboard ----------
  const optionText = (o) => str(o, 400).replace(/^\(?[A-Da-d][.)]\s+/, '');
  MM.normCards = (arr) => (Array.isArray(arr) ? arr : []).map((c) => {
    c = c || {};
    return Object.assign(MM.newItem(), {
      id: MM.uid(), front: str(c.front || c.question || c.term, 700), back: str(c.back || c.answer || c.definition, 1500), hint: str(c.hint, 300),
    });
  }).filter((c) => c.front && c.back).slice(0, 300);

  MM.normQuestions = (arr) => (Array.isArray(arr) ? arr : []).map((q) => {
    q = q || {};
    let type = String(q.type || '').toLowerCase().replace(/[^a-z_]/g, '');
    if (type === 'truefalse' || type === 'true_or_false' || type === 'tf') type = 'true_false';
    if (type === 'multiple_choice') type = 'mcq';
    const out = Object.assign(MM.newItem(), {
      id: MM.uid(), question: str(q.question, 1500), memo: str(q.memo || q.explanation, 2500),
      marks: Math.max(1, Math.min(20, parseInt(q.marks, 10) || (type === 'written' ? 4 : 2))), type: '', options: [], answer: 0,
    });
    if (!out.question) return null;
    if (type === 'true_false') {
      const a = String(q.answer != null ? q.answer : q.correct_answer).trim().toLowerCase();
      out.type = 'true_false'; out.options = ['True', 'False'];
      out.answer = (a === 'true' || a === '0' || a === 't') ? 0 : 1;
    } else if (type === 'mcq' || (Array.isArray(q.options) && q.options.length >= 2)) {
      const options = (Array.isArray(q.options) ? q.options : []).map(optionText).filter(Boolean).slice(0, 6);
      if (options.length < 2) return null;
      let idx = -1;
      const raw = q.answer != null ? q.answer : q.correct_answer;
      if (typeof raw === 'number' && raw >= 0 && raw < options.length) idx = raw;
      else {
        const s = String(raw == null ? '' : raw).trim();
        if (/^[A-Fa-f]$/.test(s)) idx = s.toUpperCase().charCodeAt(0) - 65;
        else if (/^[A-Fa-f][.)]/.test(s)) idx = s[0].toUpperCase().charCodeAt(0) - 65;
        else idx = options.findIndex((o) => o.toLowerCase() === optionText(s).toLowerCase());
      }
      if (idx < 0 || idx >= options.length) return null;
      out.type = 'mcq'; out.options = options; out.answer = idx;
    } else {
      out.type = 'written';
      out.answer = str(q.answer != null ? q.answer : q.correct_answer, 2500);
      if (!out.answer && !out.memo) return null;
    }
    return out;
  }).filter(Boolean).slice(0, 100);

  // Multiple-choice questions made from the learner's own flashcards: works with no AI at all.
  MM.quickQuiz = (cards, n, rnd) => {
    const pool = cards.filter((c) => c.front && c.back);
    if (pool.length < 4) return [];
    const short = (t) => (t.length > 170 ? t.slice(0, 167).trimEnd() + '…' : t);
    return MM.shuffle(pool, rnd).slice(0, n || 8).map((card) => {
      const wrong = MM.shuffle(pool.filter((c) => c.id !== card.id && short(c.back) !== short(card.back)), rnd);
      const seen = new Set([short(card.back)]); const distract = [];
      for (const c of wrong) { const t = short(c.back); if (!seen.has(t)) { seen.add(t); distract.push(t); } if (distract.length === 3) break; }
      if (distract.length < 3) return null;
      const options = MM.shuffle([short(card.back)].concat(distract), rnd);
      return { id: 'q' + card.id, fromCard: card.id, type: 'mcq', marks: 1, question: card.front, options, answer: options.indexOf(short(card.back)), memo: card.back };
    }).filter(Boolean);
  };

  // "Question :: Answer" per line (or tab separated). Lets anyone make cards with no AI.
  MM.parseBulkCards = (text) => {
    const cards = [];
    String(text || '').split(/\r?\n/).forEach((line) => {
      const m = line.match(/^(.+?)(?:\s*::\s*|\t+|\s+\|\s+)(.+)$/);
      if (m) cards.push({ front: m[1], back: m[2] });
    });
    return MM.normCards(cards);
  };

  // ---------- sets: create, export, import (never includes progress, chat or keys) ----------
  MM.makeSet = (p) => {
    const now = Date.now();
    return {
      id: MM.uid(), title: str(p.title, 120) || 'Untitled set', subject: MM.SUBJECTS.includes(p.subject) ? p.subject : 'Other / General',
      notes: str(p.notes, 80000), summary: p.summary || null, cards: p.cards || [], questions: p.questions || [], chat: [],
      source: p.source || 'manual', created: now, updated: now,
    };
  };
  MM.exportSet = (set) => ({
    mm: 1, kind: 'set', title: set.title, subject: set.subject, notes: set.notes.slice(0, 40000), summary: set.summary || null,
    cards: set.cards.map((c) => ({ front: c.front, back: c.back, hint: c.hint })),
    questions: set.questions.map((q) => ({ type: q.type, marks: q.marks, question: q.question, options: q.options, answer: q.answer, memo: q.memo })),
  });
  MM.sanitizeSvg = (raw) => {
    const s = String(raw || '').trim();
    if (!/^<svg[\s>]/i.test(s) || !/<\/svg>\s*$/i.test(s)) return '';
    return s
      .replace(/<\s*(script|foreignObject|iframe|object|embed|style)[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, '')
      .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript:/gi, '')
      .slice(0, 16000);
  };
  const cleanSummary = (s) => {
    if (!s || typeof s !== 'object') return null;
    const arr = (v) => (Array.isArray(v) ? v : []);
    const colors = ['blue', 'orange', 'green', 'purple', 'teal'];
    let diagram = null;
    if (s.diagram && typeof s.diagram === 'object' && Array.isArray(s.diagram.steps)) {
      const steps = s.diagram.steps.slice(0, 8).map((st, idx) => ({
        label: str(st && st.label, 120),
        detail: str(st && st.detail, 260),
        color: colors.includes(st && st.color) ? st.color : colors[idx % colors.length],
      })).filter((st) => st.label);
      if (steps.length) {
        const t = ['flow', 'cycle', 'layers'].includes(s.diagram.type) ? s.diagram.type : 'flow';
        diagram = { title: str(s.diagram.title, 150) || 'Labelled Diagram', type: t, steps };
      }
    }
    return {
      overview: str(s.overview, 2500),
      svg_diagram: MM.sanitizeSvg(s.svg_diagram),
      diagram,
      key_definitions: arr(s.key_definitions).slice(0, 30).map((d) => ({ term: str(d && d.term, 200), definition: str(d && d.definition, 800) })).filter((d) => d.term),
      core_concepts: arr(s.core_concepts).slice(0, 20).map((c) => ({ heading: str(c && c.heading, 200), points: arr(c && c.points).slice(0, 15).map((p) => str(p, 700)).filter(Boolean) })).filter((c) => c.heading),
      formulas_or_rules: arr(s.formulas_or_rules).slice(0, 30).map((f) => ({ name: str(f && f.name, 200), expression: str(f && f.expression, 300), notes: str(f && f.notes, 400) })).filter((f) => f.name),
      exam_tips: arr(s.exam_tips).slice(0, 15).map((t) => str(t, 500)).filter(Boolean),
    };
  };
  MM.cleanSummary = cleanSummary;
  MM.sanitizeSet = (obj) => {
    if (!obj || typeof obj !== 'object' || obj.mm !== 1 || obj.kind !== 'set') throw new Error('This is not a MzansiMatric study set.');
    const set = MM.makeSet({
      title: obj.title, subject: obj.subject, notes: obj.notes, summary: cleanSummary(obj.summary),
      cards: MM.normCards(obj.cards), questions: MM.normQuestions(obj.questions), source: 'import',
    });
    if (!set.cards.length && !set.questions.length && !set.notes) throw new Error('This study set is empty.');
    return set;
  };

  // Share code: compressed text that can be sent on WhatsApp or opened as a link.
  const toB64Url = (bytes) => {
    let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  const fromB64Url = (s) => {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    const bin = atob(s); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out;
  };
  const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  MM.encodeShare = async (set) => {
    const bytes = new TextEncoder().encode(JSON.stringify(MM.exportSet(set)));
    if (typeof CompressionStream !== 'undefined') return 'MM1.' + toB64Url(await pipe(bytes, new CompressionStream('deflate-raw')));
    return 'MM0.' + toB64Url(bytes);
  };
  MM.decodeShare = async (code) => {
    code = String(code || '').trim().replace(/^.*[#&?]import=/, '').replace(/\s+/g, '');
    const m = code.match(/^(MM[01])\.([A-Za-z0-9_-]+)$/);
    if (!m) throw new Error('That share code is not valid. Copy the whole code and try again.');
    let bytes = fromB64Url(m[2]);
    if (m[1] === 'MM1') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    let obj; try { obj = JSON.parse(new TextDecoder().decode(bytes)); } catch (e) { throw new Error('That share code is damaged. Ask for it again.'); }
    return MM.sanitizeSet(obj);
  };
})(typeof window !== 'undefined' ? window : globalThis);
