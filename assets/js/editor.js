// A simple Python editor (a textarea with Tab, auto-indent and Ctrl+Enter)
// plus a runner that talks to the Pyodide worker.
import { esc } from './md.js';

const cfg = window.DSAE_CONFIG || {};
let worker = null;
let ready = false;

function newWorker() {
  if (worker) worker.terminate();
  worker = new Worker(new URL('./py-worker.js', import.meta.url), { type: 'module' });
  ready = false;
  return worker;
}

export function mountEditor(root, { code = '', onSave = null, title = 'Python' } = {}) {
  root.innerHTML = `
    <div class="editor">
      <div class="editor-bar">
        <span class="editor-title">${esc(title)}</span>
        <span class="editor-hint">Tab = indent · Ctrl+Enter = run</span>
        <button type="button" class="btn btn-run" data-run>▶ Run</button>
        <button type="button" class="btn btn-ghost" data-stop hidden>■ Stop</button>
      </div>
      <textarea class="code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code"></textarea>
      <details class="stdin-box"><summary>Input for <code>input()</code> (one line per call)</summary><textarea class="stdin" rows="3" spellcheck="false" aria-label="Program input"></textarea></details>
      <div class="output-head"><span>Output</span><span class="run-state" aria-live="polite"></span></div>
      <pre class="output" aria-live="polite"></pre>
    </div>`;
  const ta = root.querySelector('.code');
  const out = root.querySelector('.output');
  const state = root.querySelector('.run-state');
  const runBtn = root.querySelector('[data-run]');
  const stopBtn = root.querySelector('[data-stop]');
  const stdin = root.querySelector('.stdin');
  ta.value = code;

  let saveT = null;
  ta.addEventListener('input', () => { if (onSave) { clearTimeout(saveT); saveT = setTimeout(() => onSave(ta.value), 800); } });
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = ta.selectionStart; const en = ta.selectionEnd;
      if (e.shiftKey) {
        const lineStart = ta.value.lastIndexOf('\n', s - 1) + 1;
        if (ta.value.slice(lineStart, lineStart + 4) === '    ') { ta.setRangeText('', lineStart, lineStart + 4, 'preserve'); }
      } else {
        ta.setRangeText('    ', s, en, 'end');
      }
      ta.dispatchEvent(new Event('input'));
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault(); run();
    } else if (e.key === 'Enter') {
      const s = ta.selectionStart;
      const lineStart = ta.value.lastIndexOf('\n', s - 1) + 1;
      const line = ta.value.slice(lineStart, s);
      let indent = line.match(/^\s*/)[0];
      if (/:\s*$/.test(line)) indent += '    ';
      e.preventDefault();
      ta.setRangeText('\n' + indent, s, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    }
  });

  let timer = null;
  function finish(msg) {
    clearTimeout(timer); runBtn.disabled = false; stopBtn.hidden = true; state.textContent = msg;
  }
  function run() {
    if (onSave) onSave(ta.value);
    out.textContent = '';
    runBtn.disabled = true; stopBtn.hidden = false;
    state.textContent = ready ? 'Running…' : 'Starting Python (first time takes a few seconds)…';
    if (!worker) newWorker();
    const w = worker;
    w.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'ready') { ready = true; state.textContent = 'Running…'; }
      if (m.type === 'out') out.append(document.createTextNode(m.text + '\n'));
      if (m.type === 'err') { const s = document.createElement('span'); s.className = 'err'; s.textContent = m.text + '\n'; out.append(s); }
      if (m.type === 'done') finish(m.failed ? `Error after ${m.ms} ms` : `Done in ${m.ms} ms`);
      if (m.type === 'fatal') { finish('Python could not start'); out.textContent = 'Python could not load. Check your internet connection (Python is downloaded once from cdn.jsdelivr.net), then try again.\n\n' + m.text; worker = null; }
    };
    w.onerror = (e) => { finish('Python could not start'); out.textContent = 'Python could not load: ' + (e.message || 'unknown error'); worker = null; };
    const limit = (cfg.PYTHON_TIME_LIMIT_SECONDS || 10) * 1000;
    const startedReady = ready;
    timer = setTimeout(() => {
      stop(startedReady ? `Stopped after ${limit / 1000} seconds. Is there an endless loop?` : null);
    }, startedReady ? limit : limit + 60000);
    w.postMessage({ type: 'run', code: ta.value, stdin: stdin.value, indexURL: cfg.PYODIDE_INDEX_URL });
  }
  function stop(reason) {
    newWorker(); worker = null;
    finish(reason ? 'Stopped' : 'Stopped');
    const s = document.createElement('span'); s.className = 'err'; s.textContent = '\n' + (reason || 'Stopped by you.'); out.append(s);
  }
  runBtn.addEventListener('click', run);
  stopBtn.addEventListener('click', () => stop());
  return {
    getCode: () => ta.value,
    setCode: (c) => { ta.value = c; ta.dispatchEvent(new Event('input')); },
    insert: (c) => { ta.focus(); ta.setRangeText((ta.value && !ta.value.endsWith('\n') ? '\n\n' : '') + c, ta.value.length, ta.value.length, 'end'); ta.dispatchEvent(new Event('input')); },
    run,
  };
}
