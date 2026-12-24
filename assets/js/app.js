// DSAe: the whole site in one small app (no build step, no framework).
// Pages are chosen by the part of the address after "#", for example
// #/topic/11 or #/problem/739, so the site works on GitHub Pages.
import { esc, inline, render, setData } from './md.js';
import * as S from './store.js';
import { mountEditor } from './editor.js';
import { VIZ, vizForTopic, mountViz } from './viz.js';
import * as X from './extras.js';
import * as PY from './python.js';

const app = document.getElementById('app');
let D = null; // all content from data/dsa.json
let EXTRA = {}; // more videos per topic from other channels (data/extra-videos.json)
const topicBy = (n) => D.topics.find((t) => t.n === Number(n));
const stageBy = (n) => D.stages.find((s) => s.n === Number(n));
const prob = (n) => D.problems[n];
const norm = (s) => String(s).toLowerCase().replace(/\bbst\b/g, 'binary search tree').replace(/[^a-z0-9]+/g, ' ').trim();
const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
const LIST_NAME = { main: 'LeetCode to solve', later: 'Later (Hard)', core: 'More: Core', optional: 'More: Optional', review: 'Mixed review', chunk: 'Smaller chunk', recap: 'Quick recap' };
const today = () => new Date().toLocaleDateString('en-CA');

// ---------------- small helpers ----------------
const lcUrl = (p) => `https://leetcode.com/problems/${encodeURIComponent(p.slug)}/`;
const ytSearch = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const status = (n) => S.getState().problems[n]?.status || 'todo';
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.append(t); setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 2600);
}
function counts() {
  const st = S.getState().problems;
  const all = Object.values(D.problems);
  const done = (p) => ['solved', 'stuck'].includes(st[p.num]?.status);
  const core = new Set(); const opt = new Set();
  for (const t of D.topics) { (t.lists.core || []).forEach((n) => core.add(n)); (t.lists.optional || []).forEach((n) => opt.add(n)); }
  return {
    total: all.length, solved: all.filter(done).length,
    nc: all.filter((p) => p.nc150).length, ncDone: all.filter((p) => p.nc150 && done(p)).length,
    core: core.size, coreDone: [...core].filter((n) => done(D.problems[n])).length,
    opt: opt.size, optDone: [...opt].filter((n) => done(D.problems[n])).length,
    byDiff: ['E', 'M', 'H'].map((d) => ({ d, total: all.filter((p) => p.diff === d).length, done: all.filter((p) => p.diff === d && done(p)).length })),
  };
}
const topicDone = (n) => !!S.getState().topics[n]?.done;
function topicProgress(t) {
  const nums = [...(t.lists.main || []), ...(t.lists.later || []), ...(t.lists.core || [])];
  const done = nums.filter((n) => status(n) !== 'todo').length;
  return { done, total: nums.length };
}
function currentTopic() { return D.topics.find((t) => !topicDone(t.n)) || D.topics[D.topics.length - 1]; }
function bar(done, total, label = '') {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return `<div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(label)}"><span style="width:${pct}%"></span></div>`;
}
const MOTTOS = [
  'Small, daily, by hand. That is the whole secret.',
  'Stuck is part of the method, not a sign to stop.',
  'Park it, never skip it.',
  'Never miss twice.',
  'Ten minutes still counts. Never zero days.',
  'Every expert was once stuck on Two Sum.',
  'Watch, close, rewrite. Copying does not count.',
  'Slow answer first. Fast answer second.',
  'Draw it on paper before you code it.',
  'Your mistakes repeat. Your journal stops them.',
];
const motto = () => MOTTOS[(new Date().getDate() + new Date().getMonth()) % MOTTOS.length];

// ---------------- videos ----------------
function parseYouTube(url) {
  try {
    const u = new URL(url);
    if (!/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(u.hostname)) return null;
    const list = u.searchParams.get('list');
    let id = u.hostname.endsWith('youtu.be') ? u.pathname.slice(1) : u.searchParams.get('v');
    if (!id && u.pathname.startsWith('/embed/')) id = u.pathname.split('/')[2];
    if (id && !/^[A-Za-z0-9_-]{6,20}$/.test(id)) id = null;
    if (list && !/^[A-Za-z0-9_-]{10,64}$/.test(list)) return id ? { id } : null;
    if (!id && !list) return null;
    return { id, list };
  } catch { return null; }
}
function videoBox({ id = null, list = null, title = 'Video', search = null }) {
  const watch = id ? `https://www.youtube.com/watch?v=${id}${list ? `&list=${list}` : ''}` : list ? `https://www.youtube.com/playlist?list=${list}` : ytSearch(search || title);
  if (!id && !list) {
    return `<div class="video video-link"><div class="video-fallback">🎬 <span>${esc(title)}</span></div>
      <div class="video-links"><a href="${watch}" target="_blank" rel="noopener noreferrer">Find this video on YouTube ↗</a></div></div>`;
  }
  const thumb = id ? `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">` : '<div class="thumb-blank">▶ Playlist</div>';
  return `<div class="video" data-yt="${id || ''}" data-list="${list || ''}">
    <button class="video-play" type="button" aria-label="Play ${esc(title)} here">${thumb}<span class="play-icon">▶</span><span class="video-title">${esc(title)}</span></button>
    <div class="video-links"><span>Won't play here?</span> <a href="${watch}" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a></div></div>`;
}
function playVideo(box) {
  const id = box.dataset.yt; const list = box.dataset.list;
  const src = id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${list ? `&list=${list}` : ''}` : `https://www.youtube-nocookie.com/embed/videoseries?list=${list}&autoplay=1`;
  const btn = box.querySelector('.video-play');
  const f = document.createElement('iframe');
  f.src = src; f.title = btn.getAttribute('aria-label'); f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
  f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.loading = 'lazy';
  btn.replaceWith(f);
}
// Known websites named in "Learn from" lines.
const SITES = [
  [/VisuAlgo/i, 'VisuAlgo (animations)', 'https://visualgo.net/en'],
  [/CP-Algorithms/i, 'CP-Algorithms', 'https://cp-algorithms.com/'],
  [/NeetCode roadmap/i, 'NeetCode roadmap', 'https://neetcode.io/roadmap'],
  [/Striver|A2Z|takeUforward/i, "Striver's A2Z sheet", 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2'],
  [/Udemy|Scott Barrett/i, 'Udemy course (paid backup)', 'https://www.udemy.com/courses/search/?q=Python%20Data%20Structures%20Algorithms%20LEETCODE%20Scott%20Barrett'],
  [/Khan Academy/i, 'Khan Academy', 'https://www.khanacademy.org/'],
];
// Playlists whose ids were checked (takeUforward's official channel).
const PLAYLISTS = [
  [/Striver's Graph Series/i, 'PLgUwDviBIf0oE3gA41TKO2H5bHpPd7fzn'],
  [/Striver's DP Series/i, 'PLgUwDviBIf0qUlt5H_kiKYaNSqJ81PMMY'],
];
// Turn a "Learn from" sentence into playable videos + links.
function resolveVideos(text, topic) {
  const vids = []; const links = [];
  const parts = String(text || '').split(/\.\s+Backup:\s*|\s*Backup:\s*/);
  parts.forEach((part, i) => {
    const label = i === 0 ? 'Main' : 'Backup';
    const vf = part.search(/video for /i);
    let matched = false;
    if (vf >= 0) {
      const rest = norm(part.slice(vf + 10).replace(/^the /i, ''));
      const upTo = norm(part.slice(vf + 10).split(/\.(\s|$)/)[0].replace(/^the /i, ''));
      let best = null;
      for (const x of Object.values(D.problems)) {
        const nn = norm(x.name);
        if ((rest.startsWith(nn) || (upTo && nn.startsWith(upTo))) && (!best || nn.length > norm(best.name).length)) best = x;
      }
      if (best && best.video) { vids.push({ id: best.video, title: `${label}: NeetCode, ${best.name}` }); matched = true; }
    }
    for (const [re, list] of PLAYLISTS) {
      if (!matched && re.test(part)) { vids.push({ list, title: `${label}: ${part.split(/\.\s/)[0].replace(/\(.*?\)/g, '').trim()} (playlist)` }); matched = true; }
    }
    if (!matched && /video|playlist|series|lecture|YouTube/i.test(part) && !/videos for the problems below/i.test(part)) {
      const q = part.split(/\.\s/)[0].replace(/\(.*?\)/g, '').replace(/\bfree\b/gi, '').replace(/[,."“”]/g, ' ').replace(/\s+/g, ' ').trim();
      vids.push({ title: `${label}: ${q}`, search: q });
    }
    for (const [re, name, url] of SITES) if (re.test(part) && !links.some((l) => l.url === url)) links.push({ name, url });
  });
  if (topic && (/videos for the problems below|NeetCode videos|NeetCode roadmap/i.test(text) || !vids.some((v) => v.id || v.list))) {
    const first = (topic.lists.main || []).map(prob).find((p) => p?.video);
    if (first) vids.push({ id: first.video, title: `Start here: NeetCode, ${first.name}` });
  }
  const mine = topic && S.getState().prefs?.videos?.[topic.n];
  if (mine) { const v = parseYouTube(mine); if (v) vids.unshift({ ...v, title: 'Your video' }); }
  return { vids, links };
}

// Other channels explaining the same topic, so you can try another
// teacher when one explanation doesn't click.
function moreVideos(n, heading = true) {
  const list = (EXTRA[n] || []).filter((v) => v && (v.id || v.list));
  if (!list.length) return '';
  return `<div class="more-videos">${heading ? `<h3>🎥 Didn't click? Try another teacher <span class="muted small">${list.length} more videos from other channels</span></h3>` : ''}
    <div class="videos">${list.map((v) => videoBox({ id: v.id || null, list: v.list || null, title: v.title })).join('')}</div></div>`;
}

// ---------------- problem rows ----------------
function problemRow(n, { topic = null, list = '', extra = '' } = {}) {
  const p = prob(n); if (!p) return '';
  const st = status(n);
  const sp = S.getState().problems[n];
  const res = st === 'stuck' ? S.resolveDates(sp) : [];
  return `<li class="prow s-${st}" data-num="${n}">
    <button type="button" class="tick" data-act="toggle-solved" data-num="${n}" data-topic="${topic ?? p.topic ?? ''}" aria-pressed="${st !== 'todo'}" title="${st === 'todo' ? 'Mark as solved' : 'Mark as not solved'}">${st === 'todo' ? '' : '✓'}</button>
    <div class="pmain">
      <a class="pname" href="#/problem/${n}">${esc(p.name)}</a>
      <span class="num">#${n}</span><span class="diff d-${p.diff}">${DIFF[p.diff]}</span>${p.nc150 ? '<span class="star" title="In NeetCode 150">★</span>' : ''}
      ${st === 'stuck' ? `<span class="badge stuck">Needed help · re-solves ${res.map((r) => (r.done ? '●' : '○')).join('')}</span>` : ''}
      ${extra}
      ${p.needs.length ? `<div class="needs">needs: ${inline(p.needs.join('; '))}</div>` : ''}
    </div>
    <div class="pact">
      ${st !== 'stuck' ? `<button type="button" class="mini" data-act="stuck" data-num="${n}" data-topic="${topic ?? p.topic ?? ''}" title="I needed help: put it on my stuck list with re-solves on day 1, 3 and 7">Needed help</button>` : ''}
      ${p.video ? `<a class="mini" href="#/problem/${n}" title="Watch the NeetCode video">▶ Video</a>` : ''}
      <a class="mini lc" href="${lcUrl(p)}" target="_blank" rel="noopener noreferrer">LeetCode ↗</a>
    </div></li>`;
}
const problemList = (nums, opts) => (nums && nums.length ? `<ul class="plist">${nums.map((n) => problemRow(n, opts)).join('')}</ul>` : '');

// ---------------- layout ----------------
function shell(html, active) {
  const u = S.getUser(); const sync = S.getSync();
  const dot = u ? (sync.status === 'synced' ? 'ok' : sync.status === 'syncing' ? 'busy' : 'warn') : 'off';
  const nav = [['#/', 'Today'], ['#/python', 'Python'], ['#/roadmap', 'Roadmap'], ['#/problems', 'Problems'], ['#/visualize', 'See it'], ['#/guides', 'Guides'], ['#/practice', 'Practice'], ['#/journal', 'Journal'], ['#/report', 'Report']];
  document.getElementById('nav').innerHTML = nav.map(([h, l]) => `<a href="${h}" class="${active === h ? 'on' : ''}">${l}</a>`).join('') +
    `<a href="#/account" class="acct ${active === '#/account' ? 'on' : ''}" title="${u ? esc(u.email) + ' · ' + sync.status : 'Not signed in: progress is saved in this browser'}"><span class="dot ${dot}"></span>${u ? 'Account' : 'Sign in'}</a>`;
  app.innerHTML = html;
  app.focus({ preventScroll: true });
}

// ---------------- pages ----------------
function pageHome() {
  const c = counts(); const st = S.streak(); const t = currentTopic(); const stg = stageBy(t.stage);
  const due = S.dueToday();
  const next = [...(t.lists.main || []), ...(t.lists.core || [])].filter((n) => status(n) === 'todo').slice(0, 4);
  const doneToday = S.getState().activity.filter((a) => a.action !== 'unsolved' && new Date(a.at).toLocaleDateString('en-CA') === today() && a.problem_num).length;
  const warn = st.missedTwo ? '<div class="note red">You missed two days. That is how quitting starts. Do the 10-minute minimum right now: re-solve one old Easy problem.</div>'
    : st.missedYesterday && !st.doneToday ? '<div class="note red">You missed yesterday. That is fine once. Today is a must. Never miss twice.</div>' : '';
  shell(`
    <section class="hero">
      <div class="hero-text">
        <p class="kicker">${new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>Hi${S.getUser() ? '' : ' there'}! Let's do today's DSA.</h1>
        <p class="motto">“${esc(motto())}”</p>
      </div>
      <div class="sticky-row">
        <div class="sticky yellow tilt-l"><b>${st.count}</b><span>day streak ${st.doneToday ? '🔥' : ''}</span></div>
        <div class="sticky pink tilt-r"><b>${doneToday}</b><span>problems today</span></div>
        <div class="sticky blue tilt-l"><b>${c.ncDone}/${c.nc}</b><span>NeetCode 150 ★</span></div>
        <div class="sticky green tilt-r"><b>${c.solved}/${c.total}</b><span>all problems</span></div>
      </div>
    </section>
    ${warn}
    ${X.queueCard()}
    ${X.extraHomeCards()}
    <div class="grid2">
      <section class="card paper">
        <h2>Continue: Topic ${t.n}</h2>
        <p class="big"><a href="#/topic/${t.n}">${esc(t.title)}</a></p>
        <p class="muted">Stage ${stg.n}: ${esc(stg.title)}${stg.when ? ` · ${esc(stg.when)}` : ''}</p>
        ${bar(topicProgress(t).done, topicProgress(t).total, 'Topic progress')}
        <p class="muted small">${topicProgress(t).done} of ${topicProgress(t).total} problems done in this topic</p>
        <p class="target"><b>Today's target:</b> ${inline(stg.dailyTarget)}</p>
        <a class="btn" href="#/topic/${t.n}">Open the lesson →</a>
      </section>
      <section class="card paper">
        <h2>Next problems</h2>
        ${next.length ? problemList(next, { topic: t.n }) : '<p>All main problems in this topic are done. Check the mixed review set, then tick the topic as done.</p>'}
      </section>
    </div>
    <div class="grid2">
      <section class="card paper">
        <h2>Re-solves due ${due.length ? `<span class="count">${due.length}</span>` : ''}</h2>
        ${due.length ? `<ul class="plist">${due.map((d) => problemRow(d.num, { extra: `<span class="badge ${d.overdue ? 'late' : ''}">Day ${d.day} re-solve${d.overdue ? ' (late)' : ''}</span><button type="button" class="mini ok" data-act="resolved" data-num="${d.num}">I re-solved it</button>` })).join('')}</ul>`
          : '<p class="muted">Nothing due today. Problems you mark "Needed help" come back here on day 1, 3 and 7.</p>'}
      </section>
      <section class="card paper">
        <h2>Today's plan</h2>
        <ol class="plan">
          <li><b>0 to 5 min:</b> one re-solve from the list on the left (or the mixed review).</li>
          <li><b>5 to 50 min:</b> today's topic. Watch the video if it's new, then the daily target.</li>
          <li><b>Last 5 to 10 min:</b> write “the trick was …” for each problem.</li>
          <li><b>Got one wrong?</b> Add a line to your <a href="#/journal">mistake journal</a>.</li>
        </ol>
        <p class="muted small">Tired day? Do the <b>10-minute minimum</b>: re-solve one old Easy problem. It still counts. <a href="#/guide/daily-leetcode-routine">Full routine</a></p>
      </section>
    </div>
    ${X.focusCard()}`, '#/');
}

function pageRoadmap() {
  const html = D.stages.map((s) => `
    <section class="stage card paper" id="stage-${s.n}">
      <div class="stage-head"><span class="stage-no">Stage ${s.n}</span><h2><a href="#/stage/${s.n}">${esc(s.title)}</a></h2><span class="muted">${esc(s.when)}</span></div>
      <ul class="topic-list">${s.topics.map((n) => { const t = topicBy(n); const pr = topicProgress(t); return `<li class="${topicDone(n) ? 'done' : ''}">
        <a href="#/topic/${n}"><span class="tno">${n}</span><span class="tt">${esc(t.title)}</span></a>
        <span class="tprog">${topicDone(n) ? '✓ done' : `${pr.done}/${pr.total}`}</span>${bar(pr.done, pr.total, t.title)}</li>`; }).join('')}</ul>
    </section>`).join('');
  shell(`<h1 class="page-title">Roadmap <span class="muted">16 stages · 48 topics · in order</span></h1>
    <p class="lead">${inline('The one rule: never skip a topic. If you get stuck, park it on your stuck list and keep going inside the same topic. See How to not quit.')}</p>
    ${pythonFirstNote()}
    ${html}`, '#/roadmap');
}

// "Python comes first" box for the Roadmap and topic 1.
function pythonFirstNote() {
  const d = PY.pyDoneCount(); const total = PY.PY_LESSONS.length;
  const basics = PY.PY_LESSONS.filter((l) => l.n <= 9).every((l) => PY.pyDone(l.n));
  const next = PY.PY_LESSONS.find((l) => !PY.pyDone(l.n));
  return `<div class="sticky-note green py-first"><h2>🐍 Start here: Python comes first</h2>
    <p>${basics ? 'You have done the Python basics (lessons 1 to 9). Keep going with the DSA topics below, and do the rest of the Python lessons when they come up.' : 'New to Python? Do <b>Python lessons 1 to 9</b> before DSA topic 1. They teach exactly the Python you need for DSA, with small exercises you can run right here.'}</p>
    <p><b>${d} of ${total} Python lessons done.</b> ${next ? `<a class="btn small" href="#/python/${next.n}">${d ? 'Continue' : 'Start'}: P${next.n}. ${esc(next.title)} →</a>` : ''} <a href="#/python">See the Python roadmap</a></p>
    ${bar(d, total, 'Python lessons done')}</div>`;
}

function pageStage(n) {
  const s = stageBy(n); if (!s) return notFound();
  const recs = D.recaps.filter((r) => s.topics.includes(r.before));
  shell(`<p class="crumbs"><a href="#/roadmap">Roadmap</a> › Stage ${s.n}</p>
    <h1 class="page-title">Stage ${s.n}: ${esc(s.title)}</h1>
    <p class="muted">${esc(s.when)}</p>
    <div class="note yellow"><b>Daily target:</b> ${inline(s.dailyTarget)}</div>
    ${s.notes.map((x) => `<p>${inline(x)}</p>`).join('')}
    <section class="card paper"><h2>Topics in this stage</h2>
      <ul class="topic-list">${s.topics.map((tn) => { const t = topicBy(tn); const pr = topicProgress(t); return `<li class="${topicDone(tn) ? 'done' : ''}"><a href="#/topic/${tn}"><span class="tno">${tn}</span><span class="tt">${esc(t.title)}</span></a><span class="tprog">${topicDone(tn) ? '✓ done' : `${pr.done}/${pr.total}`}</span>${bar(pr.done, pr.total, t.title)}</li>`; }).join('')}</ul>
    </section>
    ${recs.length ? `<p class="muted">This stage has ${recs.length} quick recap box${recs.length > 1 ? 'es' : ''}: ${recs.map((r) => `<a href="#/topic/${r.before}/recap">before topic ${r.before}</a>`).join(', ')}.</p>` : ''}
    <div class="pager">${stageBy(s.n - 1) ? `<a href="#/stage/${s.n - 1}">← Stage ${s.n - 1}</a>` : '<span></span>'}${stageBy(s.n + 1) ? `<a href="#/stage/${s.n + 1}">Stage ${s.n + 1} →</a>` : ''}</div>`, '#/roadmap');
}

function section(id, title, body, cls = '') { return body ? `<section class="tsec ${cls}" id="sec-${id}"><h2>${title}</h2>${body}</section>` : ''; }

function pageTopic(n, sub) {
  const t = topicBy(n); if (!t) return notFound();
  const s = stageBy(t.stage); const f = t.fields;
  const recap = D.recaps.find((r) => r.before === t.n);
  const prev = topicBy(t.n - 1); const next = topicBy(t.n + 1);
  const { vids, links } = resolveVideos(f.learnFrom, t);
  const tp = S.getState().topics[t.n] || {};
  const pr = topicProgress(t);
  const reviewHtml = t.lists.review?.length ? problemList(t.lists.review, { topic: t.n, list: 'review' }) : '';
  const hintBtns = (t.hints || []).map((h, i) => `<li class="hint" hidden>${inline(h)}</li>`).join('');

  shell(`
    <p class="crumbs"><a href="#/roadmap">Roadmap</a> › <a href="#/stage/${s.n}">Stage ${s.n}: ${esc(s.title)}</a> › Topic ${t.n}</p>
    <header class="topic-head">
      <div><span class="tno big">${t.n}</span><h1>${esc(t.title)}</h1></div>
      <label class="done-toggle"><input type="checkbox" data-act="topic-done" data-topic="${t.n}" ${tp.done ? 'checked' : ''}> <span>${tp.done ? 'Topic done ✓' : 'Mark topic as done'}</span></label>
    </header>
    ${bar(pr.done, pr.total, 'Topic progress')}<p class="muted small">${pr.done} of ${pr.total} problems done · Daily target for this stage: ${inline(s.dailyTarget)}</p>
    <nav class="toc" aria-label="On this page">
      ${recap ? '<a href="#/topic/' + t.n + '/recap">Recap</a>' : ''}<a href="#/topic/${t.n}/idea">The idea</a>${vizForTopic(t.n).length ? `<a href="#/topic/${t.n}/see">See it move</a>` : ''}<a href="#/topic/${t.n}/learn">Learn</a>
      ${t.chunks.length ? `<a href="#/topic/${t.n}/chunks">Small steps</a>` : ''}<a href="#/topic/${t.n}/solve">Solve</a>
      ${t.lists.core?.length || t.lists.optional?.length ? `<a href="#/topic/${t.n}/more">More</a>` : ''}<a href="#/topic/${t.n}/hints">Hints</a><a href="#/topic/${t.n}/done">Done when</a>
      ${reviewHtml ? `<a href="#/topic/${t.n}/review">Review</a>` : ''}<a href="#/topic/${t.n}/notes">My notes</a>
    </nav>

    ${recap ? `<section class="tsec" id="sec-recap"><div class="sticky-note yellow">
      <h2>📌 Quick recap before topic ${t.n}</h2><p class="small">People often get stuck here. Spend your first 10 to 15 minutes on this.</p>
      <p><b>Redo first:</b> ${inline(recap.redo)}</p>${problemList(recap.problems, { list: 'recap' })}
      <p><b>Remember:</b> ${inline(recap.remember)}</p></div></section>` : ''}

    <section class="tsec" id="sec-idea"><h2>The idea</h2>
      <div class="grid2">
        <div class="diary"><h3>What</h3><p>${inline(f.what)}</p>${f.why ? `<h3>Why interviewers care</h3><p>${inline(f.why)}</p>` : ''}</div>
        <div class="diary"><h3>Know these first</h3><p>${inline(f.knowFirst)}</p>
          ${t.knowTopics.length ? `<div class="chips">${t.knowTopics.map((k) => `<a class="chip ${topicDone(k) ? 'ok' : ''}" href="#/topic/${k}">${topicDone(k) ? '✓ ' : ''}${k}. ${esc(topicBy(k)?.title || '')}</a>`).join('')}</div>` : ''}</div>
      </div>
      ${t.examples?.length ? `<h3>Real-world examples</h3><div class="examples">${t.examples.map((e, i) => `<div class="sticky ${['blue', 'pink', 'green'][i % 3]} ${i % 2 ? 'tilt-r' : 'tilt-l'}">${inline(e)}</div>`).join('')}</div>` : ''}
      <div class="note"><b>How to spot and start:</b> ${inline(f.spot)} <a class="small" href="#/guide/how-to-read-and-start-any-problem">How to start any problem →</a></div>
      ${(f.extra || []).map((x) => `<p>${inline(x)}</p>`).join('')}
    </section>

    ${vizForTopic(t.n).length ? `<section class="tsec" id="sec-see"><h2>🎬 See it move <span class="muted">press Play, or step through it yourself</span></h2>
      ${vizForTopic(t.n).length > 1 ? `<div class="viz-pick">${vizForTopic(t.n).map((v, k) => `<button type="button" class="mini ${k === 0 ? 'on' : ''}" data-viz-pick="${v.id}">${esc(v.title.split(':')[0])}</button>`).join('')}</div>` : ''}
      <div id="viz-here"></div><p class="muted small">Change the input to test your own examples. Keyboard: ← → to step, Space to play. All animations: <a href="#/visualize">See it move</a>.</p></section>` : ''}

    <section class="tsec" id="sec-learn"><h2>Learn</h2>
      ${t.n === 1 ? pythonFirstNote() : ''}
      <p>${inline(f.learnFrom)}</p>
      <div class="videos">${vids.map(videoBox).join('')}</div>
      ${moreVideos(t.n)}
      ${links.length ? `<p class="links">Websites: ${links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${esc(l.name)} ↗</a>`).join(' · ')}</p>` : ''}
      <details class="own-video"><summary>Add your own video for this topic</summary>
        <form data-form="own-video" data-topic="${t.n}" class="inline-form"><input type="url" name="url" placeholder="Paste a YouTube link" value="${esc(S.getState().prefs?.videos?.[t.n] || '')}" aria-label="YouTube link"><button class="btn small" type="submit">Save</button></form>
        <p class="muted small">Saved in this browser. It shows first in the list above.</p></details>
      <p class="muted small">How to learn a topic in 30 minutes: <a href="#/guide/how-to-learn-any-topic">the 5 steps</a>.</p>
    </section>

    ${t.chunks.length ? `<section class="tsec" id="sec-chunks"><h2>Smaller chunks <span class="muted">use these if the whole topic feels like too much</span></h2>
      ${f.chunksIntro ? `<p class="muted small">${inline(f.chunksIntro)}</p>` : ''}
      <ol class="chunks">${t.chunks.map((c) => { const cv = resolveVideos(`${c.learn}${c.backup ? '. Backup: ' + c.backup : ''}`, null); const cdone = c.problems.length && c.problems.every((x) => status(x) !== 'todo'); return `<li class="chunk ${cdone ? 'done' : ''}"><details ${sub === 'chunks' && !cdone ? '' : ''}>
        <summary><span class="cno">${c.n}</span> <b>${esc(c.title)}</b> <span class="muted">${inline(c.what, { noGuides: true })}</span> ${cdone ? '<span class="badge ok">done</span>' : ''}</summary>
        <div class="chunk-body"><p><b>Learn:</b> ${inline(c.learn)}${c.backup ? `<br><b>Backup:</b> ${inline(c.backup)}` : ''}</p>
        <div class="videos small">${cv.vids.map(videoBox).join('')}</div>
        ${cv.links.length ? `<p class="links">${cv.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${esc(l.name)} ↗</a>`).join(' · ')}</p>` : ''}
        <p><b>Practice:</b></p>${problemList(c.problems, { topic: t.n, list: 'chunk' })}</div></details></li>`; }).join('')}</ol></section>` : ''}

    <section class="tsec" id="sec-solve"><h2>LeetCode to solve <span class="muted">in this order</span></h2>
      ${problemList(t.lists.main, { topic: t.n })}
      ${t.lists.later?.length ? `<h3>Later <span class="muted">(Hard, leave for your Month 6 revision if they feel too hard now)</span></h3>${problemList(t.lists.later, { topic: t.n })}` : ''}
      ${t.bonus ? `<p class="note"><b>Bonus:</b> ${inline(t.bonus)} <a href="https://neetcode.io/problems/string-encode-and-decode" target="_blank" rel="noopener noreferrer">Open on neetcode.io ↗</a></p>` : ''}
      <details class="orig"><summary>The exact line from your DSA file</summary><p>${inline(f.leetcode || '')}</p>${f.more ? `<p><b>More interview problems:</b> ${inline(f.more)}</p>` : ''}</details>
    </section>

    ${t.lists.core?.length || t.lists.optional?.length ? `<section class="tsec" id="sec-more"><h2>More interview problems</h2>
      ${t.lists.core?.length ? `<h3>Core <span class="muted">part of your 6-month plan, after the main list</span></h3>${problemList(t.lists.core, { topic: t.n })}` : ''}
      ${t.lists.optional?.length ? `<h3>Optional <span class="muted">after Month 6, or when you are ahead</span></h3>${problemList(t.lists.optional, { topic: t.n })}` : ''}
      <p class="muted small">${inline('Where these come from: Where the problems come from.')}</p></section>` : ''}

    <section class="tsec" id="sec-hints"><h2>Stuck? Hints for this topic <span class="muted">no answers, one at a time</span></h2>
      <ol class="hints" data-topic="${t.n}">${hintBtns}</ol>
      <button type="button" class="btn" data-act="next-hint">Show hint 1</button>
      <p class="muted small">Still stuck after the hints? Follow ${inline('the hint ladder')} step by step before you watch any solution.</p>
    </section>

    <section class="tsec" id="sec-done"><h2>Done when</h2>
      <label class="done-big"><input type="checkbox" data-act="topic-done" data-topic="${t.n}" ${tp.done ? 'checked' : ''}> <span>${inline(f.doneWhen)}</span></label>
    </section>

    ${reviewHtml ? `<section class="tsec" id="sec-review"><h2>Mixed review <span class="muted">old + new, one a day over the next 2 or 3 days</span></h2>
      ${reviewHtml}<p class="muted small">${inline('For a "re-solve", start from a blank file and do not look at your old code. How the reviews work: Quick recaps and mixed reviews.')}</p></section>` : ''}

    <section class="tsec" id="sec-notes"><h2>My notes for this topic</h2>
      <textarea class="notes" data-act="topic-notes" data-topic="${t.n}" rows="5" maxlength="10000" placeholder="The trick was … / What I keep forgetting …">${esc(tp.notes || '')}</textarea>
      <p class="muted small">Saved automatically${S.getUser() ? ' to your account' : ' in this browser (sign in to keep it on every device)'}.</p>
    </section>

    <div class="pager">${prev ? `<a href="#/topic/${prev.n}">← ${prev.n}. ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="#/topic/${next.n}">${next.n}. ${esc(next.title)} →</a>` : ''}</div>
  `, '#/roadmap');
  const vz = vizForTopic(t.n);
  if (vz.length) {
    mountViz(document.getElementById('viz-here'), vz[0].id);
    app.querySelectorAll('[data-viz-pick]').forEach((b) => b.addEventListener('click', () => { app.querySelectorAll('[data-viz-pick]').forEach((x) => x.classList.toggle('on', x === b)); mountViz(document.getElementById('viz-here'), b.dataset.vizPick); }));
  }
  // fix the guide-link text inside the inline() call above
  if (sub) { const el = document.getElementById('sec-' + sub); if (el) { el.scrollIntoView({ block: 'start' }); if (sub === 'chunks') el.querySelectorAll('details').forEach((d) => { d.open = true; }); } }
  else window.scrollTo(0, 0);
}

function pageProblem(n) {
  const p = prob(n); if (!p) return notFound();
  const sp = S.getState().problems[n] || {};
  const st = sp.status || 'todo';
  const home = topicBy(p.topic);
  const res = S.resolveDates(sp);
  const others = p.seen.filter((x) => x.topic);
  const starter = `# LeetCode ${p.num}: ${p.name} (${DIFF[p.diff]})\n# 1) Write one line: "I get ___ and I must return ___."\n# 2) Slow answer first, then a better one. Say the Big O.\n\n\n# Try it on your own small examples:\n# print(...)\n`;
  shell(`
    <p class="crumbs"><a href="#/problems">Problems</a>${home ? ` › <a href="#/topic/${home.n}">Topic ${home.n}: ${esc(home.title)}</a>` : ''} › #${p.num}</p>
    <header class="topic-head"><div><h1>${esc(p.name)}</h1>
      <p><span class="num">#${p.num}</span> <span class="diff d-${p.diff}">${DIFF[p.diff]}</span> ${p.nc150 ? '<span class="star">★ NeetCode 150</span>' : ''} ${p.tags.map((x) => `<span class="tag">${esc(x)}</span>`).join(' ')}</p></div>
      <a class="btn" href="${lcUrl(p)}" target="_blank" rel="noopener noreferrer">Solve on LeetCode ↗</a></header>

    <div class="status-row s-${st}">
      <span class="status-label">${st === 'todo' ? 'Not solved yet' : st === 'solved' ? `✓ Solved${sp.solve_count > 1 ? ` ${sp.solve_count} times` : ''}` : `Needed help on ${esc(sp.stuck_on || '')}`}</span>
      ${st === 'todo' ? `<button class="btn ok" data-act="solve" data-num="${n}" data-topic="${p.topic ?? ''}">✓ I solved it alone</button><button class="btn warn" data-act="stuck" data-num="${n}" data-topic="${p.topic ?? ''}">I needed help</button>` : ''}
      ${st === 'solved' ? `<button class="btn ghost" data-act="solve" data-num="${n}" data-topic="${p.topic ?? ''}">Solved it again</button><button class="btn ghost" data-act="reset" data-num="${n}">Undo</button>` : ''}
      ${st === 'stuck' ? `<span class="resolves">${res.map((r) => `<span class="rs ${r.done ? 'done' : r.date <= today() ? 'due' : ''}">Day ${r.day}<small>${r.date}</small></span>`).join('')}</span><button class="btn ok" data-act="resolved" data-num="${n}">I re-solved it</button><button class="btn ghost" data-act="reset" data-num="${n}">Undo</button>` : ''}
    </div>

    ${X.interviewBox(n, p.diff)}
    <div class="grid2 top">
      <div>
        <section class="tsec"><h2>Watch</h2>
          ${p.video ? videoBox({ id: p.video, title: `NeetCode: ${p.name}` }) : videoBox({ title: `${p.name} LeetCode ${p.num} explained`, search: `${p.name} LeetCode ${p.num} explained` })}
          <p class="muted small">${inline('Try for 20 minutes first. Stuck? Go down the hint ladder before you watch. Watch, close, rewrite.')}</p>
        </section>
        ${p.needs.length ? `<div class="note yellow"><b>This problem also needs:</b> ${inline(p.needs.join('; '))}</div>` : ''}
        ${home?.hints?.length ? `<section class="tsec"><h2>Hints for topic ${home.n} <span class="muted">no answers</span></h2><ol class="hints" data-topic="${home.n}">${home.hints.map((h) => `<li class="hint" hidden>${inline(h)}</li>`).join('')}</ol><button type="button" class="btn" data-act="next-hint">Show hint 1</button>
          <p class="muted small">Know these first: ${inline(home.fields.knowFirst || '')}</p></section>` : ''}
        <section class="tsec"><h2>Where it appears</h2><ul class="seen">${others.map((x) => `<li><a href="#/topic/${x.topic}/${x.list === 'chunk' ? 'chunks' : x.list === 'main' || x.list === 'later' ? 'solve' : x.list === 'core' || x.list === 'optional' ? 'more' : x.list}">Topic ${x.topic}: ${esc(topicBy(x.topic)?.title || '')}</a> <span class="muted">· ${LIST_NAME[x.list] || x.list}${x.chunk ? ` ${x.chunk}` : ''}</span></li>`).join('')}</ul></section>
      </div>
      <div>
        <section class="tsec"><h2>The trick was …</h2>
          <input class="trick" type="text" maxlength="2000" data-act="trick" data-num="${n}" value="${esc(sp.trick || '')}" placeholder="One line: the idea that solved it">
          <textarea class="notes" rows="3" maxlength="10000" data-act="pnotes" data-num="${n}" placeholder="Notes: what I tried, edge cases, Big O …">${esc(sp.notes || '')}</textarea>
        </section>
        <section class="tsec"><h2>Code it here <span class="muted">Python runs in your browser</span></h2><div id="ed"></div>
          <p class="muted small">Your code is saved${S.getUser() ? ' to your account' : ' in this browser'}. Paste it into LeetCode to submit.</p></section>
        <details class="tsec"><summary><b>Got it wrong? Add to the mistake journal</b></summary>${mistakeForm(n)}</details>
      </div>
    </div>`, '#/problems');
  X.mountInterview(app, n, p.diff, p.topic);
  mountEditor(document.getElementById('ed'), { code: sp.code || starter, title: `#${p.num} ${p.name}`, onSave: (code) => { if (code !== (S.getState().problems[n]?.code ?? starter)) S.updateProblem(n, { code: code.slice(0, 50000) }); } });
  window.scrollTo(0, 0);
}

let filters = { q: '', diff: '', list: '', status: '', nc: false, stage: '' };
function pageProblems() {
  const rows = Object.values(D.problems).sort((a, b) => (a.topic ?? 99) - (b.topic ?? 99) || a.num - b.num);
  const c = counts();
  shell(`<h1 class="page-title">Problems <span class="muted">${c.solved} of ${c.total} done</span></h1>
    <div class="sticky-row small">
      ${c.byDiff.map((x) => `<div class="sticky ${x.d === 'E' ? 'green' : x.d === 'M' ? 'yellow' : 'pink'}"><b>${x.done}/${x.total}</b><span>${DIFF[x.d]}</span></div>`).join('')}
      <div class="sticky blue"><b>${c.ncDone}/${c.nc}</b><span>NeetCode 150 ★</span></div>
      <div class="sticky"><b>${c.coreDone}/${c.core}</b><span>Core extras</span></div>
      <div class="sticky"><b>${c.optDone}/${c.opt}</b><span>Optional extras</span></div>
    </div>
    <form class="filters" data-form="filters" role="search">
      <input type="search" name="q" placeholder="Search name or number" value="${esc(filters.q)}" aria-label="Search problems">
      <select name="diff" aria-label="Difficulty"><option value="">Any difficulty</option>${['E', 'M', 'H'].map((d) => `<option value="${d}" ${filters.diff === d ? 'selected' : ''}>${DIFF[d]}</option>`).join('')}</select>
      <select name="list" aria-label="List"><option value="">Any list</option>${['main', 'later', 'core', 'optional', 'review'].map((l) => `<option value="${l}" ${filters.list === l ? 'selected' : ''}>${LIST_NAME[l]}</option>`).join('')}</select>
      <select name="status" aria-label="Status"><option value="">Any status</option><option value="todo" ${filters.status === 'todo' ? 'selected' : ''}>Not solved</option><option value="solved" ${filters.status === 'solved' ? 'selected' : ''}>Solved</option><option value="stuck" ${filters.status === 'stuck' ? 'selected' : ''}>Needed help</option></select>
      <select name="stage" aria-label="Stage"><option value="">Any stage</option>${D.stages.map((s) => `<option value="${s.n}" ${String(filters.stage) === String(s.n) ? 'selected' : ''}>Stage ${s.n}: ${esc(s.title)}</option>`).join('')}</select>
      <label><input type="checkbox" name="nc" ${filters.nc ? 'checked' : ''}> ★ only</label>
    </form>
    <div id="plist-out"></div>`, '#/problems');
  const draw = () => {
    const q = filters.q.trim().toLowerCase();
    const list = rows.filter((p) => (!q || p.name.toLowerCase().includes(q) || String(p.num) === q)
      && (!filters.diff || p.diff === filters.diff)
      && (!filters.list || p.seen.some((s) => s.list === filters.list))
      && (!filters.status || status(p.num) === filters.status)
      && (!filters.nc || p.nc150)
      && (!filters.stage || topicBy(p.topic)?.stage === Number(filters.stage)));
    document.getElementById('plist-out').innerHTML = `<p class="muted small">${list.length} problems</p><ul class="plist">${list.map((p) => problemRow(p.num, { extra: p.topic ? `<a class="tag" href="#/topic/${p.topic}">Topic ${p.topic}</a>` : '' })).join('')}</ul>`;
  };
  draw();
  app.querySelector('[data-form=filters]').addEventListener('input', (e) => {
    const fd = new FormData(e.currentTarget);
    filters = { q: fd.get('q') || '', diff: fd.get('diff') || '', list: fd.get('list') || '', status: fd.get('status') || '', stage: fd.get('stage') || '', nc: fd.get('nc') === 'on' };
    draw();
  });
}

function pageGuides() {
  const groups = [
    ['Start here', ['how-to-read-each-topic', 'how-to-learn-any-topic', 'how-to-read-and-start-any-problem', 'daily-leetcode-routine']],
    ['When you are stuck', ['stuck-on-a-problem-and-don-t-want-the-answer', 'how-to-not-quit', 'quick-recaps-and-mixed-reviews']],
    ['Tools', ['your-dsa-toolkit', 'how-much-dsa-time-a-day', 'month-map', 'progress-checklist']],
    ['Background', ['why-dsa-is-still-worth-it', 'where-the-problems-come-from', 'the-main-resources', 'sources']],
  ];
  shell(`<h1 class="page-title">Guides <span class="muted">everything around the topics, from your DSA file</span></h1>
    <div class="card paper intro">${render(D.intro)}</div>
    <div class="guide-grid">${groups.map(([g, ids]) => `<section class="sticky-note ${g === 'When you are stuck' ? 'pink' : g === 'Tools' ? 'blue' : g === 'Start here' ? 'yellow' : 'green'}"><h2>${g}</h2><ul>${ids.map((id) => { const x = D.guides.find((y) => y.id === id); return x ? `<li><a href="#/guide/${id}">${esc(x.title.replace(/\s*\(.*?\)\s*$/, ''))}</a></li>` : ''; }).join('')}</ul></section>`).join('')}</div>`, '#/guides');
}

function pageGuide(id, sub) {
  const g = D.guides.find((x) => x.id === id); if (!g) return notFound();
  let extra = '';
  if (id === 'progress-checklist') extra = liveChecklist();
  if (id === 'how-to-not-quit') extra = `<div class="note yellow">Your own stuck list and mistake journal are on the <a href="#/journal">Journal</a> page, filled in automatically when you press “Needed help”.</div>`;
  const i = D.guides.indexOf(g);
  shell(`<p class="crumbs"><a href="#/guides">Guides</a> › ${esc(g.title)}</p>
    <h1 class="page-title">${esc(g.title)}</h1>${extra}
    <article class="card paper guide">${render(g.md, { currentGuide: id, templates: id === 'your-dsa-toolkit' })}</article>
    <div class="pager">${D.guides[i - 1] ? `<a href="#/guide/${D.guides[i - 1].id}">← ${esc(D.guides[i - 1].title)}</a>` : '<span></span>'}${D.guides[i + 1] ? `<a href="#/guide/${D.guides[i + 1].id}">${esc(D.guides[i + 1].title)} →</a>` : ''}</div>`, '#/guides');
  if (sub) document.getElementById('h-' + sub)?.scrollIntoView(); else window.scrollTo(0, 0);
}

function liveChecklist() {
  const c = counts();
  return `<section class="card paper"><h2>Your live progress</h2><div class="table-wrap"><table><thead><tr><th>Stage</th><th>Topics</th><th>Done?</th></tr></thead><tbody>
    ${D.stages.map((s) => { const d = s.topics.filter(topicDone).length; return `<tr><td><a href="#/stage/${s.n}">${s.n} ${esc(s.title)}</a></td><td>${s.topics.map((n) => `<a href="#/topic/${n}" class="${topicDone(n) ? 'ok' : ''}">${n}</a>`).join(' ')}</td><td>${d === s.topics.length ? '✅' : `${d}/${s.topics.length}`}</td></tr>`; }).join('')}
    </tbody></table></div>
    <p>NeetCode 150 solved: <b>${c.ncDone} / ${c.nc}</b> (the other ${150 - c.nc} need LeetCode Premium or neetcode.io). Core extras: <b>${c.coreDone} / ${c.core}</b>. Optional extras: <b>${c.optDone} / ${c.opt}</b>. Current streak: <b>${S.streak().count} days</b>.</p></section>`;
}

function pagePractice() {
  const tk = D.guides.find((g) => g.id === 'your-dsa-toolkit');
  const templates = []; const re = /\n([^\n]+):\n```python\n([\s\S]*?)```/g; let m;
  while ((m = re.exec('\n' + tk.md))) templates.push({ name: m[1].trim(), code: m[2] });
  const saved = S.getState().prefs.playground || '# Free practice. Write any Python here and press Run.\nfrom collections import Counter, defaultdict, deque\nimport heapq, bisect\n\nprint(Counter("banana"))\n';
  shell(`<h1 class="page-title">Practice <span class="muted">Python in your browser, nothing to install</span></h1>
    <div class="grid-side">
      <div id="ed"></div>
      <aside class="sticky-note blue"><h2>Pattern templates</h2><p class="small">The shape only, not answers. Fill in the CAPITALS yourself.</p>
        <ul class="tmpl">${templates.map((t, i) => `<li><button type="button" class="mini" data-act="tmpl" data-i="${i}">+ ${esc(t.name)}</button></li>`).join('')}</ul>
        <p class="small"><a href="#/guide/your-dsa-toolkit">Big O cheat sheet and Python toolkit →</a></p>
        <p class="small"><a href="#/guide/your-dsa-toolkit/h-edge-case-checklist-run-before-you-press-submit">Edge-case checklist →</a></p></aside>
    </div>`, '#/practice');
  const ed = mountEditor(document.getElementById('ed'), { code: sessionStorage.getItem('dsae:try') || saved, title: 'Playground', onSave: (c) => S.setPref('playground', c.slice(0, 50000)) });
  sessionStorage.removeItem('dsae:try');
  app.querySelectorAll('[data-act=tmpl]').forEach((b) => b.addEventListener('click', () => ed.insert(templates[b.dataset.i].code)));
}

function mistakeForm(num = '') {
  const p = num ? prob(num) : null;
  return `<form class="mistake-form" data-form="mistake">
    <div class="row"><label>Date <input type="date" name="made_on" value="${today()}" required></label>
    <label>LeetCode # <input type="number" name="problem_num" min="1" max="5000" value="${num || ''}" list="pnums"></label>
    <label>Topic <input type="text" name="topic" maxlength="200" value="${p && topicBy(p.topic) ? esc(topicBy(p.topic).title) : ''}"></label></div>
    <label>What tripped me up <input type="text" name="tripped" maxlength="2000" required placeholder="I stored values, not indexes"></label>
    <label>The trick I missed <input type="text" name="trick" maxlength="2000" required placeholder="Store indexes when you need a distance"></label>
    <button class="btn" type="submit">Add to journal</button></form>`;
}

function pageJournal() {
  const st = S.getState();
  const stuck = Object.entries(st.problems).filter(([, p]) => p.stuck_on).sort((a, b) => (b[1].stuck_on || '').localeCompare(a[1].stuck_on || ''));
  shell(`<h1 class="page-title">Journal <span class="muted">your stuck list and mistake journal</span></h1>
    <section class="card paper"><h2>Stuck list</h2>
      <p class="small muted">${inline('Every problem you mark "Needed help" lands here. Re-solve it from scratch on day 1, 3 and 7. When it takes under 15 minutes, it is cleared. Part of the stuck plan.')}</p>
      ${stuck.length ? `<div class="table-wrap"><table><thead><tr><th>Problem</th><th>Date stuck</th><th>Day 1</th><th>Day 3</th><th>Day 7</th><th>Cleared?</th></tr></thead><tbody>
      ${stuck.map(([num, p]) => { const r = S.resolveDates(p); const pp = prob(num); return `<tr><td><a href="#/problem/${num}">${esc(pp?.name || num)} (${num})</a></td><td>${esc(p.stuck_on)}</td>${r.map((x) => `<td class="${x.done ? 'ok' : x.date <= today() ? 'due' : ''}">${x.done ? '☑' : '☐'} <small>${x.date}</small></td>`).join('')}<td>${p.resolve_done >= 3 ? '☑ Cleared' : `<button class="mini ok" data-act="resolved" data-num="${num}">Re-solved today</button>`}</td></tr>`; }).join('')}
      </tbody></table></div>` : '<p>Empty for now. That is fine. Getting stuck is part of the method.</p>'}
    </section>
    <section class="card paper"><h2>Mistake journal</h2>
      <p class="small muted">Add a line every time you get a problem wrong. Read it before every Sunday review and before interviews. Example of a good line: “3 Jan, 739, monotonic stack, I stored values not indexes, store indexes when you need a distance.”</p>
      ${mistakeForm()}
      <datalist id="pnums">${Object.values(D.problems).map((p) => `<option value="${p.num}">${esc(p.name)}</option>`).join('')}</datalist>
      ${st.mistakes.length ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Problem</th><th>Topic</th><th>What tripped me up</th><th>The trick I missed</th><th></th></tr></thead><tbody>
        ${st.mistakes.map((m) => `<tr><td>${esc(m.made_on)}</td><td>${m.problem_num ? `<a href="#/problem/${m.problem_num}">${m.problem_num}</a>` : ''}</td><td>${esc(m.topic)}</td><td>${esc(m.tripped)}</td><td>${esc(m.trick)}</td><td><button class="mini" data-act="del-mistake" data-id="${esc(m.id)}" aria-label="Delete this line">✕</button></td></tr>`).join('')}
      </tbody></table></div>` : ''}
    </section>`, '#/journal');
}

function pageReport() {
  const c = counts(); const st = S.getState(); const sk = S.streak();
  const days = 84; const perDay = {};
  for (const a of st.activity) if (['solved', 'stuck', 'resolved'].includes(a.action)) { const d = new Date(a.at).toLocaleDateString('en-CA'); perDay[d] = (perDay[d] || 0) + 1; }
  const cells = [];
  for (let i = days - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = d.toLocaleDateString('en-CA'); const v = perDay[k] || 0; cells.push(`<span class="cell l${Math.min(4, v === 0 ? 0 : v < 2 ? 1 : v < 4 ? 2 : v < 6 ? 3 : 4)}" title="${k}: ${v}"></span>`); }
  const topicsDone = D.topics.filter((t) => topicDone(t.n)).length;
  const last7 = Object.entries(perDay).filter(([d]) => (Date.now() - new Date(d + 'T12:00:00')) / 864e5 < 7).reduce((a, [, v]) => a + v, 0);
  const recent = [...st.activity].reverse().filter((a) => a.problem_num || a.topic_num).slice(0, 15);
  const verb = { solved: 'Solved', stuck: 'Needed help on', resolved: 'Re-solved', topic_done: 'Finished topic', unsolved: 'Reset' };
  shell(`<h1 class="page-title">Progress report</h1>
    <div class="sticky-row">
      <div class="sticky yellow tilt-l"><b>${sk.count}</b><span>day streak</span></div>
      <div class="sticky pink tilt-r"><b>${last7}</b><span>problems in 7 days</span></div>
      <div class="sticky green tilt-l"><b>${topicsDone}/48</b><span>topics done</span></div>
      <div class="sticky blue tilt-r"><b>${Object.values(st.problems).filter((p) => p.status === 'stuck' && p.resolve_done < 3).length}</b><span>on stuck list</span></div>
    </div>
    ${X.weakSpots()}
    <section class="card paper"><h2>Last 12 weeks</h2><div class="heat">${cells.join('')}</div><p class="muted small">Each square is one day. Darker = more problems.</p></section>
    <div class="grid2">
      <section class="card paper"><h2>By difficulty</h2>${c.byDiff.map((x) => `<p>${DIFF[x.d]}: <b>${x.done}</b> / ${x.total}</p>${bar(x.done, x.total, DIFF[x.d])}`).join('')}
        <p>NeetCode 150 ★: <b>${c.ncDone}</b> / ${c.nc}</p>${bar(c.ncDone, c.nc, 'NeetCode')}
        <p>Core extras: <b>${c.coreDone}</b> / ${c.core} · Optional: <b>${c.optDone}</b> / ${c.opt}</p></section>
      <section class="card paper"><h2>By stage</h2>${D.stages.map((s) => { const nums = s.topics.flatMap((n) => { const t = topicBy(n); return [...(t.lists.main || []), ...(t.lists.later || []), ...(t.lists.core || [])]; }); const d = nums.filter((n) => status(n) !== 'todo').length; return `<p class="small"><a href="#/stage/${s.n}">${s.n}. ${esc(s.title)}</a> <span class="muted">${d}/${nums.length}</span></p>${bar(d, nums.length, s.title)}`; }).join('')}</section>
    </div>
    <section class="card paper"><h2>Recent activity</h2>${recent.length ? `<ul class="recent">${recent.map((a) => `<li><span class="muted">${new Date(a.at).toLocaleString()}</span> ${verb[a.action] || a.action} ${a.problem_num ? `<a href="#/problem/${a.problem_num}">${esc(prob(a.problem_num)?.name || a.problem_num)}</a>` : (a.topic_num > PY.PY_BASE ? `<a href="#/python/${a.topic_num - PY.PY_BASE}">Python lesson ${a.topic_num - PY.PY_BASE}</a>` : `<a href="#/topic/${a.topic_num}">topic ${a.topic_num}</a>`)}</li>`).join('')}</ul>` : '<p class="muted">Solve your first problem and it shows up here.</p>'}</section>
    <section class="card paper"><h2>Backup</h2><p class="small">Download everything as a file, or load a file back in. ${S.getUser() ? 'Your progress is also saved in your account.' : 'Without an account your progress lives only in this browser, so a backup is a good idea.'}</p>
      <button class="btn" data-act="export">Download backup</button> <label class="btn ghost">Load backup<input type="file" accept="application/json,.json" data-act="import" hidden></label></section>`, '#/report');
}

async function pageAccount(sub) {
  const u = S.getUser(); const sync = S.getSync();
  if (!sync.cloud) { shell(`<h1 class="page-title">Account</h1><p>Accounts are not set up on this copy of the site. Your progress is saved in this browser.</p>`, '#/account'); return; }
  if (sub === 'new-password') {
    shell(`<h1 class="page-title">Choose a new password</h1><form class="card paper auth" data-form="newpass"><label>New password <input type="password" name="password" minlength="8" autocomplete="new-password" required></label><button class="btn" type="submit">Save new password</button><p class="form-msg" aria-live="polite"></p></form>`, '#/account');
    return;
  }
  if (u) {
    shell(`<h1 class="page-title">Your account</h1>
      <section class="card paper"><p>Signed in as <b>${esc(u.email)}</b></p>
      <p>Saving: <b>${{ synced: 'all saved to your account ✓', syncing: 'saving…', offline: 'offline, will save when you are back online', error: 'could not reach the database, will retry', local: 'this browser only' }[sync.status] || sync.status}</b>${S.pendingChanges() ? ` · ${S.pendingChanges()} change(s) waiting` : ''}</p>
      ${sync.error ? `<p class="muted small">${esc(sync.error)}</p>` : ''}
      <button class="btn ghost" data-act="retry">Try saving now</button> <button class="btn warn" data-act="signout">Sign out</button></section>
      <p class="muted small">Your rows are private: the database only lets you see and change your own progress.</p>`, '#/account');
    return;
  }
  shell(`<h1 class="page-title">Sign in</h1>
    <p class="lead">Sign in to keep your progress, notes and journal safe on every device. Without an account, everything is saved in this browser only.</p>
    <div class="grid2">
      <form class="card paper auth" data-form="signin"><h2>Sign in</h2>
        <label>Email <input type="email" name="email" autocomplete="email" required maxlength="200"></label>
        <label>Password <input type="password" name="password" autocomplete="current-password" required minlength="8"></label>
        <button class="btn" type="submit">Sign in</button> <button class="link-btn" type="button" data-act="forgot">Forgot password?</button>
        <p class="form-msg" aria-live="polite"></p></form>
      <form class="card paper auth" data-form="signup"><h2>Create an account</h2>
        <p class="small muted signup-state">Checking if sign-ups are open…</p>
        <label>Email <input type="email" name="email" autocomplete="email" required maxlength="200"></label>
        <label>Password <input type="password" name="password" autocomplete="new-password" required minlength="8"></label>
        <p class="small muted">At least 8 characters. You will get an email to confirm your address.</p>
        <button class="btn" type="submit">Create account</button>
        <p class="form-msg" aria-live="polite"></p></form>
    </div>`, '#/account');
  try {
    const open = await S.signupsOpen();
    const f = app.querySelector('[data-form=signup]'); if (!f) return;
    f.querySelector('.signup-state').textContent = open ? 'Sign-ups are open (this site allows a small number of accounts).' : 'Sign-ups are closed: this site has reached its account limit.';
    if (!open) f.querySelectorAll('input,button').forEach((x) => { x.disabled = true; });
  } catch {
    const el = app.querySelector('.signup-state'); if (el) el.textContent = 'Could not check sign-ups right now.';
  }
}

function pageVisualize(id) {
  if (id && VIZ[id]) {
    const v = VIZ[id];
    shell(`<p class="crumbs"><a href="#/visualize">See it move</a> › ${esc(v.title)}</p><div id="viz-here"></div>
      <p class="muted small">Used in: ${v.topics.map((n) => `<a href="#/topic/${n}">topic ${n}: ${esc(topicBy(n)?.title || '')}</a>`).join(' · ')}</p>`, '#/visualize');
    mountViz(document.getElementById('viz-here'), id); window.scrollTo(0, 0); return;
  }
  const all = Object.values(VIZ).sort((a, b) => a.topics[0] - b.topics[0]);
  shell(`<h1 class="page-title">See it move <span class="muted">${all.length} step-by-step animations</span></h1>
    <p class="lead">Watch each pattern run one step at a time, with the Python line that is running and a plain-words explanation. Pause, step back, change the input, and predict the next step before you press it. That is how it sticks.</p>
    <div class="viz-gallery">${all.map((v) => `<a class="viz-card" href="#/visualize/${v.id}"><span class="muted small">Topic ${v.topics.join(', ')}</span><b>${esc(v.title.split(':')[0])}</b><span class="small">${esc(v.title.split(':').slice(1).join(':').trim() || v.title)}</span></a>`).join('')}</div>`, '#/visualize');
}

function notFound() { shell('<h1 class="page-title">Page not found</h1><p><a href="#/">Back to today</a></p>', ''); }

// ---------------- router ----------------
let currentRoute = '';
function route(force = false) {
  const h = location.hash || '#/';
  if (!force && h === currentRoute) return;
  currentRoute = h;
  const parts = h.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  const [p0, p1, p2] = parts;
  switch (p0) {
    case '': return pageHome();
    case 'roadmap': return pageRoadmap();
    case 'stage': return pageStage(p1);
    case 'topic': return pageTopic(p1, p2);
    case 'problem': return pageProblem(Number(p1));
    case 'problems': return pageProblems();
    case 'guides': return pageGuides();
    case 'guide': return pageGuide(p1, p2 && p2.replace(/^h-/, ''));
    case 'practice': return pagePractice();
    case 'python': return p1 ? PY.pagePythonLesson(p1, { shell, toast, videoBox, notFound }) : PY.pagePythonList({ shell });
    case 'visualize': return pageVisualize(p1);
    case 'recall': return X.pageRecall((h, a) => shell(h, a));
    case 'quiz': return X.pageQuiz((h, a) => shell(h, a));
    case 'journal': return pageJournal();
    case 'report': return pageReport();
    case 'account': return pageAccount(p1);
    default: return notFound();
  }
}
const rerender = () => {
  // keep scroll position and don't rebuild pages with editors (would lose typing)
  if (/^#\/(problem|practice|recall|quiz|visualize)\//.test(location.hash + '/')) return;
  if (/^#\/python\/\d/.test(location.hash)) return; // lesson pages have an editor
  const y = window.scrollY; const active = document.activeElement?.dataset?.act;
  if (['topic-notes', 'trick', 'pnotes'].includes(active)) return;
  route(true); window.scrollTo(0, y);
};

// ---------------- actions (one listener for the whole page) ----------------
app.addEventListener('click', (e) => {
  const play = e.target.closest('.video-play'); if (play) { playVideo(play.closest('.video')); return; }
  const copy = e.target.closest('[data-copy]'); if (copy) { navigator.clipboard?.writeText(copy.parentElement.querySelector('code').textContent); toast('Copied'); return; }
  const tryb = e.target.closest('[data-try]'); if (tryb) { sessionStorage.setItem('dsae:try', tryb.parentElement.querySelector('code').textContent); location.hash = '#/practice'; return; }
  const xb = e.target.closest('[data-xact=focus],[data-xact=focus-stop]');
  if (xb) { if (xb.dataset.xact === 'focus') X.startFocus(Number(xb.dataset.min)); else X.stopFocus(); route(true); return; }
  const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT' || b.tagName === 'TEXTAREA') return;
  const n = Number(b.dataset.num); const topic = b.dataset.topic ? Number(b.dataset.topic) : null;
  const meta = { topic, diff: prob(n)?.diff };
  switch (b.dataset.act) {
    case 'toggle-solved':
      if (status(n) === 'todo') { S.markSolved(n, meta); toast('Nice! Solved ✓'); } else { S.resetProblem(n); }
      rerender(); break;
    case 'solve': S.markSolved(n, meta); toast('Nice! Solved ✓'); route(true); break;
    case 'stuck': S.markStuck(n, meta); toast('On your stuck list. Re-solve on day 1, 3 and 7.'); route(true); break;
    case 'resolved': S.markResolved(n); toast('Re-solved ✓'); rerender(); break;
    case 'reset': S.resetProblem(n); route(true); break;
    case 'next-hint': {
      const ol = b.previousElementSibling; const hidden = ol.querySelector('.hint[hidden]');
      if (hidden) hidden.hidden = false;
      const left = ol.querySelectorAll('.hint[hidden]').length; const shown = ol.querySelectorAll('.hint:not([hidden])').length;
      b.textContent = left ? `Show hint ${shown + 1}` : 'No more hints. Try the hint ladder →';
      if (!left) { b.onclick = () => { location.hash = '#/guide/stuck-on-a-problem-and-don-t-want-the-answer'; }; }
      break;
    }
    case 'del-mistake': S.deleteMistake(b.dataset.id); rerender(); break;
    case 'export': {
      const blob = new Blob([S.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `dsae-backup-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      break;
    }
    case 'signout': S.signOut().then(() => { toast('Signed out'); route(true); }); break;
    case 'retry': S.retrySync(); break;
    case 'forgot': {
      const f = b.closest('form'); const email = f.email.value.trim(); const msg = f.querySelector('.form-msg');
      if (!email) { msg.textContent = 'Type your email first, then press "Forgot password?" again.'; break; }
      S.sendReset(email).then(() => { msg.textContent = 'If that email has an account, a reset link is on its way.'; }).catch((err) => { msg.textContent = err.message; });
      break;
    }
    default: break;
  }
});
app.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.act === 'topic-done') {
    const n = Number(el.dataset.topic);
    S.updateTopic(n, { done: el.checked, done_at: el.checked ? new Date().toISOString() : null });
    if (el.checked) { S.logActivity('topic_done', { topic_num: n }); toast(`Topic ${n} done! On to the next one 🎉`); }
    rerender();
  }
  if (el.dataset.act === 'py-done') {
    const n = Number(el.dataset.lesson);
    S.updateTopic(PY.PY_BASE + n, { done: el.checked, done_at: el.checked ? new Date().toISOString() : null });
    if (el.checked) { S.logActivity('topic_done', { topic_num: PY.PY_BASE + n }); toast(`Python lesson ${n} done! 🐍`); }
    const lab = el.nextElementSibling; if (lab) lab.textContent = el.checked ? 'Lesson done ✓' : 'Mark lesson as done';
  }
  if (el.dataset.act === 'import' && el.files[0]) {
    el.files[0].text().then((txt) => { S.importJSON(txt); toast('Backup loaded'); route(true); }).catch((err) => toast(err.message));
  }
});
let typeT = null;
app.addEventListener('input', (e) => {
  const el = e.target; const act = el.dataset.act; if (!act) return;
  clearTimeout(typeT);
  typeT = setTimeout(() => {
    if (act === 'topic-notes') S.updateTopic(el.dataset.topic, { notes: el.value.slice(0, 10000) });
    if (act === 'trick') S.updateProblem(el.dataset.num, { trick: el.value.slice(0, 2000) });
    if (act === 'pnotes') S.updateProblem(el.dataset.num, { notes: el.value.slice(0, 10000) });
  }, 600);
});
app.addEventListener('submit', async (e) => {
  const f = e.target; const kind = f.dataset.form; if (!kind) return;
  e.preventDefault();
  const fd = new FormData(f); const msg = f.querySelector('.form-msg');
  const say = (t) => { if (msg) msg.textContent = t; };
  try {
    if (kind === 'mistake') {
      S.addMistake({ made_on: fd.get('made_on'), problem_num: fd.get('problem_num'), topic: fd.get('topic'), tripped: fd.get('tripped'), trick: fd.get('trick') });
      toast('Added to your mistake journal'); f.reset(); if (location.hash.startsWith('#/journal')) route(true);
    }
    if (kind === 'own-video') {
      const url = String(fd.get('url') || '').trim();
      if (url && !parseYouTube(url)) { toast('Please paste a YouTube link (youtube.com or youtu.be).'); return; }
      const v = { ...(S.getState().prefs.videos || {}) }; if (url) v[f.dataset.topic] = url; else delete v[f.dataset.topic];
      S.setPref('videos', v); toast(url ? 'Video saved' : 'Video removed'); route(true);
    }
    if (kind === 'signin') { say('Signing in…'); await S.signIn(String(fd.get('email')).trim(), String(fd.get('password'))); say(''); toast('Signed in'); location.hash = '#/'; }
    if (kind === 'signup') {
      say('Creating your account…');
      const r = await S.signUp(String(fd.get('email')).trim(), String(fd.get('password')));
      say(r?.session ? 'Account created. You are signed in.' : 'Almost done: open the email we sent you and press the link to confirm your account.');
    }
    if (kind === 'newpass') { await S.setNewPassword(String(fd.get('password'))); toast('Password changed'); location.hash = '#/account'; }
  } catch (err) { say(err.message || String(err)); }
});

// ---------------- start ----------------
async function start() {
  try {
    const res = await fetch('data/dsa.json', { cache: 'no-cache' });
    D = await res.json();
  } catch (e) {
    app.innerHTML = '<p class="note red">Could not load the lessons (data/dsa.json). If you opened the file directly, run a small local server instead: see the README.</p>';
    return;
  }
  try { const r2 = await fetch('data/extra-videos.json', { cache: 'no-cache' }); EXTRA = (await r2.json()).topics || {}; } catch { EXTRA = {}; }
  setData(D);
  X.initExtras(D, { currentTopic, topicProgress, problemRow, toast, rerouteSoon: () => route(true) });
  window.addEventListener('hashchange', () => route());
  S.onChange((what) => { if (what === 'all' || (what === 'sync' && location.hash.startsWith('#/account'))) rerender(); });
  await S.initAuth();
  if (/[?&]code=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
  route(true);
}
start();
