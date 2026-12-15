/* MzansiMatric interface. Plain JavaScript, no build step, no tracking, no accounts. */
(function (g) {
  'use strict';
  const MM = g.MM, esc = MM.esc, doc = g.document;
  const S = (MM.state = MM.load());
  const root = doc.getElementById('app');

  // ---------- transient screen state (not saved) ----------
  const U = {
    route: { name: 'home' }, toast: null, busy: '', modal: null, focus: null,
    draft: { title: '', subject: S.settings.lastSubject || 'Physical Sciences', notes: '', bulk: '', files: [], mode: 'notes', ai: { cards: true, quiz: true, summary: true }, nCards: 12, nQuiz: 8 },
    fc: null, qz: null, mathDrill: null, explain: null, editNotes: false, notesDraft: '', chatDraft: '', chatImage: null, chatBusy: false, askSheet: false, askWide: false, quizMode: 'mixed',
    sessionSec: 0, timerPaused: false, starterFilter: 'All',
    listen: { playing: false, paused: false, items: [], idx: -1, kind: 'cards' },
  };
  const aiOn = () => MM.AI.available();
  const findSet = (id) => S.sets.find((s) => s.id === id);
  const save = () => {
    const newly = MM.checkAchievements(S);
    if (newly.length) toast(`🏆 Achievement unlocked: ${newly[0].icon} ${newly[0].title}!`, 'good');
    MM.saveSoon(S);
  };
  const dueCount = (set, now) => set.cards.filter((c) => MM.isDue(c, now)).length;

  // ---------- icons and small view helpers ----------
  const ICONS = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
    flame: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>', check: '<path d="M5 12l5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M8 5v14M16 5v14"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>', chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    cards: '<rect x="3" y="6" width="14" height="12" rx="2"/><path d="M7 3h13a1 1 0 0 1 1 1v11"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    note: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>', headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', upload: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
    shuffle: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
  };
  const icon = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  const hue = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const chip = (s) => `<span class="chip" style="--h:${hue(s)}">${esc(s)}</span>`;
  const bar = (pct, label) => `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${esc(label || 'Progress')}"><i style="width:${pct}%"></i></div>`;
  const btn = (act, label, o) => { o = o || {}; return `<button type="button" class="btn ${o.cls || ''}" data-act="${act}"${o.id ? ` id="${o.id}"` : ''}${o.data || ''}${o.disabled ? ' disabled' : ''}>${o.icon ? icon(o.icon) : ''}<span>${label}</span></button>`; };
  const pill = (k, n) => `<span class="mp mp-${k}"><b>${n}</b> ${MM.MASTERY_LABEL[k]}</span>`;
  // very small, safe markdown for AI answers: bold, bullets, paragraphs
  const md = (t) => {
    const out = []; let list = false;
    String(t || '').split(/\r?\n/).forEach((raw) => {
      const line = esc(raw).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');
      const li = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (li) { if (!list) { out.push('<ul>'); list = true; } out.push('<li>' + li[1] + '</li>'); return; }
      if (list) { out.push('</ul>'); list = false; }
      if (line.trim()) out.push('<p>' + line + '</p>');
    });
    if (list) out.push('</ul>');
    return out.join('');
  };

  // ---------- routing ----------
  const parseHash = () => {
    const p = (g.location.hash || '#/').slice(1).split('/').filter(Boolean);
    if (p[0] === 'set') return { name: 'set', id: p[1], tab: ['cards', 'quiz', 'notes', 'listen', 'ask'].includes(p[2]) ? p[2] : 'cards' };
    if (['new', 'settings', 'help'].includes(p[0])) return { name: p[0] };
    return { name: 'home' };
  };
  const go = (h) => { if (g.location.hash === h) { U.route = parseHash(); render(); } else g.location.hash = h; };

  // ---------- toasts, busy overlay, modal ----------
  let toastTimer = null;
  const toast = (msg, kind) => { U.toast = { msg, kind: kind || 'info' }; clearTimeout(toastTimer); toastTimer = setTimeout(() => { U.toast = null; paintToast(); }, 5200); paintToast(); };
  const paintToast = () => { const el = doc.getElementById('toast'); if (el) el.innerHTML = U.toast ? `<div class="toast ${U.toast.kind}">${esc(U.toast.msg)}</div>` : ''; };
  const work = async (msg, fn) => {
    U.busy = msg; render();
    try { return await fn(); }
    catch (e) { toast(e && e.message ? e.message : 'Something went wrong. Please try again.', 'bad'); return undefined; }
    finally { U.busy = ''; render(); }
  };
  const openModal = (m) => { U.modal = m; U.focus = 'modal'; render(); };
  const closeModal = () => { U.modal = null; render(); };
  const confirmModal = (title, text, act, data, label) => openModal({ type: 'confirm', title, text, act, data, label: label || 'Yes, do it' });

  // ---------- AI helpers ----------
  const sourceText = (set) => set.notes.trim() || set.cards.map((c) => c.front + ': ' + c.back).join('\n');
  async function aiGenerate(set, what) {
    const text = sourceText(set);
    if (text.length < 30) throw new MM.AIError('other', 'Add some notes or cards first, so the AI has something to work from.');
    if (what === 'cards') {
      const raw = await MM.AI.json(MM.Prompts.cards(set.subject, set.title, text, U.draft.nCards));
      const have = new Set(set.cards.map((c) => c.front.toLowerCase()));
      const add = MM.normCards(Array.isArray(raw) ? raw : (raw.cards || raw.flashcards)).filter((c) => !have.has(c.front.toLowerCase()));
      if (!add.length) throw new MM.AIError('format', 'The AI did not give any usable flashcards. Please try again.');
      set.cards.push(...add); return add.length;
    }
    if (what === 'quiz') {
      const raw = await MM.AI.json(MM.Prompts.quiz(set.subject, set.title, text, U.draft.nQuiz, U.quizMode));
      const add = MM.normQuestions(Array.isArray(raw) ? raw : raw.questions);
      if (!add.length) throw new MM.AIError('format', 'The AI did not give any usable questions. Please try again.');
      set.questions.push(...add); return add.length;
    }
    const sum = MM.cleanSummary(await MM.AI.json(MM.Prompts.summary(set.subject, set.title, text)));
    if (!sum || !(sum.overview || sum.key_definitions.length)) throw new MM.AIError('format', 'The AI did not give a usable summary. Please try again.');
    set.summary = sum; return 1;
  }
  async function runAI(set, what) {
    const label = { cards: 'flashcards', quiz: 'practice questions', summary: 'a summary' }[what];
    const n = await work(`The AI is writing ${label}…`, () => aiGenerate(set, what));
    if (n) { set.updated = Date.now(); save(); toast(what === 'summary' ? 'Summary ready.' : `Added ${n} ${label}.`, 'good'); render(); }
  }

  // ---------- reading files for a new set ----------
  async function loadPdfJs() {
    if (g.__pdfjs) return g.__pdfjs;
    const base = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
    const lib = await import(base + 'pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
    return (g.__pdfjs = lib);
  }
  async function readPdf(file) {
    const lib = await loadPdfJs(); const pdf = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise; const pages = [];
    for (let i = 1; i <= Math.min(pdf.numPages, 60); i++) { const c = await (await pdf.getPage(i)).getTextContent(); pages.push(c.items.map((x) => x.str).join(' ')); }
    return pages.join('\n\n');
  }
  async function readFiles(files, subject) {
    const parts = [], warn = [];
    for (const f of files) {
      try {
        if (/\.(txt|md|csv)$/i.test(f.name) || f.type.startsWith('text/')) parts.push(await f.text());
        else if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') {
          const t = await readPdf(f);
          if (t.replace(/\s/g, '').length < 40) warn.push(`${f.name}: no text found (a scanned PDF?). Try a photo with AI on, or paste the text.`); else parts.push(t);
        } else if (f.type.startsWith('image/')) parts.push(await MM.AI.readImage(f, subject));
        else warn.push(`${f.name}: this file type is not supported.`);
      } catch (e) { warn.push(`${f.name}: ${e && e.message ? e.message : 'could not be read'}`); }
    }
    return { text: parts.join('\n\n'), warn };
  }

  // ---------- views ----------
  function shell() {
    const r = U.route.name;
    const nav = [['home', 'Library', '#/', 'home'], ['new', 'New set', '#/new', 'plus'], ['settings', 'Settings', '#/settings', 'sliders'], ['help', 'Help', '#/help', 'help']]
      .map(([k, label, h, ic]) => `<a class="nav-i ${(r === k || (k === 'home' && r === 'set')) ? 'on' : ''}" href="${h}"${(r === k || (k === 'home' && r === 'set')) ? ' aria-current="page"' : ''}>${icon(ic)}<span>${label}</span></a>`).join('');
    const warn = MM.storageOk ? '' : `<div class="banner bad" role="alert">Your browser is not saving your sets (private mode or storage full). Download a backup in Settings so you do not lose work.</div>`;
    const exam = MM.daysUntil(S.settings.examDate);
    return `<a class="skip" href="#main">Skip to content</a><div class="app">
      <aside class="side"><a class="brand" href="#/" aria-label="MzansiMatric home"><img src="icon.svg" alt="" width="34" height="34"><span>Mzansi<b>Matric</b></span></a>
        <nav class="nav" aria-label="Main">${nav}</nav>
        <div class="timer-box">
          <div class="timer-row"><span>${icon('clock')} <b id="study-timer-clock">${MM.formatClock(U.sessionSec)}</b></span>
            <button type="button" class="btn timer-pill-btn" data-act="timer-toggle" aria-label="${U.timerPaused ? 'Resume study timer' : 'Pause study timer'}">${U.timerPaused ? '▶ Paused' : '⏸ Active'}</button></div>
          <div class="tiny muted" id="study-timer-meta">Today: ${MM.formatDuration(MM.todaySeconds(S))} · Total: ${MM.formatDuration(MM.totalSeconds(S))}</div>
        </div>
        ${exam !== null && exam >= 0 ? `<div class="timer-box tiny">📅 <b>${exam}</b> day${exam === 1 ? '' : 's'} to exam</div>` : ''}
        <p class="side-note">${icon('lock')} Free. No account. Your sets stay on this device.</p></aside>
      <main id="main" class="main" tabindex="-1">${warn}${view()}</main>
      <nav class="bottom" aria-label="Main">${nav}</nav></div>${busyHtml()}${modalHtml()}<div id="toast" role="status" aria-live="polite"></div>`;
  }
  const view = () => ({ home: homeView, new: newView, settings: settingsView, help: helpView, set: setView }[U.route.name] || homeView)();
  const busyHtml = () => (U.busy ? `<div class="overlay" role="alert" aria-live="assertive"><div class="spinner" aria-hidden="true"></div><p>${esc(U.busy)}</p></div>` : '');

  function homeView() {
    const now = Date.now(), goal = Math.max(1, S.settings.dailyGoal | 0), today = MM.todayCount(S);
    const due = S.sets.reduce((a, s) => a + dueCount(s, now), 0);
    const mastered = S.sets.reduce((a, s) => a + s.cards.filter((c) => (c.box || 0) === 3).length, 0);
    const exam = MM.daysUntil(S.settings.examDate, now);
    const have = new Set(S.sets.map((s) => s.title));
    const starters = MM.STARTERS.filter((s) => !have.has(s.title));
    const sets = S.sets.map((s) => {
      const pct = MM.setProgress(s), d = dueCount(s, now);
      return `<article class="set-card" style="--h:${hue(s.subject)}"><a class="set-link" href="#/set/${s.id}/cards"><div>${chip(s.subject)}</div><h3>${esc(s.title)}</h3>
        <p class="muted">${s.cards.length} cards · ${s.questions.length} questions${d ? ` · <b>${d} to study</b>` : ''}</p>${bar(pct, 'Mastery of ' + s.title)}<p class="tiny muted">${pct}% mastered</p></a></article>`;
    }).join('');
    const totalSec = MM.totalSeconds(S), todaySec = MM.todaySeconds(S);
    const unlocked = S.stats.unlocked || {};
    const unlockedCount = MM.ACHIEVEMENTS.filter((a) => unlocked[a.id]).length;
    const achHtml = `<section class="ach-wrap">
      <div class="row between"><h2>Achievements <span class="muted">(${unlockedCount}/${MM.ACHIEVEMENTS.length} unlocked)</span></h2></div>
      <div class="ach-grid">${MM.ACHIEVEMENTS.map((a) => {
        const on = !!unlocked[a.id];
        return `<div class="ach ${on ? 'on' : ''}">
          <span class="ach-ic">${a.icon}</span>
          <div><b>${esc(a.title)}</b><p class="tiny muted">${esc(a.desc)}</p></div>
        </div>`;
      }).join('')}</div></section>`;
    const starterSubjects = ['All', ...new Set(starters.map((s) => s.subject))];
    const shownStarters = U.starterFilter === 'All' ? starters : starters.filter((s) => s.subject === U.starterFilter);
    return `<header class="page-h"><h1>Your study library</h1><p class="muted">Pick a set and study a little every day.</p></header>
      <section class="banner study-time-banner">${icon('clock')} <span>${totalSec > 0
        ? `Total time studied: <b>${MM.formatDuration(totalSec)}</b> · Today: <b>${MM.formatDuration(todaySec)}</b> · Keep going!`
        : 'Study timer is active — every minute you read unlocks achievements!'}</span></section>
      ${S.settings.welcomed ? '' : `<section class="card welcome"><h2>Welcome to MzansiMatric 👋</h2><p>Free study tools for Matric: flashcards with spaced repetition, quizzes, notes and read-aloud. <b>No account, no ads, no subscription.</b> Everything works without AI. If you want AI to make sets from your notes, you can turn it on in Settings.</p>
        <div class="row">${btn('welcome-start', 'Try a starter set', { cls: 'primary' })}${btn('welcome-close', 'Got it')}</div></section>`}
      <section class="stats" aria-label="Your progress">
        <div class="stat">${icon('flame', 'c-flame')}<b>${MM.streak(S)}</b><span>day streak</span></div>
        <div class="stat">${icon('target', 'c-goal')}<b>${today}/${goal}</b><span>today's goal</span>${bar(Math.min(100, Math.round(today / goal * 100)), "Today's goal")}</div>
        <div class="stat">${icon('clock', 'c-due')}<b>${due}</b><span>cards to study</span></div>
        <div class="stat">${icon('check', 'c-done')}<b>${mastered}</b><span>cards mastered</span></div>
        ${exam !== null ? `<div class="stat">${icon('book')}<b>${exam < 0 ? '–' : exam}</b><span>${exam < 0 ? 'exam date passed' : exam === 1 ? 'day to your exam' : 'days to your exam'}</span></div>` : ''}</section>
      ${achHtml}
      <div class="row between"><h2>My sets</h2><div class="row">${btn('import-open', 'Import', { icon: 'upload' })}${btn('go', 'New set', { cls: 'primary', icon: 'plus', data: ' data-to="#/new"' })}</div></div>
      ${S.sets.length ? `<div class="grid">${sets}</div>` : `<div class="empty"><p><b>No sets yet.</b> Add a starter set below, make your own, or import one a friend shared with you.</p></div>`}
      ${starters.length ? `<h2>CAPS Starter Library</h2><p class="muted">Pre-loaded Grade 12 CAPS content. Works offline with zero AI needed.</p>
        <div class="row wrap" style="margin-bottom:12px;">${starterSubjects.map((sub) => `<button type="button" class="btn ${U.starterFilter === sub ? 'primary' : ''}" data-act="starter-filter" data-sub="${esc(sub)}">${esc(sub)}</button>`).join('')}</div>
        <div class="grid">${shownStarters.map((s) => `<article class="set-card" style="--h:${hue(s.subject)}"><div>${chip(s.subject)}</div><h3>${esc(s.title)}</h3><p class="muted">${s.cards.length} cards · ${s.questions.length} questions${s.summary ? ' · Notes + Diagram' : ''}</p>${btn('add-starter', 'Add to my library', { icon: 'plus', data: ` data-title="${esc(s.title)}"` })}</article>`).join('')}</div>` : ''}`;
  }

  function newView() {
    const d = U.draft, ai = aiOn();
    const opt = (k, label) => `<label class="check"><input type="checkbox" data-bind="draft.ai.${k}"${d.ai[k] ? ' checked' : ''}> ${label}</label>`;
    const files = d.files.length ? `<ul class="files">${d.files.map((f, i) => `<li>${esc(f.name)} <button type="button" class="link" data-act="file-remove" data-i="${i}" aria-label="Remove ${esc(f.name)}">remove</button></li>`).join('')}</ul>` : '';
    return `<header class="page-h"><h1>New study set</h1><p class="muted">Paste notes, upload a file, or type your own cards.</p></header>
      <form class="card form" data-submit="create" novalidate>
        <label class="field"><span>Name</span><input id="f-title" type="text" maxlength="120" data-bind="draft.title" value="${esc(d.title)}" placeholder="e.g. Momentum and Impulse"></label>
        <label class="field"><span>Subject</span><select data-bind="draft.subject">${MM.SUBJECTS.map((s) => `<option${s === d.subject ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
        <label class="field"><span>Your notes <small>(paste from your textbook, class notes or a summary)</small></span><textarea id="f-notes" rows="9" data-bind="draft.notes" placeholder="Paste your notes here…">${esc(d.notes)}</textarea></label>
        <div class="field"><span>Or upload files <small>(.txt, .md, .pdf${ai ? ', photos of notes' : ''})</small></span><input type="file" id="f-files" data-file="draft" multiple accept=".txt,.md,.csv,.pdf,text/plain${ai ? ',image/*' : ''}">${files}
          ${ai ? '' : '<p class="tiny muted">Photos of notes need AI. Turn it on in Settings, or paste the text instead.</p>'}</div>
        <label class="field"><span>Type your own flashcards <small>(one per line: <code>Question :: Answer</code>)</small></span><textarea rows="5" data-bind="draft.bulk" placeholder="Define momentum :: The product of an object's mass and its velocity">${esc(d.bulk)}</textarea></label>
        ${ai ? `<fieldset class="field ai-opts"><legend>${icon('spark')} Let the AI make these for me</legend><div class="row wrap">${opt('cards', 'Flashcards')}${opt('quiz', 'Practice questions')}${opt('summary', 'Summary')}</div></fieldset>`
          : `<p class="banner">${icon('spark')} AI is off, so nothing is sent anywhere. You can still study from your own notes and cards. <a href="#/settings">Turn on AI</a></p>`}
        <div class="row"><button type="submit" class="btn primary">${icon('check')}<span>Create set</span></button><a class="btn" href="#/">Cancel</a></div></form>`;
  }

  function setView() {
    const set = findSet(U.route.id);
    if (!set) return `<div class="empty"><p>That set was not found.</p>${btn('go', 'Back to library', { data: ' data-to="#/"' })}</div>`;
    const tab = U.route.tab;
    const tabs = [['cards', 'Flashcards', 'cards'], ['quiz', 'Quiz', 'list'], ['notes', 'Notes', 'note'], ['listen', 'Listen', 'headphones'], ['ask', 'Ask', 'chat']]
      .map(([k, l, ic]) => `<a class="tab tab-${k} ${tab === k ? 'on' : ''}" href="#/set/${set.id}/${k}" role="tab" aria-selected="${tab === k}">${icon(ic)}<span>${l}</span></a>`).join('');
    const body = { cards: cardsTab, quiz: quizTab, notes: notesTab, listen: listenTab, ask: askTab }[tab](set);
    const sheet = U.askSheet && tab !== 'ask' ? `<div class="ask-scrim" data-act="ask-close"><div class="ask-sheet"><div class="row between" style="margin-bottom:.4rem;"><b>Ask the CAPS Tutor</b>${btn('ask-close', 'Close', { cls: 'ghost' })}</div>${askTab(set, false)}</div></div>` : '';
    const fab = tab !== 'ask' ? `<button type="button" class="btn primary fab-ask" data-act="ask-open" aria-label="Ask the tutor">${icon('chat')}<span>Ask</span></button>` : '';
    return `<header class="set-h"><a class="btn ghost back-btn" href="#/" aria-label="Back to library">${icon('back')}<span>Library</span></a>
      <div class="grow"><h1>${esc(set.title)}</h1><div>${chip(set.subject)}</div></div>
      <div class="row hbtns"><button type="button" class="btn" data-act="share-open" data-id="${set.id}" aria-label="Share this set">${icon('share')}<span>Share</span></button><button type="button" class="btn" data-act="rename-open" data-id="${set.id}" aria-label="Edit this set">${icon('edit')}<span>Edit</span></button></div></header>
      <div class="split" style="--dock-w:${Math.max(300, Math.min(780, S.settings.dockWidth || 430))}px"><section class="study"><div class="tabs" role="tablist">${tabs}</div>${body}</section>
      ${tab !== 'ask' ? `<div class="dock-resizer" id="dock-resizer" title="Drag left or right to resize" aria-label="Drag to resize panels"></div><aside class="dock" aria-label="Ask the tutor">${askTab(set, true)}</aside>` : ''}</div>${fab}${sheet}`;
  }

  // ----- flashcards -----
  function cardsTab(set) {
    const now = Date.now(), c = MM.counts(set.cards);
    const pills = ['unfamiliar', 'learning', 'familiar', 'mastered'].map((k) => pill(k, c[k])).join('');
    const addAI = aiOn() ? btn('ai-cards', 'Make more with AI', { icon: 'spark', data: ` data-id="${set.id}"` }) : '';
    const manage = `<div class="row wrap">${btn('card-add', 'Add a card', { icon: 'plus', data: ` data-id="${set.id}"` })}${addAI}</div>`;
    if (!set.cards.length) return `<div class="pills">${pills}</div><div class="empty"><p><b>No flashcards yet.</b> Add your own${aiOn() ? ' or let the AI make some from your notes' : ''}.</p>${manage}</div>`;
    const f = U.fc && U.fc.setId === set.id ? U.fc : null;
    if (f && f.done) return `<div class="pills">${pills}</div><div class="card center"><h2>Session complete 🎉</h2><p>You knew <b>${f.known}</b> and are still learning <b>${f.again}</b>. Cards you missed come back sooner.</p>
      <div class="row center-row">${btn('fc-start', 'Study again', { cls: 'primary', data: ` data-id="${set.id}" data-mode="due"` })}${btn('fc-end', 'Back to cards')}</div></div>`;
    if (f) {
      const card = set.cards.find((x) => x.id === f.queue[f.i]);
      if (!card) { U.fc = null; return cardsTab(set); }
      const exp = U.explain && U.explain.cardId === card.id ? `<div class="explain"><h4>${icon('spark')} In simple words</h4>${md(U.explain.text)}</div>` : '';
      return `<div class="pills">${pills}</div><div class="fc-top"><span>Card ${f.i + 1} of ${f.queue.length}</span>${btn('fc-end', 'End session', { cls: 'ghost' })}</div>${bar(Math.round(f.i / f.queue.length * 100), 'Session progress')}
        <div class="flash" aria-live="polite"><div class="flash-q"><small>${MM.MASTERY_LABEL[MM.masteryOf(card)]}</small>${esc(card.front)}</div>
          ${f.flipped ? `<div class="flash-a"><small>Answer</small>${esc(card.back)}</div>` : (card.hint ? `<p class="hint">${f.hint ? '💡 ' + esc(card.hint) : `<button type="button" class="link" data-act="fc-hint">Need a hint?</button>`}</p>` : '')}</div>
        ${f.flipped ? `<div class="row center-row">${btn('fc-rate', 'Still learning <kbd>D</kbd>', { cls: 'again', icon: 'x', id: 'btn-again', data: ' data-knew="0"' })}${btn('fc-rate', 'Knew it <kbd>K</kbd>', { cls: 'good', icon: 'check', id: 'btn-knew', data: ' data-knew="1"' })}</div>
          ${aiOn() ? `<div class="row center-row">${btn('fc-explain', 'Explain simply', { cls: 'ghost', icon: 'spark' })}</div>` : ''}`
          : `<div class="row center-row">${btn('fc-flip', 'Show answer <kbd>Space</kbd>', { cls: 'primary', id: 'btn-flip' })}</div>`}${exp}`;
    }
    const dueN = dueCount(set, now), weak = set.cards.filter((x) => (x.box || 0) <= 1).length;
    const estMin = Math.max(1, Math.round(dueN * 0.5));
    const list = set.cards.map((x) => {
      const m = MM.masteryOf(x);
      return `<li><span class="status-dot dot-${m}" title="${MM.MASTERY_LABEL[m]}" aria-label="${MM.MASTERY_LABEL[m]}"></span><span class="grow">${esc(x.front)}</span>
        <button type="button" class="icon-btn" data-act="card-edit" data-id="${set.id}" data-cid="${x.id}" aria-label="Edit card: ${esc(x.front)}">${icon('edit')}</button></li>`;
    }).join('');
    return `<div class="pills">${pills}</div><div class="card center"><h2>${dueN ? `${dueN} card${dueN === 1 ? '' : 's'} ready to study` : 'You are all caught up 🎉'}</h2>
      <p class="muted">${c.mastered} of ${set.cards.length} mastered · ${dueN ? 'Cards you miss come back sooner.' : 'Nothing is due right now.'}</p>
      <div class="row center-row wrap">${dueN ? btn('fc-start', `Study now (~${estMin} min)`, { cls: 'primary', data: ` data-id="${set.id}" data-mode="due"` }) : ''}${btn('fc-start', 'Study all', { icon: 'shuffle', data: ` data-id="${set.id}" data-mode="all"` })}${weak && weak < set.cards.length ? btn('fc-start', `Weak cards (${weak})`, { data: ` data-id="${set.id}" data-mode="weak"` }) : ''}</div></div>
      <div class="row between"><h3>All cards (${set.cards.length})</h3>${manage}</div><ul class="list">${list}</ul>`;
  }

  // ----- quiz -----
  function quizTab(set) {
    const q = U.qz && U.qz.setId === set.id ? U.qz : null;
    if (q && q.done) {
      const pct = q.max ? Math.round(q.score / q.max * 100) : 0;
      const msg = pct >= 80 ? 'Excellent work!' : pct >= 50 ? 'Good effort. Review the ones you missed.' : 'Keep going. Every attempt makes it stick.';
      const missed = q.missed.map((m) => `<li><b>${esc(m.question)}</b><div class="memo">${esc(m.type === 'written' ? (m.memo || m.answer) : m.options[m.answer] + (m.memo ? ' — ' + m.memo : ''))}</div></li>`).join('');
      return `<div class="card center"><h2>${q.score} / ${q.max} <small>(${pct}%)</small></h2><p>${msg}</p>${bar(pct, 'Score')}
        <div class="row center-row wrap">${q.missed.length ? btn('qz-retry', `Retry the ${q.missed.length} I missed`, { cls: 'primary' }) : ''}${btn('qz-end', 'Back to quiz home')}</div></div>${missed ? `<h3>Review these</h3><ol class="missed">${missed}</ol>` : ''}`;
    }
    if (q) return quizQuestion(set, q);
    if (U.mathDrill && MM.MathGen) {
      const m = U.mathDrill, cur = m.prob;
      return `<div class="fc-top"><span>⚡ Unlimited CAPS Maths Lit Practice</span>${btn('math-end', 'Back to quiz', { cls: 'ghost' })}</div>
        <div class="card">
          <div class="row wrap" style="margin-bottom:10px;">
            <select data-act-change="math-topic" style="width:auto;">${MM.MathGen.topics.map((t) => `<option value="${t.id}"${m.topic === t.id ? ' selected' : ''}>${esc(t.label)}</option>`).join('')}</select>
            <span class="chip">${esc(cur.topic)}</span>
          </div>
          <p class="qtext">${esc(cur.question)}</p>
          ${!m.checked ? `<label class="field"><span>Your answer</span><input type="text" id="math-ans" data-bind="mathDrill.input" value="${esc(m.input)}" placeholder="e.g. 500 or R500,00"></label>
            <div class="row wrap">${btn('math-check', 'Check answer', { cls: 'primary' })}${btn('math-hint', 'Hint')}${btn('math-next', 'Skip / Next →', { cls: 'ghost' })}</div>
            ${m.showHint ? `<p class="muted" style="margin-top:8px;">💡 ${esc(cur.hint)}</p>` : ''}`
          : `<div class="feedback ${m.ok ? 'ok' : 'no'}"><b>${m.ok ? 'Correct! ✓' : 'Not quite — check the steps below.'}</b> Answer: <b>${esc(cur.displayAnswer)}</b></div>
            <div class="memo-box"><h4>CAPS Step-by-Step Working</h4><p class="pre">${esc(cur.steps.join('\n'))}</p></div>
            <div class="row end" style="margin-top:10px;">${btn('math-next', 'Next problem →', { cls: 'primary' })}</div>`}
        </div>`;
    }
    const canQuick = set.cards.length >= 4, n = set.questions.length;
    return `<div class="card center"><h2>Test yourself</h2><p class="muted">Quiz questions earn marks like the real exam.</p>
      <div class="row center-row wrap">${n ? btn('qz-start', `Start quiz (${n} questions)`, { cls: 'primary', data: ' data-src="set"' }) : ''}${canQuick ? btn('qz-start', 'Quick quiz from my flashcards', { cls: n ? '' : 'primary', icon: 'shuffle', data: ' data-src="quick"' }) : ''}</div>
      ${MM.MathGen ? `<div class="row center-row" style="margin-top:10px;">${btn('math-start', '⚡ Unlimited CAPS Maths Lit Practice (0ms, No AI)', { cls: 'good' })}</div>` : ''}
      ${!n && !canQuick ? '<p class="muted">Add at least 4 flashcards, or some questions, to start a quiz.</p>' : ''}
      ${aiOn() ? `<div class="row center-row">${btn('ai-quiz', 'Write more questions with AI', { icon: 'spark', ghost: 1, cls: 'ghost' })}</div>` : '<p class="tiny muted">Tip: the quick quiz & Maths Lit practice need no AI.</p>'}</div>`;
  }
  function quizQuestion(set, q) {
    const item = q.items[q.i], r = q.result;
    let body;
    if (item.type === 'written') {
      if (!r) body = `<label class="field"><span class="sr">Your answer</span><textarea id="qz-answer" rows="5" data-bind="qz.draft" placeholder="Write your answer like you would in the exam…">${esc(q.draft)}</textarea></label>
        <div class="row">${aiOn() ? btn('qz-check', 'Mark it for me', { cls: 'primary', icon: 'spark' }) : ''}${btn('qz-reveal', aiOn() ? 'Show memo, I\'ll mark myself' : 'Show memo', { cls: aiOn() ? '' : 'primary' })}</div>`;
      else if (r.revealed && r.score == null) body = `<div class="memo-box"><h4>Memo</h4><p class="pre">${esc(item.memo || item.answer)}</p></div><p><b>How did you do?</b></p>
        <div class="row">${btn('qz-self', 'Full marks', { cls: 'good', data: ' data-v="full"' })}${btn('qz-self', 'Partly', { data: ' data-v="part"' })}${btn('qz-self', 'Missed it', { cls: 'again', data: ' data-v="none"' })}</div>`;
      else body = `<div class="feedback ${r.score >= item.marks * 0.6 ? 'ok' : 'no'}"><b>${r.score} / ${item.marks}</b>${r.verdict ? ' · ' + esc(r.verdict) : ''}</div>
        ${r.breakdown && r.breakdown.length ? `<ul class="breakdown">${r.breakdown.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${r.tip ? `<p><b>To get full marks:</b> ${esc(r.tip)}</p>` : ''}
        <div class="memo-box"><h4>Memo</h4><p class="pre">${esc(item.memo || item.answer)}</p></div>`;
    } else {
      body = `<div class="opts" role="group" aria-label="Answers">${item.options.map((o, i) => {
        const cls = !r ? '' : i === item.answer ? ' right' : (i === r.picked ? ' wrong' : ' dim');
        return `<button type="button" class="opt${cls}" data-act="qz-pick" data-i="${i}"${r ? ' disabled' : ''}><span class="key">${item.type === 'true_false' ? '' : String.fromCharCode(65 + i)}</span><span>${esc(o)}</span></button>`;
      }).join('')}</div>${r ? `<div class="feedback ${r.correct ? 'ok' : 'no'}">${r.correct ? 'Correct! ✓' : 'Not quite.'}${item.memo ? ' ' + esc(item.memo) : ''}</div>` : ''}`;
    }
    const answered = r && (item.type !== 'written' || r.score != null);
    return `<div class="fc-top"><span>Question ${q.i + 1} of ${q.items.length} · ${item.marks} mark${item.marks === 1 ? '' : 's'}</span>${btn('qz-end', 'Stop quiz', { cls: 'ghost' })}</div>${bar(Math.round(q.i / q.items.length * 100), 'Quiz progress')}
      <div class="card"><p class="qtext">${esc(item.question)}</p>${body}</div>
      ${answered ? `<div class="row end">${btn('qz-next', q.i + 1 >= q.items.length ? 'See my results' : 'Next question', { cls: 'primary', id: 'btn-next' })}</div>` : ''}`;
  }

  // ----- notes -----
  const CAPS_DIAGRAMS = [
    {
      match: /mid[\s-]?latitude\s+cyclone|frontal\s+depression|cold\s+front|warm\s+front/i,
      title: 'Mid-Latitude Cyclone (Southern Hemisphere — Synoptic & Cross-Section)',
      svg: `<svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="308" height="292" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>
        <text x="158" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">Synoptic Map View (S. Hemisphere: Clockwise)</text>
        <circle cx="158" cy="158" r="106" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
        <circle cx="158" cy="158" r="80" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
        <circle cx="158" cy="158" r="54" fill="none" stroke="#94a3b8" stroke-width="1.5"/>
        <circle cx="158" cy="158" r="28" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
        <text x="158" y="163" text-anchor="middle" font-size="18" font-weight="800" fill="#b45309">L</text>
        <text x="158" y="182" text-anchor="middle" font-size="10" fill="#475569">990</text>
        <text x="158" y="208" text-anchor="middle" font-size="10" fill="#475569">994</text>
        <text x="158" y="234" text-anchor="middle" font-size="10" fill="#475569">998</text>
        <text x="158" y="260" text-anchor="middle" font-size="10" fill="#475569">1002 hPa</text>
        <path d="M 158 158 L 90 250" stroke="#2563eb" stroke-width="3"/>
        <polygon points="134,190 123,186 129,198" fill="#2563eb"/>
        <polygon points="112,220 101,216 107,228" fill="#2563eb"/>
        <path d="M 158 158 L 245 215" stroke="#dc2626" stroke-width="3"/>
        <circle cx="195" cy="182" r="5" fill="#dc2626"/>
        <circle cx="223" cy="200" r="5" fill="#dc2626"/>
        <text x="72" y="128" font-size="11" font-weight="700" fill="#1d4ed8">Cold Sector</text>
        <text x="72" y="142" font-size="10" fill="#475569">(Cold, dry air)</text>
        <text x="158" y="280" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">Warm Sector (NW winds)</text>
        <text x="64" y="262" font-size="11" font-weight="700" fill="#2563eb">Cold Front</text>
        <text x="234" y="232" font-size="11" font-weight="700" fill="#dc2626">Warm Front</text>
        <text x="255" y="110" font-size="10" font-weight="700" fill="#0f766e">Moves W → E</text>
        <rect x="322" y="4" width="314" height="292" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>
        <text x="479" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">Simple Cross-Section (Side View)</text>
        <line x1="336" y1="255" x2="622" y2="255" stroke="#334155" stroke-width="2"/>
        <path d="M 340 255 L 430 255 Q 415 170 340 165 Z" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <text x="380" y="220" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">Cold Air</text>
        <text x="380" y="234" text-anchor="middle" font-size="9" fill="#1e40af">(Dense, wedges under)</text>
        <path d="M 430 255 L 540 255 L 595 160 L 455 160 Z" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
        <text x="505" y="215" text-anchor="middle" font-size="11" font-weight="700" fill="#b91c1c">Warm Sector</text>
        <text x="505" y="229" text-anchor="middle" font-size="9" fill="#991b1b">(Warm air rises)</text>
        <ellipse cx="425" cy="115" rx="34" ry="38" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
        <text x="425" y="112" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">Cumulonimbus</text>
        <text x="425" y="125" text-anchor="middle" font-size="9" fill="#334155">Heavy rain!</text>
        <ellipse cx="565" cy="125" rx="44" ry="18" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>
        <text x="565" y="128" text-anchor="middle" font-size="9" font-weight="700" fill="#334155">Nimbostratus (soft rain)</text>
        <text x="430" y="275" text-anchor="middle" font-size="10" font-weight="700" fill="#2563eb">Cold Front (Steep)</text>
        <text x="560" y="275" text-anchor="middle" font-size="10" font-weight="700" fill="#dc2626">Warm Front (Gentle)</text>
      </svg>`
    },
    {
      match: /tropical\s+cyclone|eye\s+wall/i,
      title: 'Tropical Cyclone (Cross-Section)',
      svg: `<svg viewBox="0 0 600 240" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="592" height="232" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>
        <line x1="20" y1="200" x2="580" y2="200" stroke="#0284c7" stroke-width="4"/>
        <text x="300" y="220" text-anchor="middle" font-size="11" font-weight="700" fill="#0369a1">Warm Ocean (&gt; 26.5°C)</text>
        <rect x="265" y="45" width="70" height="155" fill="#fef3c7" stroke="#f59e0b" stroke-dasharray="4 3"/>
        <text x="300" y="115" text-anchor="middle" font-size="13" font-weight="800" fill="#b45309">EYE</text>
        <text x="300" y="132" text-anchor="middle" font-size="9" fill="#92400e">Calm, clear,</text>
        <text x="300" y="144" text-anchor="middle" font-size="9" fill="#92400e">sinking air</text>
        <rect x="175" y="40" width="85" height="158" rx="14" fill="#cbd5e1" stroke="#475569"/>
        <rect x="340" y="40" width="85" height="158" rx="14" fill="#cbd5e1" stroke="#475569"/>
        <text x="217" y="115" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">Eye Wall</text>
        <text x="217" y="130" text-anchor="middle" font-size="9" fill="#dc2626">Strongest winds</text>
        <text x="382" y="115" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">Eye Wall</text>
        <text x="382" y="130" text-anchor="middle" font-size="9" fill="#dc2626">Heavy rain</text>
        <path d="M 80 185 L 165 185" stroke="#2563eb" stroke-width="2.5"/>
        <text x="115" y="175" text-anchor="middle" font-size="10" fill="#1d4ed8">Warm moist air in</text>
        <path d="M 520 185 L 435 185" stroke="#2563eb" stroke-width="2.5"/>
        <text x="485" y="175" text-anchor="middle" font-size="10" fill="#1d4ed8">Warm moist air in</text>
      </svg>`
    },
    {
      match: /tricellular|hadley|ferrel|polar\s+cell/i,
      title: "Earth's Tricellular Air Circulation (3 Cells)",
      svg: `<svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="592" height="212" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>
        <rect x="24" y="34" width="170" height="130" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="109" y="65" text-anchor="middle" font-size="13" font-weight="800" fill="#b91c1c">Hadley Cell</text>
        <text x="109" y="86" text-anchor="middle" font-size="10" fill="#7f1d1d">0° (Equator) – 30°</text>
        <text x="109" y="106" text-anchor="middle" font-size="10" fill="#1e293b">Warm air RISES at 0°</text>
        <text x="109" y="122" text-anchor="middle" font-size="10" fill="#1e293b">(rain) &amp; SINKS at 30°</text>
        <rect x="215" y="34" width="170" height="130" rx="12" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
        <text x="300" y="65" text-anchor="middle" font-size="13" font-weight="800" fill="#b45309">Ferrel Cell</text>
        <text x="300" y="86" text-anchor="middle" font-size="10" fill="#78350f">30° – 60° (Mid-latitudes)</text>
        <text x="300" y="106" text-anchor="middle" font-size="10" fill="#1e293b">Westerly winds blow</text>
        <text x="300" y="122" text-anchor="middle" font-size="10" fill="#1e293b">toward 60° Polar Front</text>
        <rect x="406" y="34" width="170" height="130" rx="12" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <text x="491" y="65" text-anchor="middle" font-size="13" font-weight="800" fill="#1d4ed8">Polar Cell</text>
        <text x="491" y="86" text-anchor="middle" font-size="10" fill="#1e3a8a">60° – 90° (Poles)</text>
        <text x="491" y="106" text-anchor="middle" font-size="10" fill="#1e293b">Cold air SINKS at 90°</text>
        <text x="491" y="122" text-anchor="middle" font-size="10" fill="#1e293b">Polar Easterlies blow</text>
        <text x="300" y="192" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">0° Low (Rain) → 30° High (Dry/Deserts) → 60° Low (Mid-latitude Cyclones) → 90° High</text>
      </svg>`
    },
    {
      match: /break[\s-]?even|tariffs|income\s+and\s+expenses|vat/i,
      title: 'Break-Even Graph (Maths Lit Finance)',
      svg: `<svg viewBox="0 0 600 240" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="592" height="232" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>
        <line x1="60" y1="200" x2="540" y2="200" stroke="#334155" stroke-width="2"/>
        <line x1="60" y1="30" x2="60" y2="200" stroke="#334155" stroke-width="2"/>
        <text x="300" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">Number of Items Sold →</text>
        <text x="26" y="115" text-anchor="middle" font-size="11" font-weight="700" fill="#334155" transform="rotate(-90 26 115)">Rand (R) →</text>
        <line x1="60" y1="150" x2="510" y2="85" stroke="#dc2626" stroke-width="3"/>
        <text x="515" y="88" font-size="11" font-weight="700" fill="#dc2626">Expenses</text>
        <line x1="60" y1="200" x2="510" y2="45" stroke="#16a34a" stroke-width="3"/>
        <text x="515" y="48" font-size="11" font-weight="700" fill="#16a34a">Income</text>
        <circle cx="290" cy="121" r="7" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
        <line x1="290" y1="121" x2="290" y2="200" stroke="#94a3b8" stroke-dasharray="4 3"/>
        <text x="290" y="106" text-anchor="middle" font-size="11" font-weight="800" fill="#b45309">Break-Even Point</text>
        <text x="175" y="182" font-size="10" font-weight="700" fill="#dc2626">LOSS AREA</text>
        <text x="415" y="65" font-size="10" font-weight="700" fill="#16a34a">PROFIT AREA</text>
        <text x="68" y="144" font-size="9" fill="#64748b">Fixed Cost</text>
      </svg>`
    },
    {
      match: /box[\s-]?and[\s-]?whisker|interquartile|iqr|quartiles/i,
      title: 'Box-and-Whisker Plot (25% Per Section)',
      svg: `<svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="592" height="192" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>
        <line x1="50" y1="140" x2="550" y2="140" stroke="#334155" stroke-width="2"/>
        <line x1="80" y1="90" x2="180" y2="90" stroke="#2563eb" stroke-width="3"/>
        <line x1="80" y1="72" x2="80" y2="108" stroke="#2563eb" stroke-width="3"/>
        <rect x="180" y="62" width="210" height="56" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/>
        <line x1="275" y1="62" x2="275" y2="118" stroke="#dc2626" stroke-width="3"/>
        <line x1="390" y1="90" x2="510" y2="90" stroke="#2563eb" stroke-width="3"/>
        <line x1="510" y1="72" x2="510" y2="108" stroke="#2563eb" stroke-width="3"/>
        <text x="80" y="160" text-anchor="middle" font-size="11" font-weight="700" fill="#1e293b">Min</text>
        <text x="180" y="160" text-anchor="middle" font-size="11" font-weight="700" fill="#2563eb">Q1 (25%)</text>
        <text x="275" y="160" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">Q2 Median</text>
        <text x="390" y="160" text-anchor="middle" font-size="11" font-weight="700" fill="#2563eb">Q3 (75%)</text>
        <text x="510" y="160" text-anchor="middle" font-size="11" font-weight="700" fill="#1e293b">Max</text>
        <text x="130" y="82" text-anchor="middle" font-size="10" fill="#475569">25%</text>
        <text x="228" y="95" text-anchor="middle" font-size="10" font-weight="700" fill="#1d4ed8">25%</text>
        <text x="332" y="95" text-anchor="middle" font-size="10" font-weight="700" fill="#1d4ed8">25%</text>
        <text x="450" y="82" text-anchor="middle" font-size="10" fill="#475569">25%</text>
        <text x="285" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">IQR = Q3 − Q1 (Middle 50% of data)</text>
      </svg>`
    },
    {
      match: /b-bbee|bbbee|pillars|skills\s+development|bcea|lra/i,
      title: '5 Pillars of B-BBEE (Business Studies P1)',
      svg: `<svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="592" height="192" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>
        <rect x="20" y="20" width="560" height="32" rx="8" fill="#ea580c"/>
        <text x="300" y="41" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">B-BBEE Scorecard (5 Pillars)</text>
        <rect x="20" y="64" width="104" height="105" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <text x="72" y="110" text-anchor="middle" font-size="11" font-weight="800" fill="#1e40af">1. Ownership</text>
        <rect x="134" y="64" width="104" height="105" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <text x="186" y="102" text-anchor="middle" font-size="11" font-weight="800" fill="#166534">2. Management</text>
        <text x="186" y="118" text-anchor="middle" font-size="11" font-weight="800" fill="#166534">Control</text>
        <rect x="248" y="64" width="104" height="105" rx="10" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
        <text x="300" y="102" text-anchor="middle" font-size="11" font-weight="800" fill="#92400e">3. Skills</text>
        <text x="300" y="118" text-anchor="middle" font-size="11" font-weight="800" fill="#92400e">Development</text>
        <rect x="362" y="64" width="104" height="105" rx="10" fill="#f3e8ff" stroke="#8b5cf6" stroke-width="2"/>
        <text x="414" y="102" text-anchor="middle" font-size="10" font-weight="800" fill="#5b21b6">4. Enterprise &amp;</text>
        <text x="414" y="118" text-anchor="middle" font-size="10" font-weight="800" fill="#5b21b6">Supplier Dev</text>
        <rect x="476" y="64" width="104" height="105" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="528" y="102" text-anchor="middle" font-size="10" font-weight="800" fill="#991b1b">5. Socio-Econ</text>
        <text x="528" y="118" text-anchor="middle" font-size="10" font-weight="800" fill="#991b1b">Development</text>
      </svg>`
    },
    {
      match: /dna|transcription|translation|mrna|ribosome/i,
      title: 'Protein Synthesis: Transcription → Translation',
      svg: `<svg viewBox="0 0 600 200" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="592" height="192" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>
        <rect x="24" y="28" width="240" height="140" rx="14" fill="#ede9fe" stroke="#7c3aed" stroke-width="2"/>
        <text x="144" y="52" text-anchor="middle" font-size="12" font-weight="800" fill="#5b21b6">1. NUCLEUS (Transcription)</text>
        <text x="144" y="88" text-anchor="middle" font-size="11" font-weight="700" fill="#1e293b">DNA unzips → mRNA made</text>
        <text x="144" y="112" text-anchor="middle" font-size="10" fill="#475569">(A–U, C–G base pairing)</text>
        <text x="144" y="142" text-anchor="middle" font-size="10" font-weight="700" fill="#7c3aed">mRNA leaves via nuclear pore →</text>
        <rect x="300" y="28" width="276" height="140" rx="14" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <text x="438" y="52" text-anchor="middle" font-size="12" font-weight="800" fill="#166534">2. RIBOSOME (Translation)</text>
        <text x="438" y="88" text-anchor="middle" font-size="11" font-weight="700" fill="#1e293b">mRNA codons read at ribosome</text>
        <text x="438" y="112" text-anchor="middle" font-size="10" fill="#475569">tRNA anticodons bring amino acids</text>
        <text x="438" y="142" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">→ Polypeptide / Protein formed!</text>
      </svg>`
    }
  ];
  const findCapsDiagram = (set) => {
    const hay = `${set.title || ''} ${set.subject || ''} ${(set.notes || '').slice(0, 1200)}`;
    return CAPS_DIAGRAMS.find((d) => d.match.test(hay)) || null;
  };
  const hlText = (t) => esc(t).replace(/==([^=]+)==/g, '<mark class="hl-term">$1</mark>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const renderDiagram = (diag) => {
    if (!diag || !diag.steps || !diag.steps.length) return '';
    const arrow = diag.type === 'cycle' ? '↻' : diag.type === 'layers' ? '↕' : '↓';
    return `<div class="diag-box">
      <div class="diag-head"><span>🗺️ ${esc(diag.title || 'Labelled Diagram')}</span><span class="diag-type">${esc(diag.type.toUpperCase())}</span></div>
      <div class="diag-flow">${diag.steps.map((st, idx) => `
        <div class="diag-node diag-${esc(st.color || 'blue')}">
          <div class="diag-num">${idx + 1}</div>
          <div><div class="diag-lbl">${esc(st.label)}</div>${st.detail ? `<div class="diag-det">${hlText(st.detail)}</div>` : ''}</div>
        </div>
        ${idx < diag.steps.length - 1 ? `<div class="diag-arrow">${arrow}</div>` : (diag.type === 'cycle' ? `<div class="diag-arrow">↻ Repeats back to 1</div>` : '')}
      `).join('')}</div>
    </div>`;
  };
  function notesTab(set) {
    const s = set.summary;
    const ai = aiOn() ? btn('ai-summary', s ? 'Rewrite summary with AI' : 'Make a summary with AI', { icon: 'spark', data: ` data-id="${set.id}"` }) : '';
    const capsDiag = findCapsDiagram(set);
    const aiSvg = s && s.svg_diagram ? MM.sanitizeSvg(s.svg_diagram) : '';
    const visualBox = (capsDiag || aiSvg) ? `<div class="card svg-card">
      <h3>🖼️ Labelled Visual Diagram ${capsDiag ? `— ${esc(capsDiag.title)}` : ''}</h3>
      <div class="svg-wrap">${capsDiag ? capsDiag.svg : aiSvg}</div>
      ${capsDiag && aiSvg ? `<details style="margin-top:8px;"><summary class="muted">Also view AI-drawn diagram</summary><div class="svg-wrap">${aiSvg}</div></details>` : ''}
    </div>` : '';
    let sum = '';
    if (s) {
      sum = `<div class="card sum-card">
        <div class="sum-hero"><h2>📘 ${esc(set.title)}</h2>${s.overview ? `<p class="sum-overview">${hlText(s.overview)}</p>` : ''}</div>
        ${renderDiagram(s.diagram)}
        ${s.key_definitions.length ? `<div class="sum-sec"><h3>🔑 Key Definitions</h3><div class="def-grid">${s.key_definitions.map((d) => `<div class="def-card"><div class="def-term">${esc(d.term)}</div><div class="def-val">${hlText(d.definition)}</div></div>`).join('')}</div></div>` : ''}
        ${s.core_concepts.map((c, idx) => `<div class="sum-sec concept-box concept-${idx % 4}"><h3>${esc(c.heading)}</h3><ul>${c.points.map((p) => `<li>${hlText(p)}</li>`).join('')}</ul></div>`).join('')}
        ${s.formulas_or_rules.length ? `<div class="sum-sec formula-box"><h3>🧮 Formulas & Rules</h3><ul class="formulas">${s.formulas_or_rules.map((f) => `<li><b>${esc(f.name)}</b> ${f.expression ? `<code>${esc(f.expression)}</code>` : ''} ${f.notes ? `<span class="muted">${hlText(f.notes)}</span>` : ''}</li>`).join('')}</ul></div>` : ''}
        ${s.exam_tips.length ? `<div class="sum-sec tip-box"><h3>💡 Matric Exam Tips</h3><ul>${s.exam_tips.map((t) => `<li>${hlText(t)}</li>`).join('')}</ul></div>` : ''}
      </div>`;
    }
    const notes = U.editNotes
      ? `<label class="field"><span class="sr">Notes</span><textarea id="notes-edit" rows="14" data-bind="notesDraft">${esc(U.notesDraft)}</textarea></label><div class="row">${btn('notes-save', 'Save notes', { cls: 'primary', data: ` data-id="${set.id}"` })}${btn('notes-cancel', 'Cancel')}</div>`
      : `<div class="card"><div class="row between"><h2>My notes</h2>${btn('notes-edit', 'Edit', { icon: 'edit', data: ` data-id="${set.id}"` })}</div>${set.notes ? `<div class="notes-text">${esc(set.notes)}</div>` : '<p class="muted">No notes yet. Paste your notes here and the flashcards and quizzes can be made from them.</p>'}</div>`;
    return `<div class="row wrap">${ai}</div>${visualBox}${sum}${notes}`;
  }

  // ----- read aloud (free, uses the phone's or computer's own voice) -----
  const TTS = {
    token: 0, timer: null,
    supported: () => !!(g.speechSynthesis && g.SpeechSynthesisUtterance),
    voices: () => (g.speechSynthesis ? g.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)) : []),
    pick() { const vs = this.voices(); return vs.find((v) => v.name === S.settings.voice) || vs.find((v) => /en[-_]ZA/i.test(v.lang)) || vs.find((v) => /en[-_]GB/i.test(v.lang)) || vs[0] || null; },
    stop() { this.token++; clearTimeout(this.timer); if (this.supported()) g.speechSynthesis.cancel(); Object.assign(U.listen, { playing: false, paused: false, idx: -1 }); },
    play(items, kind) {
      this.stop(); if (!items.length) return;
      Object.assign(U.listen, { items, kind, idx: 0, playing: true, paused: false });
      const tok = this.token; const step = () => {
        if (tok !== this.token) return;
        const L = U.listen; if (L.idx >= L.items.length) { this.stop(); render(); return; }
        const it = L.items[L.idx]; const u = new g.SpeechSynthesisUtterance(it.text);
        const v = this.pick(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-ZA';
        u.rate = Math.max(0.6, Math.min(1.6, +S.settings.rate || 1));
        const next = () => { if (tok !== this.token) return; this.timer = setTimeout(() => { L.idx++; step(); }, it.gap || 400); };
        u.onend = () => { next(); }; u.onerror = () => { next(); };
        g.speechSynthesis.speak(u); render();
      };
      step();
    },
  };
  const notesSpeech = (set) => {
    const s = set.summary, parts = [];
    if (s) {
      if (s.overview) parts.push(s.overview);
      s.key_definitions.forEach((d) => parts.push(`${d.term}. ${d.definition}`));
      s.core_concepts.forEach((c) => { parts.push(c.heading); c.points.forEach((p) => parts.push(p)); });
      s.formulas_or_rules.forEach((f) => parts.push(`${f.name}. ${f.expression} ${f.notes}`));
      s.exam_tips.forEach((t) => parts.push('Exam tip. ' + t));
    } else String(set.notes || '').split(/(?<=[.!?])\s+|\n+/).forEach((x) => { if (x.trim()) parts.push(x.trim().slice(0, 300)); });
    return parts.map((t) => ({ text: t, gap: 600 }));
  };
  function listenTab(set) {
    if (!TTS.supported()) return `<div class="empty"><p>Your browser cannot read aloud. Try Chrome or Edge, or Safari on iPhone.</p></div>`;
    const L = U.listen, vs = TTS.voices(), cur = TTS.pick();
    const hasNotes = !!(set.summary || set.notes.trim());
    const playing = L.playing && L.kind;
    return `<div class="card"><h2>${icon('headphones')} Listen and revise</h2><p class="muted">Great for the taxi, a walk, or when your eyes are tired. Uses your device's own voice, so it is free and works offline.</p>
      <div class="row wrap">${btn('tts-play', 'Read my flashcards', { cls: playing && L.kind === 'cards' ? '' : 'primary', icon: 'play', data: ' data-kind="cards"', disabled: !set.cards.length })}${btn('tts-play', 'Read my notes', { icon: 'play', data: ' data-kind="notes"', disabled: !hasNotes })}
        ${L.playing ? btn('tts-pause', L.paused ? 'Resume' : 'Pause', { icon: L.paused ? 'play' : 'pause' }) + btn('tts-stop', 'Stop', { icon: 'stop' }) : ''}</div>
      <div class="row wrap settings-row"><label class="field inline"><span>Voice</span><select data-bind="S.settings.voice" data-after="save">${vs.length ? vs.map((v) => `<option value="${esc(v.name)}"${cur && v.name === cur.name ? ' selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('') : '<option>Default voice</option>'}</select></label>
        <label class="field inline"><span>Speed ${(+S.settings.rate || 1).toFixed(1)}×</span><input type="range" min="0.7" max="1.5" step="0.1" value="${+S.settings.rate || 1}" data-bind="S.settings.rate" data-after="save"></label></div>
      ${L.playing && L.kind === 'cards' && L.items[L.idx] ? `<div class="now"><small>Now reading card ${L.items[L.idx].card + 1} of ${set.cards.length}</small><p>${esc(L.items[L.idx].text)}</p></div>` : ''}
      ${L.playing && L.kind === 'notes' && L.items[L.idx] ? `<div class="now"><small>Now reading</small><p>${esc(L.items[L.idx].text)}</p></div>` : ''}</div>`;
  }

  // ----- ask the tutor -----
  function compressImage(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const max = 1024;
        let w = img.width, h = img.height;
        if (w > max || h > max) {
          if (w >= h) { h = Math.round(h * max / w); w = max; }
          else { w = Math.round(w * max / h); h = max; }
        }
        const canvas = doc.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve({ mime: 'image/jpeg', base64: dataUrl.split(',')[1], dataUrl, name: (file.name || 'photo').replace(/\.\w+$/, '.jpg') });
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }
  async function loadChatImage(file) {
    if (!file || !/^image\//i.test(file.type || '')) { toast('Please choose or paste an image file (PNG, JPG, WEBP).', 'info'); return; }
    const compressed = await compressImage(file);
    if (compressed) { U.chatImage = compressed; render(); return; }
    const buf = new Uint8Array(await file.arrayBuffer()); let bin = '';
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    const mime = file.type || 'image/jpeg'; const base64 = btoa(bin);
    U.chatImage = { mime, base64, dataUrl: `data:${mime};base64,${base64}`, name: file.name || 'screenshot.png' };
    render();
  }
  function askTab(set, dock) {
    const msgs = set.chat.map((m) => `<div class="msg ${m.role}"><div class="who">${m.role === 'user' ? 'You' : 'Tutor'}</div>${m.hasImage ? '<div class="tiny muted">📷 Image / Past paper attached</div>' : ''}${m.role === 'user' ? `<p>${esc(m.content)}</p>` : md(m.content)}</div>`).join('');
    const chips = ['Explain this simply', 'Test me on this', 'Give me a Your Turn question', 'Summarise in 5 points'];
    const idp = dock ? 'dock' : 'main';
    if (!aiOn()) return `<div class="card chat-off"><h3>${icon('chat')} Ask anything</h3><p class="muted">The tutor is an AI feature. Turn it on in Settings to ask questions or upload past-paper screenshots. Everything else here works without it.</p>${btn('go', 'Set up AI (optional)', { data: ' data-to="#/settings"' })}</div>`;
    const preview = U.chatImage ? `<div class="chat-img-preview"><img src="${U.chatImage.dataUrl}" alt="Attached screenshot"><div><div class="tiny"><b>${esc(U.chatImage.name)}</b></div><button type="button" class="btn ghost tiny" data-act="chat-img-clear">Remove image</button></div></div>` : '';
    const wideBtn = dock ? `<button type="button" class="btn ghost tiny" data-act="ask-wide" title="${U.askWide ? 'Shrink tutor panel' : 'Expand tutor panel'}">${U.askWide ? '⤡ Shrink' : '⤢ Expand'}</button>` : '';
    return `<div class="chat ${dock ? (U.askWide ? 'chat-dock dock-wide' : 'chat-dock') : ''}"><div class="row between"><h3>${icon('chat')} Ask anything</h3>${wideBtn}</div>
      <div class="chat-ctx">Asking about: <b>${esc(set.title)}</b> (${esc(set.subject)})</div>
      <div class="msgs" id="msgs-${idp}">${msgs || `<p class="muted">Ask any CAPS question, or snap a past-paper screenshot for step-by-step help:</p><div class="chips">${chips.map((c) => `<button type="button" class="chipbtn" data-act="chat-chip" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>`}
        ${U.chatBusy ? '<div class="msg assistant"><div class="who">Tutor</div><p class="typing">Thinking…</p></div>' : ''}</div>
      ${preview}
      <form class="chat-form" data-submit="chat"><label class="sr" for="chat-${idp}">Your question</label>
        <input type="file" id="chat-img-file-${idp}" data-file="chat-img" accept="image/*" class="sr">
        <textarea id="chat-${idp}" rows="2" data-bind="chatDraft" placeholder="Ask any CAPS question or paste (Ctrl+V)…">${esc(U.chatDraft)}</textarea>
        <div class="chat-form-actions">
          <button type="button" class="btn chat-attach-btn" data-act="chat-img-pick" data-target="chat-img-file-${idp}" title="Snap or attach a question" aria-label="Snap or attach a question">📷 Snap</button>
          <button class="btn primary" type="submit"${U.chatBusy ? ' disabled' : ''} aria-label="Send">${icon('send')}<span>Send</span></button>
        </div></form>
      <div class="row between" style="margin-top:.5rem;"><p class="tiny muted" style="margin:0;">Check important facts against your textbook.</p>${set.chat.length ? btn('chat-clear-ask', 'Clear chat', { cls: 'ghost tiny' }) : ''}</div></div>`;
  }

  // ----- settings -----
  function settingsView() {
    const st = S.settings, key = MM.getKey();
    const prov = (id, title, desc) => `<label class="prov ${st.provider === id ? 'on' : ''}"><input type="radio" name="prov" value="${id}" data-act-change="provider"${st.provider === id ? ' checked' : ''}><span><b>${title}</b><small>${desc}</small></span></label>`;
    let cfg = '';
    if (st.provider === 'gateway') cfg = `<p class="muted">Connects to your shared Cloudflare Worker (<code>worker/worker.js</code>) so learners need <b>zero API keys</b>.</p>
      <label class="field"><span>Gateway Worker URL</span><input type="text" data-bind="S.settings.baseUrl" data-after="save" value="${esc(st.baseUrl)}" placeholder="https://mzansimatric-gateway.yourname.workers.dev"></label>`;
    if (st.provider === 'gemini') cfg = `<p class="muted">Get a free key at <b>aistudio.google.com</b> (sign in, choose “Get API key”). Paste it below.</p>
      <label class="field"><span>Key</span><input type="password" autocomplete="off" spellcheck="false" id="s-key" value="${esc(key)}" data-key placeholder="Paste your key"></label>
      <label class="field"><span>Model <small>(leave empty to let the app choose)</small></span><input type="text" data-bind="S.settings.model" data-after="save" value="${esc(st.model)}" placeholder="auto"></label>`;
    if (st.provider === 'openai') cfg = `<p class="muted">Works with Groq (<b>console.groq.com</b>), OpenRouter and similar services. Paste the key and press Test; it lists the models you can use.</p>
      <label class="field"><span>Key</span><input type="password" autocomplete="off" spellcheck="false" id="s-key" value="${esc(key)}" data-key placeholder="Paste your key"></label>
      <label class="field"><span>Service address</span><input type="text" data-bind="S.settings.baseUrl" data-after="save" value="${esc(st.baseUrl)}" placeholder="${esc(MM.PROVIDERS.openai.baseUrl)}"></label>
      <label class="field"><span>Model <small>(press Test to see the list)</small></span><input type="text" data-bind="S.settings.model" data-after="save" value="${esc(st.model)}" placeholder="choose a model name"></label>`;
    if (st.provider === 'ollama') cfg = `<p class="muted">Runs on your own computer: no account, no key, nothing leaves your device. Install <b>Ollama</b>, run <code>ollama pull llama3.2</code>, and allow this site with <code>OLLAMA_ORIGINS</code> (see Help).</p>
      <label class="field"><span>Address</span><input type="text" data-bind="S.settings.baseUrl" data-after="save" value="${esc(st.baseUrl)}" placeholder="${esc(MM.PROVIDERS.ollama.baseUrl)}"></label>
      <label class="field"><span>Model</span><input type="text" data-bind="S.settings.model" data-after="save" value="${esc(st.model)}" placeholder="llama3.2"></label>`;
    return `<header class="page-h"><h1>Settings</h1></header>
      <section class="card"><h2>${icon('spark')} AI helper <small class="muted">(optional)</small></h2>
        <div class="banner warn"><b>Please read:</b> Google, Groq and most AI companies only allow people <b>18 or older</b> to make an account and get a key. If you are under 18, ask a parent, guardian or teacher to set it up (and check the service's rules), or just use MzansiMatric without AI, or with Ollama on your own computer. Never type your name, address, ID number or other personal details into an AI service. Free plans can be read by the company's staff and used to improve their products.</div>
        <div class="provs">${prov('none', 'No AI', 'Free, private, works offline. Recommended to start.')}${prov('gateway', 'Shared Gateway', 'Zero learner keys! Uses your Cloudflare Worker.')}${prov('gemini', 'Google Gemini', 'Free tier (18+). Reads photos and PDFs of notes.')}${prov('openai', 'Groq or other', 'Free tiers available (18+).')}${prov('ollama', 'Ollama (my computer)', 'No account. Needs a fairly strong computer.')}</div>
        ${cfg}${st.provider !== 'none' ? `<div class="row wrap">${btn('ai-test', 'Test connection', { icon: 'check' })}${key ? btn('key-forget', 'Forget my key', { icon: 'trash' }) : ''}</div><p class="tiny muted">Your key is saved only in this browser and is only sent to the service you chose. Anyone using this device can see it, so do not use a shared computer.</p>` : ''}</section>
      <section class="card"><h2>Study</h2><div class="row wrap">
        <label class="field inline"><span>Daily goal (cards and questions)</span><input type="number" min="5" max="500" data-bind="S.settings.dailyGoal" data-after="save" value="${st.dailyGoal}"></label>
        <label class="field inline"><span>Exam date <small>(optional)</small></span><input type="date" data-bind="S.settings.examDate" data-after="save" value="${esc(st.examDate)}"></label>
        <label class="field inline"><span>Look</span><select data-bind="S.settings.theme" data-after="theme"><option value="auto"${st.theme === 'auto' ? ' selected' : ''}>Match my device</option><option value="light"${st.theme === 'light' ? ' selected' : ''}>Light</option><option value="dark"${st.theme === 'dark' ? ' selected' : ''}>Dark</option></select></label></div></section>
      <section class="card"><h2>Your data</h2><p class="muted">Everything is saved in this browser only. Make a backup now and then, and before you clear your browser data.</p>
        <div class="row wrap">${btn('backup-download', 'Download backup', { icon: 'download' })}${btn('backup-open', 'Restore a backup', { icon: 'upload' })}${btn('wipe-ask', 'Delete everything', { cls: 'danger', icon: 'trash' })}</div></section>`;
  }

  function helpView() {
    const item = (t, body, open) => `<details class="card acc"${open ? ' open' : ''}><summary>${t}</summary><div>${body}</div></details>`;
    return `<header class="page-h"><h1>Help</h1></header>
      ${item('How MzansiMatric works', '<p>Make a set from your notes (or add a starter set). Study the flashcards: tap <b>Show answer</b>, then <b>Still learning</b> or <b>Knew it</b>. Cards you miss return soon; cards you know return after 2, 7, 14 days and so on. That is <b>spaced repetition</b>, one of the best-proven ways to remember things.</p><p>Quizzes, notes and read-aloud use the same set. <b>Keyboard:</b> Space shows the answer, D = still learning, K = knew it, 1 to 4 pick an answer.</p>', true)}
      ${item('Free for everyone: sharing sets', '<p>One person makes a set (with or without AI) and taps <b>Share</b>. Send the link or code on WhatsApp, or send the file. Everyone else opens it and gets the set for free, with no key and no account. Your progress and chat are never shared.</p>')}
      ${item('Using AI for free (18+, optional)', '<p>You do not need AI. If you are 18 or older, you can get a free key from <b>aistudio.google.com</b> (Gemini) or <b>console.groq.com</b>. Under 18? These services do not allow you to make the account yourself, so ask a parent, guardian or teacher. Free limits change; if you see “free allowance used up”, wait a bit or try tomorrow.</p><p><b>Ollama</b> (no account): install it from ollama.com, run <code>ollama pull llama3.2</code>, then start it with the setting <code>OLLAMA_ORIGINS=*</code> so this website may talk to it.</p>')}
      ${item('Is it accurate?', '<p>Starter sets were written for this app from the CAPS wording, but <b>please check them against your textbook and your teacher\'s notes</b>. AI can be wrong too. Use memos from the Department of Basic Education past papers for final checks. MzansiMatric is not part of, or endorsed by, the DBE.</p>')}
      ${item('Privacy', '<p>No accounts, no ads, no tracking. Your sets are saved only in this browser. If you turn AI on, the text you ask about is sent to the AI company you chose, and nowhere else.</p>')}
      ${item('Feeling overwhelmed? You are not alone', '<p>Matric is heavy. If the pressure feels like too much, talk to someone you trust. These South African lines are free and open 24 hours:</p><ul><li><b>SADAG</b> mental health line: <a href="tel:0800567567">0800 567 567</a></li><li><b>Childline</b> (for children and teens): <a href="tel:116">116</a></li><li><b>Lifeline</b>: <a href="tel:0861322322">0861 322 322</a></li></ul>', true)}`;
  }

  function modalHtml() {
    const m = U.modal; if (!m) return '';
    let inner = '';
    if (m.type === 'confirm') inner = `<h2>${esc(m.title)}</h2><p>${esc(m.text)}</p><div class="row end">${btn('modal-close', 'Cancel')}<button type="button" class="btn danger" data-act="${m.act}"${m.data || ''}>${esc(m.label)}</button></div>`;
    if (m.type === 'card') {
      const c = m.card || { front: '', back: '', hint: '' };
      inner = `<h2>${m.card ? 'Edit card' : 'Add a card'}</h2><form data-submit="card-save"><label class="field"><span>Front (question or term)</span><textarea id="m-front" rows="2" maxlength="700" required>${esc(c.front)}</textarea></label>
        <label class="field"><span>Back (answer)</span><textarea id="m-back" rows="3" maxlength="1500" required>${esc(c.back)}</textarea></label><label class="field"><span>Hint <small>(optional)</small></span><input id="m-hint" type="text" maxlength="300" value="${esc(c.hint)}"></label>
        <div class="row between"><div>${m.card ? btn('card-delete', 'Delete', { cls: 'danger', icon: 'trash' }) : ''}</div><div class="row">${btn('modal-close', 'Cancel')}<button class="btn primary" type="submit">Save</button></div></div></form>`;
    }
    if (m.type === 'rename') inner = `<h2>Edit set</h2><form data-submit="rename-save"><label class="field"><span>Name</span><input id="m-title" type="text" maxlength="120" value="${esc(m.title)}"></label>
      <label class="field"><span>Subject</span><select id="m-subject">${MM.SUBJECTS.map((s) => `<option${s === m.subject ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
      <div class="row between">${btn('delete-ask', 'Delete set', { cls: 'danger', icon: 'trash' })}<div class="row">${btn('modal-close', 'Cancel')}<button class="btn primary" type="submit">Save</button></div></div></form>`;
    if (m.type === 'share') inner = `<h2>Share “${esc(m.title)}”</h2><p class="muted">Anyone with this link or code gets a copy of the cards, questions and notes. Your progress and chat are not included.</p>
      <label class="field"><span>Share code</span><textarea id="m-code" rows="4" readonly>${esc(m.code)}</textarea></label>${m.code.length > 6000 ? '<p class="tiny muted">This set is large. Sending it as a file may work better than a link.</p>' : ''}
      <div class="row wrap">${btn('copy-link', 'Copy link', { cls: 'primary', icon: 'share' })}${btn('copy-code', 'Copy code')}${btn('file-export', 'Download file', { icon: 'download' })}</div><div class="row end">${btn('modal-close', 'Done')}</div>`;
    if (m.type === 'import') inner = `<h2>Import a set</h2><p class="muted">Paste a share code or link, or choose a file you were sent.</p><label class="field"><span>Share code or link</span><textarea id="m-import" rows="4" placeholder="MM1.…"></textarea></label>
      <div class="row wrap">${btn('import-code', 'Import code', { cls: 'primary' })}${btn('import-file', 'Choose a file', { icon: 'upload' })}</div><div class="row end">${btn('modal-close', 'Cancel')}</div>`;
    if (m.type === 'preview') inner = `<h2>Add this set?</h2><p><b>${esc(m.set.title)}</b></p><p class="muted">${esc(m.set.subject)} · ${m.set.cards.length} cards · ${m.set.questions.length} questions</p><p class="tiny muted">Only add sets from people you trust, and check the content against your textbook.</p>
      <div class="row end">${btn('modal-close', 'No thanks')}${btn('preview-add', 'Add to my library', { cls: 'primary' })}</div>`;
    return `<div class="scrim" data-act="modal-scrim"><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(m.type)}" id="modal" tabindex="-1">${inner}</div></div>`;
  }

  // ---------- rendering ----------
  function applyTheme() { const t = S.settings.theme; if (t === 'light' || t === 'dark') doc.documentElement.dataset.theme = t; else delete doc.documentElement.dataset.theme; }
  function render() {
    const keepScroll = g.scrollY;
    root.innerHTML = shell(); applyTheme(); paintToast();
    if (U.focus) { const el = doc.getElementById(U.focus); if (el) el.focus({ preventScroll: true }); U.focus = null; }
    const msgs = root.querySelectorAll('.msgs'); msgs.forEach((m) => { m.scrollTop = m.scrollHeight; });
    if (g.scrollY !== keepScroll) g.scrollTo(0, keepScroll);
  }

  // ---------- actions ----------
  const dl = (name, text, type) => { const a = doc.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'application/json' })); a.download = name; doc.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  const copy = async (text, ok) => { try { await g.navigator.clipboard.writeText(text); toast(ok, 'good'); } catch (e) { const t = doc.getElementById('m-code'); if (t) { t.select(); toast('Press Ctrl+C (or hold and copy) to copy.', 'info'); } } };
  const addSet = (set) => { S.sets.unshift(set); save(); return set; };
  const startFlash = (set, mode) => {
    const queue = MM.buildQueue(set.cards, mode).map((c) => c.id);
    if (!queue.length) { toast('Nothing to study in that mode right now.', 'info'); return; }
    U.fc = { setId: set.id, queue, i: 0, flipped: false, hint: false, known: 0, again: 0, requeued: {} }; U.explain = null; U.focus = 'btn-flip'; render();
  };
  const rate = (knew) => {
    const f = U.fc, set = findSet(f.setId); if (!f || !set) return;
    const card = set.cards.find((c) => c.id === f.queue[f.i]); if (!card) return;
    MM.review(card, knew); MM.bump(S, 'cards'); set.updated = Date.now();
    if (knew) f.known++; else { f.again++; if ((f.requeued[card.id] = (f.requeued[card.id] || 0) + 1) <= 2) f.queue.push(card.id); }
    f.i++; f.flipped = false; f.hint = false; U.explain = null; if (f.i >= f.queue.length) f.done = true;
    save(); U.focus = f.done ? null : 'btn-flip'; render();
  };
  const startQuiz = (set, src) => {
    const items = src === 'quick' ? MM.quickQuiz(set.cards, 8) : MM.shuffle(set.questions).slice(0, 20);
    if (!items.length) { toast('Not enough material for a quiz yet.', 'info'); return; }
    U.qz = { setId: set.id, items, i: 0, result: null, score: 0, max: 0, missed: [], draft: '', done: false, src }; render();
  };
  const registerAnswer = (set, item, score) => {
    const q = U.qz, ok = score >= Math.ceil(item.marks * 0.6);
    q.score += score; q.max += item.marks; if (!ok) q.missed.push(item);
    const target = item.fromCard ? set.cards.find((c) => c.id === item.fromCard) : set.questions.find((x) => x.id === item.id);
    if (target) MM.review(target, ok);
    MM.bump(S, 'questions'); set.updated = Date.now(); save();
  };

  const A = {
    go: (el) => go(el.dataset.to),
    'math-start': () => { U.mathDrill = { topic: 'all', prob: MM.MathGen.generate('all'), input: '', checked: false, ok: false, showHint: false }; render(); },
    'math-end': () => { U.mathDrill = null; render(); },
    'math-hint': () => { if (U.mathDrill) { U.mathDrill.showHint = true; render(); } },
    'math-check': () => {
      const m = U.mathDrill; if (!m) return;
      if (!String(m.input || '').trim()) { toast('Type your answer first.', 'info'); return; }
      m.ok = m.prob.check(m.input); m.checked = true;
      if (m.ok) MM.bump(S, 'questions');
      save(); render();
    },
    'math-next': () => {
      const t = U.mathDrill ? U.mathDrill.topic : 'all';
      U.mathDrill = { topic: t, prob: MM.MathGen.generate(t), input: '', checked: false, ok: false, showHint: false };
      render();
    },
    'timer-toggle': () => { U.timerPaused = !U.timerPaused; render(); },
    'starter-filter': (el) => { U.starterFilter = el.dataset.sub || 'All'; render(); },
    'welcome-close': () => { S.settings.welcomed = true; save(); render(); },
    'welcome-start': () => { S.settings.welcomed = true; const s = MM.STARTERS[0]; if (!S.sets.some((x) => x.title === s.title)) addSet(MM.sanitizeSet(s)); save(); go('#/set/' + S.sets.find((x) => x.title === s.title).id + '/cards'); },
    'add-starter': (el) => { const s = MM.STARTERS.find((x) => x.title === el.dataset.title); if (s) { addSet(MM.sanitizeSet(s)); toast('Added. Happy studying!', 'good'); render(); } },
    'file-remove': (el) => { U.draft.files.splice(+el.dataset.i, 1); render(); },
    'fc-start': (el) => startFlash(findSet(el.dataset.id), el.dataset.mode),
    'fc-end': () => { U.fc = null; U.explain = null; render(); },
    'fc-flip': () => { if (U.fc) { U.fc.flipped = true; U.focus = 'btn-knew'; render(); } },
    'fc-hint': () => { U.fc.hint = true; render(); },
    'fc-rate': (el) => rate(el.dataset.knew === '1'),
    'fc-explain': async () => {
      const set = findSet(U.fc.setId), card = set.cards.find((c) => c.id === U.fc.queue[U.fc.i]);
      const text = await work('Finding a simple way to explain it…', () => MM.AI.text(MM.Prompts.simple(set.subject, card.front, card.back, set.notes)));
      if (text) { U.explain = { cardId: card.id, text }; render(); }
    },
    'card-add': (el) => openModal({ type: 'card', setId: el.dataset.id }),
    'card-edit': (el) => { const set = findSet(el.dataset.id); openModal({ type: 'card', setId: set.id, card: set.cards.find((c) => c.id === el.dataset.cid) }); },
    'card-delete': () => { const set = findSet(U.modal.setId); set.cards = set.cards.filter((c) => c.id !== U.modal.card.id); U.fc = null; save(); closeModal(); toast('Card deleted.', 'info'); },
    'ai-cards': (el) => runAI(findSet(el.dataset.id || U.route.id), 'cards'),
    'ai-quiz': () => runAI(findSet(U.route.id), 'quiz'),
    'ai-summary': (el) => runAI(findSet(el.dataset.id), 'summary'),
    'qz-start': (el) => startQuiz(findSet(U.route.id), el.dataset.src),
    'qz-end': () => { U.qz = null; render(); },
    'qz-retry': () => { const set = findSet(U.route.id), q = U.qz; const items = MM.shuffle(q.missed); U.qz = { setId: set.id, items, i: 0, result: null, score: 0, max: 0, missed: [], draft: '', done: false, src: q.src }; render(); },
    'qz-pick': (el) => {
      const q = U.qz; if (!q || q.result) return; const set = findSet(q.setId), item = q.items[q.i], i = +el.dataset.i, correct = i === item.answer;
      q.result = { picked: i, correct }; registerAnswer(set, item, correct ? item.marks : 0); U.focus = 'btn-next'; render();
    },
    'qz-reveal': () => { U.qz.result = { revealed: true, score: null }; render(); },
    'qz-self': (el) => {
      const q = U.qz, set = findSet(q.setId), item = q.items[q.i];
      const score = el.dataset.v === 'full' ? item.marks : el.dataset.v === 'part' ? Math.max(1, Math.floor(item.marks / 2)) : 0;
      q.result = { revealed: true, score }; registerAnswer(set, item, score); U.focus = 'btn-next'; render();
    },
    'qz-check': async () => {
      const q = U.qz, set = findSet(q.setId), item = q.items[q.i];
      if (q.draft.trim().length < 2) { toast('Write your answer first.', 'info'); return; }
      const out = await work('Marking your answer…', () => MM.AI.json(MM.Prompts.grade(set.subject, item, q.draft)));
      if (!out) return;
      const score = Math.max(0, Math.min(item.marks, Math.round(+out.score || 0)));
      q.result = { revealed: true, score, verdict: String(out.verdict || ''), breakdown: Array.isArray(out.mark_breakdown) ? out.mark_breakdown.map(String).slice(0, 10) : [], tip: String(out.how_to_get_full_marks || '') };
      registerAnswer(set, item, score); U.focus = 'btn-next'; render();
    },
    'qz-next': () => { const q = U.qz; q.i++; q.result = null; q.draft = ''; if (q.i >= q.items.length) q.done = true; render(); },
    'notes-edit': (el) => { U.editNotes = true; U.notesDraft = findSet(el.dataset.id).notes; U.focus = 'notes-edit'; render(); },
    'notes-cancel': () => { U.editNotes = false; render(); },
    'notes-save': (el) => { const set = findSet(el.dataset.id); set.notes = MM.str(U.notesDraft, 80000); set.updated = Date.now(); U.editNotes = false; save(); toast('Notes saved.', 'good'); render(); },
    'tts-play': (el) => { const set = findSet(U.route.id); TTS.play(el.dataset.kind === 'cards' ? set.cards.flatMap((c, i) => [{ text: c.front, gap: 1400, card: i }, { text: c.back, gap: 2200, card: i }]) : notesSpeech(set), el.dataset.kind); },
    'tts-pause': () => { const L = U.listen; if (L.paused) g.speechSynthesis.resume(); else g.speechSynthesis.pause(); L.paused = !L.paused; render(); },
    'tts-stop': () => { TTS.stop(); render(); },
    'ask-open': () => { U.askSheet = true; render(); },
    'ask-wide': () => { U.askWide = !U.askWide; render(); },
    'ask-close': (el, ev) => { if (!ev || ev.target === el || el.dataset.act === 'ask-close') { U.askSheet = false; render(); } },
    'chat-chip': (el) => sendChat(el.dataset.q),
    'chat-img-pick': (el) => { const inp = doc.getElementById(el.dataset.target); if (inp) { inp.value = ''; inp.click(); } },
    'chat-img-clear': () => { U.chatImage = null; render(); },
    'chat-clear-ask': () => confirmModal('Clear tutor chat?', 'This removes your conversation history for this set.', 'chat-clear', '', 'Clear chat'),
    'chat-clear': () => { findSet(U.route.id).chat = []; U.chatImage = null; U.modal = null; save(); render(); },
    'share-open': async (el) => { const set = findSet(el.dataset.id); const code = await MM.encodeShare(set); openModal({ type: 'share', title: set.title, code, setId: set.id }); },
    'copy-link': () => copy(g.location.origin + g.location.pathname + '#import=' + U.modal.code, 'Link copied. Paste it into WhatsApp.'),
    'copy-code': () => copy(U.modal.code, 'Code copied.'),
    'file-export': () => { const set = findSet(U.modal.setId); dl(set.title.replace(/[^\w]+/g, '-').slice(0, 40) + '.mmset.json', JSON.stringify(MM.exportSet(set))); },
    'import-open': () => openModal({ type: 'import' }),
    'import-code': async () => { try { const set = await MM.decodeShare(doc.getElementById('m-import').value); openModal({ type: 'preview', set }); } catch (e) { toast(e.message, 'bad'); } },
    'import-file': () => { const i = doc.getElementById('hidden-file'); i.dataset.kind = 'set'; i.value = ''; i.click(); },
    'preview-add': () => { const set = addSet(U.modal.set); U.modal = null; toast('Set added to your library.', 'good'); go('#/set/' + set.id + '/cards'); },
    'rename-open': (el) => { const s = findSet(el.dataset.id); openModal({ type: 'rename', setId: s.id, title: s.title, subject: s.subject }); },
    'delete-ask': () => confirmModal('Delete this set?', 'This removes the set and your progress on it. It cannot be undone.', 'delete-do', ` data-id="${U.modal.setId}"`, 'Delete set'),
    'delete-do': (el) => { S.sets = S.sets.filter((s) => s.id !== el.dataset.id); U.fc = U.qz = null; save(); U.modal = null; toast('Set deleted.', 'info'); go('#/'); },
    'modal-close': closeModal,
    'modal-scrim': (el, ev) => { if (ev.target === el) closeModal(); },
    'ai-test': async () => { const msg = await work('Testing the connection…', () => MM.AI.test()); if (msg) toast(msg, 'good'); },
    'key-forget': () => { MM.setKey(''); toast('Key removed from this device.', 'info'); render(); },
    'backup-download': () => dl('mzansimatric-backup-' + MM.dayKey() + '.json', JSON.stringify({ mm: 1, kind: 'backup', sets: S.sets, stats: S.stats, settings: Object.assign({}, S.settings) })),
    'backup-open': () => { const i = doc.getElementById('hidden-file'); i.dataset.kind = 'backup'; i.value = ''; i.click(); },
    'wipe-ask': () => confirmModal('Delete everything?', 'All your sets, progress, settings and your AI key will be removed from this device. Download a backup first if you might want them back.', 'wipe-do', '', 'Delete everything'),
    'wipe-do': () => { MM.wipeAll(); Object.assign(S, MM.defaults()); U.fc = U.qz = null; U.modal = null; toast('Everything was deleted.', 'info'); go('#/'); },
  };

  function offlineTutorReply(set, question) {
    const q = String(question || '').toLowerCase();
    if (/^(hi|hey|hello|sawubona|dumelang|molo)\b/i.test(q.trim())) {
      return `Sawubona! 👋 I'm ready to help you with **${set.title}** (${set.subject}) or any other Matric topic.\n\n- Ask me any question (e.g. *"What is a cold front?"*, *"How do I remove 15% VAT?"*, or *"Explain B-BBEE"*).\n- Note: Cloud AI is currently busy/unavailable, so I'm running in **⚡ Instant Offline CAPS Mode** using your notes and built-in CAPS guides.`;
    }
    const words = q.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3 && !['what', 'how', 'why', 'when', 'where', 'explain', 'simple', 'words', 'the', 'and', 'for', 'with', 'about', 'mean', 'does'].includes(w));
    const hits = [];
    const pool = [set].concat((MM.STARTERS || []).filter((x) => x.title !== set.title));
    for (const s of pool) {
      for (const c of (s.cards || [])) {
        const hay = (c.front + ' ' + c.back).toLowerCase();
        const score = words.reduce((a, w) => a + (hay.includes(w) ? 1 : 0), 0);
        if (score > 0) hits.push({ score: score + (s === set ? 2 : 0), text: `**${c.front}**\n${c.back}${c.hint ? ` _(Hint: ${c.hint})_` : ''}` });
      }
      if (s.summary && s.summary.key_definitions) {
        for (const d of s.summary.key_definitions) {
          const hay = (d.term + ' ' + d.definition).toLowerCase();
          const score = words.reduce((a, w) => a + (hay.includes(w) ? 1 : 0), 0);
          if (score > 0) hits.push({ score: score + (s === set ? 2 : 0), text: `**${d.term}:** ${d.definition}` });
        }
      }
      if (hits.length < 3 && s.notes) {
        for (const sent of String(s.notes).split(/(?<=[.!?])\s+|\n+/)) {
          const low = sent.toLowerCase();
          const score = words.reduce((a, w) => a + (low.includes(w) ? 1 : 0), 0);
          if (score > 0 && sent.trim().length > 20) hits.push({ score, text: sent.trim().slice(0, 320) });
        }
      }
    }
    hits.sort((a, b) => b.score - a.score);
    if (hits.length) {
      const top = []; const seen = new Set();
      for (const h of hits) { if (!seen.has(h.text)) { seen.add(h.text); top.push(h.text); } if (top.length >= 3) break; }
      return `⚡ **Instant Offline CAPS Answer** _(Cloud AI is slow/busy right now)_:\n\n${top.map((t) => '- ' + t).join('\n\n')}\n\n**Your Turn:** Try explaining this in one sentence in your own words, or ask a follow-up!`;
    }
    return '';
  }

  async function sendChat(question) {
    const set = findSet(U.route.id); question = String(question || '').trim();
    const img = U.chatImage;
    if (!set || (!question && !img) || U.chatBusy) return;
    const askText = question || 'Please read this past paper / screenshot and guide me step-by-step using South African CAPS methods, then give me a practice question to check if I understand.';
    set.chat.push({ role: 'user', content: askText.slice(0, 2000), hasImage: !!img });
    U.chatDraft = ''; U.chatImage = null; U.chatBusy = true; render();
    try {
      const opts = img ? { image: { mime: img.mime, base64: img.base64 } } : undefined;
      const text = await MM.AI.text(MM.Prompts.tutor(set.subject, set.title, sourceText(set), set.chat.slice(0, -1), askText), opts);
      set.chat.push({ role: 'assistant', content: text });
    } catch (e) {
      const local = !img ? offlineTutorReply(set, askText) : '';
      set.chat.push({ role: 'assistant', content: local || ('⚠ ' + (e.message || 'Something went wrong.')) });
    }
    set.chat = set.chat.slice(-40); U.chatBusy = false; save(); render();
  }

  async function createSet() {
    const d = U.draft; let notes = d.notes.trim();
    const cards = MM.parseBulkCards(d.bulk);
    let warn = [];
    if (d.files.length) {
      const r = await work('Reading your files…', () => readFiles(d.files, d.subject));
      if (r) { notes = (notes + '\n\n' + r.text).trim(); warn = r.warn; }
    }
    if (!notes && !cards.length) { toast('Add some notes, a file, or a few flashcards first.', 'info'); render(); return; }
    const set = addSet(MM.makeSet({ title: d.title.trim() || (notes.split(/\n/)[0] || 'My set').slice(0, 60), subject: d.subject, notes, cards, source: 'manual' }));
    S.settings.lastSubject = d.subject; save();
    const jobs = aiOn() && notes.length >= 40 ? ['cards', 'quiz', 'summary'].filter((k) => d.ai[k]) : [];
    const failed = [];
    for (const k of jobs) {
      await work(`The AI is working (${jobs.indexOf(k) + 1} of ${jobs.length})…`, async () => { try { await aiGenerate(set, k); } catch (e) { failed.push(e.message); } });
    }
    set.updated = Date.now(); save();
    U.draft = Object.assign({}, U.draft, { title: '', notes: '', bulk: '', files: [] });
    if (failed.length) toast(failed[0] + ' Your set was still saved.', 'bad'); else if (warn.length) toast(warn[0], 'info'); else toast('Set created.', 'good');
    go('#/set/' + set.id + '/' + (set.cards.length ? 'cards' : 'notes'));
  }

  // ---------- events ----------
  const setPath = (path, value) => {
    const parts = path.split('.'); let o = parts[0] === 'S' ? S : parts[0] === 'draft' ? U : U; if (parts[0] === 'S') parts.shift();
    for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
    const k = parts[parts.length - 1]; o[k] = (typeof o[k] === 'number' ? (+value || 0) : (typeof o[k] === 'boolean' ? !!value : value));
  };
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const fn = A[el.dataset.act]; if (fn) { if (el.dataset.act !== 'modal-scrim') e.preventDefault(); fn(el, e); }
  });
  root.addEventListener('input', (e) => {
    const el = e.target; if (el.dataset.bind && el.type !== 'checkbox' && el.tagName !== 'SELECT' && el.type !== 'range' && el.type !== 'date') setPath(el.dataset.bind, el.value);
    if (el.dataset.key !== undefined) MM.setKey(el.value.trim());
  });
  doc.addEventListener('change', async (e) => {
    const el = e.target;
    if (el.dataset.bind) {
      setPath(el.dataset.bind, el.type === 'checkbox' ? el.checked : el.value);
      if (el.dataset.after === 'save') { save(); if (el.dataset.bind === 'S.settings.rate') render(); }
      if (el.dataset.after === 'theme') { save(); applyTheme(); }
      if (el.dataset.bind === 'S.settings.model' || el.dataset.bind === 'S.settings.baseUrl') MM.AI.resetDiscovery();
    }
    if (el.dataset.actChange === 'math-topic') {
      U.mathDrill = { topic: el.value, prob: MM.MathGen.generate(el.value), input: '', checked: false, ok: false, showHint: false };
      render();
    }
    if (el.dataset.actChange === 'provider') {
      S.settings.provider = el.value; S.settings.model = ''; if (el.value === 'ollama') S.settings.baseUrl = MM.PROVIDERS.ollama.baseUrl; else if (el.value === 'openai') S.settings.baseUrl = MM.PROVIDERS.openai.baseUrl; else S.settings.baseUrl = '';
      MM.AI.resetDiscovery(); save(); render();
    }
    if (el.dataset.file === 'draft') { U.draft.files = U.draft.files.concat(Array.from(el.files)).slice(0, 6); render(); }
    if (el.dataset.file === 'chat-img' && el.files[0]) { await loadChatImage(el.files[0]); }
    if (el.id === 'hidden-file' && el.files[0]) {
      const kind = el.dataset.kind; const file = el.files[0];
      try {
        const obj = JSON.parse(await file.text());
        if (kind === 'backup') {
          if (obj.mm !== 1 || obj.kind !== 'backup' || !Array.isArray(obj.sets)) throw new Error('That is not a MzansiMatric backup file.');
          const have = new Set(S.sets.map((s) => s.id)); let n = 0;
          obj.sets.forEach((raw) => { try { const s = MM.sanitizeSet({ mm: 1, kind: 'set', title: raw.title, subject: raw.subject, notes: raw.notes, summary: raw.summary, cards: raw.cards, questions: raw.questions }); if (!have.has(raw.id)) { S.sets.push(s); n++; } } catch (x) { /* skip bad set */ } });
          save(); toast(`Restored ${n} set${n === 1 ? '' : 's'}. Progress is not included in imports; it starts fresh.`, 'good'); render();
        } else { openModal({ type: 'preview', set: MM.sanitizeSet(obj) }); }
      } catch (x) { toast(x.message || 'That file could not be read.', 'bad'); }
    }
  });
  root.addEventListener('submit', (e) => {
    const f = e.target; const kind = f.dataset.submit; if (!kind) return; e.preventDefault();
    if (kind === 'create') createSet();
    if (kind === 'chat') sendChat(U.chatDraft);
    if (kind === 'card-save') {
      const set = findSet(U.modal.setId), front = MM.str(doc.getElementById('m-front').value, 700), back = MM.str(doc.getElementById('m-back').value, 1500), hint = MM.str(doc.getElementById('m-hint').value, 300);
      if (!front || !back) { toast('Both the front and the back need some text.', 'info'); return; }
      if (U.modal.card) Object.assign(U.modal.card, { front, back, hint }); else set.cards.push(Object.assign(MM.newItem(), { id: MM.uid(), front, back, hint }));
      set.updated = Date.now(); U.fc = null; save(); closeModal();
    }
    if (kind === 'rename-save') { const s = findSet(U.modal.setId); s.title = MM.str(doc.getElementById('m-title').value, 120) || s.title; s.subject = doc.getElementById('m-subject').value; s.updated = Date.now(); save(); closeModal(); }
  });
  root.addEventListener('keydown', (e) => {   // Enter sends a chat message; Shift+Enter makes a new line
    if (e.key === 'Enter' && !e.shiftKey && e.target.dataset && e.target.dataset.bind === 'chatDraft') { e.preventDefault(); sendChat(U.chatDraft); }
  });
  root.addEventListener('paste', (e) => {
    if (!e.target.dataset || e.target.dataset.bind !== 'chatDraft' || !e.clipboardData) return;
    const item = Array.from(e.clipboardData.items || []).find((it) => it.type && it.type.startsWith('image/'));
    if (item) { e.preventDefault(); loadChatImage(item.getAsFile()); }
  });
  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && U.modal) { closeModal(); return; }
    const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
    if (typing || U.modal || e.ctrlKey || e.metaKey || e.altKey || U.route.name !== 'set') return;
    const k = e.key.toLowerCase();
    if (U.route.tab === 'cards' && U.fc && !U.fc.done) {
      if (k === ' ' || k === 'enter') { if (!(t && t.tagName === 'BUTTON')) { e.preventDefault(); if (!U.fc.flipped) A['fc-flip'](); } }
      else if (k === 'd') rate(false); else if (k === 'k') rate(true);
    } else if (U.route.tab === 'quiz' && U.qz && !U.qz.done) {
      const item = U.qz.items[U.qz.i];
      if (!U.qz.result && /^[1-6]$/.test(k) && item.type !== 'written' && +k <= item.options.length) A['qz-pick']({ dataset: { i: String(+k - 1) } });
      else if (k === 'enter' && U.qz.result && (item.type !== 'written' || U.qz.result.score != null) && !(t && t.tagName === 'BUTTON')) A['qz-next']();
    }
  });
  let resizingDock = false;
  root.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.id === 'dock-resizer') { resizingDock = true; e.preventDefault(); }
  });
  g.addEventListener('pointermove', (e) => {
    if (!resizingDock) return;
    const split = root.querySelector('.split'); if (!split) return;
    const rect = split.getBoundingClientRect();
    const w = Math.round(Math.max(300, Math.min(780, rect.right - e.clientX - 8)));
    S.settings.dockWidth = w;
    split.style.setProperty('--dock-w', w + 'px');
  });
  g.addEventListener('pointerup', () => {
    if (resizingDock) { resizingDock = false; save(); }
  });
  g.addEventListener('hashchange', () => {
    const prev = U.route; U.route = parseHash();
    if (prev.name !== 'set' || U.route.name !== 'set' || prev.id !== U.route.id) { U.fc = U.qz = null; U.explain = null; U.editNotes = false; }
    if (!(U.route.name === 'set' && U.route.tab === 'listen')) TTS.stop();
    render(); g.scrollTo(0, 0);
  });
  g.addEventListener('beforeunload', () => MM.save(S));
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) MM.save(S); });
  if (g.speechSynthesis) g.speechSynthesis.addEventListener && g.speechSynthesis.addEventListener('voiceschanged', () => { if (U.route.name === 'set' && U.route.tab === 'listen') render(); });

  // ---------- start ----------
  async function boot() {
    U.route = parseHash(); render();
    if (MM.totalSeconds(S) > 0) {
      toast(`⏱️ Welcome back! Total time studied: ${MM.formatDuration(MM.totalSeconds(S))}`, 'info');
    }
    setInterval(() => {
      if (doc.hidden || U.timerPaused) return;
      U.sessionSec++;
      MM.bumpTime(S, 1);
      const newly = MM.checkAchievements(S);
      if (newly.length) toast(`🏆 Achievement unlocked: ${newly[0].icon} ${newly[0].title}!`, 'good');
      if (U.sessionSec % 10 === 0) MM.saveSoon(S);
      const clk = doc.getElementById('study-timer-clock');
      const meta = doc.getElementById('study-timer-meta');
      if (clk) clk.textContent = MM.formatClock(U.sessionSec);
      if (meta) meta.textContent = `Today: ${MM.formatDuration(MM.todaySeconds(S))} · Total: ${MM.formatDuration(MM.totalSeconds(S))}`;
    }, 1000);
    const m = (g.location.hash || '').match(/^#import=(.+)$/);
    if (m) {
      try { const set = await MM.decodeShare(m[1]); g.history.replaceState(null, '', g.location.pathname); U.route = { name: 'home' }; openModal({ type: 'preview', set }); }
      catch (e) { g.history.replaceState(null, '', g.location.pathname); U.route = { name: 'home' }; render(); toast(e.message, 'bad'); }
    }
    if ('serviceWorker' in g.navigator && /^https?:/.test(g.location.protocol)) g.navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  MM.ui = { U, render, go, A };   // exposed for tests
  boot();
})(window);
