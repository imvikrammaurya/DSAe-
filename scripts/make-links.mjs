// Builds data/problem-links.json: LeetCode number -> { slug, video, nc150, pattern }.
// You only need this if you add NEW problems to content/DSA_TOPICS_IN_ORDER.md
// whose LeetCode link the site cannot find.
//
// How to run (from the repo folder):
//   1. Make a folder and download these public files into it (curl or browser):
//        nc.json        https://raw.githubusercontent.com/neetcode-gh/leetcode/main/.problemSiteData.json
//        kamyu.md       https://raw.githubusercontent.com/kamyu104/LeetCode-Solutions/master/README.md
//        kd_google.csv  https://raw.githubusercontent.com/krishnadey30/LeetCode-Questions-CompanyWise/master/google_alltime.csv
//                       (same for amazon, facebook, microsoft, apple, bloomberg, uber, adobe -> kd_<name>.csv)
//        liq_Google.csv https://raw.githubusercontent.com/liquidslr/interview-company-wise-problems/main/Google/5.%20All.csv
//                       (same for Amazon, Meta, Microsoft, Apple -> liq_<Name>.csv)
//   2. node scripts/make-links.mjs <that-folder>
//
// The script only READS those files. Nothing is sent anywhere.

import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('Usage: node scripts/make-links.mjs <folder-with-downloads>'); process.exit(1); }

const out = {};            // num -> {slug, video?, nc150?, pattern?}
const byTitle = {};        // normalised title -> slug
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const slugOf = (url) => (url.match(/leetcode\.com\/problems\/([a-z0-9-]+)/) || [])[1];

// 1) NeetCode site data: number, slug and YouTube video id.
const ncFile = path.join(dir, 'nc.json');
if (fs.existsSync(ncFile)) {
  for (const p of JSON.parse(fs.readFileSync(ncFile, 'utf8'))) {
    const m = String(p.code || '').match(/^(\d+)-(.+)$/);
    if (!m) continue;
    const num = Number(m[1]);
    const slug = String(p.link || '').replace(/\/$/, '') || m[2];
    out[num] = { slug, ...(p.video ? { video: p.video } : {}), ...(p.neetcode150 ? { nc150: true } : {}), ...(p.pattern ? { pattern: p.pattern } : {}) };
    byTitle[norm(p.problem)] = slug;
  }
}

// 2) kamyu104 README tables: "123 | [Title](https://leetcode.com/problems/slug/) | ..."
const kFile = path.join(dir, 'kamyu.md');
if (fs.existsSync(kFile)) {
  for (const line of fs.readFileSync(kFile, 'utf8').split('\n')) {
    const m = line.match(/^(\d+)\s*\|\s*\[([^\]]+)\]\((https:\/\/leetcode\.com\/problems\/[a-z0-9-]+)/);
    if (!m) continue;
    const num = Number(m[1]); const slug = slugOf(m[3]);
    if (slug && !out[num]) out[num] = { slug };
    if (slug) byTitle[norm(m[2])] ??= slug;
  }
}

// 3) Company CSVs with an ID column.
for (const f of fs.readdirSync(dir).filter((f) => f.startsWith('kd_') && f.endsWith('.csv'))) {
  for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n').slice(1)) {
    const num = Number(line.split(',')[0]);
    const slug = slugOf(line);
    if (num && slug && !out[num]) out[num] = { slug };
  }
}

// 4) Company CSVs without IDs: title -> slug only.
for (const f of fs.readdirSync(dir).filter((f) => f.startsWith('liq_') && f.endsWith('.csv'))) {
  for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n').slice(1)) {
    const slug = slugOf(line);
    const title = line.split(',')[1];
    if (slug && title) byTitle[norm(title)] ??= slug;
  }
}

fs.writeFileSync(new URL('../data/problem-links.json', import.meta.url), JSON.stringify({ byNumber: out, byTitle }, null, 0));
console.log(`Saved data/problem-links.json: ${Object.keys(out).length} numbers, ${Object.keys(byTitle).length} titles.`);
