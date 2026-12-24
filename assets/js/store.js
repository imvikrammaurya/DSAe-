// Where your progress lives.
// - Not signed in: saved in this browser only (localStorage).
// - Signed in: saved in your Supabase database AND kept in this browser as a
//   copy, so the site still works if the internet drops. Changes that could
//   not reach the database wait in a small queue and are sent again later.
// The rest of the site only talks to this file, so the storage can be swapped
// without touching any page.

const cfg = window.DSAE_CONFIG || {};
let sb = null;
try {
  if (window.supabase && cfg.SUPABASE_URL && cfg.SUPABASE_KEY) {
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
    });
  }
} catch (e) { console.warn('Supabase not available', e); }

const listeners = new Set();
export const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = (what) => listeners.forEach((fn) => { try { fn(what); } catch (e) { console.error(e); } });

const empty = () => ({ problems: {}, topics: {}, mistakes: [], activity: [], prefs: {}, study: {} });
let user = null;           // { id, email } when signed in
let state = empty();
let syncStatus = 'local';  // local | syncing | synced | offline | error
let lastError = '';

const keyFor = (uid) => `dsae:v1:${uid || 'guest'}`;
const queueKey = (uid) => `dsae:queue:${uid}`;
function loadLocal(uid) {
  try { return { ...empty(), ...JSON.parse(localStorage.getItem(keyFor(uid)) || '{}') }; } catch { return empty(); }
}
function saveLocal() {
  try { localStorage.setItem(keyFor(user?.id), JSON.stringify(state)); } catch (e) { console.warn('Could not save locally', e); }
}

export const getState = () => state;
export const getUser = () => user;
export const getSync = () => ({ status: syncStatus, error: lastError, cloud: !!sb });
const setSync = (s, err = '') => { syncStatus = s; lastError = err; emit('sync'); };

const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in your time zone
const nowIso = () => new Date().toISOString();
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now());

// ---------- cloud queue ----------
function getQueue() { if (!user) return []; try { return JSON.parse(localStorage.getItem(queueKey(user.id)) || '[]'); } catch { return []; } }
function setQueue(q) { if (user) localStorage.setItem(queueKey(user.id), JSON.stringify(q)); }
function enqueue(op) {
  if (!user || !sb) return;
  const q = getQueue().filter((o) => !(o.table === op.table && o.key && o.key === op.key && op.kind === 'upsert' && o.kind === 'upsert'));
  q.push(op); setQueue(q); flush();
}
let flushing = false;
async function flush() {
  if (!user || !sb || flushing) return;
  flushing = true;
  try {
    let q = getQueue();
    if (!q.length) { setSync('synced'); return; }
    setSync('syncing');
    while (q.length) {
      const op = q[0];
      let res;
      if (op.kind === 'upsert') res = await sb.from(op.table).upsert(op.row, { onConflict: op.conflict });
      else if (op.kind === 'insert') res = await sb.from(op.table).insert(op.row);
      else if (op.kind === 'delete') res = await sb.from(op.table).delete().eq('id', op.id);
      if (res.error) {
        // Check constraint / bad data: drop it so the queue never gets stuck.
        if (res.error.code && /^(23|22|42|PGRST2)/.test(res.error.code)) { console.warn('Dropped bad change', res.error); q.shift(); setQueue(q); continue; }
        throw res.error;
      }
      q.shift(); setQueue(q);
    }
    setSync('synced');
  } catch (e) {
    setSync(navigator.onLine ? 'error' : 'offline', e.message || String(e));
  } finally { flushing = false; }
}
window.addEventListener('online', () => flush());
setInterval(() => { if (getQueue().length) flush(); }, 30000);

// ---------- rows for the database ----------
const EXTRA_COLS = ['best_seconds', 'recall_due', 'recall_interval', 'recall_reps'];
const PROBLEM_COLS = ['status', 'topic_num', 'difficulty', 'first_solved_at', 'last_solved_at', 'solve_count', 'stuck_on', 'resolve_done', 'trick', 'notes', 'code'];
function problemRow(num) {
  const p = state.problems[num] || {};
  const row = { user_id: user.id, problem_num: Number(num) };
  for (const c of PROBLEM_COLS) if (p[c] !== undefined) row[c] = p[c];
  return row;
}
function topicRow(n) {
  const t = state.topics[n] || {};
  return { user_id: user.id, topic_num: Number(n), done: !!t.done, done_at: t.done_at || null, notes: t.notes ?? null };
}

// ---------- public write API ----------
export function updateProblem(num, patch) {
  num = Number(num);
  state.problems[num] = { ...(state.problems[num] || { status: 'todo', solve_count: 0, resolve_done: 0 }), ...patch, updated_at: nowIso() };
  saveLocal(); emit('problems');
  if (user) enqueue({ kind: 'upsert', table: 'problem_progress', key: `p${num}`, conflict: 'user_id,problem_num', row: problemRow(num) });
  if (user && EXTRA_COLS.some((c) => c in patch)) {
    const p = state.problems[num]; const row = { user_id: user.id, problem_num: num };
    for (const c of EXTRA_COLS) if (p[c] !== undefined) row[c] = p[c];
    enqueue({ kind: 'upsert', table: 'problem_progress', key: `px${num}`, conflict: 'user_id,problem_num', row });
  }
}
// Quiz score per topic (extra columns, sent on their own).
export function addQuizResult(n, right) {
  n = Number(n);
  const t = state.topics[n] || {};
  state.topics[n] = { ...t, quiz_right: (t.quiz_right || 0) + (right ? 1 : 0), quiz_wrong: (t.quiz_wrong || 0) + (right ? 0 : 1), updated_at: nowIso() };
  saveLocal(); emit('topics');
  if (user) {
    enqueue({ kind: 'upsert', table: 'topic_progress', key: `t${n}`, conflict: 'user_id,topic_num', row: topicRow(n) });
    enqueue({ kind: 'upsert', table: 'topic_progress', key: `tq${n}`, conflict: 'user_id,topic_num', row: { user_id: user.id, topic_num: n, quiz_right: state.topics[n].quiz_right, quiz_wrong: state.topics[n].quiz_wrong } });
  }
}
// Minutes studied per day (focus timer).
export function addStudyMinutes(mins) {
  const d = today();
  state.study = state.study || {};
  state.study[d] = Math.min(1440, (state.study[d] || 0) + mins);
  saveLocal(); emit('study');
  if (user) enqueue({ kind: 'upsert', table: 'study_log', key: `s${d}`, conflict: 'user_id,day', row: { user_id: user.id, day: d, minutes: state.study[d] } });
}
export const studyMinutes = (d = today()) => (state.study || {})[d] || 0;
export function updateTopic(n, patch) {
  n = Number(n);
  state.topics[n] = { ...(state.topics[n] || {}), ...patch, updated_at: nowIso() };
  saveLocal(); emit('topics');
  if (user) enqueue({ kind: 'upsert', table: 'topic_progress', key: `t${n}`, conflict: 'user_id,topic_num', row: topicRow(n) });
}
export function logActivity(action, { problem_num = null, topic_num = null } = {}) {
  const a = { id: uuid(), action, problem_num, topic_num, at: nowIso() };
  state.activity.push(a);
  if (state.activity.length > 5000) state.activity = state.activity.slice(-5000);
  saveLocal(); emit('activity');
  if (user) enqueue({ kind: 'insert', table: 'activity', row: { ...a, user_id: user.id } });
}
export function addMistake(m) {
  const row = { id: uuid(), made_on: m.made_on || today(), problem_num: m.problem_num ? Number(m.problem_num) : null, topic: (m.topic || '').slice(0, 200), tripped: (m.tripped || '').slice(0, 2000), trick: (m.trick || '').slice(0, 2000), created_at: nowIso() };
  state.mistakes.unshift(row);
  saveLocal(); emit('mistakes');
  if (user) enqueue({ kind: 'insert', table: 'mistakes', row: { ...row, user_id: user.id } });
}
export function deleteMistake(id) {
  state.mistakes = state.mistakes.filter((m) => m.id !== id);
  saveLocal(); emit('mistakes');
  if (user) enqueue({ kind: 'delete', table: 'mistakes', id });
}
export function setPref(k, v) { state.prefs[k] = v; saveLocal(); emit('prefs'); }

// ---------- problem actions (the study loop) ----------
export function markSolved(num, meta = {}) {
  const p = state.problems[num] || {};
  const wasStuck = p.status === 'stuck';
  updateProblem(num, {
    status: wasStuck ? 'stuck' : 'solved',
    topic_num: meta.topic ?? p.topic_num ?? null, difficulty: meta.diff ?? p.difficulty ?? null,
    first_solved_at: p.first_solved_at || nowIso(), last_solved_at: nowIso(), solve_count: (p.solve_count || 0) + 1,
  });
  logActivity('solved', { problem_num: Number(num), topic_num: meta.topic ?? null });
}
// "I needed help" -> goes on the stuck list with re-solves on day 1, 3 and 7.
export function markStuck(num, meta = {}) {
  const p = state.problems[num] || {};
  updateProblem(num, {
    status: 'stuck', stuck_on: today(), resolve_done: 0,
    topic_num: meta.topic ?? p.topic_num ?? null, difficulty: meta.diff ?? p.difficulty ?? null,
    first_solved_at: p.first_solved_at || nowIso(), last_solved_at: nowIso(), solve_count: (p.solve_count || 0) + 1,
  });
  logActivity('stuck', { problem_num: Number(num), topic_num: meta.topic ?? null });
}
export function markResolved(num) {
  const p = state.problems[num] || {};
  const done = Math.min(3, (p.resolve_done || 0) + 1);
  updateProblem(num, { resolve_done: done, status: done >= 3 ? 'solved' : 'stuck', last_solved_at: nowIso(), solve_count: (p.solve_count || 0) + 1 });
  logActivity('resolved', { problem_num: Number(num) });
}
export function resetProblem(num) {
  updateProblem(num, { status: 'todo', stuck_on: null, resolve_done: 0 });
  logActivity('unsolved', { problem_num: Number(num) });
}
const DAYS = [1, 3, 7];
export function resolveDates(p) {
  if (!p?.stuck_on) return [];
  return DAYS.map((d, i) => {
    const dt = new Date(p.stuck_on + 'T00:00:00'); dt.setDate(dt.getDate() + d);
    return { day: d, date: dt.toLocaleDateString('en-CA'), done: (p.resolve_done || 0) > i };
  });
}
export function dueToday() {
  const t = today();
  return Object.entries(state.problems).filter(([, p]) => p.status === 'stuck').map(([num, p]) => {
    const next = resolveDates(p).find((d) => !d.done);
    return next ? { num: Number(num), ...next, overdue: next.date < t, due: next.date <= t } : null;
  }).filter((x) => x && x.due).sort((a, b) => a.date.localeCompare(b.date));
}

// ---------- streak ----------
export function activeDays() {
  const s = new Set();
  for (const a of state.activity) if (['solved', 'stuck', 'resolved', 'topic_done'].includes(a.action)) s.add(new Date(a.at).toLocaleDateString('en-CA'));
  return s;
}
export function streak() {
  const days = activeDays();
  const d = new Date();
  let count = 0;
  if (!days.has(d.toLocaleDateString('en-CA'))) d.setDate(d.getDate() - 1); // today not done yet: count up to yesterday
  while (days.has(d.toLocaleDateString('en-CA'))) { count++; d.setDate(d.getDate() - 1); }
  const t = new Date(); const y = new Date(); y.setDate(y.getDate() - 1); const y2 = new Date(); y2.setDate(y2.getDate() - 2);
  return { count, doneToday: days.has(t.toLocaleDateString('en-CA')), missedYesterday: !days.has(y.toLocaleDateString('en-CA')) && days.size > 0, missedTwo: !days.has(y.toLocaleDateString('en-CA')) && !days.has(y2.toLocaleDateString('en-CA')) && days.size > 0 };
}

// ---------- backup ----------
export function exportJSON() { return JSON.stringify({ app: 'DSAe', version: 1, exported_at: nowIso(), data: state }, null, 2); }
export function importJSON(text) {
  const parsed = JSON.parse(text);
  const d = parsed?.data;
  if (!d || typeof d !== 'object' || typeof d.problems !== 'object') throw new Error('This is not a DSAe backup file.');
  for (const [num, p] of Object.entries(d.problems)) if (/^\d+$/.test(num) && p && typeof p === 'object') updateProblem(num, p);
  for (const [n, t] of Object.entries(d.topics || {})) if (/^\d+$/.test(n) && t && typeof t === 'object') updateTopic(n, t);
  for (const [day, mins] of Object.entries(d.study || {})) if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(mins) && mins > (state.study?.[day] || 0)) { state.study = state.study || {}; state.study[day] = Math.min(1440, mins); if (user) enqueue({ kind: 'upsert', table: 'study_log', key: `s${day}`, conflict: 'user_id,day', row: { user_id: user.id, day, minutes: state.study[day] } }); }
  for (const m of (d.mistakes || []).slice(0, 2000)) if (m && typeof m === 'object' && !state.mistakes.some((x) => x.id === m.id)) addMistake(m);
  const have = new Set(state.activity.map((a) => a.id));
  for (const a of (d.activity || []).slice(-5000)) if (a && a.id && !have.has(a.id) && a.action) { state.activity.push(a); if (user) enqueue({ kind: 'insert', table: 'activity', row: { id: a.id, action: a.action, problem_num: a.problem_num ?? null, topic_num: a.topic_num ?? null, at: a.at, user_id: user.id } }); }
  saveLocal(); emit('all');
}

// ---------- account ----------
async function pullCloud() {
  if (!sb || !user) return;
  setSync('syncing');
  const [pp, tp, mi, ac] = await Promise.all([
    sb.from('problem_progress').select('*'),
    sb.from('topic_progress').select('*'),
    sb.from('mistakes').select('*').order('made_on', { ascending: false }).limit(2000),
    sb.from('activity').select('*').order('at', { ascending: true }).limit(5000),
  ]);
  const err = pp.error || tp.error || mi.error || ac.error;
  if (err) throw err;
  const st = await sb.from('study_log').select('day,minutes').limit(1000);
  const fresh = empty();
  fresh.prefs = loadLocal(user.id).prefs || {};
  for (const r of pp.data) fresh.problems[r.problem_num] = r;
  for (const r of tp.data) fresh.topics[r.topic_num] = r;
  fresh.mistakes = mi.data;
  fresh.activity = ac.data;
  fresh.study = {};
  if (!st.error) for (const r of st.data) fresh.study[r.day] = r.minutes;
  return fresh;
}

async function startSession(sessionUser) {
  user = { id: sessionUser.id, email: sessionUser.email };
  state = loadLocal(user.id);  // show the local copy at once
  emit('all');
  try {
    const cloud = await pullCloud();
    const cloudEmpty = !Object.keys(cloud.problems).length && !Object.keys(cloud.topics).length && !cloud.mistakes.length;
    const guest = loadLocal(null);
    const guestHas = Object.keys(guest.problems).length || Object.keys(guest.topics).length || guest.mistakes.length;
    state = cloud;
    saveLocal();
    if (cloudEmpty && guestHas) {
      // First sign-in on this browser: move the guest progress into the account.
      importJSON(JSON.stringify({ data: guest }));
      localStorage.removeItem(keyFor(null));
    }
    emit('all');
    await flush();
    if (!getQueue().length) setSync('synced');
  } catch (e) {
    setSync(navigator.onLine ? 'error' : 'offline', e.message || String(e));
  }
}

export async function initAuth() {
  state = loadLocal(null);
  if (!sb) { setSync('local'); emit('all'); return; }
  sb.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') { location.hash = '#/account/new-password'; }
    if (event === 'SIGNED_OUT') { user = null; state = loadLocal(null); setSync('local'); emit('all'); }
    if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session?.user && session.user.id !== user?.id) {
      // run outside the auth callback (recommended by Supabase)
      setTimeout(() => startSession(session.user), 0);
    }
  });
  const { data } = await sb.auth.getSession();
  if (!data.session) { setSync('local'); emit('all'); }
}

const redirectTo = () => location.origin + location.pathname;
export async function signupsOpen() {
  if (!sb) return false;
  const { data, error } = await sb.rpc('signups_open');
  if (error) throw error;
  return data === true;
}
export async function signUp(email, password) {
  if (!sb) throw new Error('Accounts are not set up on this copy of the site.');
  const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo() } });
  if (error) {
    if (/database error|closed|limit/i.test(error.message)) throw new Error('Sign-ups are closed: this site has reached its account limit.');
    throw error;
  }
  return data;
}
export async function signIn(email, password) {
  if (!sb) throw new Error('Accounts are not set up on this copy of the site.');
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
}
export async function signOut() { if (sb) await sb.auth.signOut(); }
export async function sendReset(email) {
  if (!sb) throw new Error('Accounts are not set up on this copy of the site.');
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: redirectTo() });
  if (error) throw error;
}
export async function setNewPassword(password) {
  const { error } = await sb.auth.updateUser({ password });
  if (error) throw error;
}
export const pendingChanges = () => getQueue().length;
export const retrySync = () => flush();
