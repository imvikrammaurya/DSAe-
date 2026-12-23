// Turns content/DSA_TOPICS_IN_ORDER.md into data/dsa.json, which the website reads.
// Run it every time you edit the .md file:   node scripts/build-data.mjs
// It never changes the .md file. It only writes data/dsa.json.

import fs from 'node:fs';

const root = new URL('..', import.meta.url);
const md = fs.readFileSync(new URL('content/DSA_TOPICS_IN_ORDER.md', root), 'utf8').replace(/\r\n/g, '\n');
const links = JSON.parse(fs.readFileSync(new URL('data/problem-links.json', root), 'utf8'));
const lines = md.split('\n');

const slugify = (s) => s.toLowerCase().replace(/[`*]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// ---------- split into "## " sections ----------
const sections = [];
let cur = null;
let title = '';
const intro = [];
for (const line of lines) {
  if (line.startsWith('# ') && !title) { title = line.slice(2).trim(); continue; }
  if (line.startsWith('## ')) {
    cur = { title: line.slice(3).trim(), lines: [] };
    sections.push(cur);
    continue;
  }
  if (cur) cur.lines.push(line); else intro.push(line);
}
const trimBlock = (arr) => {
  const a = [...arr];
  while (a.length && (a[0].trim() === '' || a[0].trim() === '---')) a.shift();
  while (a.length && (a[a.length - 1].trim() === '' || a[a.length - 1].trim() === '---')) a.pop();
  return a.join('\n');
};

// ---------- problems ----------
const problems = {}; // num -> problem
function addProblem(num, name, diff, extra = {}) {
  num = Number(num);
  let p = problems[num];
  if (!p) {
    const l = links.byNumber[num] || {};
    const slug = l.slug || links.byTitle[norm(name)] || slugify(name);
    p = problems[num] = { num, name: name.trim(), diff, slug, nc150: false, video: l.video || null, pattern: l.pattern || null, tags: [], needs: [], seen: [] };
  }
  if (extra.star) p.nc150 = true;
  if (extra.tags) for (const t of extra.tags) if (!p.tags.includes(t)) p.tags.push(t);
  if (extra.needs && !p.needs.includes(extra.needs)) p.needs.push(extra.needs);
  if (extra.where) {
    const key = JSON.stringify(extra.where);
    if (!p.seen.some((s) => JSON.stringify(s) === key)) p.seen.push(extra.where);
  }
  return p;
}

// Split a list at top-level ", " "; " ". " (ignores separators inside () and []).
function splitTop(text) {
  const out = []; let depth = 0; let buf = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    if (depth === 0 && (ch === ',' || ch === ';' || ch === '.') && text[i + 1] === ' ') { out.push(buf); buf = ''; i++; continue; }
    buf += ch;
  }
  if (buf.trim()) out.push(buf);
  return out.map((s) => s.trim()).filter(Boolean);
}
const balanced = (s) => { let d = 0; for (const c of s) { if (c === '(') d++; if (c === ')') { d--; if (d < 0) return false; } } return d === 0; };

// Parse a list of problems. Returns [{num,name,diff,star,needs,tags,label}]
function parseList(text, startLabel = 'main') {
  const items = []; let label = startLabel;
  let pending = ''; // for names that were split on ", " (like Pow(x, n))
  for (let seg of splitTop(text)) {
    const lm = seg.match(/^(Later|Bonus|Core|Optional|Hard|Then)\s*:\s*/i);
    if (lm) { label = lm[1].toLowerCase(); seg = seg.slice(lm[0].length); }
    seg = (pending ? pending + ', ' : '') + seg; pending = '';
    const re = /\((\d+), ([EMH])\)/g; let m; let found = null;
    while ((m = re.exec(seg))) {
      const name = seg.slice(0, m.index).replace(/^(then\s+)?(re-solve|redo)\s+/i, '').trim();
      if (balanced(name) && /^[A-Z0-9]/.test(name)) { found = { m, name }; break; }
    }
    if (!found) {
      if (/\(\s*\d*$/.test(seg) || /\([^)]*$/.test(seg)) pending = seg; // unfinished bracket, join with next
      continue;
    }
    const rest = seg.slice(found.m.index + found.m[0].length);
    const needs = (rest.match(/\(needs:\s*([^]*)\)\s*$/) || rest.match(/\(needs:\s*(.*?)\)(?=\s|$)/) || [])[1];
    const tags = (rest.match(/\[([^\]]+)\]/) || [])[1];
    items.push({ num: Number(found.m[1]), name: found.name, diff: found.m[2], star: rest.includes('★'), needs: needs ? needs.trim() : null, tags: tags ? tags.split(/;\s*/) : [], label, resolve: /^re-solve/i.test(seg) });
  }
  return items;
}
// Every "(123, M)" in any text, with the name just before it (best effort).
function findAll(text) {
  const out = []; const re = /\((\d+), ([EMH])\)/g; let m;
  while ((m = re.exec(text))) out.push({ num: Number(m[1]), diff: m[2] });
  return out;
}

// "(1) text (2) text" -> ["text", "text"]. Only splits where "(n)" is followed by a capital, a backtick or a quote.
function splitNumbered(text) {
  // Find "(1) ", then "(2) ", then "(3) " ... in order, so "(0)" inside code never splits.
  const out = []; let pos = text.indexOf('(1) ');
  if (pos < 0) return [text.trim()];
  for (let k = 1; ; k++) {
    const start = pos + `(${k}) `.length;
    const next = text.indexOf(`(${k + 1}) `, start);
    out.push(text.slice(start, next < 0 ? undefined : next).trim());
    if (next < 0) break;
    pos = next;
  }
  return out.filter(Boolean);
}

// ---------- topics ----------
const topicsSec = sections.find((s) => s.title === 'The topics');
const stages = []; const topics = []; const recaps = [];
let stage = null; let topic = null; let field = null; let chunk = null; let recap = null;
const FIELD_MAP = [
  [/^What:/, 'what'], [/^Why:/, 'why'], [/^Real-world examples[^:]*:/, 'realWorld'], [/^Know these first:/, 'knowFirst'],
  [/^How to spot and start:/, 'spot'], [/^Learn from:/, 'learnFrom'], [/^Smaller chunks[^:]*:/, 'chunksIntro'],
  [/^LeetCode to solve:/, 'leetcode'], [/^\*\*More interview problems:\*\*/, 'more'], [/^Stuck\? Hints for this topic[^:]*:/, 'hints'],
  [/^Done when:/, 'doneWhen'], [/^\*\*Mixed review[^*]*\*\*/, 'review'],
];
for (const raw of topicsSec.lines) {
  const line = raw.replace(/\s+$/, '');
  let m;
  if ((m = line.match(/^### Stage (\d+): (.*)$/))) {
    const t = m[2]; const when = (t.match(/\(([^)]*)\)\s*$/) || [])[1] || '';
    stage = { n: Number(m[1]), title: t.replace(/\s*\([^)]*\)\s*$/, ''), when, dailyTarget: '', notes: [], topics: [] };
    stages.push(stage); topic = null; recap = null; continue;
  }
  if (!stage) continue;
  if ((m = line.match(/^\*\*Daily target:\*\*\s*(.*)$/))) { stage.dailyTarget = m[1]; continue; }
  if ((m = line.match(/^> \*\*Quick recap before topic (\d+)[^*]*\*\*/))) { recap = { before: Number(m[1]), redo: '', remember: '' }; recaps.push(recap); topic = null; continue; }
  if (recap && (m = line.match(/^> - Redo first:\s*(.*)$/))) { recap.redo = m[1]; continue; }
  if (recap && (m = line.match(/^> - Remember:\s*(.*)$/))) { recap.remember = m[1]; continue; }
  if ((m = line.match(/^- \[ \] \*\*(\d+)\. (.*)\*\*$/))) {
    recap = null;
    topic = { n: Number(m[1]), title: m[2], stage: stage.n, fields: {}, chunks: [], lists: {} };
    topics.push(topic); stage.topics.push(topic.n); field = null; chunk = null; continue;
  }
  if (!topic) { if (line.trim() && !line.startsWith('>')) stage.notes.push(line.trim()); continue; }
  if ((m = line.match(/^  - (.*)$/))) {
    const body = m[1]; chunk = null; field = null;
    for (const [re, key] of FIELD_MAP) {
      const fm = body.match(re);
      if (fm) { field = key; topic.fields[key] = body.slice(fm[0].length).trim(); break; }
    }
    if (!field) { field = 'extra'; (topic.fields.extra ||= []).push(body); }
    continue;
  }
  if ((m = line.match(/^    (\d+)\. \*\*(.+?):\*\*\s*(.*)$/))) {
    const text = m[3];
    const learn = (text.match(/Learn: (.*?)(?= Backup:| Practice:|$)/) || [])[1] || '';
    const backup = (text.match(/Backup: (.*?)(?= Practice:|$)/) || [])[1] || '';
    const practice = (text.match(/Practice: (.*)$/) || [])[1] || '';
    const what = text.split(/ Learn: /)[0];
    chunk = { n: Number(m[1]), title: m[2], what, learn: learn.replace(/\.$/, ''), backup: backup.replace(/\.$/, ''), practice };
    topic.chunks.push(chunk); continue;
  }
}

// lists + problem registry
for (const t of topics) {
  const f = t.fields;
  if (f.leetcode) {
    const items = parseList(f.leetcode, 'main');
    t.lists.main = items.filter((i) => i.label === 'main' || i.label === 'then').map((i) => i.num);
    t.lists.later = items.filter((i) => i.label === 'later').map((i) => i.num);
    for (const i of items) addProblem(i.num, i.name, i.diff, { star: i.star, needs: i.needs, tags: i.tags, where: { topic: t.n, list: i.label === 'later' ? 'later' : 'main' } });
    const bonus = f.leetcode.match(/Bonus:\s*(.*)$/);
    if (bonus) t.bonus = bonus[1];
  }
  if (f.more) {
    const items = parseList(f.more, 'core');
    t.lists.core = items.filter((i) => i.label === 'core').map((i) => i.num);
    t.lists.optional = items.filter((i) => i.label === 'optional').map((i) => i.num);
    for (const i of items) addProblem(i.num, i.name, i.diff, { star: i.star, needs: i.needs, tags: i.tags, where: { topic: t.n, list: i.label } });
  }
  if (f.review) {
    const items = parseList(f.review, 'main');
    t.lists.review = items.map((i) => i.num);
    t.reviewResolve = items.filter((i) => i.resolve).map((i) => i.num);
    for (const i of items) addProblem(i.num, i.name, i.diff, { star: i.star, needs: i.needs, tags: i.tags, where: { topic: t.n, list: 'review' } });
  }
  for (const c of t.chunks) {
    const items = parseList(c.practice, 'main');
    c.problems = items.map((i) => i.num);
    for (const i of items) addProblem(i.num, i.name, i.diff, { star: i.star, where: { topic: t.n, list: 'chunk', chunk: c.n } });
  }
  if (f.hints) {
    t.hints = splitNumbered(f.hints);
  }
  if (f.realWorld) {
    t.examples = splitNumbered(f.realWorld);
  }
  t.knowTopics = [];
  if (f.knowFirst) {
    for (const mm of f.knowFirst.matchAll(/topics? ((?:\d+)(?:(?:,\s*|\s+and\s+|\s+or\s+)\d+)*)/g)) {
      for (const n of mm[1].match(/\d+/g)) if (!t.knowTopics.includes(Number(n))) t.knowTopics.push(Number(n));
    }
  }
}
for (const r of recaps) {
  r.problems = parseList(r.redo.replace(/\band\b/g, ',').replace(/^Redo\s+/, ''), 'main').map((i) => i.num);
  for (const n of r.problems) { const p = problems[n]; if (p) addProblem(n, p.name, p.diff, { where: { topic: r.before, list: 'recap' } }); }
}

// problems mentioned only elsewhere (guides) still get an entry if we know the name
const guides = [];
for (const s of sections) {
  if (s.title === 'The topics') continue;
  const id = slugify(s.title.replace(/\(.*?\)/g, ''));
  guides.push({ id, title: s.title, md: trimBlock(s.lines) });
}
// "Practice" text in guides
for (const g of guides) {
  for (const it of findAll(g.md)) if (!problems[it.num]) {
    const before = g.md.slice(0, g.md.indexOf(`(${it.num}, ${it.diff})`));
    const name = (before.match(/([A-Z][A-Za-z0-9 '\-()]+?)\s*$/) || [])[1];
    if (name) addProblem(it.num, name, it.diff, {});
  }
}

// Mark NeetCode 150 from the NeetCode data too (it is the official list).
for (const p of Object.values(problems)) if (links.byNumber[p.num]?.nc150) p.nc150 = true;

// Prefer a "first topic" for each problem (where it is first taught).
const order = { main: 0, later: 1, chunk: 2, core: 3, optional: 4, review: 5, recap: 6 };
for (const p of Object.values(problems)) {
  p.seen.sort((a, b) => a.topic - b.topic || order[a.list] - order[b.list]);
  const home = p.seen.find((s) => ['main', 'later', 'core', 'optional'].includes(s.list)) || p.seen[0];
  p.topic = home ? home.topic : null;
  p.group = home ? home.list : null;
}

// Stage of each topic + small cleanup
for (const t of topics) { t.stageTitle = stages.find((s) => s.n === t.stage).title; }

const intro2 = trimBlock(intro);
const data = {
  title,
  intro: intro2,
  builtAt: new Date().toISOString().slice(0, 10),
  stages,
  topics,
  recaps,
  guides,
  problems,
};
fs.writeFileSync(new URL('data/dsa.json', root), JSON.stringify(data));

// ---------- report ----------
const all = Object.values(problems);
const inLists = new Set();
for (const t of topics) for (const k of ['main', 'later', 'core', 'optional', 'review']) for (const n of t.lists[k] || []) inLists.add(n);
const core = new Set(); const opt = new Set();
for (const t of topics) { (t.lists.core || []).forEach((n) => core.add(n)); (t.lists.optional || []).forEach((n) => opt.add(n)); }
console.log(`stages ${stages.length}, topics ${topics.length}, recaps ${recaps.length}, guides ${guides.length}`);
console.log(`chunks ${topics.reduce((a, t) => a + t.chunks.length, 0)}, review sets ${topics.filter((t) => t.lists.review?.length).length}`);
console.log(`problems total ${all.length}, in lists ${inLists.size}, nc150 ${all.filter((p) => p.nc150).length}, core ${core.size}, optional ${opt.size}, with video ${all.filter((p) => p.video).length}`);
const noLink = all.filter((p) => !links.byNumber[p.num]);
if (noLink.length) console.log('No exact link data (slug guessed from name):', noLink.map((p) => `${p.num} ${p.slug}`).join(', '));
