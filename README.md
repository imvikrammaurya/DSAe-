# DSAe · my DSA diary

A free, simple website to learn Data Structures and Algorithms **one small step a day**, in Python.

It turns the study plan in [`content/DSA_TOPICS_IN_ORDER.md`](content/DSA_TOPICS_IN_ORDER.md) into a website where everything is linked together:

- **Roadmap:** 16 stages and 48 topics, in an order where each topic only uses what came before.
- **A page for every topic:** what it is, why interviewers care, real-world examples, "know these first" (links to the earlier topics), how to spot and start, videos, smaller chunks, the LeetCode list, more interview problems (Core and Optional), hints you open one at a time, "done when", the mixed review set and your own notes.
- **A page for all 383 problems:** the NeetCode video plays right on the page (with an "Open on YouTube" link in case it won't play), the topic hints, where the problem appears, "the trick was…" notes, and a **Python editor that runs in your browser**. Nothing to install.
- **Quick recap boxes** before the hard topics and **mixed review sets** after each topic.
- **Stuck plan built in:** press "Needed help" and the problem goes on your stuck list with re-solves on **day 1, 3 and 7**. They show up on the Today page when they are due.
- **Mistake journal, streak, progress report** (12-week activity grid, by difficulty, by stage), and a backup download.
- **Guides:** every other section of the file (hint ladder, how to start any problem, constraints and clue-word tables, Big O cheat sheet, Python toolkit, pattern templates you can open in the editor, edge-case checklist, month map, daily routine, sources).
- **Your account (optional):** sign in and your progress, notes, code and journal are saved in a database, so they are never lost and show on every device. Without an account everything is saved in your browser.

Any reference in the text is a link: "topic 6" opens topic 6, "(739, M)" opens problem 739, "hint ladder" opens the hint ladder, and so on.

---

## Run it on your computer (5 minutes)

You need Python 3 (already on most computers) or Node.js. Nothing else.

1. Download the code. Open a terminal and run:
   ```bash
   git clone https://github.com/imvikrammaurya/DSAe-.git
   cd DSAe-
   ```
2. Start a tiny local web server in that folder:
   ```bash
   python -m http.server 8000
   ```
   (On some computers the command is `python3` instead of `python`.)
3. Open **http://localhost:8000** in Chrome, Edge or Firefox.

Why a server? Browsers block a page opened straight from a file (`file://...`) from reading `data/dsa.json`, so double-clicking `index.html` will not work.

The Python editor downloads Python (Pyodide) from cdn.jsdelivr.net the first time you press Run, so the first run takes a few seconds and needs the internet. After that it is fast.

---

## Put it online for free with GitHub Pages

1. Open the repo on GitHub, go to **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**. Press **Save**.
3. Wait 1 to 2 minutes. Your site is at **https://imvikrammaurya.github.io/DSAe-/**
4. Do the "Supabase sign-in settings" step below once, so sign-up emails link back to your site.

---

## Accounts and the database (Supabase)

The site uses a Supabase project called **dsae** (free plan) only for this website.

**What is stored:** for each problem you touch (status, dates, re-solve progress, "the trick was…", notes, code), each topic (done, notes), your mistake journal and an activity log (for the streak and report).

**How it is kept safe:**

- **Row Level Security is ON for every table.** The database itself checks that each signed-in person can only read and change their own rows. Someone who calls the API directly (curl, Postman) without signing in gets nothing.
- The key in [`assets/js/config.js`](assets/js/config.js) is the **publishable** key. It is meant to be public; it cannot get around the row rules. The secret `service_role` key is **never** in this code. Never paste it anywhere in this repo.
- **Only 10 accounts can ever be created.** This is checked inside the database (a trigger on new accounts), not just on the page, so it cannot be skipped. When 10 accounts exist, the sign-up form shows "Sign-ups are closed", and any direct sign-up call fails.
- Passwords are handled by Supabase Auth (stored hashed by Supabase). The site never sees or stores your password.
- Every text field has a size limit, so nobody can fill the database with huge rows.
- The page has a strict Content Security Policy: it only loads scripts from this site, and only talks to Supabase.

**Change the account limit later.** Open Supabase → your **dsae** project → **SQL Editor**, and run (change 15 to the number you want):

```sql
update private.app_settings set max_users = 15 where id = 1;
```

**Supabase sign-in settings (do once):** Supabase → **dsae** → **Authentication → URL Configuration**:

- **Site URL:** `https://imvikrammaurya.github.io/DSAe-/`
- **Redirect URLs:** add `https://imvikrammaurya.github.io/DSAe-/` and `http://localhost:8000/`

Without this, the "confirm your email" and "reset password" links open the wrong address.

**Create your account:** open the site → **Sign in** → **Create an account**, type your email and a password (8+ characters), then press the link in the email Supabase sends you. Anything you did before signing in on that browser is copied into your account the first time you sign in.

**Free plan note:** a free Supabase project pauses after about a week with no visits. Studying daily keeps it awake. If it pauses, open the Supabase dashboard and press **Restore**.

The database setup is saved in [`supabase/migrations/`](supabase/migrations/) so it can be rebuilt in a new project by running those two files in order in the SQL Editor.

**Using this code for your own copy?** Make your own free Supabase project, run the two migration files in its SQL Editor, and put your project URL and publishable key in `assets/js/config.js`.

---

## Change the study plan

All lessons come from one file: `content/DSA_TOPICS_IN_ORDER.md`.

1. Edit that file (keep the same layout: `### Stage N: ...`, `- [ ] **N. Title**`, the `  - What:` lines, and problems written as `Name (number, E/M/H)`).
2. Rebuild the data file:
   ```bash
   node scripts/build-data.mjs
   ```
   It prints how many stages, topics and problems it found, so you can check nothing was lost.
3. Refresh the site.

`scripts/make-links.mjs` rebuilds `data/problem-links.json` (LeetCode links and NeetCode video ids). You only need it for brand-new problems; the instructions are at the top of that file.

---

## How the code is laid out

| Path | What it is |
|---|---|
| `index.html` | The page shell (header, menu, security policy). |
| `assets/js/app.js` | All the pages: Today, Roadmap, Stage, Topic, Problem, Problems, Guides, Practice, Journal, Report, Account. |
| `assets/js/md.js` | Safe Markdown renderer and the auto-linking (topics, problems, guides). |
| `assets/js/store.js` | Saving progress: browser storage, plus Supabase when signed in (with a retry queue for when you are offline). |
| `assets/js/editor.js`, `assets/js/py-worker.js` | The Python editor and the Pyodide runner (in a separate thread, stops after 10 seconds so an endless loop can't freeze the page). |
| `assets/css/style.css` | The diary look: lined paper, sticky notes, pen fonts. |
| `content/DSA_TOPICS_IN_ORDER.md` | The study plan (the source of all lessons). |
| `data/dsa.json` | Built from the plan by `scripts/build-data.mjs`. |
| `supabase/migrations/` | Database tables, row rules and the 10-account limit. |
| `assets/vendor/` | supabase-js 2.121.0 (MIT licence, file included). |

No framework and no build step for the site itself: plain HTML, CSS and JavaScript modules.

## Credits

- Problems link to [LeetCode](https://leetcode.com). Problem videos are by [NeetCode](https://neetcode.io) on YouTube (video ids from NeetCode's public site data); topic videos link to takeUforward (Striver), Abdul Bari and others on YouTube.
- Python in the browser: [Pyodide](https://pyodide.org) (MPL-2.0).
- Accounts and database: [Supabase](https://supabase.com).

---

## New: tools that other DSA sites don't have (added 24 Dec 2026)

- **🎬 See it move (menu: "See it")**: 26 step-by-step animations (array walk, hashing, prefix sums, two pointers, both sliding windows, stack, monotonic stack, queue, recursion call tree, sorting, binary search, linked list reverse, fast and slow pointers, tree DFS/BFS, BST, heap, backtracking, trie, grid BFS, topological sort, union-find, Dijkstra, 1D DP, 2D DP, intervals, XOR, Big O growth). Each one has Play / Pause / Step back / Step forward / Speed, highlights the Python line that is running, explains every step in plain words, and lets you type your own input. They also appear on each topic page under "See it move". Keyboard: ← → to step, Space to play.
- **Today's queue** (Today page): the site picks today's problems for you from your re-solves, the current topic, the recap box and the review set, sized to your stage's daily target.
- **🧠 Recall deck** (`#/recall`): spaced-repetition flashcards of your own "the trick was…" notes. Each solved problem comes back the next day, then after 3 days, a week and longer, just before you would forget it.
- **🎯 Pattern quiz** (`#/quiz`): 10 quick questions ("which topic does this problem belong to?", "these clue words mean…?") from the topics you have reached, with the "How to spot and start" line after each answer.
- **⏱ Interview mode** (each problem page): a countdown (15/30/45 min) plus the 7 "how to start" steps to tick while you say them out loud. Your best time is saved.
- **Focus timer** (Today page): 25/45/60-minute sessions that count your study minutes against the 45 to 60 minute goal. A small clock shows in the header while it runs.
- **Weak spots** (Report page): the topics where you needed help, made mistakes or missed quiz questions, with which earlier topic to revisit first.
- **Tired-day button and Sunday review** (Today page): one old Easy problem for the 10-minute minimum, and on Sundays two review problems from two stages back.

The database for these is in [`supabase/migrations/003_recall_timer_study.sql`](supabase/migrations/003_recall_timer_study.sql). Until it has been run, these tools still work and save in your browser; only the new fields wait to reach the database.

## New in round 3 (added 24 Dec 2026)

- **🐍 Python roadmap (menu: "Python")**: 16 lessons in order, from your first `print` to LeetCode-style classes and the Big O of Python operations. Lessons 1 to 9 come before DSA topic 1; lessons 10 to 16 say when to do them. Each lesson has short notes, an example you can run, 2 or 3 small exercises that the site checks for you in the in-browser editor, a hidden "show one answer", and 3 videos from different channels. Finishing all exercises marks the lesson done. Lesson progress is saved like a DSA topic (topic numbers 61 to 76), so it syncs to your account with no database change. The Roadmap page and topic 1 now say "Python comes first".
- **More animations**: 8 new ones for the topics that had none (digits and primes, anagram counting, spiral matrix, max path sum in a tree, segment tree, KMP prefix table, bridges in a graph, DP on trees). All 48 topics now have at least one, 36 in total.
- **"Before you press Play" notes**: every animation now opens with a short note: what it shows, what to watch, and what to notice.
- **More videos per topic**: every topic page has a "Didn't click? Try another teacher" box under Learn with 2 or 3 videos from channels other than NeetCode. The list lives in `data/extra-videos.json`; add or swap a video there by its YouTube id.

New files: `assets/js/python.js` (the Python pages), `assets/js/python-lessons.js` (the lesson content, easy to edit), `data/extra-videos.json` (extra videos per topic).
