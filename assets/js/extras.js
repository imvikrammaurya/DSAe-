// Extra study tools that the big DSA sites don't have, built for one goal:
// make concepts stick and stop you from quitting.
//  - Today's queue: the site decides what to do today, so you just start.
//  - Recall deck: spaced-repetition flashcards of YOUR "the trick was…" notes.
//  - Pattern quiz: train the skill people say they lack most, spotting the pattern.
//  - Interview mode: a timer + the 7 "how to start" steps, like a real round.
//  - Focus timer: counts your study minutes against the 45 to 60 minute goal.
//  - Weak spots: topics where you needed help most, with what to revisit first.
import { esc, inline } from './md.js';
import * as S from './store.js';

let D = null; let H = null; // data + helpers from app.js
export function initExtras(data, helpers) { D = data; H = helpers; restoreFocus(); }

const today = () => new Date().toLocaleDateString('en-CA');
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const st = (n) => S.getState().problems[n] || {};
const doneToday = (n) => { const p = st(n); return p.last_solved_at && new Date(p.last_solved_at).toLocaleDateString('en-CA') === today(); };
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const topicBy = (n) => D.topics.find((t) => t.n === Number(n));

// ---------------- Today's queue ----------------
function targetCount(stage) {
  const m = String(stage.dailyTarget).match(/(\d)\s*to\s*(\d)/) || String(stage.dailyTarget).match(/(\d)\s+(?:Easy|Medium|Hard)/);
  const lo = m ? Number(m[1]) : 2; const hi = m && m[2] ? Number(m[2]) : lo;
  const wk = [0, 6].includes(new Date().getDay());
  return Math.max(1, wk ? hi : lo);
}
export function todaysQueue() {
  const t = H.currentTopic(); const stage = D.stages.find((s) => s.n === t.stage);
  const items = [];
  for (const d of S.dueToday().slice(0, 3)) items.push({ num: d.num, why: `Day ${d.day} re-solve` });
  const recap = D.recaps.find((r) => r.before === t.n);
  const tp = H.topicProgress(t);
  if (recap && tp.done === 0) for (const n of recap.problems) if (!items.some((x) => x.num === n)) items.push({ num: n, why: 'Quick recap: redo' });
  const fresh = [...(t.lists.main || []), ...(t.lists.core || [])].filter((n) => (st(n).status || 'todo') === 'todo' || doneToday(n));
  for (const n of fresh.slice(0, targetCount(stage))) if (!items.some((x) => x.num === n)) items.push({ num: n, why: `New: topic ${t.n}` });
  const prev = topicBy(t.n - 1);
  const rev = (prev?.lists.review || []).find((n) => (st(n).status || 'todo') === 'todo' || doneToday(n));
  if (rev && !items.some((x) => x.num === rev)) items.push({ num: rev, why: `Mixed review (topic ${prev.n})` });
  return { t, stage, items };
}
export function queueCard() {
  const { t, stage, items } = todaysQueue();
  const done = items.filter((x) => doneToday(x.num)).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;
  return `<section class="card paper queue-card">
    <div class="queue-head"><div><h2>Today's queue <span class="muted">no thinking needed, just start at the top</span></h2>
      <p class="small muted">Picked from your re-solves, the topic ${t.n} list and its review set. Target for Stage ${stage.n}: ${inline(stage.dailyTarget)}</p></div>
      <div class="ring" style="--p:${pct}"><b>${done}/${items.length}</b><span>done</span></div></div>
    ${items.length ? `<ul class="plist">${items.map((x) => H.problemRow(x.num, { topic: t.n, extra: `<span class="badge why">${esc(x.why)}</span>${doneToday(x.num) ? '<span class="badge ok">done today ✓</span>' : ''}` })).join('')}</ul>` : '<p>Nothing queued. Open the topic and mark it done, then the next topic fills the queue.</p>'}
    ${done === items.length && items.length ? '<p class="note green-note">🎉 Queue cleared! That is a full study day. Write "the trick was…" for each one, or do a few recall cards.</p>' : ''}
  </section>`;
}
export function extraHomeCards() {
  const solvedEasy = Object.values(D.problems).filter((p) => p.diff === 'E' && ['solved', 'stuck'].includes(st(p.num).status));
  const pick = solvedEasy.length ? solvedEasy[new Date().getDate() % solvedEasy.length] : Object.values(D.problems).find((p) => p.diff === 'E' && p.topic === 1);
  const sunday = new Date().getDay() === 0;
  let sundayHtml = '';
  if (sunday) {
    const cur = H.currentTopic(); const back = D.stages.find((s) => s.n === Math.max(0, cur.stage - 2));
    const set = back.topics.flatMap((n) => topicBy(n).lists.review || []).slice(0, 2);
    sundayHtml = set.length ? `<div class="note yellow"><b>Sunday review:</b> 2 problems from Stage ${back.n} (${esc(back.title)}): ${set.map((n) => `<a href="#/problem/${n}">${esc(D.problems[n].name)}</a>`).join(' and ')}.</div>` : '';
  }
  const due = recallDue().length;
  return `${sundayHtml}
  <div class="grid3">
    <a class="tool-card yellow" href="#/recall"><b>🧠 Recall deck</b><span>${due ? `${due} card${due > 1 ? 's' : ''} due` : 'nothing due'}: remember your tricks before you forget them</span></a>
    <a class="tool-card pink" href="#/quiz"><b>🎯 Pattern quiz</b><span>10 quick questions: which pattern fits?</span></a>
    <a class="tool-card blue" href="#/visualize"><b>🎬 See it move</b><span>step-by-step animations of every pattern</span></a>
    ${pick ? `<a class="tool-card green" href="#/problem/${pick.num}"><b>😴 Tired day? 10 minutes</b><span>re-solve “${esc(pick.name)}”. It still counts. Never zero days.</span></a>` : ''}
  </div>`;
}

// ---------------- Focus timer ----------------
let focus = null; // { end, last, total }
function restoreFocus() { try { const f = JSON.parse(sessionStorage.getItem('dsae:focus') || 'null'); if (f && f.end > Date.now()) { focus = f; tickLoop(); } } catch { /* ignore */ } }
function saveFocus() { if (focus) sessionStorage.setItem('dsae:focus', JSON.stringify(focus)); else sessionStorage.removeItem('dsae:focus'); }
let tickT = null;
function tickLoop() {
  clearInterval(tickT);
  tickT = setInterval(() => {
    if (!focus) { clearInterval(tickT); return; }
    const now = Date.now();
    while (now - focus.last >= 60000 && focus.last < focus.end) { focus.last += 60000; S.addStudyMinutes(1); }
    if (now >= focus.end) { focus = null; saveFocus(); chime(); H.toast('Focus session done! Take a 5-minute break 🎉'); }
    saveFocus(); paintFocus();
  }, 1000);
  paintFocus();
}
function chime() {
  try { const ctx = new AudioContext(); [660, 880].forEach((f, i) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = f; g.gain.value = 0.08; o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + i * 0.25); o.stop(ctx.currentTime + i * 0.25 + 0.2); }); } catch { /* no sound */ }
}
export function startFocus(mins) { const now = Date.now(); focus = { end: now + mins * 60000, last: now, total: mins }; saveFocus(); tickLoop(); }
export function stopFocus() { focus = null; saveFocus(); paintFocus(); }
function fmt(ms) { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function paintFocus() {
  let chip = document.getElementById('focus-chip');
  if (!focus) { chip?.remove(); document.querySelectorAll('[data-focus-left]').forEach((e) => { e.textContent = ''; }); return; }
  if (!chip) { chip = document.createElement('a'); chip.id = 'focus-chip'; chip.href = '#/'; chip.title = 'Focus session running'; document.querySelector('.top')?.append(chip); }
  chip.textContent = `⏱ ${fmt(focus.end - Date.now())}`;
  document.querySelectorAll('[data-focus-left]').forEach((e) => { e.textContent = `${fmt(focus.end - Date.now())} left`; });
}
export function focusCard() {
  const mins = S.studyMinutes();
  const pct = Math.min(100, Math.round((mins / 60) * 100));
  return `<section class="card paper focus-card"><h2>Focus timer</h2>
    <p class="small">Today: <b>${mins} min</b> of your 45 to 60 minute DSA goal.</p>
    <div class="bar"><span style="width:${pct}%"></span></div>
    <div class="focus-btns">${focus ? `<b data-focus-left></b> <button class="btn ghost small" data-xact="focus-stop">Stop</button>` : [25, 45, 60].map((m) => `<button class="btn small" data-xact="focus" data-min="${m}">${m} min</button>`).join('')}</div>
    <p class="muted small">Phone away, one tab open. The timer keeps running while you move between pages.</p></section>`;
}

// ---------------- Recall deck (spaced repetition) ----------------
export function recallDue() {
  const t = today();
  return Object.entries(S.getState().problems)
    .filter(([n, p]) => D.problems[n] && ['solved', 'stuck'].includes(p.status) && (p.recall_due ? p.recall_due <= t : p.last_solved_at && new Date(p.last_solved_at).toLocaleDateString('en-CA') < t))
    .map(([n]) => Number(n));
}
function schedule(num, grade) {
  const p = st(num); let iv = p.recall_interval || 0; const reps = (p.recall_reps || 0) + 1;
  if (grade === 'again') iv = 1;
  else if (grade === 'hard') iv = Math.max(1, Math.round(iv * 1.2) || 1);
  else if (grade === 'good') iv = iv === 0 ? 1 : iv === 1 ? 3 : Math.round(iv * 2.5);
  else iv = Math.max(4, Math.round((iv || 1) * 3.5));
  iv = Math.min(365, iv);
  S.updateProblem(num, { recall_interval: iv, recall_due: addDays(iv), recall_reps: reps });
  return iv;
}
export function pageRecall(shell) {
  const due = shuffle(recallDue());
  let i = 0;
  shell(`<h1 class="page-title">Recall deck <span class="muted">remember the trick before you forget it</span></h1>
    <p class="lead">People forget solutions a few weeks after solving them. This deck shows each solved problem again just before you would forget it (spaced repetition). Say the trick out loud, then flip the card and grade yourself honestly.</p>
    <div id="deck"></div>`, '#/');
  const box = document.getElementById('deck');
  const draw = () => {
    if (!due.length) { box.innerHTML = `<div class="sticky-note green"><h2>No cards due 🎉</h2><p>Cards appear here the day after you solve a problem, then again after 3 days, a week, and longer each time you remember it.</p><p><a class="btn" href="#/">Back to today</a></p></div>`; return; }
    if (i >= due.length) { box.innerHTML = `<div class="sticky-note green"><h2>Deck done for today! 🎉</h2><p>You reviewed ${due.length} card${due.length > 1 ? 's' : ''}. Come back tomorrow.</p><p><a class="btn" href="#/">Back to today</a></p></div>`; return; }
    const n = due[i]; const p = D.problems[n]; const sp = st(n); const t = topicBy(p.topic);
    box.innerHTML = `<p class="muted small">Card ${i + 1} of ${due.length}</p>
      <div class="flip" tabindex="0" aria-label="Flashcard. Press to flip."><div class="flip-inner">
        <div class="flip-front sticky-note yellow"><p class="muted small">${t ? `Topic ${t.n}: ${esc(t.title)}` : ''}</p><h2>${esc(p.name)}</h2><p><span class="diff d-${p.diff}">${{ E: 'Easy', M: 'Medium', H: 'Hard' }[p.diff]}</span> <span class="num">#${n}</span></p>
          <p class="big-hand">What was the trick? Say it out loud first.</p><button class="btn" data-xact="flip">Flip the card</button></div>
        <div class="flip-back sticky-note blue"><h3>Your trick</h3><p class="big-hand">${sp.trick ? esc(sp.trick) : '<i>You did not write one yet. Write it on the problem page after this.</i>'}</p>
          ${t ? `<p class="small"><b>How to spot it:</b> ${inline(t.fields.spot)}</p>` : ''}
          <div class="grades"><button class="btn warn small" data-grade="again">Forgot</button><button class="btn ghost small" data-grade="hard">Hard</button><button class="btn ok small" data-grade="good">Got it</button><button class="btn small" data-grade="easy">Easy</button></div>
          <p class="small"><a href="#/problem/${n}">Open the problem</a></p></div>
      </div></div>`;
    const flip = box.querySelector('.flip');
    const doFlip = () => flip.classList.add('flipped');
    box.querySelector('[data-xact=flip]').addEventListener('click', (e) => { e.stopPropagation(); doFlip(); });
    flip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doFlip(); } });
    box.querySelectorAll('[data-grade]').forEach((b) => b.addEventListener('click', () => {
      const iv = schedule(n, b.dataset.grade);
      if (b.dataset.grade === 'again') H.toast('Back in 1 day. Re-solve it today if you can.'); else H.toast(`Next review in ${iv} day${iv > 1 ? 's' : ''}`);
      i++; draw();
    }));
  };
  draw();
}

// ---------------- Pattern quiz ----------------
function clueRows() {
  const g = D.guides.find((x) => x.id === 'how-to-read-and-start-any-problem'); if (!g) return [];
  const start = g.md.indexOf('### Clue words to pattern'); if (start < 0) return [];
  return g.md.slice(start).split('\n').filter((l) => /^\|/.test(l) && !/---|If the problem says/.test(l)).map((l) => l.split('|').map((c) => c.trim()).filter(Boolean)).filter((r) => r.length === 2);
}
export function pageQuiz(shell) {
  const learned = Math.max(8, H.currentTopic().n);
  const pool = D.topics.filter((t) => t.n <= learned && t.n > 1 && t.n !== 2 && t.n !== 3);
  const probs = Object.values(D.problems).filter((p) => p.topic && pool.some((t) => t.n === p.topic) && ['main', 'later', 'core'].includes(p.group));
  const clues = clueRows();
  const Q = [];
  for (let k = 0; k < 10; k++) {
    if (k % 3 === 2 && clues.length >= 4) {
      const row = clues[Math.floor(Math.random() * clues.length)];
      const others = shuffle(clues.filter((r) => r[1] !== row[1])).slice(0, 3).map((r) => r[1]);
      const topic = Number((row[1].match(/topics? (\d+)/) || [])[1]) || null;
      Q.push({ kind: 'clue', prompt: `A problem says: “${row[0]}”. What should you think of?`, answer: row[1], options: shuffle([row[1], ...others]), topic });
    } else if (probs.length) {
      const p = probs[Math.floor(Math.random() * probs.length)]; const t = topicBy(p.topic);
      const others = shuffle(pool.filter((x) => x.n !== t.n)).slice(0, 3).map((x) => `${x.n}. ${x.title}`);
      Q.push({ kind: 'problem', prompt: `Which topic does “${p.name}” belong to?`, answer: `${t.n}. ${t.title}`, options: shuffle([`${t.n}. ${t.title}`, ...others]), topic: t.n, num: p.num });
    }
  }
  let i = 0; let score = 0; const missed = [];
  shell(`<h1 class="page-title">Pattern quiz <span class="muted">train the skill that interviews really test</span></h1>
    <p class="lead">Most people who “know” DSA still freeze because they can't tell WHICH pattern a new problem needs. Ten quick questions, only from topics you have reached.</p><div id="quiz"></div>`, '#/');
  const box = document.getElementById('quiz');
  const draw = () => {
    if (i >= Q.length) {
      const stars = score >= 9 ? '⭐⭐⭐' : score >= 7 ? '⭐⭐' : score >= 5 ? '⭐' : '';
      box.innerHTML = `<div class="sticky-note ${score >= 7 ? 'green' : 'pink'}"><h2>${score} / ${Q.length} ${stars}</h2>
        <p>${score >= 7 ? 'Great pattern sense. Keep it fresh with a quiz every few days.' : 'Patterns take repetition. Read the "How to spot and start" line of the topics below, then try again tomorrow.'}</p>
        ${missed.length ? `<p><b>Review:</b> ${[...new Set(missed)].map((n) => `<a class="chip" href="#/topic/${n}">${n}. ${esc(topicBy(n).title)}</a>`).join(' ')}</p>` : ''}
        <p><button class="btn" data-xact="quiz-again">Another round</button> <a class="btn ghost" href="#/">Back to today</a></p></div>`;
      box.querySelector('[data-xact=quiz-again]').addEventListener('click', () => pageQuiz(shell));
      return;
    }
    const q = Q[i];
    box.innerHTML = `<div class="quiz-card sticky-note yellow"><p class="muted small">Question ${i + 1} of ${Q.length} · score ${score}</p><h2>${esc(q.prompt)}</h2>
      <div class="options">${q.options.map((o, k) => `<button class="opt" data-k="${k}">${inline(o, { noGuides: true })}</button>`).join('')}</div><div class="explain"></div></div>`;
    box.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      const pick = q.options[Number(b.dataset.k)]; const right = pick === q.answer;
      if (right) score++; else if (q.topic) missed.push(q.topic);
      if (q.topic) S.addQuizResult(q.topic, right);
      box.querySelectorAll('.opt').forEach((x) => { x.disabled = true; const o = q.options[Number(x.dataset.k)]; if (o === q.answer) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      const t = q.topic ? topicBy(q.topic) : null;
      box.querySelector('.explain').innerHTML = `<p class="${right ? 'yes' : 'no'}">${right ? 'Correct! ✓' : 'Not quite.'}</p>${t ? `<p class="small"><b>How to spot topic ${t.n}:</b> ${inline(t.fields.spot)}</p>` : ''}${q.num ? `<p class="small"><a href="#/problem/${q.num}">Open the problem</a> · <a href="#/topic/${q.topic}">open the topic</a></p>` : ''}<button class="btn" data-xact="next-q">${i + 1 < Q.length ? 'Next question →' : 'See my score'}</button>`;
      box.querySelector('[data-xact=next-q]').addEventListener('click', () => { i++; draw(); });
    }));
  };
  draw();
}

// ---------------- Interview mode (problem page) ----------------
const STEPS = ['Read it twice', 'Say it in my own words: "I get ___ and must return ___"', 'Read the constraints (what Big O is allowed?)', 'Do 2 tiny examples by hand, one edge case', 'Write the slow answer first, say its Big O', 'Find the pattern (clue words, what am I repeating?)', 'Plan as comments, code, then test my 2 examples'];
const timers = {}; // num -> {start, limit, steps:Set}
export function interviewBox(num, diff) {
  const def = diff === 'E' ? 15 : diff === 'M' ? 30 : 45;
  const best = st(num).best_seconds;
  return `<details class="tsec interview" ${timers[num] ? 'open' : ''}><summary><b>⏱ Interview mode</b> <span class="muted">a timer + the 7 steps, like a real round${best ? ` · your best: ${Math.floor(best / 60)} min ${best % 60} s` : ''}</span></summary>
    <div class="iv-body" data-num="${num}">
      <div class="iv-top"><label>Time limit <select class="iv-limit">${[15, 20, 30, 45, 60].map((m) => `<option value="${m}" ${m === def ? 'selected' : ''}>${m} min</option>`).join('')}</select></label>
      <button class="btn" data-xact="iv-start">Start the clock</button><span class="iv-clock sticky-mini" aria-live="off">--:--</span></div>
      <ol class="iv-steps">${STEPS.map((s, k) => `<li><label><input type="checkbox" data-step="${k}"> ${esc(s)}</label></li>`).join('')}</ol>
      <p class="small muted">Say each step out loud as if an interviewer is listening. Interviewers judge your thinking as much as your code.</p>
      <div class="iv-end" hidden><button class="btn ok" data-xact="iv-solved">I solved it</button> <button class="btn warn" data-xact="iv-stuck">I'm stuck</button></div>
      <p class="iv-msg"></p></div></details>`;
}
export function mountInterview(root, num, diff, topic) {
  const body = root.querySelector('.iv-body'); if (!body) return;
  const clock = body.querySelector('.iv-clock'); const msg = body.querySelector('.iv-msg');
  let tick = null;
  const paint = () => {
    const T = timers[num]; if (!T) return;
    const left = T.start + T.limit * 60000 - Date.now();
    clock.textContent = left > 0 ? fmt(left) : `+${fmt(-left)}`;
    clock.classList.toggle('late', left <= 0);
    if (left <= 0 && !T.warned) { T.warned = true; chime(); msg.innerHTML = `Time's up. Stop and go down ${inline('the hint ladder')}, or keep going and see how much longer you need.`; }
  };
  const run = () => { body.querySelector('.iv-end').hidden = false; body.querySelector('[data-xact=iv-start]').textContent = 'Restart'; clearInterval(tick); tick = setInterval(() => { if (!document.body.contains(body)) { clearInterval(tick); return; } paint(); }, 500); paint(); };
  if (timers[num]) { body.querySelectorAll('[data-step]').forEach((c) => { c.checked = timers[num].steps.has(Number(c.dataset.step)); }); run(); }
  body.addEventListener('change', (e) => { const k = e.target.dataset.step; if (k != null && timers[num]) { if (e.target.checked) timers[num].steps.add(Number(k)); else timers[num].steps.delete(Number(k)); } });
  body.addEventListener('click', (e) => {
    const a = e.target.closest('[data-xact]')?.dataset.xact; if (!a) return;
    if (a === 'iv-start') { timers[num] = { start: Date.now(), limit: Number(body.querySelector('.iv-limit').value), steps: new Set() }; body.querySelectorAll('[data-step]').forEach((c) => { c.checked = false; }); msg.textContent = 'Clock started. Step 1: read it twice.'; run(); }
    if (a === 'iv-solved' && timers[num]) {
      const secs = Math.round((Date.now() - timers[num].start) / 1000); const prevBest = st(num).best_seconds;
      const steps = timers[num].steps.size; delete timers[num]; clearInterval(tick);
      const better = !prevBest || secs < prevBest;
      if (better) S.updateProblem(num, { best_seconds: Math.min(86400, secs) });
      if ((st(num).status || 'todo') === 'todo') S.markSolved(num, { topic, diff });
      H.toast(`${Math.floor(secs / 60)} min ${secs % 60} s${better ? ', a new best!' : ''} · ${steps}/7 steps said out loud`);
      H.rerouteSoon();
    }
    if (a === 'iv-stuck' && timers[num]) { delete timers[num]; clearInterval(tick); msg.innerHTML = `That's OK, getting stuck is part of the method. Open the hints above, then ${inline('the hint ladder')}. If you watch the answer, press "I needed help" so it comes back on day 1, 3 and 7.`; clock.textContent = '--:--'; body.querySelector('.iv-end').hidden = true; }
  });
}

// ---------------- Weak spots (report) ----------------
export function weakSpots() {
  const score = {};
  const add = (t, v, why) => { if (!t) return; (score[t] ||= { v: 0, why: new Set() }); score[t].v += v; score[t].why.add(why); };
  for (const [n, p] of Object.entries(S.getState().problems)) if (p.status === 'stuck' || p.stuck_on) add(D.problems[n]?.topic, p.resolve_done >= 3 ? 1 : 2, 'needed help');
  for (const m of S.getState().mistakes) add(m.problem_num ? D.problems[m.problem_num]?.topic : null, 1.5, 'mistakes');
  for (const [n, t] of Object.entries(S.getState().topics)) { if (t.quiz_wrong) add(Number(n), t.quiz_wrong - (t.quiz_right || 0) * 0.5, 'quiz misses'); }
  const list = Object.entries(score).filter(([, x]) => x.v > 0).sort((a, b) => b[1].v - a[1].v).slice(0, 5);
  return `<section class="card paper"><h2>Weak spots <span class="muted">where to spend extra time</span></h2>
    ${list.length ? `<ol>${list.map(([n, x]) => { const t = topicBy(n); return `<li><a href="#/topic/${n}">${n}. ${esc(t.title)}</a> <span class="muted small">(${[...x.why].join(', ')})</span>${t.knowTopics.length ? `<br><span class="small">Revisit first: ${t.knowTopics.map((k) => `<a class="chip" href="#/topic/${k}">${k}. ${esc(topicBy(k).title)}</a>`).join(' ')}</span>` : ''}</li>`; }).join('')}</ol>
      <p class="small muted">Park, never skip: if a topic still makes no sense, spend one day on its "Revisit first" topic, then come back.</p>`
      : '<p class="muted">No weak spots yet. They appear when you press "Needed help", log mistakes or miss quiz questions.</p>'}
  </section>`;
}
