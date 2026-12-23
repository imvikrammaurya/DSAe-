// Small, safe Markdown renderer for the content of DSA_TOPICS_IN_ORDER.md.
// Everything is HTML-escaped FIRST, then a few known patterns are turned into
// tags, so no raw HTML from any text can ever run on the page.
// It also links things together: "topic 6", "Stage 3", "(739, M)" problem refs
// and the names of guide sections all become links.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let DATA = null;
export function setData(d) { DATA = d; }

// Phrases that point to a guide page. Longest first.
const GUIDE_PHRASES = [
  ['How to read and start any problem', 'how-to-read-and-start-any-problem'],
  ['How much DSA time a day', 'how-much-dsa-time-a-day'],
  ['How to not quit', 'how-to-not-quit'],
  ['Why DSA is still worth it', 'why-dsa-is-still-worth-it'],
  ['Where the problems come from', 'where-the-problems-come-from'],
  ['How to learn any topic', 'how-to-learn-any-topic'],
  ['How to read each topic', 'how-to-read-each-topic'],
  ['Daily LeetCode routine', 'daily-leetcode-routine'],
  ['Progress checklist', 'progress-checklist'],
  ['the hint ladder', 'stuck-on-a-problem-and-don-t-want-the-answer'],
  ['hint ladder', 'stuck-on-a-problem-and-don-t-want-the-answer'],
  ['constraints table', 'how-to-read-and-start-any-problem'],
  ['stuck plan', 'how-to-not-quit'],
  ['Month map', 'month-map'],
  ['month map', 'month-map'],
  ['Sources', 'sources'],
];
const PAGE_PHRASES = [
  ['mistake journal', '#/journal'],
  ['Mistake journal', '#/journal'],
  ['stuck list', '#/journal'],
  ['Stuck list', '#/journal'],
];

// Run fn on text parts only (not inside tags, <a>, or <code>).
function mapText(html, fn) {
  const parts = html.split(/(<[^>]+>)/);
  let skip = 0;
  return parts.map((p) => {
    if (p.startsWith('<')) {
      if (/^<(a|code)\b/i.test(p)) skip++;
      else if (/^<\/(a|code)>/i.test(p)) skip = Math.max(0, skip - 1);
      return p;
    }
    return skip ? p : fn(p);
  }).join('');
}

function topicLink(n) {
  const t = DATA?.topics.find((x) => x.n === Number(n));
  return t ? `<a class="tlink" href="#/topic/${n}" title="Topic ${n}: ${esc(t.title)}">${n}</a>` : String(n);
}

function problemChip(num, diff) {
  const p = DATA?.problems[num];
  const name = p ? p.name : `Problem ${num}`;
  return `<a class="pchip d-${diff}" href="#/problem/${num}" title="${esc(name)}">${num}<span>${diff}</span></a>`;
}

export function inline(text, opts = {}) {
  let h = esc(text);
  // code
  h = h.replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`);
  // bold
  h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // markdown links [text](https://...)
  h = h.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`);
  // bare https links
  h = mapText(h, (t) => t.replace(/https:\/\/[^\s<)]+[^\s<).,;:]/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer" class="ext">${u}</a>`));
  if (opts.plain) return h;
  // problem refs "(123, M)"
  h = mapText(h, (t) => t.replace(/\((\d{1,4}), ([EMH])\)/g, (_, n, d) => problemChip(Number(n), d)));
  // "LeetCode 739"
  h = mapText(h, (t) => t.replace(/\bLeetCode (\d{1,4})\b/g, (m, n) => (DATA?.problems[n] ? `<a href="#/problem/${n}">${m}</a>` : m)));
  // topic refs: "topic 6", "topics 4 and 5", "topics 36 to 40", "topics 10, 11"
  h = mapText(h, (t) => t.replace(/\b(topics?) ((?:\d+)(?:(?:,\s*|\s+and\s+|\s+or\s+|\s+to\s+)\d+)*)/gi,
    (_, w, nums) => `${w} ${nums.replace(/\d+/g, (n) => topicLink(n))}`));
  // "Stage 3"
  h = mapText(h, (t) => t.replace(/\bStage (\d{1,2})\b/g, (m, n) => (DATA?.stages.some((s) => s.n === Number(n)) ? `<a href="#/stage/${n}">${m}</a>` : m)));
  // guide phrases (only first time per text)
  if (!opts.noGuides) {
    const used = new Set();
    for (const [phrase, id] of GUIDE_PHRASES) {
      if (opts.currentGuide === id || used.has(id)) continue;
      const re = new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
      let done = false;
      h = mapText(h, (t) => (done ? t : t.replace(re, (m) => { done = true; used.add(id); return `<a class="glink" href="#/guide/${id}">${m}</a>`; })));
    }
    for (const [phrase, href] of PAGE_PHRASES) {
      if (opts.currentPage === href) continue;
      let done = false;
      const re = new RegExp(`\\b${phrase}\\b`);
      h = mapText(h, (t) => (done ? t : t.replace(re, (m) => { done = true; return `<a class="glink" href="${href}">${m}</a>`; })));
    }
  }
  h = h.replace(/★/g, '<span class="star" title="In NeetCode 150">★</span>');
  return h;
}

// Block-level Markdown -> HTML.
export function render(md, opts = {}) {
  const lines = String(md || '').split('\n');
  const out = [];
  let i = 0;
  const isTableRow = (l) => /^\s*\|.*\|\s*$/.test(l);
  while (i < lines.length) {
    let line = lines[i];
    if (!line.trim() || line.trim() === '---') { i++; continue; }
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const buf = []; i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++;
      out.push(`<div class="codeblock"><pre><code data-lang="${esc(lang)}">${esc(buf.join('\n'))}</code></pre><button class="copy-btn" type="button" data-copy>Copy</button>${opts.templates ? '<button class="copy-btn try-btn" type="button" data-try>Try in editor</button>' : ''}</div>`);
      continue;
    }
    let m;
    if ((m = line.match(/^(#{2,4}) (.*)$/))) {
      const lvl = Math.min(4, m[1].length + 1);
      const id = m[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      out.push(`<h${lvl} id="h-${id}">${inline(m[2], opts)}</h${lvl}>`);
      i++; continue;
    }
    if (isTableRow(line)) {
      const rows = [];
      while (i < lines.length && isTableRow(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(2).map(cells);
      out.push(`<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c, opts)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c, opts)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (line.startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote class="sticky">${render(buf.join('\n'), opts)}</blockquote>`);
      continue;
    }
    if (/^\s*(- |\d+\. )/.test(line)) {
      // nested list by indentation
      const items = [];
      while (i < lines.length && (/^\s*(- |\d+\. )/.test(lines[i]) || (lines[i].startsWith('    ') && lines[i].trim()))) {
        items.push(lines[i++]);
      }
      out.push(renderList(items, opts));
      continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,4} |```|>|\s*- |\s*\d+\. |\s*\|)/.test(lines[i])) buf.push(lines[i++]);
    if (!buf.length) { buf.push(lines[i++]); }
    out.push(`<p>${inline(buf.join(' '), opts)}</p>`);
  }
  return out.join('\n');
}

function renderList(items, opts) {
  const indentOf = (l) => l.match(/^\s*/)[0].length;
  const base = indentOf(items[0]);
  const ordered = /^\s*\d+\. /.test(items[0]);
  let html = ordered ? '<ol>' : '<ul>';
  let k = 0;
  while (k < items.length) {
    const l = items[k];
    const txt = l.trim().replace(/^(- |\d+\. )/, '');
    const kids = [];
    k++;
    while (k < items.length && indentOf(items[k]) > base) kids.push(items[k++]);
    let body;
    const cb = txt.match(/^\[( |x)\]\s+(.*)$/);
    if (cb) body = `<label class="md-check"><input type="checkbox" ${cb[1] === 'x' ? 'checked' : ''}> <span>${inline(cb[2], opts)}</span></label>`;
    else body = inline(txt, opts);
    html += `<li>${body}${kids.length ? renderList(kids, opts) : ''}</li>`;
  }
  return html + (ordered ? '</ol>' : '</ul>');
}
