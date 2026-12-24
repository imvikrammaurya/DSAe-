// Python roadmap pages: #/python (the list) and #/python/N (one lesson).
import { esc, inline } from './md.js';
import * as S from './store.js';
import { mountEditor } from './editor.js';
import { PY_LESSONS, PY_BASE } from './python-lessons.js';

export { PY_LESSONS, PY_BASE };
export const pyLesson = (n) => PY_LESSONS.find((l) => l.n === Number(n));
export const pyDone = (n) => !!S.getState().topics[PY_BASE + Number(n)]?.done;
export const pyDoneCount = () => PY_LESSONS.filter((l) => pyDone(l.n)).length;

// Exercise ticks are kept in this browser (lesson "done" is saved to your account).
const PASS_KEY = 'dsae:py-pass';
function passes() { try { return JSON.parse(localStorage.getItem(PASS_KEY) || '{}') || {}; } catch { return {}; } }
function setPass(n, i) { const p = passes(); p[`${n}-${i}`] = true; try { localStorage.setItem(PASS_KEY, JSON.stringify(p)); } catch { /* storage full */ } }
const passed = (n, i) => !!passes()[`${n}-${i}`];
const codeKey = (n, i) => `dsae:py-code:${n}-${i}`;
const md = (t) => inline(t, { noGuides: true });
const clean = (t) => String(t).replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').trim();

function bar(done, total, label) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return `<div class="bar" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>`;
}

export function pagePythonList({ shell }) {
  const d = pyDoneCount(); const nextL = PY_LESSONS.find((l) => !pyDone(l.n)) || PY_LESSONS[PY_LESSONS.length - 1];
  const groups = [...new Set(PY_LESSONS.map((l) => l.when))];
  shell(`<h1 class="page-title">Python roadmap <span class="muted">${PY_LESSONS.length} lessons · in order · before and during DSA</span></h1>
    <div class="sticky-note yellow"><h2>🐍 Python comes first</h2>
      <p>You don't need to be a Python expert to start DSA. Finish lessons <b>1 to 9</b> first (about 1 to 2 weeks at 45 to 60 minutes a day). Then start DSA topic 1, and do lessons 10 to 16 when the "When" column says so.</p>
      <p>Each lesson: read the short notes, run the example, solve the small exercises in the editor (the site checks your output), and watch a video if something is unclear. Each lesson has 3 videos from different channels.</p>
      <p><b>${d} of ${PY_LESSONS.length} lessons done.</b> ${d < PY_LESSONS.length ? `<a class="btn small" href="#/python/${nextL.n}">${d ? 'Continue' : 'Start'}: lesson ${nextL.n} →</a>` : 'All done! Go to the <a href="#/roadmap">DSA roadmap</a>.'}</p>
      ${bar(d, PY_LESSONS.length, 'Python lessons done')}</div>
    ${groups.map((g) => `<section class="stage card paper"><div class="stage-head"><h2>${esc(g)}</h2></div>
      <ul class="topic-list">${PY_LESSONS.filter((l) => l.when === g).map((l) => { const ex = l.exercises.length; const ok = l.exercises.filter((_, i) => passed(l.n, i)).length; return `<li class="${pyDone(l.n) ? 'done' : ''}">
        <a href="#/python/${l.n}"><span class="tno">P${l.n}</span><span class="tt">${esc(l.title)}</span></a>
        <span class="tprog">${pyDone(l.n) ? '✓ done' : `${ok}/${ex} exercises`}</span>${bar(pyDone(l.n) ? ex : ok, ex, l.title)}</li>`; }).join('')}</ul></section>`).join('')}
    <p class="muted small">Want more practice? The <a href="#/practice">Practice</a> page is a free Python editor with templates. DSA topic 1 (<a href="#/topic/1">Python for DSA</a>) repeats the most important parts.</p>`, '#/python');
}

export function pagePythonLesson(n, { shell, toast, videoBox, notFound }) {
  const l = pyLesson(n); if (!l) return notFound();
  const prev = pyLesson(l.n - 1); const next = pyLesson(l.n + 1);
  const done = pyDone(l.n);
  shell(`<p class="crumbs"><a href="#/python">Python roadmap</a> › Lesson ${l.n}</p>
    <header class="topic-head">
      <div><span class="tno big">P${l.n}</span><h1>${esc(l.title)}</h1></div>
      <label class="done-toggle"><input type="checkbox" data-act="py-done" data-lesson="${l.n}" ${done ? 'checked' : ''}> <span>${done ? 'Lesson done ✓' : 'Mark lesson as done'}</span></label>
    </header>
    <p class="muted small">When: <b>${esc(l.when)}</b> · Lesson ${l.n} of ${PY_LESSONS.length}</p>
    <div class="note yellow"><b>Why you need it:</b> ${md(l.why)}</div>

    <section class="tsec"><h2>What to know</h2>
      <div class="diary"><ul class="py-points">${l.points.map((p) => `<li>${md(p)}</li>`).join('')}</ul></div></section>

    <section class="tsec"><h2>Example <span class="muted">press "Run it" and read the output</span></h2>
      <div class="codeblock"><pre><code data-lang="python">${esc(l.example)}</code></pre><button class="copy-btn" type="button" data-copy>Copy</button><button class="copy-btn try-btn" type="button" data-py-example>Run it below</button></div></section>

    <section class="tsec" id="py-practice"><h2>✍️ Practice <span class="muted">write the code, press Run, then Check</span></h2>
      <div class="viz-pick" role="tablist">${l.exercises.map((e, i) => `<button type="button" class="mini ${i === 0 ? 'on' : ''}" data-py-ex="${i}">${passed(l.n, i) ? '✓ ' : ''}Exercise ${i + 1}</button>`).join('')}</div>
      <div class="sticky-note blue py-task"><p class="py-task-text"></p><p class="small"><b>Your output should be:</b></p><pre class="py-expect"></pre></div>
      <div id="py-ed"></div>
      <div class="py-check-row"><button type="button" class="btn" data-py-check>✓ Check my answer</button> <span class="py-result" aria-live="polite"></span></div>
      <details class="py-answer"><summary>Stuck for 20 minutes? Show one answer</summary><pre><code data-lang="python" class="py-sol"></code></pre><p class="muted small">Read it, close it, then type it yourself from memory. Typing it yourself is what makes it stick.</p></details>
    </section>

    <section class="tsec"><h2>🎥 Videos <span class="muted">3 teachers, 3 ways of explaining. If one doesn't click, try the next.</span></h2>
      <div class="videos">${l.videos.map((v) => videoBox({ id: v.id, title: v.title })).join('')}</div></section>

    <div class="pager">${prev ? `<a href="#/python/${prev.n}">← P${prev.n}. ${esc(prev.title)}</a>` : '<a href="#/python">← Python roadmap</a>'}${next ? `<a href="#/python/${next.n}">P${next.n}. ${esc(next.title)} →</a>` : '<a href="#/roadmap">Start the DSA roadmap →</a>'}</div>`, '#/python');

  const app = document.getElementById('app');
  let cur = 0;
  const ed = mountEditor(document.getElementById('py-ed'), { code: '', title: `Lesson ${l.n}`, onSave: (c) => { if (cur < 0) return; try { localStorage.setItem(codeKey(l.n, cur), c.slice(0, 20000)); } catch { /* ignore */ } } });
  const result = app.querySelector('.py-result');
  function show(i) {
    cur = i; const e = l.exercises[i];
    app.querySelector('.py-task-text').innerHTML = `<b>Exercise ${i + 1}:</b> ${md(e.task)}`;
    app.querySelector('.py-expect').textContent = e.expect;
    app.querySelector('.py-sol').textContent = e.solution;
    app.querySelector('.py-answer').open = false;
    app.querySelectorAll('[data-py-ex]').forEach((b) => b.classList.toggle('on', Number(b.dataset.pyEx) === i));
    let saved = null; try { saved = localStorage.getItem(codeKey(l.n, i)); } catch { /* ignore */ }
    ed.setCode(saved ?? e.starter);
    result.textContent = passed(l.n, i) ? 'You already passed this one ✓' : '';
    result.className = 'py-result';
  }
  show(0);
  app.querySelectorAll('[data-py-ex]').forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.pyEx))));
  app.querySelector('[data-py-example]').addEventListener('click', () => {
    cur = -1; // the example is not an exercise, so don't save it over your answer
    app.querySelectorAll('[data-py-ex]').forEach((b) => b.classList.remove('on'));
    ed.setCode(l.example); ed.run();
    result.textContent = 'This is the example. Pick an exercise above to go back to practice.'; result.className = 'py-result';
    document.getElementById('py-ed').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  app.querySelector('[data-py-check]').addEventListener('click', () => {
    const out = clean(app.querySelector('#py-ed .output').textContent);
    if (cur < 0) { result.textContent = 'Pick an exercise above first. The example has no check.'; result.className = 'py-result warn'; return; }
    const want = clean(l.exercises[cur].expect);
    if (!out) { result.textContent = 'Press ▶ Run first, then Check.'; result.className = 'py-result warn'; return; }
    if (/Traceback|Error/.test(out) && !/Error/.test(want)) { result.textContent = 'Your code has an error. Read the last red line: it says what went wrong and on which line.'; result.className = 'py-result bad'; return; }
    if (out === want) {
      setPass(l.n, cur);
      const btn = app.querySelector(`[data-py-ex="${cur}"]`); if (btn && !btn.textContent.startsWith('✓')) btn.textContent = `✓ ${btn.textContent}`;
      const all = l.exercises.every((_, i) => passed(l.n, i));
      result.textContent = all ? 'Correct! All exercises in this lesson pass 🎉' : 'Correct! ✓ Try the next exercise.'; result.className = 'py-result ok';
      if (all && !pyDone(l.n)) {
        S.updateTopic(PY_BASE + l.n, { done: true, done_at: new Date().toISOString() });
        S.logActivity('topic_done', { topic_num: PY_BASE + l.n });
        const cb = app.querySelector('[data-act=py-done]'); if (cb) { cb.checked = true; cb.nextElementSibling.textContent = 'Lesson done ✓'; }
        toast(`Python lesson ${l.n} done! 🐍`);
      }
    } else {
      result.textContent = 'Not quite. Compare your output with the expected output line by line (spaces and brackets count).'; result.className = 'py-result bad';
    }
  });
}
