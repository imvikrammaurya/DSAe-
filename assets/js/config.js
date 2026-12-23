// Site settings. Safe to be public.
// The Supabase "publishable" key is MEANT to be in the browser: the database
// only lets each signed-in person read and change their own rows (Row Level
// Security), and people who are not signed in can read nothing.
// NEVER put the "service_role" / secret key here.
window.DSAE_CONFIG = Object.freeze({
  SUPABASE_URL: 'https://mtqsfyzmzuqzqybhjlhq.supabase.co',
  SUPABASE_KEY: 'sb_publishable_EHiO_aKxzrLx52zp_Pk8eg_mJZ4Kz0M',
  // Python runs in your browser with Pyodide (open source, MPL-2.0), loaded from the jsDelivr CDN.
  PYODIDE_INDEX_URL: 'https://cdn.jsdelivr.net/npm/pyodide@314.0.8/',
  // Stop a Python run after this many seconds (stops endless loops).
  PYTHON_TIME_LIMIT_SECONDS: 10,
});
