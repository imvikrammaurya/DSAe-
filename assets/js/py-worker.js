// Runs Python in a separate worker thread with Pyodide, so a slow or endless
// program can be stopped without freezing the page.
let py = null;
let loading = null;

async function getPy(indexURL) {
  if (py) return py;
  if (!loading) {
    loading = (async () => {
      const mod = await import(indexURL + 'pyodide.mjs');
      py = await mod.loadPyodide({ indexURL });
      return py;
    })();
  }
  return loading;
}

self.onmessage = async (e) => {
  const { type, code, stdin, indexURL } = e.data || {};
  try {
    if (type === 'load') { await getPy(indexURL); self.postMessage({ type: 'ready' }); return; }
    if (type !== 'run') return;
    const p = await getPy(indexURL);
    self.postMessage({ type: 'ready' });
    const lines = String(stdin || '').split('\n');
    if (lines.length && lines[lines.length - 1] === '') lines.pop();
    p.setStdin({ stdin: () => (lines.length ? lines.shift() : undefined) });
    p.setStdout({ batched: (s) => self.postMessage({ type: 'out', text: s }) });
    p.setStderr({ batched: (s) => self.postMessage({ type: 'err', text: s }) });
    const globals = p.globals.get('dict')();
    const t0 = performance.now();
    try {
      await p.runPythonAsync(String(code || ''), { globals });
      self.postMessage({ type: 'done', ms: Math.round(performance.now() - t0) });
    } catch (err) {
      // Show only the useful part of the Python traceback.
      const msg = String(err && err.message || err);
      const cut = msg.indexOf('File "<exec>"');
      self.postMessage({ type: 'err', text: cut > 0 ? 'Traceback (most recent call last):\n  ' + msg.slice(cut) : msg });
      self.postMessage({ type: 'done', ms: Math.round(performance.now() - t0), failed: true });
    } finally { globals.destroy(); }
  } catch (err) {
    self.postMessage({ type: 'fatal', text: String(err && err.message || err) });
  }
};
