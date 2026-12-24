// "See it move": step-by-step animated visualizers for each DSA pattern.
// Each visualizer turns an input into a list of FRAMES (snapshots). The player
// shows one frame at a time with Play / Pause / Step / Back / Speed controls,
// highlights the Python line that is running, and explains the step in words.
// Everything is plain HTML/SVG + CSS (no libraries), so pages stay light.
import { esc } from './md.js';

// ---------- small helpers ----------
const clone = (x) => JSON.parse(JSON.stringify(x));
const nums = (s, max = 12) => {
  const a = String(s).split(/[\s,]+/).filter(Boolean).map(Number);
  if (!a.length || a.some((n) => !Number.isFinite(n) || Math.abs(n) > 999)) throw new Error('Type whole numbers between -999 and 999, separated by commas.');
  if (a.length > max) throw new Error(`Use at most ${max} numbers so it fits on the screen.`);
  return a.map((n) => Math.trunc(n));
};
const word = (s, max = 14) => {
  const w = String(s).trim();
  if (!w || w.length > max || !/^[A-Za-z()[\]{}]+$/.test(w)) throw new Error(`Type up to ${max} letters (or brackets) with no spaces.`);
  return w;
};
const arr = (id, label, values, extra = {}) => ({ id, label, items: values.map((v, i) => ({ k: `${id}${i}`, v })), ptrs: {}, marks: {}, band: null, ...extra });

// Lay out a binary tree given {id: {l, r}} children and a root. x = inorder position.
function layoutBinary(root, kids) {
  const pos = {}; let x = 0;
  const walk = (id, d) => { if (id == null) return; walk(kids[id]?.l, d + 1); pos[id] = { x: x++, y: d }; walk(kids[id]?.r, d + 1); };
  walk(root, 0); return pos;
}
// Lay out any tree {id: [children]}: leaves get the next x, parents sit in the middle.
function layoutTree(root, kids) {
  const pos = {}; let x = 0;
  const walk = (id, d) => {
    const c = kids[id] || [];
    if (!c.length) { pos[id] = { x: x++, y: d }; return; }
    c.forEach((k) => walk(k, d + 1));
    pos[id] = { x: (pos[c[0]].x + pos[c[c.length - 1]].x) / 2, y: d };
  };
  walk(root, 0); return pos;
}

// ---------- the visualizers ----------
export const VIZ = {};
const def = (id, v) => { VIZ[id] = { id, ...v }; };

def('best-so-far', {
  title: 'Best so far: Best Time to Buy and Sell Stock', topics: [4], input: '7, 1, 5, 3, 6, 4', inputLabel: 'Prices',
  code: ['best, low = 0, prices[0]', 'for p in prices:', '    low = min(low, p)', '    best = max(best, p - low)', 'return best'],
  frames(s) {
    const a = nums(s); const F = []; let low = a[0]; let best = 0; let lowI = 0;
    F.push({ line: 0, caption: 'Start: the cheapest day so far is day 0, and the best profit is 0.', arrays: [arr('p', 'prices', a, { ptrs: { low: 0 } })], kv: [{ label: 'variables', entries: [['low', low], ['best', best]] }] });
    a.forEach((p, i) => {
      if (p < low) { low = p; lowI = i; }
      const profit = p - low; const better = profit > best; best = Math.max(best, profit);
      F.push({ line: better ? 3 : 2, caption: `Day ${i} costs ${p}. Cheapest so far is ${low}. Selling today gives ${profit}. ${better ? 'That beats the best, so best = ' + best + '.' : 'Best stays ' + best + '.'}`, arrays: [arr('p', 'prices', a, { ptrs: { i, low: lowI }, marks: { [i]: better ? 'ok' : 'cur', [lowI]: 'low' } })], kv: [{ label: 'variables', entries: [['low', low], ['best', best]], hi: better ? 'best' : 'low' }] });
    });
    F.push({ line: 4, caption: `Done in ONE walk: O(n) time, O(1) space. Answer: ${best}.`, arrays: [arr('p', 'prices', a, { marks: { [lowI]: 'low' } })], kv: [{ label: 'variables', entries: [['low', low], ['best', best]], hi: 'best' }], done: true });
    return F;
  },
});

def('two-sum-hash', {
  title: 'Hashing: Two Sum with a dict', topics: [6], input: '2, 7, 11, 15 | 9', inputLabel: 'Numbers | target',
  code: ['seen = {}', 'for i, x in enumerate(nums):', '    if target - x in seen:', '        return [seen[target - x], i]', '    seen[x] = i'],
  frames(s) {
    const [left, right] = String(s).split('|'); const a = nums(left); const t = right == null ? 9 : nums(right, 1)[0];
    const F = []; const seen = [];
    F.push({ line: 0, caption: `Target is ${t}. The dict remembers every number we already saw (number → index).`, arrays: [arr('n', 'nums', a)], kv: [{ label: 'seen (dict)', entries: [] }] });
    for (let i = 0; i < a.length; i++) {
      const need = t - a[i]; const hit = seen.find((e) => e[0] === need);
      F.push({ line: 2, caption: `x = ${a[i]}. We need ${t} - ${a[i]} = ${need}. Is ${need} in the dict? ${hit ? 'YES!' : 'No.'} Checking a dict is O(1).`, arrays: [arr('n', 'nums', a, { ptrs: { i }, marks: { [i]: 'cur', ...(hit ? { [hit[1]]: 'ok' } : {}) } })], kv: [{ label: 'seen (dict)', entries: clone(seen), hi: hit ? need : null }] });
      if (hit) { F.push({ line: 3, caption: `Found it: indexes [${hit[1]}, ${i}]. One loop instead of two: O(n) instead of O(n²).`, arrays: [arr('n', 'nums', a, { marks: { [i]: 'ok', [hit[1]]: 'ok' } })], kv: [{ label: 'seen (dict)', entries: clone(seen), hi: need }], done: true }); return F; }
      seen.push([a[i], i]);
      F.push({ line: 4, caption: `Remember ${a[i]} → index ${i} for later.`, arrays: [arr('n', 'nums', a, { ptrs: { i }, marks: { [i]: 'seen' } })], kv: [{ label: 'seen (dict)', entries: clone(seen), hi: a[i] }] });
    }
    F.push({ line: 1, caption: 'No pair adds up to the target.', arrays: [arr('n', 'nums', a)], kv: [{ label: 'seen (dict)', entries: clone(seen) }], done: true });
    return F;
  },
});

def('prefix-sum', {
  title: 'Prefix sums: the sum of any range in O(1)', topics: [7], input: '3, 1, 4, 1, 5, 9 | 2 4', inputLabel: 'Numbers | from to',
  code: ['prefix = [0]', 'for x in nums:', '    prefix.append(prefix[-1] + x)', '# sum(i..j) = prefix[j+1] - prefix[i]'],
  frames(s) {
    const [l, r] = String(s).split('|'); const a = nums(l); let [qi, qj] = r ? nums(r, 2) : [1, 3];
    qi = Math.max(0, Math.min(qi, a.length - 1)); qj = Math.max(qi, Math.min(qj ?? qi, a.length - 1));
    const P = [0]; const F = [];
    F.push({ line: 0, caption: 'prefix[k] will hold the total of the first k numbers. It starts with 0.', arrays: [arr('n', 'nums', a), arr('p', 'prefix', P)] });
    a.forEach((x, i) => { P.push(P[P.length - 1] + x); F.push({ line: 2, caption: `prefix[${i + 1}] = prefix[${i}] + ${x} = ${P[i + 1]}: a running total, like a bank balance.`, arrays: [arr('n', 'nums', a, { marks: { [i]: 'cur' } }), arr('p', 'prefix', P.slice(), { marks: { [i + 1]: 'ok' } })] }); });
    const sum = P[qj + 1] - P[qi];
    F.push({ line: 3, caption: `Sum from index ${qi} to ${qj} = prefix[${qj + 1}] - prefix[${qi}] = ${P[qj + 1]} - ${P[qi]} = ${sum}. No loop needed!`, arrays: [arr('n', 'nums', a, { band: [qi, qj] }), arr('p', 'prefix', P, { marks: { [qj + 1]: 'ok', [qi]: 'bad' } })], done: true });
    return F;
  },
});

def('two-pointers', {
  title: 'Two pointers: pair with a target sum in a sorted list', topics: [9], input: '1, 3, 4, 6, 8, 11 | 10', inputLabel: 'Sorted numbers | target',
  code: ['left, right = 0, len(a) - 1', 'while left < right:', '    s = a[left] + a[right]', '    if s == target: return [left, right]', '    if s < target: left += 1', '    else: right -= 1'],
  frames(s) {
    const [l, r] = String(s).split('|'); const a = nums(l).sort((x, y) => x - y); const t = r == null ? 10 : nums(r, 1)[0];
    const F = []; let L = 0; let R = a.length - 1;
    F.push({ line: 0, caption: `The list is sorted. Put one pointer at each end. Target ${t}.`, arrays: [arr('a', 'a (sorted)', a, { ptrs: { left: L, right: R } })] });
    while (L < R) {
      const sum = a[L] + a[R];
      if (sum === t) { F.push({ line: 3, caption: `${a[L]} + ${a[R]} = ${t}. Found it! Each step removed one number, so O(n).`, arrays: [arr('a', 'a (sorted)', a, { ptrs: { left: L, right: R }, marks: { [L]: 'ok', [R]: 'ok' } })], done: true }); return F; }
      const small = sum < t;
      F.push({ line: small ? 4 : 5, caption: `${a[L]} + ${a[R]} = ${sum} is ${small ? 'too small, so move LEFT up (bigger numbers)' : 'too big, so move RIGHT down (smaller numbers)'}.`, arrays: [arr('a', 'a (sorted)', a, { ptrs: { left: L, right: R }, marks: { [small ? L : R]: 'bad' } })] });
      if (small) L++; else R--;
    }
    F.push({ line: 1, caption: 'The pointers met: no pair adds up to the target.', arrays: [arr('a', 'a (sorted)', a, { ptrs: { left: L, right: R } })], done: true });
    return F;
  },
});

def('window-fixed', {
  title: 'Sliding window (fixed size k): best sum of k in a row', topics: [10], input: '1, 12, -5, -6, 50, 3 | 3', inputLabel: 'Numbers | k',
  code: ['window = sum(a[:k]); best = window', 'for right in range(k, len(a)):', '    window += a[right] - a[right - k]', '    best = max(best, window)'],
  frames(s) {
    const [l, r] = String(s).split('|'); const a = nums(l); const k = Math.max(1, Math.min(r ? nums(r, 1)[0] : 3, a.length));
    const F = []; let w = a.slice(0, k).reduce((x, y) => x + y, 0); let best = w; let bestL = 0;
    F.push({ line: 0, caption: `Build the first window of ${k}: sum = ${w}.`, arrays: [arr('a', 'a', a, { band: [0, k - 1] })], kv: [{ label: 'variables', entries: [['window', w], ['best', best]] }] });
    for (let right = k; right < a.length; right++) {
      w += a[right] - a[right - k]; const better = w > best; if (better) { best = w; bestL = right - k + 1; }
      F.push({ line: better ? 3 : 2, caption: `Slide: add ${a[right]} (new on the right), remove ${a[right - k]} (leaving on the left). window = ${w}. ${better ? 'New best!' : ''}`, arrays: [arr('a', 'a', a, { band: [right - k + 1, right], marks: { [right]: 'ok', [right - k]: 'bad' } })], kv: [{ label: 'variables', entries: [['window', w], ['best', best]], hi: better ? 'best' : 'window' }] });
    }
    F.push({ line: 3, caption: `Done. We never re-added the whole window: O(n). Best sum = ${best}.`, arrays: [arr('a', 'a', a, { band: [bestL, bestL + k - 1] })], kv: [{ label: 'variables', entries: [['window', w], ['best', best]], hi: 'best' }], done: true });
    return F;
  },
});

def('window-variable', {
  title: 'Sliding window (grow and shrink): longest part with no repeated letter', topics: [11], input: 'abcabcbb', inputLabel: 'Text', text: true,
  code: ['left = 0; seen = set(); best = 0', 'for right, ch in enumerate(s):', '    while ch in seen:', '        seen.remove(s[left]); left += 1', '    seen.add(ch)', '    best = max(best, right - left + 1)'],
  frames(inp) {
    const s = word(inp).split(''); const F = []; let L = 0; const seen = new Set(); let best = 0; let bl = 0;
    F.push({ line: 0, caption: 'RIGHT always moves forward. LEFT moves only when the window breaks the rule (a repeated letter).', arrays: [arr('s', 's', s)], kv: [{ label: 'seen (set)', entries: [] }, { label: 'variables', entries: [['best', 0]] }] });
    s.forEach((ch, R) => {
      while (seen.has(ch)) {
        F.push({ line: 3, caption: `'${ch}' is already in the window, so shrink: remove '${s[L]}' and move LEFT.`, arrays: [arr('s', 's', s, { band: [L, R - 1], ptrs: { left: L, right: R }, marks: { [R]: 'bad', [L]: 'bad' } })], kv: [{ label: 'seen (set)', entries: [...seen].map((c) => [c, '✓']), hi: ch }, { label: 'variables', entries: [['best', best]] }] });
        seen.delete(s[L]); L++;
      }
      seen.add(ch); const len = R - L + 1; const better = len > best; if (better) { best = len; bl = L; }
      F.push({ line: better ? 5 : 4, caption: `Add '${ch}'. Window "${s.slice(L, R + 1).join('')}" has length ${len}. ${better ? 'New best!' : ''}`, arrays: [arr('s', 's', s, { band: [L, R], ptrs: { left: L, right: R }, marks: { [R]: 'ok' } })], kv: [{ label: 'seen (set)', entries: [...seen].map((c) => [c, '✓']), hi: ch }, { label: 'variables', entries: [['best', best]], hi: better ? 'best' : null }] });
    });
    F.push({ line: 5, caption: `Each letter enters and leaves the window at most once: O(n). Longest = ${best} ("${s.slice(bl, bl + best).join('')}").`, arrays: [arr('s', 's', s, { band: [bl, bl + best - 1] })], kv: [{ label: 'variables', entries: [['best', best]], hi: 'best' }], done: true });
    return F;
  },
});

def('stack-brackets', {
  title: 'Stack: are the brackets valid?', topics: [12], input: '({[]})[', inputLabel: 'Brackets', text: true,
  code: ['pairs = {")": "(", "]": "[", "}": "{"}', 'for ch in s:', '    if ch in "([{": stack.append(ch)', '    elif not stack or stack.pop() != pairs[ch]:', '        return False', 'return not stack'],
  frames(inp) {
    const s = word(inp).split(''); const F = []; const st = []; const pairs = { ')': '(', ']': '[', '}': '{' };
    F.push({ line: 0, caption: 'Last opened must be first closed: that is exactly a stack (last in, first out).', arrays: [arr('s', 's', s)], stack: { label: 'stack', items: [] } });
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if ('([{'.includes(ch)) { st.push(ch); F.push({ line: 2, caption: `'${ch}' opens: push it on the stack.`, arrays: [arr('s', 's', s, { ptrs: { i }, marks: { [i]: 'cur' } })], stack: { label: 'stack', items: st.slice(), hi: st.length - 1 } }); continue; }
      const top = st[st.length - 1];
      if (!top || top !== pairs[ch]) { F.push({ line: 4, caption: `'${ch}' closes, but the top is ${top ? `'${top}'` : 'empty'}. Not a match: INVALID.`, arrays: [arr('s', 's', s, { ptrs: { i }, marks: { [i]: 'bad' } })], stack: { label: 'stack', items: st.slice(), hi: st.length - 1, bad: true } }); F[F.length - 1].done = true; return F; }
      st.pop(); F.push({ line: 3, caption: `'${ch}' matches the top '${top}': pop it.`, arrays: [arr('s', 's', s, { ptrs: { i }, marks: { [i]: 'ok' } })], stack: { label: 'stack', items: st.slice() } });
    }
    F.push({ line: 5, caption: st.length ? `End of text, but the stack still holds ${st.join(' ')}: some brackets never closed. INVALID.` : 'End of text and the stack is empty: VALID!', arrays: [arr('s', 's', s)], stack: { label: 'stack', items: st.slice(), bad: !!st.length }, done: true });
    return F;
  },
});

def('mono-stack', {
  title: 'Monotonic stack: days until a warmer day', topics: [14], input: '73, 74, 75, 71, 69, 72, 76, 73', inputLabel: 'Temperatures',
  code: ['res = [0] * len(t); stack = []  # indexes', 'for i, x in enumerate(t):', '    while stack and t[stack[-1]] < x:', '        j = stack.pop(); res[j] = i - j', '    stack.append(i)'],
  frames(s) {
    const t = nums(s); const res = t.map(() => 0); const st = []; const F = [];
    F.push({ line: 0, caption: 'The stack keeps indexes of days still waiting for a warmer day. Temperatures in it only go DOWN.', arrays: [arr('t', 'temps', t), arr('r', 'answer', res.slice())], stack: { label: 'stack (indexes)', items: [] } });
    t.forEach((x, i) => {
      while (st.length && t[st[st.length - 1]] < x) {
        const j = st.pop(); res[j] = i - j;
        F.push({ line: 3, caption: `Day ${i} (${x}°) is warmer than day ${j} (${t[j]}°). Pop ${j}: it waited ${i - j} day(s).`, arrays: [arr('t', 'temps', t, { ptrs: { i }, marks: { [i]: 'cur', [j]: 'ok' } }), arr('r', 'answer', res.slice(), { marks: { [j]: 'ok' } })], stack: { label: 'stack (indexes)', items: st.map((k) => `${k}:${t[k]}°`) } });
      }
      st.push(i);
      F.push({ line: 4, caption: `Push day ${i} (${x}°). It waits for something warmer.`, arrays: [arr('t', 'temps', t, { ptrs: { i }, marks: { [i]: 'cur' } }), arr('r', 'answer', res.slice())], stack: { label: 'stack (indexes)', items: st.map((k) => `${k}:${t[k]}°`), hi: st.length - 1 } });
    });
    F.push({ line: 4, caption: 'Every day is pushed once and popped once: O(n). Days left in the stack never got warmer (answer 0).', arrays: [arr('t', 'temps', t), arr('r', 'answer', res.slice())], stack: { label: 'stack (indexes)', items: st.map((k) => `${k}:${t[k]}°`) }, done: true });
    return F;
  },
});

def('queue-bfs-order', {
  title: 'Queue: first in, first out', topics: [13], input: 'A, B, C, D', inputLabel: 'People joining', text: true, raw: true,
  code: ['from collections import deque', 'q = deque()', 'q.append(person)      # join at the back', 'q.popleft()           # serve the front'],
  frames(inp) {
    const people = String(inp).split(/[\s,]+/).filter(Boolean).slice(0, 8).map((p) => p.slice(0, 6));
    if (!people.length) throw new Error('Type a few names or letters separated by commas.');
    const F = []; const q = [];
    F.push({ line: 1, caption: 'A queue is a line at a shop: join at the back, leave from the front. deque makes both O(1).', queue: { label: 'queue', items: [] } });
    people.forEach((p) => { q.push(p); F.push({ line: 2, caption: `${p} joins at the back.`, queue: { label: 'queue', items: q.slice(), hi: q.length - 1 } }); });
    while (q.length) { const p = q.shift(); F.push({ line: 3, caption: `${p} was first in, so ${p} is served first (popleft).`, queue: { label: 'queue', items: q.slice() }, out: [`served: ${people.slice(0, people.length - q.length).join(', ')}`] }); }
    F[F.length - 1].done = true; return F;
  },
});

// Recursion: call tree of fib(n)
def('recursion-fib', {
  title: 'Recursion: the call tree of fib(n)', topics: [15, 36], input: '4', inputLabel: 'n (1 to 5)',
  code: ['def fib(n):', '    if n <= 1: return n      # base case', '    return fib(n - 1) + fib(n - 2)'],
  frames(s) {
    const n = Math.max(1, Math.min(5, nums(s, 1)[0])); const kids = {}; const label = {}; let id = 0; const order = [];
    const build = (k) => { const me = `c${id++}`; label[me] = k; kids[me] = []; order.push(['call', me]); if (k > 1) { kids[me].push(build(k - 1)); kids[me].push(build(k - 2)); } order.push(['ret', me]); return me; };
    const root = build(n); const pos = layoutTree(root, kids); const val = {};
    const ev = (me) => { if (label[me] <= 1) return label[me]; return ev(kids[me][0]) + ev(kids[me][1]); };
    const F = []; const visible = new Set(); const stack = [];
    const tree = (marks) => ({ nodes: [...visible].map((v) => ({ id: v, label: `fib(${label[v]})${val[v] != null ? ' = ' + val[v] : ''}`, x: pos[v].x, y: pos[v].y })), edges: [...visible].flatMap((v) => kids[v].filter((c) => visible.has(c)).map((c) => [v, c])), marks });
    F.push({ line: 0, caption: `Each call makes smaller calls until it hits the base case. Watch the call stack grow and shrink.`, tree: tree({}), stack: { label: 'call stack', items: [] } });
    for (const [kind, me] of order) {
      if (kind === 'call') { visible.add(me); stack.push(`fib(${label[me]})`); F.push({ line: label[me] <= 1 ? 1 : 2, caption: label[me] <= 1 ? `fib(${label[me]}) is a base case: it returns ${label[me]} right away.` : `fib(${label[me]}) calls fib(${label[me] - 1}) first.`, tree: tree({ [me]: 'cur' }), stack: { label: 'call stack', items: stack.slice(), hi: stack.length - 1 } }); }
      else { val[me] = ev(me); stack.pop(); F.push({ line: label[me] <= 1 ? 1 : 2, caption: `fib(${label[me]}) returns ${val[me]} to its parent${label[me] > 1 ? ` (${val[kids[me][0]]} + ${val[kids[me][1]]})` : ''}.`, tree: tree({ [me]: 'ok' }), stack: { label: 'call stack', items: stack.slice() } }); }
    }
    const calls = Object.keys(label).length;
    F.push({ line: 2, caption: `fib(${n}) = ${val[root]}, using ${calls} calls. See the repeated sub-calls? That waste is why DP (topic 36) stores answers.`, tree: tree({}), stack: { label: 'call stack', items: [] }, done: true });
    return F;
  },
});

def('bubble-sort', {
  title: 'Sorting: watch items swap (bubble sort)', topics: [16], input: '5, 1, 4, 2, 8, 3', inputLabel: 'Numbers',
  code: ['for end in range(len(a) - 1, 0, -1):', '    for i in range(end):', '        if a[i] > a[i + 1]:', '            a[i], a[i + 1] = a[i + 1], a[i]'],
  frames(s) {
    const vals = nums(s, 9); const items = vals.map((v, i) => ({ k: `b${i}`, v })); const F = [];
    const snap = (marks, done = new Set(), ptrs = {}) => ({ id: 'a', label: 'a', items: items.map((x) => ({ ...x })), ptrs, marks: { ...Object.fromEntries([...done].map((d) => [d, 'done'])), ...marks }, band: null, bars: true });
    const done = new Set();
    F.push({ line: 0, caption: 'Bubble sort compares neighbours and swaps them if they are in the wrong order. The biggest item "bubbles" to the end each pass. O(n²): fine to learn, too slow for big n.', arrays: [snap({})] });
    for (let end = items.length - 1; end > 0; end--) {
      for (let i = 0; i < end; i++) {
        const swap = items[i].v > items[i + 1].v;
        F.push({ line: 2, caption: `Compare ${items[i].v} and ${items[i + 1].v}: ${swap ? 'wrong order, swap!' : 'already in order.'}`, arrays: [snap({ [i]: swap ? 'bad' : 'cur', [i + 1]: swap ? 'bad' : 'cur' }, done)] });
        if (swap) { [items[i], items[i + 1]] = [items[i + 1], items[i]]; F.push({ line: 3, caption: `Swapped. ${items[i + 1].v} moves right.`, arrays: [snap({ [i]: 'ok', [i + 1]: 'ok' }, done)] }); }
      }
      done.add(end);
      F.push({ line: 0, caption: `${items[end].v} is now in its final place.`, arrays: [snap({}, done)] });
    }
    done.add(0);
    F.push({ line: 0, caption: 'Sorted! In Python just use sorted(a) or a.sort(): O(n log n).', arrays: [snap({}, done)], done: true });
    return F;
  },
});

def('binary-search', {
  title: 'Binary search: halve the search every step', topics: [17, 18], input: '2, 5, 8, 12, 16, 23, 38, 56, 72, 91 | 23', inputLabel: 'Sorted numbers | target',
  code: ['lo, hi = 0, len(a) - 1', 'while lo <= hi:', '    mid = (lo + hi) // 2', '    if a[mid] == target: return mid', '    if a[mid] < target: lo = mid + 1', '    else: hi = mid - 1', 'return -1'],
  frames(s) {
    const [l, r] = String(s).split('|'); const a = nums(l).sort((x, y) => x - y); const t = r == null ? a[Math.floor(a.length / 2)] : nums(r, 1)[0];
    const F = []; let lo = 0; let hi = a.length - 1; let steps = 0;
    F.push({ line: 0, caption: `Looking for ${t} in a sorted list of ${a.length}. Each step throws away half.`, arrays: [arr('a', 'a', a, { ptrs: { lo, hi }, band: [lo, hi] })] });
    while (lo <= hi) {
      const mid = (lo + hi) >> 1; steps++;
      if (a[mid] === t) { F.push({ line: 3, caption: `a[${mid}] = ${t}. Found in ${steps} step(s). For a million items it would take only about 20: O(log n).`, arrays: [arr('a', 'a', a, { ptrs: { mid }, marks: { [mid]: 'ok' }, band: [lo, hi] })], done: true }); return F; }
      const go = a[mid] < t;
      F.push({ line: go ? 4 : 5, caption: `mid = ${mid}, a[mid] = ${a[mid]} is ${go ? 'smaller' : 'bigger'} than ${t}, so the answer can only be on the ${go ? 'RIGHT' : 'LEFT'}. Drop the other half.`, arrays: [arr('a', 'a', a, { ptrs: { lo, mid, hi }, marks: { [mid]: 'cur' }, band: [lo, hi] })] });
      if (go) lo = mid + 1; else hi = mid - 1;
    }
    F.push({ line: 6, caption: `lo passed hi: ${t} is not in the list (${steps} steps).`, arrays: [arr('a', 'a', a, {})], done: true });
    return F;
  },
});

def('reverse-list', {
  title: 'Linked list: reverse it pointer by pointer', topics: [19], input: '1, 2, 3, 4, 5', inputLabel: 'Values',
  code: ['prev, cur = None, head', 'while cur:', '    nxt = cur.next      # save next first!', '    cur.next = prev     # flip the arrow', '    prev, cur = cur, nxt', 'return prev'],
  frames(s) {
    const v = nums(s, 7); const n = v.length; const next = v.map((_, i) => (i + 1 < n ? i + 1 : null)); const F = [];
    const L = (ptrs, marks) => ({ values: v.slice(), next: next.slice(), ptrs, marks });
    let prev = null; let cur = 0;
    F.push({ line: 0, caption: 'Each node points to the next. We flip one arrow at a time. prev starts as None.', list: L({ cur: 0 }, {}) });
    while (cur != null) {
      const nxt = next[cur];
      F.push({ line: 2, caption: `Save nxt = ${nxt == null ? 'None' : v[nxt]} before changing anything, or we lose the rest of the list.`, list: L({ prev, cur, nxt }, { [cur]: 'cur' }) });
      next[cur] = prev;
      F.push({ line: 3, caption: `Flip: node ${v[cur]} now points back to ${prev == null ? 'None' : v[prev]}.`, list: L({ prev, cur, nxt }, { [cur]: 'ok' }) });
      prev = cur; cur = nxt;
      F.push({ line: 4, caption: 'Move prev and cur one step forward.', list: L({ prev, cur }, {}) });
    }
    F.push({ line: 5, caption: `Done: the new head is ${v[prev]}. O(n) time, O(1) extra space.`, list: L({ head: prev }, { [prev]: 'ok' }), done: true });
    return F;
  },
});

def('fast-slow', {
  title: 'Fast and slow pointers: find the middle', topics: [20], input: '1, 2, 3, 4, 5, 6, 7', inputLabel: 'Values',
  code: ['slow = fast = head', 'while fast and fast.next:', '    slow = slow.next', '    fast = fast.next.next', 'return slow   # the middle'],
  frames(s) {
    const v = nums(s, 8); const next = v.map((_, i) => (i + 1 < v.length ? i + 1 : null)); const F = []; let sl = 0; let fa = 0;
    F.push({ line: 0, caption: 'slow moves 1 step, fast moves 2. When fast reaches the end, slow is in the middle.', list: { values: v, next, ptrs: { slow: sl, fast: fa }, marks: {} } });
    while (fa != null && next[fa] != null) {
      sl = next[sl]; fa = next[next[fa]];
      F.push({ line: 3, caption: `slow → ${v[sl]}, fast → ${fa == null ? 'past the end' : v[fa]}.`, list: { values: v, next, ptrs: { slow: sl, ...(fa != null ? { fast: fa } : {}) }, marks: { [sl]: 'cur' } } });
    }
    F.push({ line: 4, caption: `fast can't move 2 more, so stop. The middle is ${v[sl]}. The same trick finds cycles: in a loop, fast laps slow and they meet.`, list: { values: v, next, ptrs: { slow: sl }, marks: { [sl]: 'ok' } }, done: true });
    return F;
  },
});

// Binary tree from level order list (null = empty)
function treeFromLevel(vals) {
  const nodes = vals.map((v, i) => (v == null ? null : { id: `t${i}`, v })); const kids = {};
  let ci = 1;
  for (let i = 0; i < nodes.length && ci < nodes.length; i++) {
    if (!nodes[i]) continue;
    kids[nodes[i].id] = { l: nodes[ci]?.id ?? null, r: nodes[ci + 1]?.id ?? null }; ci += 2;
  }
  const byId = Object.fromEntries(nodes.filter(Boolean).map((n) => [n.id, n]));
  return { root: nodes[0]?.id, kids, byId };
}
const treeLevel = (s) => {
  const parts = String(s).split(/[\s,]+/).filter(Boolean).slice(0, 15);
  const vals = parts.map((p) => (/^(null|none|-)$/i.test(p) ? null : Number(p)));
  if (!vals.length || vals[0] == null || vals.some((x) => x != null && !Number.isFinite(x))) throw new Error('Type the tree level by level, like 4, 2, 7, 1, 3, null, 9.');
  return vals;
};

def('tree-traversal', {
  title: 'Trees: DFS (preorder, inorder, postorder) and BFS', topics: [21, 22], input: '4, 2, 7, 1, 3, 6, 9', inputLabel: 'Tree level by level',
  modes: ['inorder', 'preorder', 'postorder', 'bfs'],
  code: ['def dfs(node):', '    if not node: return', '    # preorder: visit here', '    dfs(node.left)', '    # inorder: visit here', '    dfs(node.right)', '    # postorder: visit here'],
  frames(s, mode = 'inorder') {
    const { root, kids, byId } = treeFromLevel(treeLevel(s)); const pos = layoutBinary(root, kids);
    const nodes = Object.values(byId).map((n) => ({ id: n.id, label: String(n.v), x: pos[n.id].x, y: pos[n.id].y }));
    const edges = Object.entries(kids).flatMap(([p, c]) => [c.l, c.r].filter(Boolean).map((k) => [p, k]));
    const F = []; const out = [];
    const T = (marks) => ({ nodes, edges, marks });
    const lineFor = { preorder: 2, inorder: 4, postorder: 6, bfs: 0 };
    F.push({ line: 0, caption: mode === 'bfs' ? 'BFS visits level by level using a queue.' : `DFS ${mode}: visit the node ${mode === 'preorder' ? 'BEFORE' : mode === 'inorder' ? 'BETWEEN' : 'AFTER'} its children. In a BST, inorder gives sorted order.`, tree: T({}), out: ['visited: '] });
    if (mode === 'bfs') {
      const q = [root];
      while (q.length) {
        const lvl = q.length; const ids = [];
        for (let i = 0; i < lvl; i++) { const id = q.shift(); ids.push(id); out.push(byId[id].v); if (kids[id]?.l) q.push(kids[id].l); if (kids[id]?.r) q.push(kids[id].r); }
        F.push({ line: 0, caption: `Take the whole level (${lvl} node${lvl > 1 ? 's' : ''}): ${ids.map((i) => byId[i].v).join(', ')}. Their children join the queue.`, tree: T(Object.fromEntries(ids.map((i) => [i, 'ok']))), queue: { label: 'queue', items: q.map((i) => byId[i].v) }, out: [`visited: ${out.join(', ')}`] });
      }
    } else {
      const visitedSet = new Set();
      const go = (id) => {
        if (!id) return;
        F.push({ line: 1, caption: `Go to node ${byId[id].v}.`, tree: T({ ...Object.fromEntries([...visitedSet].map((v) => [v, 'done'])), [id]: 'cur' }), out: [`visited: ${out.join(', ')}`] });
        const visit = () => { out.push(byId[id].v); visitedSet.add(id); F.push({ line: lineFor[mode], caption: `Visit ${byId[id].v}.`, tree: T({ ...Object.fromEntries([...visitedSet].map((v) => [v, 'done'])), [id]: 'ok' }), out: [`visited: ${out.join(', ')}`] }); };
        if (mode === 'preorder') visit();
        go(kids[id]?.l);
        if (mode === 'inorder') visit();
        go(kids[id]?.r);
        if (mode === 'postorder') visit();
      };
      go(root);
    }
    F.push({ line: lineFor[mode], caption: `Every node visited once: O(n). Order: ${out.join(', ')}.`, tree: T({}), out: [`visited: ${out.join(', ')}`], done: true });
    return F;
  },
});

def('bst-search', {
  title: 'Binary search tree: insert values and search', topics: [23], input: '8, 3, 10, 1, 6, 14, 4, 7 | 7', inputLabel: 'Insert in order | search',
  code: ['def search(node, x):', '    while node:', '        if x == node.val: return node', '        node = node.left if x < node.val else node.right', '    return None'],
  frames(s) {
    const [l, r] = String(s).split('|'); const vals = [...new Set(nums(l, 12))]; const target = r == null ? vals[vals.length - 1] : nums(r, 1)[0];
    const kids = {}; const val = {}; let root = null; const F = [];
    const T = (marks) => { const pos = layoutBinary(root, kids); return { nodes: Object.keys(val).map((id) => ({ id, label: String(val[id]), x: pos[id].x, y: pos[id].y })), edges: Object.entries(kids).flatMap(([p, c]) => [c.l, c.r].filter(Boolean).map((k) => [p, k])), marks }; };
    vals.forEach((x, i) => {
      const id = `n${i}`; val[id] = x; kids[id] = { l: null, r: null };
      if (root == null) { root = id; F.push({ line: 0, caption: `${x} becomes the root.`, tree: T({ [id]: 'ok' }) }); return; }
      let cur = root;
      while (true) { const side = x < val[cur] ? 'l' : 'r'; if (!kids[cur][side]) { kids[cur][side] = id; break; } cur = kids[cur][side]; }
      F.push({ line: 3, caption: `Insert ${x}: go left if smaller, right if bigger, until an empty spot.`, tree: T({ [id]: 'ok' }) });
    });
    let cur = root; let steps = 0;
    while (cur) {
      steps++;
      if (val[cur] === target) { F.push({ line: 2, caption: `Found ${target} in ${steps} step(s). A balanced BST takes O(log n) steps.`, tree: T({ [cur]: 'ok' }), done: true }); return F; }
      const left = target < val[cur];
      F.push({ line: 3, caption: `Search ${target}: ${target} ${left ? '<' : '>'} ${val[cur]}, so go ${left ? 'LEFT' : 'RIGHT'}.`, tree: T({ [cur]: 'cur' }) });
      cur = kids[cur][left ? 'l' : 'r'];
    }
    F.push({ line: 4, caption: `Reached an empty spot: ${target} is not in the tree.`, tree: T({}), done: true });
    return F;
  },
});

def('heap', {
  title: 'Heap: the smallest item is always on top', topics: [25, 26], input: '5, 3, 8, 1, 9, 2', inputLabel: 'Push these',
  code: ['import heapq', 'heapq.heappush(h, x)   # add at the end, bubble UP', 'heapq.heappop(h)       # take the top, bubble DOWN'],
  frames(s) {
    const vals = nums(s, 10); const h = []; const F = [];
    const T = (marks) => { const kids = {}; h.forEach((_, i) => { kids[`h${i}`] = { l: 2 * i + 1 < h.length ? `h${2 * i + 1}` : null, r: 2 * i + 2 < h.length ? `h${2 * i + 2}` : null }; }); const pos = h.length ? layoutBinary('h0', kids) : {}; return { nodes: h.map((v, i) => ({ id: `h${i}`, label: String(v), x: pos[`h${i}`].x, y: pos[`h${i}`].y })), edges: Object.entries(kids).flatMap(([p, c]) => [c.l, c.r].filter(Boolean).map((k) => [p, k])), marks }; };
    const A = (marks) => [arr('h', 'the heap as a list', h.slice(), { marks })];
    F.push({ line: 0, caption: 'A heap is a tree stored in a list. Parent of index i is (i-1)//2. Every parent is smaller than its children.', tree: T({}), arrays: A({}) });
    for (const x of vals) {
      h.push(x); let i = h.length - 1;
      F.push({ line: 1, caption: `Push ${x}: put it at the end.`, tree: T({ [`h${i}`]: 'cur' }), arrays: A({ [i]: 'cur' }) });
      while (i > 0 && h[(i - 1) >> 1] > h[i]) { const p = (i - 1) >> 1; [h[p], h[i]] = [h[i], h[p]]; F.push({ line: 1, caption: `${h[p]} is smaller than its parent ${h[i]}: swap up.`, tree: T({ [`h${p}`]: 'ok', [`h${i}`]: 'bad' }), arrays: A({ [p]: 'ok', [i]: 'bad' }) }); i = p; }
    }
    for (let k = 0; k < 2 && h.length; k++) {
      const top = h[0]; const last = h.pop();
      if (h.length) { h[0] = last; F.push({ line: 2, caption: `Pop: take ${top} from the top (the smallest). Move the last item ${last} to the top.`, tree: T({ h0: 'cur' }), arrays: A({ 0: 'cur' }), out: [`popped ${top}`] }); }
      let i = 0;
      while (true) { const l = 2 * i + 1; const r = l + 1; let m = i; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; F.push({ line: 2, caption: `Swap ${h[m]} down with its smaller child ${h[i]}.`, tree: T({ [`h${i}`]: 'ok', [`h${m}`]: 'bad' }), arrays: A({ [i]: 'ok', [m]: 'bad' }), out: [`popped ${top}`] }); i = m; }
    }
    F.push({ line: 2, caption: 'Push and pop are O(log n) because the tree height is log n. Peeking the smallest is O(1).', tree: T({ h0: 'ok' }), arrays: A({ 0: 'ok' }), done: true });
    return F;
  },
});

def('subsets', {
  title: 'Backtracking: choose, explore, un-choose (subsets)', topics: [27, 28], input: '1, 2, 3', inputLabel: 'Items (up to 4)',
  code: ['def bt(i, path):', '    if i == len(items): res.append(path[:]); return', '    path.append(items[i]); bt(i + 1, path)   # take it', '    path.pop();             bt(i + 1, path)   # skip it'],
  frames(s) {
    const items = nums(s, 4); const kids = {}; const lab = {}; let id = 0; const steps = [];
    const build = (i, path) => { const me = `s${id++}`; lab[me] = path.length ? `[${path.join(',')}]` : '[ ]'; kids[me] = []; steps.push([me, i, path.slice()]); if (i < items.length) { kids[me].push(build(i + 1, [...path, items[i]])); kids[me].push(build(i + 1, path)); } return me; };
    const root = build(0, []); const pos = layoutTree(root, kids); const vis = new Set(); const res = []; const F = [];
    const T = (marks) => ({ nodes: [...vis].map((v) => ({ id: v, label: lab[v], x: pos[v].x, y: pos[v].y })), edges: [...vis].flatMap((v) => kids[v].map((c, j) => (vis.has(c) ? [v, c, j === 0 ? `take ${items[steps.find((x) => x[0] === v)[1]]}` : 'skip'] : null)).filter(Boolean)), marks });
    F.push({ line: 0, caption: 'For each item we try two branches: TAKE it, or SKIP it. Each leaf is one subset.', tree: T({}), out: ['subsets: '] });
    for (const [me, i, path] of steps) {
      vis.add(me); const leaf = i === items.length;
      if (leaf) res.push(`[${path.join(',')}]`);
      F.push({ line: leaf ? 1 : 2, caption: leaf ? `Leaf: path ${lab[me]} is complete, save a copy.` : `At item ${items[i]} with path ${lab[me]}: first try taking it.`, tree: T({ [me]: leaf ? 'ok' : 'cur' }), out: [`subsets: ${res.join(' ')}`] });
    }
    F.push({ line: 3, caption: `${res.length} subsets = 2^${items.length}. That's why backtracking is O(2^n): only OK for small n.`, tree: T({}), out: [`subsets: ${res.join(' ')}`], done: true });
    return F;
  },
});

def('trie', {
  title: 'Trie: words that share a beginning share a path', topics: [29], input: 'cat, car, cart, dog', inputLabel: 'Words (up to 5)', text: true, raw: true,
  code: ['node = root', 'for ch in word:', '    node = node.children.setdefault(ch, Node())', 'node.end = True'],
  frames(inp) {
    const words = String(inp).toLowerCase().split(/[\s,]+/).filter(Boolean).slice(0, 5);
    if (!words.length || words.some((w) => !/^[a-z]{1,8}$/.test(w))) throw new Error('Type up to 5 words of up to 8 letters, separated by commas.');
    const kids = { root: [] }; const ch = { root: '•' }; const end = new Set(); const F = []; let id = 0;
    const T = (marks) => { const pos = layoutTree('root', kids); return { nodes: Object.keys(ch).map((k) => ({ id: k, label: ch[k] + (end.has(k) ? '✓' : ''), x: pos[k].x, y: pos[k].y })), edges: Object.entries(kids).flatMap(([p, c]) => c.map((k) => [p, k])), marks }; };
    F.push({ line: 0, caption: 'Each edge is one letter. A ✓ marks the end of a whole word.', tree: T({}) });
    for (const w of words) {
      let node = 'root'; const path = [node];
      for (const c of w) {
        let nxt = kids[node].find((k) => ch[k] === c); const made = !nxt;
        if (!nxt) { nxt = `k${id++}`; ch[nxt] = c; kids[nxt] = []; kids[node].push(nxt); }
        node = nxt; path.push(node);
        F.push({ line: 2, caption: `"${w}": letter '${c}' ${made ? 'is new, add a node' : 'already exists, just follow it (shared prefix!)'}.`, tree: T(Object.fromEntries(path.map((p) => [p, 'cur']))) });
      }
      end.add(node); F.push({ line: 3, caption: `Mark the end of "${w}".`, tree: T({ [node]: 'ok' }) });
    }
    F.push({ line: 3, caption: 'Checking a word or a prefix takes O(length of the word), no matter how many words are stored. That is how autocomplete works.', tree: T({}), done: true });
    return F;
  },
});

def('grid-bfs', {
  title: 'Graphs on a grid: count islands with BFS', topics: [30, 31], input: '11000\n11010\n00100\n00011', inputLabel: 'Grid of 1 (land) and 0 (water)', multiline: true,
  code: ['for r, c in every cell:', '    if grid[r][c] == "1" and (r, c) not in seen:', '        islands += 1; bfs(r, c)   # mark the whole island', '# bfs: queue, pop a cell, push its 4 land neighbours'],
  frames(inp) {
    const rows = String(inp).trim().split(/\n|\s+/).filter(Boolean).slice(0, 8).map((r) => r.slice(0, 10));
    if (!rows.length || rows.some((r) => !/^[01]+$/.test(r) || r.length !== rows[0].length)) throw new Error('Type rows of 0 and 1, all the same length (one row per line).');
    const g = rows.map((r) => r.split('')); const R = g.length; const C = g[0].length; const seen = {}; const F = []; let isl = 0;
    const colors = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'];
    const G = (marks) => ({ rows: g.map((r) => r.slice()), marks: { ...seen, ...marks } });
    F.push({ line: 0, caption: 'Scan every cell. When we find land we have not seen, that is a NEW island: flood all its land with BFS.', grid: G({}), kv: [{ label: 'variables', entries: [['islands', 0]] }] });
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (g[r][c] !== '1' || seen[`${r},${c}`]) continue;
      isl++; const col = colors[(isl - 1) % colors.length]; const q = [[r, c]]; seen[`${r},${c}`] = col;
      F.push({ line: 2, caption: `New land at (${r}, ${c}): island #${isl}. Start BFS here.`, grid: G({ [`${r},${c}`]: 'cur' }), kv: [{ label: 'variables', entries: [['islands', isl]], hi: 'islands' }], queue: { label: 'queue', items: q.map(([a, b]) => `${a},${b}`) } });
      while (q.length) {
        const [a, b] = q.shift(); const added = [];
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + dr; const y = b + dc; if (x >= 0 && y >= 0 && x < R && y < C && g[x][y] === '1' && !seen[`${x},${y}`]) { seen[`${x},${y}`] = col; q.push([x, y]); added.push(`${x},${y}`); } }
        F.push({ line: 3, caption: `Pop (${a}, ${b}). ${added.length ? `Its land neighbours ${added.join(' ')} join the queue.` : 'No new land around it.'}`, grid: G({ [`${a},${b}`]: 'cur' }), kv: [{ label: 'variables', entries: [['islands', isl]] }], queue: { label: 'queue', items: q.map(([x, y]) => `${x},${y}`) } });
      }
    }
    F.push({ line: 0, caption: `${isl} island(s). Each cell is visited once: O(rows × cols).`, grid: G({}), kv: [{ label: 'variables', entries: [['islands', isl]], hi: 'islands' }], done: true });
    return F;
  },
});

// Small fixed graphs for the graph algorithms
const G_TOPO = { nodes: [['A', 0, 0], ['B', 0, 2], ['C', 1.5, 1], ['D', 3, 0], ['E', 3, 2], ['F', 4.5, 1]], edges: [['A', 'C'], ['B', 'C'], ['C', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F']] };
def('topo-sort', {
  title: "Topological sort (Kahn's algorithm): an order that respects prerequisites", topics: [32], input: null,
  code: ['indeg = count of arrows coming into each node', 'q = deque(nodes with indeg 0)', 'while q:', '    n = q.popleft(); order.append(n)', '    for m in graph[n]:', '        indeg[m] -= 1', '        if indeg[m] == 0: q.append(m)'],
  frames() {
    const { nodes, edges } = G_TOPO; const indeg = Object.fromEntries(nodes.map((n) => [n[0], 0])); edges.forEach(([, b]) => indeg[b]++);
    const F = []; const order = []; const q = nodes.filter((n) => indeg[n[0]] === 0).map((n) => n[0]); const doneE = {};
    const T = (marks) => ({ nodes: nodes.map(([id, x, y]) => ({ id, label: `${id} (${indeg[id]})`, x, y })), edges: edges.map(([a, b]) => [a, b]), marks, emarks: { ...doneE }, directed: true });
    F.push({ line: 1, caption: 'Think of courses: an arrow A → C means "take A before C". The number is how many prerequisites are left. Start with the ones that have 0.', tree: T(Object.fromEntries(q.map((x) => [x, 'cur']))), queue: { label: 'queue', items: q.slice() } });
    while (q.length) {
      const n = q.shift(); order.push(n);
      for (const [a, b] of edges) if (a === n) { indeg[b]--; doneE[`${a}-${b}`] = 'done'; if (indeg[b] === 0) q.push(b); }
      F.push({ line: 6, caption: `Take ${n}. Remove its arrows: its next courses each lose one prerequisite. Any that reach 0 join the queue.`, tree: T({ ...Object.fromEntries(order.map((x) => [x, 'done'])), [n]: 'ok', ...Object.fromEntries(q.map((x) => [x, 'cur'])) }), queue: { label: 'queue', items: q.slice() }, out: [`order: ${order.join(' → ')}`] });
    }
    F.push({ line: 3, caption: `Order: ${order.join(' → ')}. If some nodes never reach 0, there is a cycle and no valid order exists.`, tree: T({}), out: [`order: ${order.join(' → ')}`], done: true });
    return F;
  },
});

def('union-find', {
  title: 'Union-find: which items are in the same group?', topics: [33], input: '0-1, 2-3, 1-2, 4-5', inputLabel: 'Connections (0 to 6)', text: true, raw: true,
  code: ['def find(x):', '    while parent[x] != x: x = parent[x]', '    return x', 'def union(a, b):', '    parent[find(a)] = find(b)'],
  frames(inp) {
    const pairs = String(inp).split(/[\s,]+/).filter(Boolean).slice(0, 8).map((p) => p.split('-').map(Number));
    if (!pairs.length || pairs.some((p) => p.length !== 2 || p.some((x) => !Number.isInteger(x) || x < 0 || x > 6))) throw new Error('Type pairs like 0-1, 2-3 using numbers 0 to 6.');
    const n = 7; const parent = [...Array(n).keys()]; const F = [];
    const find = (x) => { while (parent[x] !== x) x = parent[x]; return x; };
    const T = (marks) => { const kids = {}; for (let i = 0; i < n; i++) kids[`u${i}`] = []; for (let i = 0; i < n; i++) if (parent[i] !== i) kids[`u${parent[i]}`].push(`u${i}`); kids.top = [...Array(n).keys()].filter((i) => parent[i] === i).map((i) => `u${i}`); const pos = layoutTree('top', kids); return { nodes: [...Array(n).keys()].map((i) => ({ id: `u${i}`, label: String(i), x: pos[`u${i}`].x, y: pos[`u${i}`].y - 1 })), edges: [...Array(n).keys()].filter((i) => parent[i] !== i).map((i) => [`u${parent[i]}`, `u${i}`]), marks }; };
    F.push({ line: 0, caption: 'Every item starts as its own group (its own boss). Each group is a little tree; the root is the boss.', tree: T({}), arrays: [arr('p', 'parent', parent.slice())] });
    for (const [a, b] of pairs) {
      const ra = find(a); const rb = find(b);
      if (ra === rb) { F.push({ line: 1, caption: `${a} and ${b} already have the same boss (${ra}): connecting them would make a cycle (a "redundant edge").`, tree: T({ [`u${a}`]: 'bad', [`u${b}`]: 'bad' }), arrays: [arr('p', 'parent', parent.slice())] }); continue; }
      F.push({ line: 1, caption: `Connect ${a}-${b}: boss of ${a} is ${ra}, boss of ${b} is ${rb}.`, tree: T({ [`u${ra}`]: 'cur', [`u${rb}`]: 'cur' }), arrays: [arr('p', 'parent', parent.slice(), { marks: { [ra]: 'cur', [rb]: 'cur' } })] });
      parent[ra] = rb;
      F.push({ line: 4, caption: `Merge: ${ra} now reports to ${rb}. One group now.`, tree: T({ [`u${ra}`]: 'ok' }), arrays: [arr('p', 'parent', parent.slice(), { marks: { [ra]: 'ok' } })] });
    }
    const groups = new Set([...Array(n).keys()].map(find)).size;
    F.push({ line: 2, caption: `${groups} group(s). With path compression and union by rank each step is almost O(1).`, tree: T({}), arrays: [arr('p', 'parent', parent.slice())], done: true });
    return F;
  },
});

const G_DIJ = { nodes: [['A', 0, 1], ['B', 1.5, 0], ['C', 1.5, 2], ['D', 3, 0], ['E', 3, 2], ['F', 4.5, 1]], edges: [['A', 'B', 4], ['A', 'C', 2], ['C', 'B', 1], ['B', 'D', 5], ['C', 'E', 8], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3]] };
def('dijkstra', {
  title: 'Dijkstra: cheapest path with a heap', topics: [34, 35], input: null,
  code: ['dist = {start: 0}; heap = [(0, start)]', 'while heap:', '    d, n = heappop(heap)', '    if d > dist[n]: continue', '    for m, w in graph[n]:', '        if d + w < dist.get(m, inf):', '            dist[m] = d + w; heappush(heap, (d + w, m))'],
  frames() {
    const { nodes, edges } = G_DIJ; const adj = {}; edges.forEach(([a, b, w]) => { (adj[a] ||= []).push([b, w]); (adj[b] ||= []).push([a, w]); });
    const dist = { A: 0 }; const heap = [[0, 'A']]; const done = new Set(); const F = []; const em = {};
    const T = (marks) => ({ nodes: nodes.map(([id, x, y]) => ({ id, label: `${id}: ${dist[id] ?? '∞'}`, x, y })), edges: edges.map(([a, b, w]) => [a, b, String(w)]), marks: { ...Object.fromEntries([...done].map((d) => [d, 'done'])), ...marks }, emarks: { ...em } });
    F.push({ line: 0, caption: 'Numbers on lines are costs. Start at A with cost 0; everything else is ∞ (unknown).', tree: T({ A: 'cur' }), heap: heap.map((h) => `${h[1]}:${h[0]}`) });
    while (heap.length) {
      heap.sort((x, y) => x[0] - y[0]); const [d, n] = heap.shift();
      if (done.has(n)) continue; done.add(n);
      const upd = [];
      for (const [m, w] of adj[n]) if (!done.has(m) && d + w < (dist[m] ?? Infinity)) { dist[m] = d + w; heap.push([d + w, m]); upd.push(`${m}=${d + w}`); em[`${n}-${m}`] = 'ok'; em[`${m}-${n}`] = 'ok'; }
      F.push({ line: 6, caption: `Pop the cheapest: ${n} (cost ${d}). It is final now. ${upd.length ? `Cheaper roads found: ${upd.join(', ')}.` : 'No cheaper roads from here.'}`, tree: T({ [n]: 'ok' }), heap: heap.slice().sort((x, y) => x[0] - y[0]).map((h) => `${h[1]}:${h[0]}`) });
    }
    F.push({ line: 1, caption: `Cheapest cost from A: ${nodes.map(([id]) => `${id}=${dist[id]}`).join(', ')}. With a heap: O(E log V). Needs no negative costs.`, tree: T({}), done: true });
    return F;
  },
});

def('dp-stairs', {
  title: 'Dynamic programming: climbing stairs (1 or 2 steps)', topics: [36, 37], input: '6', inputLabel: 'Number of stairs (2 to 12)',
  code: ['dp = [0] * (n + 1)', 'dp[0] = dp[1] = 1', 'for i in range(2, n + 1):', '    dp[i] = dp[i - 1] + dp[i - 2]   # last step was 1 or 2', 'return dp[n]'],
  frames(s) {
    const n = Math.max(2, Math.min(12, nums(s, 1)[0])); const dp = Array(n + 1).fill(null); const F = [];
    dp[0] = 1; dp[1] = 1;
    F.push({ line: 1, caption: 'dp[i] = number of ways to reach stair i. Stair 0 and 1: exactly 1 way each.', arrays: [arr('d', 'dp', dp.map((x) => x ?? '?'), { marks: { 0: 'ok', 1: 'ok' } })] });
    for (let i = 2; i <= n; i++) { dp[i] = dp[i - 1] + dp[i - 2]; F.push({ line: 3, caption: `To stand on stair ${i}, your last step came from ${i - 1} or ${i - 2}: dp[${i}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}. We REUSE answers instead of recomputing (compare with the fib call tree in topic 15).`, arrays: [arr('d', 'dp', dp.map((x) => x ?? '?'), { marks: { [i]: 'ok', [i - 1]: 'cur', [i - 2]: 'cur' } })] }); }
    F.push({ line: 4, caption: `${dp[n]} ways. O(n) time instead of O(2^n).`, arrays: [arr('d', 'dp', dp, { marks: { [n]: 'ok' } })], done: true });
    return F;
  },
});

def('dp-lcs', {
  title: '2D DP: longest common subsequence table', topics: [38, 39, 40], input: 'abcde | ace', inputLabel: 'Word 1 | word 2', text: true, raw: true,
  code: ['dp = [[0] * (m + 1) for _ in range(n + 1)]', 'for i in 1..n, j in 1..m:', '    if a[i-1] == b[j-1]: dp[i][j] = dp[i-1][j-1] + 1', '    else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])'],
  frames(inp) {
    const [x, y] = String(inp).split('|').map((t) => (t || '').trim().toLowerCase());
    if (!/^[a-z]{1,7}$/.test(x || '') || !/^[a-z]{1,7}$/.test(y || '')) throw new Error('Type two words of up to 7 letters, like abcde | ace.');
    const n = x.length; const m = y.length; const dp = [...Array(n + 1)].map(() => Array(m + 1).fill(0)); const F = [];
    const G = (marks) => ({ rows: dp.map((r) => r.slice()), rowLabels: ['', ...x], colLabels: ['', ...y], marks });
    F.push({ line: 0, caption: 'dp[i][j] = longest common subsequence of the first i letters of word 1 and the first j letters of word 2. Row 0 and column 0 are 0.', grid: G({}) });
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const same = x[i - 1] === y[j - 1];
      dp[i][j] = same ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
      F.push({ line: same ? 2 : 3, caption: same ? `'${x[i - 1]}' = '${y[j - 1]}': diagonal + 1 = ${dp[i][j]}.` : `'${x[i - 1]}' ≠ '${y[j - 1]}': best of up (${dp[i - 1][j]}) and left (${dp[i][j - 1]}) = ${dp[i][j]}.`, grid: G(same ? { [`${i},${j}`]: 'ok', [`${i - 1},${j - 1}`]: 'cur' } : { [`${i},${j}`]: 'ok', [`${i - 1},${j}`]: 'cur', [`${i},${j - 1}`]: 'cur' }) });
    }
    F.push({ line: 3, caption: `Answer in the bottom-right cell: ${dp[n][m]}. O(n × m) cells, each in O(1).`, grid: G({ [`${n},${m}`]: 'ok' }), done: true });
    return F;
  },
});

def('merge-intervals', {
  title: 'Intervals: sort by start, then merge overlaps', topics: [42, 41], input: '1-3, 8-10, 2-6, 15-18, 9-12', inputLabel: 'Intervals start-end', text: true, raw: true,
  code: ['intervals.sort()', 'for s, e in intervals:', '    if res and s <= res[-1][1]:', '        res[-1][1] = max(res[-1][1], e)   # overlap: extend', '    else: res.append([s, e])'],
  frames(inp) {
    const iv = String(inp).split(/[\s,]+/).filter(Boolean).slice(0, 8).map((p) => p.split('-').map(Number));
    if (!iv.length || iv.some((p) => p.length !== 2 || p.some((x) => !Number.isInteger(x) || x < 0 || x > 40) || p[0] > p[1])) throw new Error('Type intervals like 1-3, 2-6 with numbers 0 to 40 (start ≤ end).');
    const sorted = iv.slice().sort((a, b) => a[0] - b[0]); const res = []; const F = [];
    const B = (hi, kind) => ({ items: sorted, res: res.map((r) => r.slice()), hi, kind });
    F.push({ line: 0, caption: 'Sort by start time first. Then overlaps sit next to each other.', bars: B(-1) });
    sorted.forEach(([s, e], i) => {
      if (res.length && s <= res[res.length - 1][1]) { res[res.length - 1][1] = Math.max(res[res.length - 1][1], e); F.push({ line: 3, caption: `${s}-${e} starts before the last merged block ends: extend it to ${res[res.length - 1][0]}-${res[res.length - 1][1]}.`, bars: B(i, 'merge') }); }
      else { res.push([s, e]); F.push({ line: 4, caption: `${s}-${e} does not overlap: start a new block.`, bars: B(i, 'new') }); }
    });
    F.push({ line: 4, caption: `Merged: ${res.map((r) => r.join('-')).join(', ')}. Sorting is the slow part: O(n log n).`, bars: B(-1), done: true });
    return F;
  },
});

def('xor-bits', {
  title: 'Bits: XOR finds the single number', topics: [43, 44], input: '4, 1, 2, 1, 2', inputLabel: 'Numbers (each twice, one once)',
  code: ['x = 0', 'for n in nums:', '    x ^= n      # same bits cancel: a ^ a = 0', 'return x'],
  frames(s) {
    const a = nums(s, 9).map((v) => Math.abs(v) % 64); let x = 0; const F = [];
    const bits = (v) => v.toString(2).padStart(6, '0').split('');
    F.push({ line: 0, caption: 'XOR compares bits: same → 0, different → 1. So a ^ a = 0 and a ^ 0 = a. Pairs cancel out!', arrays: [arr('n', 'nums', a), arr('x', 'x in binary', bits(0))], kv: [{ label: 'variables', entries: [['x', 0]] }] });
    a.forEach((v, i) => { x ^= v; F.push({ line: 2, caption: `x ^= ${v} (${v.toString(2)}): x = ${x} (${x.toString(2)}).`, arrays: [arr('n', 'nums', a, { ptrs: { i }, marks: { [i]: 'cur' } }), arr('x', 'x in binary', bits(x), { marks: Object.fromEntries(bits(v).map((b, k) => [k, b === '1' ? 'cur' : ''])) })], kv: [{ label: 'variables', entries: [['x', x]], hi: 'x' }] }); });
    F.push({ line: 3, caption: `Everything that appeared twice cancelled. The single number is ${x}. O(n) time, O(1) space.`, arrays: [arr('n', 'nums', a), arr('x', 'x in binary', bits(x))], kv: [{ label: 'variables', entries: [['x', x]], hi: 'x' }], done: true });
    return F;
  },
});

def('big-o', {
  title: 'Big O: how the work grows when n grows', topics: [2, 1], input: '8', inputLabel: 'n (1 to 16)',
  code: ['# O(1): one step', '# O(log n): halve each time', '# O(n): one loop', '# O(n log n): sort', '# O(n²): loop inside a loop'],
  frames(s) {
    const n = Math.max(1, Math.min(16, nums(s, 1)[0])); const F = [];
    const rows = (k) => [['O(1)', 1], ['O(log n)', Math.max(1, Math.ceil(Math.log2(k + 1)))], ['O(n)', k], ['O(n log n)', Math.ceil(k * Math.max(1, Math.log2(k)))], ['O(n²)', k * k]];
    for (let k = 1; k <= n; k *= 2) F.push({ line: 4, caption: `n = ${k}: steps needed by each kind of solution. Watch O(n²) explode.`, growth: rows(k), gmax: n * n });
    if ((F.length && F[F.length - 1].growth[2][1]) !== n) F.push({ line: 4, caption: `n = ${n}.`, growth: rows(n), gmax: n * n });
    F.push({ line: 4, caption: 'With n = 100,000, O(n log n) is about 1.7 million steps (fast) but O(n²) is 10 billion (too slow). That is why interviewers ask for Big O.', growth: rows(n), gmax: n * n, done: true });
    return F;
  },
});

// ---------- round 3: the last 8 topics ----------
def('digits', {
  title: 'Basic maths: take a number apart with % and //', topics: [3], input: '4096', inputLabel: 'A whole number (up to 9 digits)',
  code: ['rev = 0', 'while n > 0:', '    digit = n % 10      # last digit', '    n = n // 10         # remove it', '    rev = rev * 10 + digit', 'return rev'],
  frames(s) {
    const n0 = Math.abs(Number(String(s).trim())); if (!Number.isInteger(n0) || n0 > 999999999) throw new Error('Type one whole number with up to 9 digits.');
    let n = n0; let rev = 0; const F = []; const peeled = [];
    const D = (marks = {}) => [arr('n', 'n (digits left)', String(n).split(''), { marks }), arr('r', 'digits taken off', peeled.slice())];
    F.push({ line: 0, caption: `n = ${n0}. % 10 gives the LAST digit, // 10 throws the last digit away. Repeat until nothing is left.`, arrays: D(), kv: [{ label: 'variables', entries: [['n', n], ['rev', rev]] }] });
    if (n === 0) { F.push({ line: 5, caption: '0 has no digits to take off. Answer 0.', arrays: D(), kv: [{ label: 'variables', entries: [['rev', 0]] }], done: true }); return F; }
    while (n > 0) {
      const d = n % 10; const len = String(n).length;
      F.push({ line: 2, caption: `${n} % 10 = ${d}: the last digit.`, arrays: D({ [len - 1]: 'cur' }), kv: [{ label: 'variables', entries: [['n', n], ['digit', d], ['rev', rev]], hi: 'digit' }] });
      n = Math.floor(n / 10); peeled.push(d); rev = rev * 10 + d;
      F.push({ line: 4, caption: `${n * 10 + d} // 10 = ${n}. rev = old rev × 10 + ${d} = ${rev}: the digit goes on the END of rev.`, arrays: [arr('n', 'n (digits left)', n ? String(n).split('') : []), arr('r', 'digits taken off', peeled.slice(), { marks: { [peeled.length - 1]: 'ok' } })], kv: [{ label: 'variables', entries: [['n', n], ['digit', d], ['rev', rev]], hi: 'rev' }] });
    }
    F.push({ line: 5, caption: `Reversed: ${rev}. ${rev === n0 ? `Same as ${n0}, so it is a palindrome number!` : ''} Each loop removes one digit, so it takes O(number of digits) = O(log n) steps.`, arrays: [arr('r', 'digits taken off', peeled.slice())], kv: [{ label: 'variables', entries: [['rev', rev]], hi: 'rev' }], done: true });
    return F;
  },
});

def('anagram', {
  title: 'Strings: are two words anagrams? Count the letters', topics: [5, 6], input: 'listen | silent', inputLabel: 'Word 1 | word 2', text: true, raw: true,
  code: ['if len(s) != len(t): return False', 'count = {}', 'for ch in s: count[ch] = count.get(ch, 0) + 1', 'for ch in t:', '    count[ch] = count.get(ch, 0) - 1', '    if count[ch] < 0: return False', 'return True'],
  frames(inp) {
    const [a, b] = String(inp).split('|').map((x) => (x || '').trim().toLowerCase());
    if (!/^[a-z]{1,12}$/.test(a || '') || !/^[a-z]{1,12}$/.test(b || '')) throw new Error('Type two words of up to 12 letters, like listen | silent.');
    const s = a.split(''); const t = b.split(''); const F = []; const count = {};
    const K = (hi) => [{ label: 'count (dict)', entries: Object.entries(count).map(([k, v]) => [k, v]), hi }];
    F.push({ line: 0, caption: 'Anagrams use exactly the same letters, the same number of times. Order does not matter, so we COUNT instead of comparing positions.', arrays: [arr('s', 'word 1', s), arr('t', 'word 2', t)], kv: K() });
    if (s.length !== t.length) { F.push({ line: 0, caption: `Lengths differ (${s.length} vs ${t.length}): cannot be anagrams.`, arrays: [arr('s', 'word 1', s), arr('t', 'word 2', t)], kv: K(), done: true }); return F; }
    s.forEach((ch, i) => { count[ch] = (count[ch] || 0) + 1; F.push({ line: 2, caption: `Word 1: count '${ch}' → ${count[ch]}.`, arrays: [arr('s', 'word 1', s, { ptrs: { i }, marks: { [i]: 'cur' } }), arr('t', 'word 2', t)], kv: K(ch) }); });
    for (let i = 0; i < t.length; i++) {
      const ch = t[i]; count[ch] = (count[ch] || 0) - 1; const bad = count[ch] < 0;
      F.push({ line: bad ? 5 : 4, caption: bad ? `Word 2 needs one more '${ch}' than word 1 has (count went below 0): NOT anagrams.` : `Word 2 uses one '${ch}': count '${ch}' → ${count[ch]}.`, arrays: [arr('s', 'word 1', s), arr('t', 'word 2', t, { ptrs: { i }, marks: { [i]: bad ? 'bad' : 'ok' } })], kv: K(ch) });
      if (bad) { F[F.length - 1].done = true; return F; }
    }
    F.push({ line: 6, caption: 'Every count is back to 0: same letters, same amounts. ANAGRAMS! O(n) time instead of sorting (O(n log n)).', arrays: [arr('s', 'word 1', s), arr('t', 'word 2', t)], kv: K(), done: true });
    return F;
  },
});

def('spiral-matrix', {
  title: '2D arrays: walk a matrix in a spiral', topics: [8], input: '3 4', inputLabel: 'Rows and columns (up to 6 each)',
  code: ['top, bottom, left, right = 0, rows - 1, 0, cols - 1', 'while top <= bottom and left <= right:', '    go right along top row;    top += 1', '    go down the right column;  right -= 1', '    go left along bottom row;  bottom -= 1', '    go up the left column;     left += 1'],
  frames(s) {
    const [R0, C0] = nums(s, 2); const R = Math.max(1, Math.min(6, R0 || 3)); const C = Math.max(1, Math.min(6, C0 || 4));
    const g = [...Array(R)].map((_, r) => [...Array(C)].map((_, c) => String(r * C + c + 1)));
    let top = 0; let bottom = R - 1; let left = 0; let right = C - 1; const seen = {}; const out = []; const F = [];
    const G = (cur) => ({ rows: g.map((x) => x.slice()), marks: { ...Object.fromEntries(Object.keys(seen).map((k) => [k, 'i5'])), ...(cur ? { [cur]: 'cur' } : {}) } });
    const visit = (r, c, line, dir) => { seen[`${r},${c}`] = 1; out.push(g[r][c]); F.push({ line, caption: `Going ${dir}: take ${g[r][c]} at row ${r}, column ${c}.`, grid: G(`${r},${c}`), kv: [{ label: 'walls', entries: [['top', top], ['bottom', bottom], ['left', left], ['right', right]] }], out: [`order: ${out.join(', ')}`] }); };
    F.push({ line: 0, caption: 'Four walls: top, bottom, left, right. Walk along the outside, and after each side move that wall one step inwards.', grid: G(), kv: [{ label: 'walls', entries: [['top', top], ['bottom', bottom], ['left', left], ['right', right]] }] });
    while (top <= bottom && left <= right) {
      for (let c = left; c <= right; c++) visit(top, c, 2, 'right'); top++;
      for (let r = top; r <= bottom; r++) visit(r, right, 3, 'down'); right--;
      if (top <= bottom) { for (let c = right; c >= left; c--) visit(bottom, c, 4, 'left'); bottom--; }
      if (left <= right) { for (let r = bottom; r >= top; r--) visit(r, left, 5, 'up'); left++; }
    }
    F.push({ line: 1, caption: `The walls crossed, so every cell is taken exactly once: O(rows × cols). Order: ${out.join(', ')}.`, grid: G(), out: [`order: ${out.join(', ')}`], done: true });
    return F;
  },
});

def('max-path-sum', {
  title: 'Hard trees: maximum path sum (return one thing, record another)', topics: [24, 22], input: '-10, 9, 20, null, null, 15, 7', inputLabel: 'Tree level by level',
  code: ['best = -inf', 'def gain(node):', '    if not node: return 0', '    left = max(gain(node.left), 0)    # drop negative branches', '    right = max(gain(node.right), 0)', '    best = max(best, node.val + left + right)   # path bends here', '    return node.val + max(left, right)          # only ONE side goes up'],
  frames(s) {
    const { root, kids, byId } = treeFromLevel(treeLevel(s)); const pos = layoutBinary(root, kids);
    const gainOf = {}; let best = -Infinity; let bestId = null; const F = [];
    const T = (marks) => ({ nodes: Object.values(byId).map((n) => ({ id: n.id, label: `${n.v}${gainOf[n.id] != null ? ` ↑${gainOf[n.id]}` : ''}`, x: pos[n.id].x, y: pos[n.id].y })), edges: Object.entries(kids).flatMap(([p, c]) => [c.l, c.r].filter(Boolean).map((k) => [p, k])), marks });
    F.push({ line: 0, caption: 'Each node does TWO jobs: it RETURNS the best one-sided path going up to its parent, and it RECORDS the best path that bends through itself (left + node + right).', tree: T({}), kv: [{ label: 'variables', entries: [['best', '-∞']] }] });
    const go = (id) => {
      if (!id) return 0;
      const l = Math.max(go(kids[id]?.l), 0); const r = Math.max(go(kids[id]?.r), 0); const v = byId[id].v;
      const through = v + l + r; const better = through > best; if (better) { best = through; bestId = id; }
      gainOf[id] = v + Math.max(l, r);
      F.push({ line: better ? 5 : 6, caption: `Node ${v}: left gives ${l}, right gives ${r} (negative branches count as 0). Path bending here = ${v} + ${l} + ${r} = ${through}${better ? ', a new best!' : '.'} It returns ${v} + max(${l}, ${r}) = ${gainOf[id]} to its parent (↑).`, tree: T({ [id]: better ? 'ok' : 'cur' }), kv: [{ label: 'variables', entries: [['best', best]], hi: better ? 'best' : null }] });
      return gainOf[id];
    };
    go(root);
    F.push({ line: 5, caption: `Answer: ${best}, the path that bends at node ${byId[bestId].v}. Every node is visited once: O(n). The same "return one, record another" idea solves Diameter of Binary Tree.`, tree: T({ [bestId]: 'ok' }), kv: [{ label: 'variables', entries: [['best', best]], hi: 'best' }], done: true });
    return F;
  },
});

def('segment-tree', {
  title: 'Segment tree: sums of ranges, even when values change', topics: [45], input: '2, 1, 5, 3, 4, 6 | 1 4', inputLabel: 'Numbers | query from to',
  code: ['def build(node, l, r):', '    if l == r: tree[node] = a[l]; return', '    build(left child, l, mid); build(right child, mid+1, r)', '    tree[node] = tree[left] + tree[right]', 'def query(node, l, r, i, j):', '    if j < l or r < i: return 0          # no overlap', '    if i <= l and r <= j: return tree[node]  # fully inside', '    return query(left...) + query(right...)'],
  frames(s) {
    const [L, Rq] = String(s).split('|'); const a = nums(L, 8); let [qi, qj] = Rq ? nums(Rq, 2) : [1, 3];
    qi = Math.max(0, Math.min(qi, a.length - 1)); qj = Math.max(qi, Math.min(qj ?? qi, a.length - 1));
    const kids = {}; const info = {}; const F = []; const shown = new Set();
    const build = (id, l, r) => { info[id] = { l, r, sum: null }; kids[id] = []; if (l === r) { info[id].sum = a[l]; return; } const m = (l + r) >> 1; kids[id] = [`${id}L`, `${id}R`]; build(`${id}L`, l, m); build(`${id}R`, m + 1, r); };
    build('s', 0, a.length - 1); const pos = layoutTree('s', kids);
    const T = (marks) => ({ nodes: [...shown].map((id) => ({ id, label: `[${info[id].l}..${info[id].r}]${info[id].sum != null ? ' = ' + info[id].sum : ''}`, x: pos[id].x, y: pos[id].y })), edges: [...shown].flatMap((id) => kids[id].filter((k) => shown.has(k)).map((k) => [id, k])), marks });
    const post = (id) => { kids[id].forEach(post); shown.add(id); if (kids[id].length) info[id].sum = info[kids[id][0]].sum + info[kids[id][1]].sum; F.push({ line: kids[id].length ? 3 : 1, caption: kids[id].length ? `Node [${info[id].l}..${info[id].r}] = its two children added: ${info[kids[id][0]].sum} + ${info[kids[id][1]].sum} = ${info[id].sum}.` : `Leaf [${info[id].l}] holds a[${info[id].l}] = ${info[id].sum}.`, tree: T({ [id]: 'ok' }), arrays: [arr('a', 'a', a, { marks: { [info[id].l]: kids[id].length ? '' : 'cur' }, band: [info[id].l, info[id].r] })] }); };
    F.push({ line: 0, caption: 'Each node stores the sum of one range of the array. Leaves are single numbers; every parent = left child + right child. Built bottom-up.', tree: T({}), arrays: [arr('a', 'a', a)] });
    post('s');
    const used = []; const skipped = [];
    const q = (id) => { const { l, r } = info[id]; if (qj < l || r < qi) { skipped.push(id); return 0; } if (qi <= l && r <= qj) { used.push(id); return info[id].sum; } return kids[id].reduce((acc, k) => acc + q(k), 0); };
    const total = q('s');
    F.push({ line: 4, caption: `Query: sum of a[${qi}..${qj}]. Start at the top and only go down where the ranges partly overlap.`, tree: T({}), arrays: [arr('a', 'a', a, { band: [qi, qj] })] });
    F.push({ line: 6, caption: `Green nodes are fully inside the query, so we take their stored sums without going deeper: ${used.map((id) => info[id].sum).join(' + ')} = ${total}. Red nodes don't overlap, so they are skipped.`, tree: T({ ...Object.fromEntries(skipped.map((x) => [x, 'bad'])), ...Object.fromEntries(used.map((x) => [x, 'ok'])) }), arrays: [arr('a', 'a', a, { band: [qi, qj] })], out: [`sum = ${total}`] });
    F.push({ line: 7, caption: `Only about 2 nodes per level are used, so a query is O(log n). Changing one value updates one path from leaf to root: also O(log n). A prefix sum can't handle changes that fast.`, tree: T(Object.fromEntries(used.map((x) => [x, 'ok']))), arrays: [arr('a', 'a', a, { band: [qi, qj] })], out: [`sum = ${total}`], done: true });
    return F;
  },
});

def('kmp-lps', {
  title: 'KMP: the "longest prefix that is also a suffix" table', topics: [46], input: 'aabaaab', inputLabel: 'Pattern (letters)', text: true,
  code: ['lps = [0] * len(p); length = 0; i = 1', 'while i < len(p):', '    if p[i] == p[length]:', '        length += 1; lps[i] = length; i += 1', '    elif length > 0:', '        length = lps[length - 1]   # fall back, don\'t restart', '    else: lps[i] = 0; i += 1'],
  frames(inp) {
    const p = word(inp, 12).toLowerCase().split(''); const lps = p.map(() => 0); const F = []; let len = 0; let i = 1;
    F.push({ line: 0, caption: 'lps[i] = length of the longest start of the pattern that also ends at position i. When a match fails, KMP uses this to jump back smartly instead of starting over.', arrays: [arr('p', 'pattern', p, { ptrs: { i: Math.min(1, p.length - 1), len: 0 } }), arr('l', 'lps', lps.slice(), { marks: { 0: 'ok' } })] });
    while (i < p.length) {
      if (p[i] === p[len]) { len++; lps[i] = len; F.push({ line: 3, caption: `p[${i}] '${p[i]}' = p[${len - 1}] '${p[len - 1]}': the matching start grows to ${len}. lps[${i}] = ${len}.`, arrays: [arr('p', 'pattern', p, { ptrs: { i, len: len - 1 }, marks: { [i]: 'ok', [len - 1]: 'ok' }, band: [0, len - 1] }), arr('l', 'lps', lps.slice(), { marks: { [i]: 'ok' } })] }); i++; }
      else if (len > 0) { const old = len; len = lps[len - 1]; F.push({ line: 5, caption: `p[${i}] '${p[i]}' ≠ p[${old}] '${p[old]}'. Don't start from 0: fall back to lps[${old - 1}] = ${len} (we already know that much still matches).`, arrays: [arr('p', 'pattern', p, { ptrs: { i, len }, marks: { [i]: 'bad', [old]: 'bad' } }), arr('l', 'lps', lps.slice(), { marks: { [old - 1]: 'cur' } })] }); }
      else { lps[i] = 0; F.push({ line: 6, caption: `p[${i}] '${p[i]}' ≠ p[0] '${p[0]}' and nothing to fall back to: lps[${i}] = 0.`, arrays: [arr('p', 'pattern', p, { ptrs: { i, len: 0 }, marks: { [i]: 'bad' } }), arr('l', 'lps', lps.slice(), { marks: { [i]: 'cur' } })] }); i++; }
    }
    F.push({ line: 1, caption: `lps = [${lps.join(', ')}]. With this table, searching a text never moves backwards in the text: O(n + m) instead of O(n × m).`, arrays: [arr('p', 'pattern', p), arr('l', 'lps', lps)], done: true });
    return F;
  },
});

const G_BR = { nodes: [['0', 0, 1], ['1', 1.5, 0], ['2', 1.5, 2], ['3', 3, 1], ['4', 4.5, 0], ['5', 4.5, 2]], edges: [['0', '1'], ['1', '2'], ['2', '0'], ['1', '3'], ['3', '4'], ['4', '5'], ['5', '3']] };
def('bridges', {
  title: 'Bridges: roads whose loss cuts the network in two', topics: [47], input: null,
  code: ['def dfs(u, parent):', '    disc[u] = low[u] = timer; timer += 1', '    for v in graph[u]:', '        if v == parent: continue', '        if v visited: low[u] = min(low[u], disc[v])   # back edge', '        else: dfs(v, u); low[u] = min(low[u], low[v])', '            if low[v] > disc[u]: (u, v) is a BRIDGE'],
  frames() {
    const { nodes, edges } = G_BR; const adj = {}; edges.forEach(([a, b]) => { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); });
    const disc = {}; const low = {}; let timer = 0; const F = []; const em = {}; const bridges = [];
    const T = (marks) => ({ nodes: nodes.map(([id, x, y]) => ({ id, label: disc[id] != null ? `${id} (${disc[id]}/${low[id]})` : id, x, y })), edges: edges.map(([a, b]) => [a, b]), marks, emarks: { ...em } });
    F.push({ line: 0, caption: 'Each node gets two numbers (disc/low): WHEN DFS first reached it, and the EARLIEST node it can climb back to without using the edge it came in on.', tree: T({}) });
    const dfs = (u, parent) => {
      disc[u] = low[u] = timer++;
      F.push({ line: 1, caption: `Reach ${u} at time ${disc[u]}. low starts the same.`, tree: T({ [u]: 'cur' }) });
      for (const v of adj[u]) {
        if (v === parent) continue;
        if (disc[v] != null) { if (disc[v] < low[u]) { low[u] = disc[v]; em[`${u}-${v}`] = 'done'; em[`${v}-${u}`] = 'done'; F.push({ line: 4, caption: `${u} has a back edge to ${v}, which was reached earlier (time ${disc[v]}): low[${u}] = ${low[u]}. A loop exists here.`, tree: T({ [u]: 'cur', [v]: 'ok' }) }); } continue; }
        dfs(v, u); low[u] = Math.min(low[u], low[v]);
        if (low[v] > disc[u]) { bridges.push(`${u}-${v}`); em[`${u}-${v}`] = 'bad'; em[`${v}-${u}`] = 'bad'; F.push({ line: 6, caption: `low[${v}] = ${low[v]} > disc[${u}] = ${disc[u]}: nothing below ${v} can reach ${u} or earlier another way. Edge ${u}-${v} is a BRIDGE.`, tree: T({ [u]: 'cur', [v]: 'bad' }) }); }
        else F.push({ line: 5, caption: `Back at ${u}: low[${v}] = ${low[v]}, so ${v} can reach back another way. low[${u}] = ${low[u]}. Edge ${u}-${v} is NOT a bridge.`, tree: T({ [u]: 'cur' }) });
      }
    };
    dfs('0', null);
    F.push({ line: 6, caption: `Bridges: ${bridges.join(', ')}. Edges inside a loop (dashed) are safe: there is always another way round. One DFS: O(V + E).`, tree: T({}), out: [`bridges: ${bridges.join(', ')}`], done: true });
    return F;
  },
});

def('tree-dp', {
  title: 'Tree DP: House Robber III (rob it or skip it)', topics: [48, 40], input: '3, 4, 5, 1, 3, null, 1', inputLabel: 'Tree level by level',
  code: ['def best(node):   # returns (rob this node, skip this node)', '    if not node: return (0, 0)', '    L, R = best(node.left), best(node.right)', '    rob = node.val + L[1] + R[1]        # children must be skipped', '    skip = max(L) + max(R)              # children free to choose', '    return (rob, skip)'],
  frames(s) {
    const { root, kids, byId } = treeFromLevel(treeLevel(s)); const pos = layoutBinary(root, kids); const res = {}; const F = [];
    const T = (marks) => ({ nodes: Object.values(byId).map((n) => ({ id: n.id, label: `${n.v}${res[n.id] ? ` (${res[n.id][0]},${res[n.id][1]})` : ''}`, x: pos[n.id].x, y: pos[n.id].y })), edges: Object.entries(kids).flatMap(([p, c]) => [c.l, c.r].filter(Boolean).map((k) => [p, k])), marks });
    F.push({ line: 0, caption: 'A thief cannot rob a house AND its direct child. Each node returns a PAIR to its parent: (best if I rob this house, best if I skip it). Children first, so this is a post-order DFS.', tree: T({}) });
    const go = (id) => {
      if (!id) return [0, 0];
      const L = go(kids[id]?.l); const R = go(kids[id]?.r); const v = byId[id].v;
      const rob = v + L[1] + R[1]; const skip = Math.max(...L) + Math.max(...R); res[id] = [rob, skip];
      F.push({ line: 5, caption: `House ${v}: rob it = ${v} + children skipped (${L[1]} + ${R[1]}) = ${rob}. Skip it = best of each child (${Math.max(...L)} + ${Math.max(...R)}) = ${skip}. Pair (${rob}, ${skip}) goes up.`, tree: T({ [id]: 'ok', ...(kids[id]?.l ? { [kids[id].l]: 'done' } : {}), ...(kids[id]?.r ? { [kids[id].r]: 'done' } : {}) }) });
      return res[id];
    };
    const [r0, s0] = go(root);
    F.push({ line: 5, caption: `Answer: max(${r0}, ${s0}) = ${Math.max(r0, s0)}. Each node is solved once from its children's pairs: O(n). The same "state per node" idea powers bitmask DP, where the state is a number whose bits say which items are used.`, tree: T({ [root]: 'ok' }), out: [`answer = ${Math.max(r0, s0)}`], done: true });
    return F;
  },
});

// ---------- "Before you press Play" notes ----------
// What each animation explains, what to watch, and what to notice.
export const INTROS = {
  'best-so-far': { what: 'How ONE walk through a list can find the best buy-and-sell profit, by remembering the cheapest price seen so far.', watch: ['The purple box: the cheapest day so far (low). It only moves when a cheaper price appears.', 'The sticky note: best only changes when selling today beats it.'], notice: 'We never look back at old days, so it is O(n). Many array problems are "keep the best so far while you walk once".' },
  'two-sum-hash': { what: 'How a dict turns a slow double loop into one fast loop.', watch: ['For each number, the step asks: is target - x already in the dict?', 'The dict on the sticky note fills up as we go.'], notice: 'Looking up a dict is instant (O(1)). Whenever you see "pair that adds up to", think dict.' },
  'prefix-sum': { what: 'How a running total lets you get the sum of ANY range with one subtraction.', watch: ['The prefix row grows like a bank balance.', 'At the end: the green and red cells in the prefix row are subtracted.'], notice: 'sum(i..j) = prefix[j+1] - prefix[i]. Building takes O(n) once; every question after that is O(1).' },
  'two-pointers': { what: 'Why two pointers on a SORTED list can find a pair without trying every pair.', watch: ['left starts at the smallest number, right at the biggest.', 'Too small → left moves up. Too big → right moves down.'], notice: 'Each step rules out one number forever, so it is O(n). It only works because the list is sorted.' },
  'window-fixed': { what: 'How a window of k items slides along without adding everything up again.', watch: ['The blue dashed box is the window.', 'Green = the number coming in, red = the number leaving.'], notice: 'Add the new one, subtract the old one: one step per move, O(n).' },
  'window-variable': { what: 'How a window GROWS on the right and SHRINKS on the left to keep a rule true (no repeated letter).', watch: ['right moves every step. left moves only when a letter repeats.', 'The "seen" set always holds exactly the letters inside the window.'], notice: 'Each letter enters once and leaves once, so it is O(n) even with the inner while loop.' },
  'stack-brackets': { what: 'Why a stack (last in, first out) is the natural tool for matching brackets.', watch: ['Opening brackets are pushed on top of the pile.', 'A closing bracket must match the TOP plate, or the text is invalid.'], notice: 'The most recently opened bracket must close first. Also check the stack is empty at the end.' },
  'mono-stack': { what: 'How a stack of "still waiting" days finds the next warmer day for every day at once.', watch: ['The stack holds indexes whose temperatures only go DOWN from bottom to top.', 'A warmer day pops every cooler day it beats and fills in their answers.'], notice: 'Store INDEXES, not temperatures, when you need a distance. Each day is pushed and popped once: O(n).' },
  'queue-bfs-order': { what: 'How a queue works: first in, first out, like a line at a shop.', watch: ['New people join at the BACK.', 'popleft serves whoever is at the FRONT.'], notice: 'Use collections.deque: both ends are O(1). list.pop(0) is O(n). BFS is built on this.' },
  'recursion-fib': { what: 'What really happens when a function calls itself: a tree of calls and a call stack.', watch: ['The call stack grows when a call starts and shrinks when it returns.', 'Each node turns green and shows its value when it returns to its parent.'], notice: 'Look for fib(2) and fib(1) appearing many times: the same work repeated. That waste is why DP stores answers.' },
  'bubble-sort': { what: 'What "sorting" means step by step: comparing neighbours and swapping them.', watch: ['Two red bars = wrong order, so they swap places.', 'Blue bars at the end are already in their final place.'], notice: 'Two nested loops = O(n²). Fine to understand sorting; in Python use sorted(), which is O(n log n).' },
  'binary-search': { what: 'How halving the search area finds an item in very few steps.', watch: ['The blue box is the part that can still hold the answer.', 'mid is checked; then half of the box is thrown away.'], notice: 'A million items need only about 20 steps: O(log n). Needs sorted data (or a yes/no answer that flips once).' },
  'reverse-list': { what: 'How to reverse a linked list by flipping one arrow at a time.', watch: ['Three pointers: prev, cur, nxt.', 'Green curved arrows are the ones already flipped.'], notice: 'Always save nxt BEFORE changing cur.next, or the rest of the list is lost.' },
  'fast-slow': { what: 'How two pointers moving at different speeds find the middle of a list.', watch: ['slow moves 1 node, fast moves 2 nodes each step.'], notice: 'When fast reaches the end, slow is halfway. In a loop, fast catches slow: that is how cycles are found.' },
  'tree-traversal': { what: 'The four ways to visit every node of a tree: preorder, inorder, postorder (DFS) and BFS.', watch: ['Switch the mode buttons and compare the "visited" order.', 'In DFS the yellow node is where we are; blue nodes are already visited.'], notice: 'Pre = visit before children, in = between, post = after. Inorder of a BST is sorted. BFS goes level by level with a queue.' },
  'bst-search': { what: 'How a binary search tree keeps smaller values left and bigger values right, so search is like binary search.', watch: ['Each insert walks left or right until it finds an empty spot.', 'The search compares and goes left or right at every node.'], notice: 'A balanced BST needs O(log n) steps. Inserting already-sorted numbers makes a long thin tree, which is slow (O(n)).' },
  'heap': { what: 'How a heap keeps the smallest item on top, and how it is really just a list.', watch: ['The tree and the list below show the SAME data.', 'Push bubbles a new item UP; pop moves the last item to the top and bubbles it DOWN.'], notice: 'Push and pop are O(log n), peeking the smallest is O(1). Use it for "top k" and "smallest so far" problems.' },
  'subsets': { what: 'How backtracking builds every subset by choosing TAKE or SKIP for each item.', watch: ['Each level of the tree decides one item.', 'Green leaves are finished subsets that get saved.'], notice: 'n items give 2^n leaves, so backtracking is O(2^n). The pattern is always: choose, explore, un-choose.' },
  'trie': { what: 'How a trie stores words so that words with the same beginning share one path.', watch: ['Yellow nodes show the path for the current word.', 'A ✓ marks where a complete word ends.'], notice: 'Looking up a word or prefix costs O(length of the word), no matter how many words are stored. That is autocomplete.' },
  'grid-bfs': { what: 'How BFS floods a whole island in a grid, and how counting new floods counts islands.', watch: ['Each island gets its own colour as it is flooded.', 'The queue shows cells waiting to be explored.'], notice: 'Mark a cell as seen when you ADD it to the queue, not when you pop it, or cells get added twice.' },
  'topo-sort': { what: 'How to order tasks so every task comes after its prerequisites (Kahn\'s algorithm).', watch: ['The number next to each letter = prerequisites still left.', 'Only nodes with 0 left can enter the queue.'], notice: 'If some nodes never reach 0, there is a cycle and no valid order exists. That is how "Course Schedule" is solved.' },
  'union-find': { what: 'How union-find keeps track of groups and answers "are these two connected?" fast.', watch: ['Each group is a little tree; its root is the "boss".', 'Union makes one boss report to the other.'], notice: 'If two items already share a boss, connecting them makes a cycle (a redundant edge).' },
  'dijkstra': { what: 'How Dijkstra finds the cheapest path by always taking the cheapest unfinished place next.', watch: ['The heap list shows places waiting, cheapest first.', 'A node turns final (blue) when it is popped; green roads gave a cheaper cost.'], notice: 'Once popped, a node\'s cost never changes. Dijkstra needs costs that are never negative.' },
  'dp-stairs': { what: 'How dynamic programming reuses answers to small problems to solve a bigger one.', watch: ['Each new cell is the sum of the two cells before it (yellow).'], notice: 'Compare with the fib call tree: same maths, but each answer is computed once. O(n) instead of O(2^n).' },
  'dp-lcs': { what: 'How a 2D DP table compares two words letter by letter.', watch: ['Matching letters take the DIAGONAL cell + 1.', 'Different letters take the bigger of the cell ABOVE and the cell to the LEFT.'], notice: 'The answer sits in the bottom-right cell. Most string DP problems fill a table exactly like this.' },
  'merge-intervals': { what: 'How sorting intervals by start time makes overlaps easy to merge.', watch: ['Red = this interval overlaps the last merged block, so the block stretches.', 'Yellow = no overlap, a new block starts.'], notice: 'Sort first, then one pass: O(n log n). Overlap test: next start ≤ current end.' },
  'xor-bits': { what: 'How XOR makes pairs cancel out, leaving the one number that appears once.', watch: ['The binary row of x changes as each number is XORed in.'], notice: 'a ^ a = 0 and a ^ 0 = a, in any order. O(n) time and O(1) space, no dict needed.' },
  'big-o': { what: 'How fast different kinds of solutions grow when the input grows.', watch: ['Each bar is the number of steps for one Big O class.'], notice: 'O(n²) explodes while O(n log n) stays small. Check the constraints to see which one you are allowed.' },
  digits: { what: 'How to take a number apart digit by digit using only % and //.', watch: ['% 10 picks the last digit (yellow).', '// 10 removes it, and rev grows by adding the digit to its end.'], notice: 'This trick appears inside palindrome numbers, digit sums and reversing integers. Steps = number of digits.' },
  anagram: { what: 'How counting letters with a dict tells you if two words use exactly the same letters.', watch: ['Word 1 adds +1 for each letter on the sticky note.', 'Word 2 takes away 1; if any count goes below 0, they are not anagrams.'], notice: 'Order doesn\'t matter, so we count instead of comparing positions. O(n) time.' },
  'spiral-matrix': { what: 'How to walk a grid in a spiral by moving four "walls" inwards.', watch: ['The yellow cell is where we are; coloured cells are already taken.', 'The walls note shows top, bottom, left, right shrinking.'], notice: 'After each side, move that wall in by one. Stop when the walls cross. Same idea for Rotate Image and other grid walks.' },
  'max-path-sum': { what: 'How a tree function can RETURN one value and RECORD a different one at the same time.', watch: ['↑ number = what the node returns to its parent (one side only).', 'best on the sticky note = a path that bends through a node (both sides).'], notice: 'Negative branches are dropped (treated as 0). Return one side up; record both sides in best.' },
  'segment-tree': { what: 'How a segment tree stores range sums so you can ask "sum from i to j" fast even when values change.', watch: ['The tree is built bottom-up: every parent = left child + right child.', 'In the query, green nodes are used whole and red nodes are skipped.'], notice: 'Query and update are both O(log n). Use it when values change between questions; otherwise a prefix sum is enough.' },
  'kmp-lps': { what: 'How KMP builds its "lps" table, the trick that lets it never go backwards in the text.', watch: ['len = how much of the pattern\'s start matches so far (the blue box).', 'On a mismatch, len falls back to lps[len - 1] instead of 0.'], notice: 'This table makes searching O(n + m). Build it by hand once and KMP stops feeling like magic.' },
  bridges: { what: 'How one DFS finds the roads (edges) whose removal would cut the network in two.', watch: ['Each node shows (disc/low): when we reached it, and the earliest node it can climb back to.', 'Red edges are bridges; dashed edges are back edges inside a loop.'], notice: 'Edge u-v is a bridge when low[v] > disc[u]: nothing under v can reach back around it.' },
  'tree-dp': { what: 'How DP works on a tree: each node returns a small pair of answers to its parent.', watch: ['Each node shows (rob, skip) once its children are done.', 'rob uses the children\'s skip values; skip uses each child\'s best.'], notice: 'Children are solved before parents (post-order). Same "state per node" idea as bitmask DP.' },
};

// Which visualizers belong to which topic (first ones are shown first).
export function vizForTopic(n) { return Object.values(VIZ).filter((v) => v.topics.includes(Number(n))); }

// ---------- the player ----------
const MARK_LEGEND = '<span class="lg cur">looking</span><span class="lg ok">good / found</span><span class="lg bad">moving out / wrong</span><span class="lg done">finished</span>';

export function mountViz(root, id) {
  const V = VIZ[id]; if (!V) return;
  let frames = []; let i = 0; let timer = null; let mode = V.modes ? V.modes[0] : undefined;
  root.innerHTML = `
    <div class="viz" data-viz="${id}">
      <div class="viz-head"><h3>${esc(V.title)}</h3>
        ${V.input != null ? `<form class="viz-input" autocomplete="off"><label>${esc(V.inputLabel || 'Input')} ${V.multiline ? `<textarea rows="4" name="v" spellcheck="false">${esc(V.input)}</textarea>` : `<input name="v" value="${esc(V.input)}" spellcheck="false">`}</label><button class="mini" type="submit">Use this</button></form>` : ''}
        ${V.modes ? `<div class="viz-modes" role="group" aria-label="Mode">${V.modes.map((m) => `<button type="button" class="mini ${m === mode ? 'on' : ''}" data-mode="${m}">${m}</button>`).join('')}</div>` : ''}
      </div>
      ${INTROS[id] ? `<div class="viz-intro"><p class="vi-title">📝 Before you press Play</p><p><b>What this shows:</b> ${esc(INTROS[id].what)}</p><p><b>What to watch:</b></p><ul>${INTROS[id].watch.map((w) => `<li>${esc(w)}</li>`).join('')}</ul><p><b>What to notice:</b> ${esc(INTROS[id].notice)}</p></div>` : ''}
      <p class="viz-err" role="alert"></p>
      <div class="viz-body">
        <div class="viz-stage" aria-live="polite"></div>
        <pre class="viz-code" aria-label="Python code">${V.code.map((l, k) => `<span data-l="${k}">${esc(l)}</span>`).join('')}</pre>
      </div>
      <p class="viz-caption"></p>
      <div class="viz-controls">
        <button type="button" class="vbtn" data-c="first" title="Start" aria-label="Go to start">⏮</button>
        <button type="button" class="vbtn" data-c="back" title="Step back" aria-label="Step back">◀</button>
        <button type="button" class="vbtn play" data-c="play" aria-label="Play">▶ Play</button>
        <button type="button" class="vbtn" data-c="next" title="Step forward" aria-label="Step forward">▶|</button>
        <input type="range" class="viz-scrub" min="0" value="0" aria-label="Step">
        <span class="viz-count"></span>
        <label class="viz-speed">Speed <select><option value="1600">slow</option><option value="900" selected>normal</option><option value="450">fast</option></select></label>
      </div>
      <div class="viz-legend">${MARK_LEGEND}</div>
    </div>`;
  const stage = root.querySelector('.viz-stage'); const cap = root.querySelector('.viz-caption'); const err = root.querySelector('.viz-err');
  const scrub = root.querySelector('.viz-scrub'); const count = root.querySelector('.viz-count'); const playBtn = root.querySelector('[data-c=play]');
  const speed = root.querySelector('.viz-speed select'); const code = root.querySelector('.viz-code');
  const persist = {}; // elements kept between frames so they can glide

  function build(input) {
    try { frames = V.frames(input ?? V.input, mode); err.textContent = ''; } catch (e) { err.textContent = e.message; return; }
    i = 0; scrub.max = String(frames.length - 1); stage.innerHTML = ''; for (const k of Object.keys(persist)) delete persist[k]; show();
  }
  function stop() { clearInterval(timer); timer = null; playBtn.textContent = '▶ Play'; playBtn.setAttribute('aria-label', 'Play'); }
  function play() {
    if (i >= frames.length - 1) i = 0;
    playBtn.textContent = '⏸ Pause'; playBtn.setAttribute('aria-label', 'Pause');
    timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; show(); }, Number(speed.value));
  }
  function show() {
    const f = frames[i]; if (!f) return;
    cap.innerHTML = `<b>Step ${i + 1}.</b> ${esc(f.caption)}`;
    cap.classList.toggle('done', !!f.done);
    scrub.value = String(i); count.textContent = `${i + 1} / ${frames.length}`;
    code.querySelectorAll('span[data-l]').forEach((s) => s.classList.toggle('on', Number(s.dataset.l) === f.line));
    renderFrame(stage, f, persist);
  }
  root.addEventListener('click', (e) => {
    const c = e.target.closest('[data-c]'); const m = e.target.closest('[data-mode]');
    if (m) { mode = m.dataset.mode; root.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b === m)); stop(); build(root.querySelector('[name=v]')?.value); return; }
    if (!c) return;
    if (c.dataset.c === 'play') { if (timer) stop(); else play(); return; }
    stop();
    if (c.dataset.c === 'next') i = Math.min(frames.length - 1, i + 1);
    if (c.dataset.c === 'back') i = Math.max(0, i - 1);
    if (c.dataset.c === 'first') i = 0;
    show();
  });
  scrub.addEventListener('input', () => { stop(); i = Number(scrub.value); show(); });
  speed.addEventListener('change', () => { if (timer) { stop(); play(); } });
  root.querySelector('.viz-input')?.addEventListener('submit', (e) => { e.preventDefault(); stop(); build(e.currentTarget.v.value); });
  root.querySelector('.viz')?.addEventListener('keydown', (e) => {
    if (e.target.matches('input,textarea,select')) return;
    if (e.key === 'ArrowRight') { stop(); i = Math.min(frames.length - 1, i + 1); show(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { stop(); i = Math.max(0, i - 1); show(); e.preventDefault(); }
    if (e.key === ' ') { if (timer) stop(); else play(); e.preventDefault(); }
  });
  build();
  return { stop };
}

// ---------- drawing one frame ----------
const CELL = 54;
function renderFrame(stage, f, persist) {
  // Arrays: keep one element per item key so items glide when they move.
  const parts = [];
  const want = new Set();
  if (f.arrays) for (const a of f.arrays) want.add('arr:' + a.id);
  // remove blocks no longer used
  for (const k of Object.keys(persist)) if (k.startsWith('arr:') && !want.has(k)) { persist[k].el.remove(); delete persist[k]; }
  if (f.arrays) f.arrays.forEach((a, ai) => drawArray(stage, a, persist, ai));
  // Everything else is redrawn (it is small).
  let other = stage.querySelector('.viz-other');
  if (!other) { other = document.createElement('div'); other.className = 'viz-other'; stage.append(other); }
  if (f.list) parts.push(drawList(f.list));
  if (f.tree) parts.push(drawTree(f.tree));
  if (f.grid) parts.push(drawGrid(f.grid));
  if (f.bars) parts.push(drawIntervals(f.bars));
  if (f.growth) parts.push(drawGrowth(f.growth, f.gmax));
  const side = [];
  if (f.stack) side.push(`<div class="vstack ${f.stack.bad ? 'bad' : ''}"><div class="vlabel">${esc(f.stack.label)}</div><div class="plates">${f.stack.items.length ? f.stack.items.map((x, k) => `<div class="plate ${k === f.stack.hi ? 'hi' : ''}" style="--d:${k}">${esc(x)}</div>`).join('') : '<div class="empty">empty</div>'}</div><div class="vbase"></div></div>`);
  if (f.queue) side.push(`<div class="vqueue"><div class="vlabel">${esc(f.queue.label)} <small>front → back</small></div><div class="qrow">${f.queue.items.length ? f.queue.items.map((x, k) => `<div class="qitem ${k === f.queue.hi ? 'hi' : ''}">${esc(x)}</div>`).join('') : '<div class="empty">empty</div>'}</div></div>`);
  if (f.heap) side.push(`<div class="vqueue"><div class="vlabel">heap (cheapest first)</div><div class="qrow">${f.heap.length ? f.heap.map((x, k) => `<div class="qitem ${k === 0 ? 'hi' : ''}">${esc(x)}</div>`).join('') : '<div class="empty">empty</div>'}</div></div>`);
  if (f.kv) for (const p of f.kv) side.push(`<div class="vkv sticky-mini"><div class="vlabel">${esc(p.label)}</div>${p.entries.length ? `<table>${p.entries.map(([k, v]) => `<tr class="${String(k) === String(p.hi) ? 'hi' : ''}"><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>` : '<div class="empty">empty</div>'}</div>`);
  if (f.out) side.push(`<div class="vout">${f.out.map((o) => esc(o)).join('<br>')}</div>`);
  other.innerHTML = parts.join('') + (side.length ? `<div class="viz-side">${side.join('')}</div>` : '');
  stage.append(other); // keep it after the arrays
}

function drawArray(stage, a, persist, order) {
  const key = 'arr:' + a.id;
  let P = persist[key];
  if (!P) {
    const el = document.createElement('div'); el.className = 'varr' + (a.bars ? ' bars' : '');
    el.innerHTML = `<div class="vlabel"></div><div class="vtrack"><div class="vband"></div></div>`;
    P = persist[key] = { el, cells: {}, ptrs: {} };
  }
  const other = stage.querySelector('.viz-other');
  const blocks = [...stage.querySelectorAll(':scope > .varr')];
  if (blocks[order] !== P.el) stage.insertBefore(P.el, blocks[order] || other || null);
  P.el.querySelector('.vlabel').textContent = a.label;
  const track = P.el.querySelector('.vtrack');
  track.style.width = `${a.items.length * CELL}px`;
  const maxV = a.bars ? Math.max(1, ...a.items.map((x) => Math.abs(Number(x.v)) || 0)) : 1;
  const live = new Set();
  a.items.forEach((it, idx) => {
    live.add(it.k);
    let c = P.cells[it.k];
    if (!c) { c = document.createElement('div'); c.className = 'vcell pop'; c.innerHTML = '<span class="vv"></span><span class="vi"></span>'; track.append(c); P.cells[it.k] = c; setTimeout(() => c.classList.remove('pop'), 400); }
    c.style.transform = `translateX(${idx * CELL}px)`;
    c.querySelector('.vv').textContent = it.v;
    c.querySelector('.vi').textContent = idx;
    c.className = `vcell ${a.marks[idx] || ''}`;
    if (a.bars) c.style.setProperty('--h', `${Math.round((Math.abs(Number(it.v)) / maxV) * 70) + 20}px`);
  });
  for (const k of Object.keys(P.cells)) if (!live.has(k)) { P.cells[k].remove(); delete P.cells[k]; }
  const band = P.el.querySelector('.vband');
  if (a.band) { band.style.opacity = '1'; band.style.transform = `translateX(${a.band[0] * CELL}px)`; band.style.width = `${(a.band[1] - a.band[0] + 1) * CELL}px`; } else band.style.opacity = '0';
  // pointers glide too
  const names = Object.entries(a.ptrs || {}).filter(([, v]) => v != null);
  const byPos = {};
  for (const [name, idx] of names) {
    let p = P.ptrs[name];
    if (!p) { p = document.createElement('div'); p.className = 'vptr'; p.innerHTML = '<span class="arrow">▲</span><span class="pn"></span>'; track.append(p); P.ptrs[name] = p; }
    const stackPos = (byPos[idx] = (byPos[idx] || 0) + 1) - 1;
    p.style.transform = `translateX(${idx * CELL}px) translateY(${stackPos * 18}px)`;
    p.querySelector('.pn').textContent = name;
    p.dataset.name = name;
  }
  for (const n of Object.keys(P.ptrs)) if (!names.some(([x]) => x === n)) { P.ptrs[n].remove(); delete P.ptrs[n]; }
  track.style.paddingBottom = `${Math.max(1, Math.max(0, ...Object.values(byPos))) * 18 + 6}px`;
}

function drawList(L) {
  const W = 86; const n = L.values.length; const w = n * W + 70; const h = 120;
  const ptrAt = {};
  for (const [name, idx] of Object.entries(L.ptrs || {})) if (idx != null) (ptrAt[idx] ||= []).push(name);
  let svg = `<svg class="vlist" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="linked list"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>`;
  L.values.forEach((v, i) => {
    const x = 20 + i * W; const cls = L.marks?.[i] || '';
    svg += `<g class="lnode ${cls}"><rect x="${x}" y="40" width="46" height="34" rx="6"/><text x="${x + 23}" y="62">${esc(v)}</text></g>`;
    const nx = L.next[i];
    if (nx == null) svg += `<text class="lnone" x="${x + 23}" y="${i === n - 1 && L.next[i] == null ? 96 : 96}">↓None</text>`;
    else if (nx === i + 1) svg += `<line class="larr" x1="${x + 46}" y1="57" x2="${x + W - 2}" y2="57" marker-end="url(#ah)"/>`;
    else if (nx === i - 1) svg += `<path class="larr rev" d="M ${x} 66 C ${x - 14} 90, ${x - W + 60} 90, ${x - W + 46} 72" marker-end="url(#ah)"/>`;
    else svg += `<path class="larr" d="M ${x + 23} 40 C ${x + 23} 0, ${20 + nx * W + 23} 0, ${20 + nx * W + 23} 38" marker-end="url(#ah)"/>`;
    if (ptrAt[i]) svg += `<text class="lptr" x="${x + 23}" y="26">${esc(ptrAt[i].join(', '))} ▼</text>`;
  });
  return svg + '</svg>';
}

function drawTree(T) {
  if (!T.nodes.length) return '<div class="empty">empty</div>';
  const xs = T.nodes.map((n) => n.x); const ys = T.nodes.map((n) => n.y);
  const minX = Math.min(...xs); const maxX = Math.max(...xs); const maxY = Math.max(...ys); const minY = Math.min(...ys);
  const longest = Math.max(...T.nodes.map((n) => String(n.label).length));
  const SX = Math.max(56, longest * 8 + 14); const SY = 70; const R = Math.max(18, Math.min(40, longest * 4 + 8));
  const w = (maxX - minX) * SX + R * 2 + 40; const h = (maxY - minY) * SY + R * 2 + 30;
  const P = (n) => [20 + R + (n.x - minX) * SX, 15 + R + (n.y - minY) * SY];
  const at = Object.fromEntries(T.nodes.map((n) => [n.id, P(n)]));
  let svg = `<svg class="vtree" viewBox="0 0 ${w} ${h}" width="${Math.min(w, 900)}" role="img" aria-label="tree or graph"><defs><marker id="ta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>`;
  for (const [a, b, label] of T.edges) {
    if (!at[a] || !at[b]) continue;
    const [x1, y1] = at[a]; const [x2, y2] = at[b];
    const dx = x2 - x1; const dy = y2 - y1; const d = Math.hypot(dx, dy) || 1;
    const ex = x2 - (dx / d) * (R + 2); const ey = y2 - (dy / d) * (R + 2);
    const cls = T.emarks?.[`${a}-${b}`] || '';
    svg += `<line class="tedge ${cls}" x1="${x1}" y1="${y1}" x2="${T.directed ? ex : x2}" y2="${T.directed ? ey : y2}" ${T.directed ? 'marker-end="url(#ta)"' : ''}/>`;
    if (label) svg += `<text class="tel" x="${(x1 + x2) / 2 + 6}" y="${(y1 + y2) / 2 - 4}">${esc(label)}</text>`;
  }
  for (const n of T.nodes) {
    const [x, y] = at[n.id]; const cls = T.marks?.[n.id] || '';
    svg += `<g class="tnode ${cls}"><ellipse cx="${x}" cy="${y + 4}" rx="${R}" ry="${R * 0.9}" class="shadow"/><circle cx="${x}" cy="${y}" r="${R}"/><text x="${x}" y="${y + 5}">${esc(n.label)}</text></g>`;
  }
  return svg + '</svg>';
}

function drawGrid(G) {
  let h = '<div class="vgrid-wrap"><table class="vgrid">';
  if (G.colLabels) h += `<tr><th></th>${G.colLabels.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>`;
  G.rows.forEach((r, i) => { h += `<tr>${G.rowLabels ? `<th>${esc(G.rowLabels[i])}</th>` : ''}${r.map((v, j) => `<td class="${G.marks?.[`${i},${j}`] || ''} ${v === '1' ? 'land' : v === '0' ? 'water' : ''}">${esc(v)}</td>`).join('')}</tr>`; });
  return h + '</table></div>';
}

function drawIntervals(B) {
  const max = Math.max(...B.items.map((x) => x[1]), ...B.res.map((x) => x[1]), 1) + 1; const W = 560; const sx = W / max;
  let s = `<svg class="vint" viewBox="0 0 ${W + 40} ${B.items.length * 26 + 70}" width="${W + 40}" role="img" aria-label="intervals">`;
  B.items.forEach(([a, b], i) => { s += `<rect class="ib ${i === B.hi ? B.kind || 'cur' : ''}" x="${20 + a * sx}" y="${10 + i * 26}" width="${Math.max(4, (b - a) * sx)}" height="18" rx="4"/><text class="il" x="${24 + a * sx}" y="${24 + i * 26}">${a}-${b}</text>`; });
  const y = 20 + B.items.length * 26;
  s += `<text class="il" x="20" y="${y + 6}">merged:</text>`;
  B.res.forEach(([a, b]) => { s += `<rect class="ib ok" x="${20 + a * sx}" y="${y + 14}" width="${Math.max(4, (b - a) * sx)}" height="20" rx="4"/><text class="il" x="${24 + a * sx}" y="${y + 29}">${a}-${b}</text>`; });
  return s + '</svg>';
}

function drawGrowth(rows, gmax) {
  return `<div class="vgrowth">${rows.map(([name, v]) => `<div class="grow-row"><span class="gname">${esc(name)}</span><span class="gbar" style="width:${Math.max(2, Math.min(100, (v / Math.max(gmax, 1)) * 100))}%"></span><span class="gv">${v.toLocaleString()} steps</span></div>`).join('')}</div>`;
}
