# DSA Topics in Order (basics to top-company interview level)

Made: 23 Dec 2026. For: Vikram. Language: Python. Time: 45 to 60 minutes a day for DSA (30 minutes on short days). See "How much DSA time a day" below.

This file lists every DSA topic you need for coding interviews at big product companies (Google, Meta, Amazon, Microsoft and similar), in an order where each topic only uses things you learned before it. Every topic ends with LeetCode problems to solve after you study it, so your LeetCode profile shows steady daily work.

**The one rule of this file: never skip a topic. If you get stuck, you park it on your stuck list and keep going inside the same topic. Section "How to not quit" explains how.**

---

## Why DSA is still worth it (checked Dec 2026)

- In 2026 interview reports from Google, Meta, Amazon, Microsoft and LinkedIn, 32 of 42 people who described their coding rounds had a classic DSA round (LeetCode discussion analysis of 74 interviews, 2026).
- Meta now runs an AI-assisted coding round in some loops (4 of 10 reports), and Google has started one too. But even there you must read, check and fix code fast, which needs the same DSA thinking.
- Questions are usually about 25% easy, 50% medium, 25% hard. Google leans medium to hard.
- Graphs and dynamic programming are named as common topics by 5 of 6 big companies. Arrays, strings, hashing and trees come next.
- AI-first companies (OpenAI, Anthropic, Stripe) ask fewer LeetCode questions and more "build or debug this real code". Your 6-month plan covers that side with projects.

---

## Where the problems come from (checked Dec 2026)

This file has **383 different LeetCode problems**:

- **282 in the main lists and mixed reviews.** These include all of NeetCode 150, which already contains all of Blind 75.
- **101 extra "More interview problems"** from the big interview sheets and company lists: **58 core** and **43 optional**.
- Together they cover 155 of the 167 Grind 169 problems (the other 12 need LeetCode Premium), every Striver SDE Sheet problem that exists on LeetCode (131), and 192 of the 250 problems most often reported at Google, Amazon, Meta, Microsoft and Apple (top 100 for each company).
- **Core** = on Grind 169 or Striver's SDE Sheet, or reported at 2 or more of those 5 companies. Core extras are part of your 6-month plan.
- **Optional** = asked at one company, or very hard. Do them only after Month 6, or when you are ahead of the month map.
- Tags in square brackets show which sheet a problem is on and which companies often ask it. Links to every list are in "Sources" at the end.

---

## How to read each topic

Each topic has:

- **What:** the idea in plain words.
- **Why:** why interviewers care.
- **Real-world examples:** everyday things that work the same way, so you see what the topic is and why it is useful. Easy topics have 2, bigger ones have 3.
- **Know these first:** the earlier topics and ideas you must understand before this one. If a topic or a problem feels impossible, go back to these. Usually the gap is there.
- **How to spot and start:** the words in a problem that tell you it belongs to this topic, and the first thing to write.
- **(needs: ...)** after a problem: an extra idea that problem uses which is not obvious from the topic.
- **Learn from:** one main resource, and a backup only when it helps.
- **Smaller chunks:** big topics are also split into small steps, each with its own video and 1 to 3 problems. Use them when the whole topic feels like too much. Nothing in the main topic is removed.
- **LeetCode to solve:** problem name, LeetCode number and difficulty (E = Easy, M = Medium, H = Hard). Solve them in the order shown. ★ means it is in NeetCode 150.
- **More interview problems:** extra problems from the big sheets and company lists, split into Core and Optional. Solve them after the main list.
- **Stuck? Hints for this topic:** small nudges for any problem in the topic, from small to bigger. They point to the idea, never the answer.
- **Done when:** a simple test that tells you the topic is finished.

## The main resources (all checked as current and well rated in 2025 and 2026)

1. **NeetCode (neetcode.io roadmap + free YouTube videos), free.** Every NeetCode 150 problem has a clear video, coded in Python. This is your main tool for problems.
2. **Striver's A2Z DSA course (takeUforward, free YouTube + website).** Very slow, step-by-step teaching from zero, best for understanding a topic the first time. His Recursion, Binary Search, Linked List, Trees, Graphs and DP series are among the most recommended free DSA videos in India. He codes in C++ or Java, but he explains on a whiteboard first, so you write the Python yourself (which is good practice).
3. **Abdul Bari's free Algorithms playlist (YouTube).** Best for "why does this work" theory: Big O, recursion trees, sorting, heaps, greedy, DP, graphs.
4. **VisuAlgo (visualgo.net), free.** Animations of sorting, linked lists, trees, heaps and graphs. Use it whenever a picture would help.
5. **Paid backup (Udemy):** Python Data Structures & Algorithms + LEETCODE Exercises by Scott Barrett (4.6, about 17,900 ratings, updated Dec 2026). Very visual, in Python. Use it only if the free videos feel too fast for linked lists, stacks, trees or heaps.

You do not need to pay for anything here. NeetCode Pro, AlgoExpert and LeetCode Premium are optional and not needed for this plan.

---

## How to learn any topic (5 steps, about 30 minutes)

1. Watch the "Learn from" video for the topic (10 to 15 min). Pause and draw the idea on paper.
2. Open the first LeetCode problem. Try it yourself for up to 20 minutes, writing code by hand, no AI.
3. Stuck after 20 minutes? Go down the hint ladder below (steps 1 to 7) before you watch any solution.
4. Still stuck? Watch the full solution, close it, and write the code yourself from memory. Submit it on LeetCode.
5. Write one line in your notes: "The trick was ...". Add the problem to your stuck list if you needed step 4.

## How to read and start any problem

Most people get stuck before writing any code because they do not know where to start. Use these 7 steps on every problem. (This is a simple version of the "UMPIRE" method that many coding bootcamps and interview guides teach.)

1. **Read it twice, slowly.** The first time for the story, the second time for the details.
2. **Say it in your own words.** Write one line: "I get ___ and I must return ___." If you cannot write this line, read again.
3. **Read the constraints.** Look at how big n can be. The table below tells you how fast your answer must be, which already rules out many ideas.
4. **Do 2 tiny examples by hand.** One normal example and one edge case (empty input, one item, all the same, negative numbers). Watch what your brain does to solve them.
5. **Write the slow answer first.** Any brute force that is correct, even if it is O(n²). Say its Big O.
6. **Find the pattern.** Look for clue words in the table below, and ask: "what is the slow answer repeating that a dict, sorting, two pointers or a heap could save?"
7. **Plan, code, then test.** Write the steps as comments first, then the code. Run your 2 examples through the code line by line before you submit.

### What the constraints tell you

Computers do about 100 million (10^8) simple steps in a second, and LeetCode gives you about 1 to 2 seconds. So:

| If n is up to | Your answer can be | Usually means |
|---|---|---|
| 10 to 15 | O(n!) or O(2^n) | Backtracking, try everything |
| 20 | O(2^n) | Subsets, bitmask DP |
| 100 to 500 | O(n³) | DP with 3 loops |
| 1,000 to 5,000 | O(n²) | Two loops, 2D DP |
| 100,000 to 1,000,000 | O(n log n) or O(n) | Sorting, heap, binary search, hashing, two pointers, sliding window |
| 10^9 or more | O(log n) or O(1) | Binary search on the answer, maths |

### Clue words to pattern

| If the problem says... | Think of |
|---|---|
| sorted array, find a pair, in place | Two pointers (topic 9), binary search (topic 17) |
| subarray or substring with a condition, longest/shortest window | Sliding window (topics 10, 11) |
| subarray sum equals k, sum between i and j | Prefix sums + dict (topic 7) |
| duplicate, count, frequency, seen before | Hashing (topic 6) |
| brackets, undo, evaluate expression | Stack (topic 12) |
| next greater, next smaller, days until | Monotonic stack (topic 14) |
| minimum speed/capacity so that..., rotated sorted | Binary search on the answer (topic 18) |
| linked list cycle, middle, kth from end | Fast and slow pointers (topic 20) |
| tree level, depth, path, ancestor | Tree DFS or BFS (topics 21, 22) |
| top k, kth largest, k closest, by priority | Heap (topic 25) |
| median of a stream | Two heaps (topic 26) |
| all combinations, subsets, permutations | Backtracking (topics 27, 28) |
| prefix, autocomplete, many words to search | Trie (topic 29) |
| islands, connected, friends, neighbours in a grid | Graph BFS/DFS (topic 30) |
| minimum steps in a grid, spreading | BFS (topic 31) |
| prerequisites, order of tasks, dependencies | Topological sort (topic 32) |
| groups, are they connected, redundant edge | Union-find (topic 33) |
| cheapest or shortest path with weights | Dijkstra (topic 34) |
| number of ways, min cost, max profit, can you reach with choices | Dynamic programming (topics 36 to 40) |
| meetings, start and end times, overlap | Intervals (topic 42) |
| without + or -, single number, XOR | Bit manipulation (topic 43) |

If two patterns seem to fit, start with the one that matches the constraints table.

---

## Stuck on a problem and don't want the answer? (hint ladder)

Go down this ladder one step at a time. Each step gives a little more help, and none of them shows you the solution. Stop as soon as you can move again.

1. **Read it again and say it in your own words.** Write one line: "Input is ___, I must return ___." Many "I don't get it" moments are a misread problem.
2. **Solve a tiny example by hand.** Take the smallest example (2 or 3 items) and solve it on paper, no code. Watch what your brain does; that is usually the algorithm.
3. **Write the slow answer first.** Any brute force that works, even O(n²). Then ask: "what am I repeating that a dict, a sort or two pointers could remove?"
4. **Read the topic's "Stuck? Hints" line, one hint at a time.** Then look at the topic's "Know these first" line and the problem's "(needs: ...)" note. If one of those ideas feels shaky, spend 10 minutes on it, then come back.
5. **Use LeetCode's own hints only.** Open the problem's "Hints" and "Topics" tags (not the Solutions or Editorial tab). Read one hint, then try again for 10 minutes.
6. **Ask Claude for a hint, not the answer.** Ask in this chat, for example: "Give me one hint for LeetCode 739 without the solution." You will get a nudge, not code.
7. **Watch only the first minutes of the explanation video.** Stop the NeetCode video as soon as he explains the idea, before any code. Close it and write the code yourself.
8. **Last step: full answer.** Only after all of the above. Then follow the stuck plan: close it, rewrite from memory, and re-solve on day 1, 3 and 7.

---

## How much DSA time a day (and how many problems)

- Your plan has 1 to 2 hours a day in total. To build your base fast, give DSA **45 to 60 minutes** a day instead of 30. The rest goes to that month's main topic.
- **1-hour days:** 30 minutes DSA (do the lower end of the daily target) + 30 minutes main topic.
- **2-hour days and weekends:** 60 minutes DSA (upper end of the target, or the Hard problems) + 60 minutes main topic.
- **Month 1 is the exception:** DSA in Python is also Python practice, so on Month 1 days you can give DSA up to 60 minutes even on short days.
- **Problem targets by level** (each stage below has its own "Daily target" line):
  - Easy stages: 3 to 5 Easy problems a day.
  - Medium stages: 2 to 3 Mediums a day (one can be a review problem).
  - Hard stages: 1 to 2 Hard problems a day, plus 1 review problem.
- **When you are ready for Hards:** when you solve most Mediums in a topic alone in under 30 minutes. Before that, skip the "Later" Hard problems and come back in Month 6.
- Every list in this file goes Easy first, then Medium, then Hard. Solve it in that order.
- Order inside a topic: main list first, then the Core extras, then the mixed review. Optional extras wait until after Month 6.

---

## Your DSA toolkit (keep this open while you practise)

### Big O cheat sheet for Python

| Operation | Cost |
|---|---|
| list: read or change `a[i]`, `append`, `pop()` from the end | O(1) |
| list: `insert(0, x)`, `pop(0)`, `x in a`, `a.index(x)` | O(n) |
| list: `sort()` or `sorted()` | O(n log n) |
| list: slicing `a[i:j]`, copying | O(j - i) and O(n) |
| dict / set: add, remove, `x in d`, `d[k]` | O(1) on average |
| deque: `append`, `appendleft`, `pop`, `popleft` | O(1) |
| heapq: `heappush`, `heappop` | O(log n) |
| heapq: `heapify(list)` | O(n) |
| bisect: `bisect_left`, `bisect_right` on a sorted list | O(log n) |
| string: `s + t`, `s[::-1]`, `"".join(parts)` | O(n) (build strings with join, not + in a loop) |
| Binary search on n items | O(log n) |
| BFS or DFS on a graph | O(V + E) (nodes + edges) |
| Recursion that tries 2 choices per item | O(2^n) |
| All orderings of n items | O(n!) |

Space: count the extra lists, dicts, sets and recursion depth you create. A recursion that goes n levels deep uses O(n) space.

### Python toolkit for DSA

| Tool | What it is for | Example |
|---|---|---|
| `collections.Counter` | count items in one line | `Counter("banana")` gives counts per letter |
| `collections.defaultdict(list)` | dict that starts every new key with an empty list; adjacency lists, grouping | `graph[u].append(v)` |
| `collections.deque` | queue with fast add and remove at both ends; BFS, sliding windows | `q.popleft()` |
| `heapq` | min-heap; top k, Dijkstra, scheduling | `heapq.heappush(h, (cost, node))` |
| `bisect` | binary search in a sorted list | `bisect.bisect_left(a, x)` |
| `sorted(a, key=...)` | sort by any rule | `sorted(pairs, key=lambda p: p[1])` |
| `functools.cache` | memo for recursion (DP) in one line | put `@cache` above the function |
| `enumerate`, `zip` | loop with index, loop over two lists together | `for i, x in enumerate(a)` |
| `float("inf")` | a value bigger than everything; starting min values | `best = float("inf")` |
| `sys.setrecursionlimit` | allow deeper recursion when needed | `sys.setrecursionlimit(10**6)` |

### Pattern templates (the shape only, not answers)

These are skeletons. Fill in the parts in CAPITALS for each problem yourself.

Two pointers:
```python
left, right = 0, len(nums) - 1
while left < right:
    if GOOD_ENOUGH:
        RECORD_ANSWER
    if NEED_BIGGER:
        left += 1
    else:
        right -= 1
```

Sliding window (variable size):
```python
left = 0
counts = {}
for right in range(len(s)):
    ADD s[right] TO counts
    while WINDOW_IS_INVALID:
        REMOVE s[left] FROM counts
        left += 1
    UPDATE_ANSWER(right - left + 1)
```

Binary search:
```python
lo, hi = LOW, HIGH
while lo <= hi:
    mid = (lo + hi) // 2
    if CONDITION(mid):
        RECORD mid; hi = mid - 1   # or lo = mid + 1, depending on the problem
    else:
        lo = mid + 1
```

BFS (graph or grid):
```python
from collections import deque
q = deque([START])
seen = {START}
steps = 0
while q:
    for _ in range(len(q)):
        node = q.popleft()
        if node IS THE TARGET: RETURN steps
        for nxt in NEIGHBOURS(node):
            if nxt not in seen:
                seen.add(nxt)
                q.append(nxt)
    steps += 1
```

DFS (recursion):
```python
def dfs(node):
    if BASE_CASE:
        return BASE_VALUE
    left = dfs(LEFT_OR_NEXT)
    right = dfs(RIGHT_OR_NEXT)
    return COMBINE(left, right)
```

Backtracking:
```python
res = []
def backtrack(start, path):
    if PATH_IS_COMPLETE:
        res.append(path.copy())
        return
    for i in range(start, len(items)):
        path.append(items[i])        # choose
        backtrack(NEXT_START, path)  # explore
        path.pop()                   # un-choose
backtrack(0, [])
```

Dynamic programming (memo first):
```python
from functools import cache
@cache
def dp(STATE):
    if BASE_CASE:
        return BASE_VALUE
    return BEST_OF(dp(SMALLER_STATE_1), dp(SMALLER_STATE_2))
```

### Edge-case checklist (run before you press Submit)

- [ ] Empty input (empty list, empty string, no nodes)
- [ ] Only one item
- [ ] Two items
- [ ] All items the same, or many duplicates
- [ ] Negative numbers and zero
- [ ] Already sorted, or sorted in reverse
- [ ] Very large input (does your Big O fit the constraints table?)
- [ ] Answer does not exist (what should you return?)
- [ ] Off-by-one: first and last index, `<` vs `<=`
- [ ] For linked lists and trees: `None` head or root, one node

### Interview-style practice (from Month 3)

- **Timed practice:** from Month 3, time some problems like a real interview: about 30 minutes for a Medium and 45 minutes for a Hard. Stop at the limit and follow the hint ladder.
- **Explain out loud:** while you solve, say your approach out loud as if an interviewer is listening: what you understood, your slow idea, your better idea and its Big O. Interviewers judge this as much as the code.
- **LeetCode weekly contests:** from around Month 3, join the weekly contest (usually Sunday morning, India time) and, if you like, the biweekly one (usually every other Saturday evening). Each has 4 problems in 90 minutes. Aim to solve 1 or 2 at first. They build speed, and your contest rating shows on your profile. Check LeetCode's contest page for the exact times.
- After each contest, solve one problem you could not finish, using the hint ladder.

---

## Quick recaps and mixed reviews (so you never forget)

- **Quick recap boxes** sit just before every hard topic, the ones where people usually get stuck. Spend your first 10 to 15 minutes on it: redo the listed problems from earlier topics and re-read the key ideas. Then start the new topic. If a redo problem feels hard, that is the gap; fix it first.
- **Mixed review sets** come after every topic from Stage 2 onward. Each set mixes a few new medium problems from older topics with a "re-solve" of a NeetCode problem you already did weeks ago. They skip the very easy early problems on purpose, because by then you no longer need them.
- Do the mixed review set over the 2 or 3 days after you finish a topic, one problem a day before your main topic work. That keeps old patterns fresh while you learn new ones.
- For a "re-solve", start from a blank file and do not look at your old code. If you cannot do it in about 20 minutes, add it to your stuck list.
- Every Sunday, pick one review set from 2 stages back and do 2 problems from it again.

---

## The topics

### Stage 0: Getting ready (Month 1, weeks 1 and 2)

**Daily target:** 3 to 5 Easy problems a day (about 10 to 15 minutes each). DSA time: 45 to 60 minutes. These are quick and they rebuild your hand-coding speed.

- [ ] **1. Python for DSA**
  - What: the Python tools you use in every problem: lists, dicts, sets, tuples, strings, slicing, loops, functions, sorting with `key`, and `collections` (deque, Counter, defaultdict) and `heapq`.
  - Why: in an interview you must write these without looking anything up.
  - Real-world examples (what it is and why it helps): (1) A shopping list is a Python list; a phone contact book (name to number) is a dict. (2) A set is like a guest list at a party: each name appears once, and checking a name is instant.
  - Know these first: nothing; just basic Python syntax (variables, if/else, for loops). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are any problem; first write the input and output types in one line, then pick the Python type that fits (list, dict, set).
  - Learn from: NeetCode's "Python for Coding Interviews" video (free, YouTube). Backup: CS50 Python from your 6-month plan.
  - LeetCode to solve: Fizz Buzz (412, E), Running Sum of 1d Array (1480, E), Richest Customer Wealth (1672, E), Concatenation of Array (1929, E).
  - Stuck? Hints for this topic (no answers): (1) Print every variable after each line to see what it holds. (2) Unsure what a method does? Try it on a tiny list in the Python shell first. (3) Write the loop in plain English on paper, then turn each line into code.
  - Done when: you can write a loop over a dict, sort a list of tuples by the second item, and use Counter, all without help.

- [ ] **2. Big O (time and space complexity)**
  - What: a way to say how slow or heavy your code gets when the input grows (O(1), O(log n), O(n), O(n log n), O(n²)).
  - Why: every interviewer asks "what is the time and space complexity?" after you solve.
  - Real-world examples (what it is and why it helps): (1) Finding a name in a phone book page by page is O(n); opening it in the middle and halving is O(log n). Big O tells you which app stays fast when users grow from 100 to 10 million. (2) Comparing every student with every other student in a class of 1,000 means about 1,000,000 checks (O(n²)); that is why interviewers ask for Big O.
  - Know these first: topic 1, and how a loop inside a loop works. If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are after every solution; count loops and new lists, then compare with the constraints table.
  - Learn from: Striver's "Time and Space Complexity" lecture (A2Z course, free). Backup: Abdul Bari's first videos in his Algorithms playlist.
  - LeetCode to solve: Contains Duplicate (217, E) ★ two ways (slow double loop, then a set) and say the Big O of each. Then write the Big O for every problem you solved in topic 1.
  - Stuck? Hints for this topic (no answers): (1) Count the loops: one loop over n is O(n), a loop inside a loop is O(n²). (2) Halving the input each step means O(log n). (3) Space: ask "did I make a new list or dict that grows with n?"
  - Done when: you can look at any short function and say its time and space Big O.

- [ ] **3. Basic maths for code**
  - What: modulo (%), integer division (//), getting digits of a number, even/odd, primes, powers of two.
  - Why: small maths tricks appear inside many bigger problems.
  - Real-world examples (what it is and why it helps): (1) A clock uses % (13:00 is 1 PM because 13 % 12 = 1). (2) Your bank card number checks (like the Luhn check) and OTP codes use digit maths like % and //.
  - Know these first: topic 1, plus % (remainder) and // (whole-number division). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are words like digits, reverse a number, divisible, prime, power of; start by splitting the number with % and //.
  - Learn from: Striver A2Z Step 1 "Basic Maths" lecture (free).
  - LeetCode to solve: Palindrome Number (9, E), Add Digits (258, E), Power of Two (231, E), Count Primes (204, M) (needs: the sieve idea from the topic video).
  - **More interview problems:** Core: Roman to Integer (13, E) [Grind 169, Striver SDE; asked at Google, Amazon, Meta, Microsoft], Integer to Roman (12, M) [Striver SDE; asked at Amazon], Integer to English Words (273, H) [asked at Microsoft, Apple]. Optional: Excel Sheet Column Title (168, E) [asked at Microsoft], Excel Sheet Column Number (171, E) [asked at Microsoft].
  - Stuck? Hints for this topic (no answers): (1) `n % 10` gives the last digit, `n // 10` removes it. (2) Check small cases by hand: 0, 1, a negative number. (3) Primes: you only need to test divisors up to the square root of n.
  - Done when: you can reverse the digits of a number using only % and //.

### Stage 1: Arrays, strings and hashing (Month 1)

**Daily target:** 3 to 5 Easy problems a day in topics 4 and 5. From topic 6, when Mediums start: 2 Mediums a day, or 1 Easy + 2 Mediums. DSA time: 45 to 60 minutes.

- [ ] **4. Arrays**
  - What: walking through a list, changing it in place, tracking the best value so far.
  - Why: arrays are the most common input in interviews.
  - Real-world examples (what it is and why it helps): (1) Your daily step counts for a month are an array; finding your best day is one walk through it. (2) A stock price chart is an array; "best day to buy and sell" is a classic array question.
  - Know these first: topic 1 (lists, indexes, loops) and topic 2 (Big O). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are input is a list and the answer is one number or the list changed in place; start with one loop and a "best so far" variable.
  - Learn from: NeetCode roadmap "Arrays & Hashing" videos. Backup: Striver A2Z Step 3 "Arrays".
  - LeetCode to solve: Remove Duplicates from Sorted Array (26, E), Move Zeroes (283, E), Majority Element (169, E) (needs: counting with a dict, or the voting trick), Best Time to Buy and Sell Stock (121, E) ★.
  - **More interview problems:** Core: Max Consecutive Ones (485, E) [Striver SDE; asked at Google], Pascal's Triangle (118, E) [Striver SDE; asked at Google, Amazon, Apple], Set Mismatch (645, E) [Striver SDE], Rotate Array (189, M) [Grind 169; asked at Google, Amazon, Microsoft, Apple], Next Permutation (31, M) [Grind 169, Striver SDE; asked at Google, Amazon, Meta, Microsoft]. Optional: Remove Element (27, E) [asked at Google], Find All Numbers Disappeared in an Array (448, E) [asked at Google], Check if Array Is Sorted and Rotated (1752, E), Rearrange Array Elements by Sign (2149, M), Increasing Triplet Subsequence (334, M) [asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Write the slow double-loop answer first, then try to remove one loop. (2) Can you keep a "best so far" variable while you walk once? (3) For in-place problems, use a second index that marks where to write next.
  - Done when: you can solve an easy array problem in under 15 minutes.

- [ ] **5. Strings**
  - What: strings as lists of characters: comparing, reversing, counting letters.
  - Why: very common in phone screens.
  - Real-world examples (what it is and why it helps): (1) Spell check and "is this a palindrome" games work on strings letter by letter. (2) Usernames, passwords and search text are all strings; most apps clean and compare them all day.
  - Know these first: topic 4 (looping over a list) and topic 1 (string slicing and methods). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are input is text, words like anagram, palindrome, prefix, reverse; start by counting letters or using two indexes.
  - Learn from: NeetCode videos for the problems below.
  - LeetCode to solve: Valid Anagram (242, E) ★, Valid Palindrome (125, E) ★, Longest Common Prefix (14, E), Reverse Words in a String (151, M).
  - **More interview problems:** Core: First Unique Character in a String (387, E) [asked at Google, Amazon, Microsoft, Apple], Longest Palindrome (409, E) [Grind 169], Ransom Note (383, E) [Grind 169; asked at Apple], Add Binary (67, E) [Grind 169; asked at Google, Meta], String Compression (443, M) [asked at Amazon, Microsoft, Apple], Count and Say (38, M) [Striver SDE], String to Integer (atoi) (8, M) [Grind 169, Striver SDE; asked at Google, Amazon, Meta, Microsoft, Apple], Compare Version Numbers (165, M) [Striver SDE; asked at Apple], Zigzag Conversion (6, M) [asked at Google, Amazon], Text Justification (68, H) [asked at Meta, Apple]. Optional: Add Strings (415, E) [asked at Meta], Merge Strings Alternately (1768, E) [asked at Google], Reverse Vowels of a String (345, E) [asked at Google], Valid Palindrome II (680, E) [asked at Meta], Custom Sort String (791, M) [asked at Meta], Valid Number (65, H) [asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Turn the string into a list if you need to change letters. (2) Count letters with a dict or Counter and compare the counts. (3) Try two indexes, one from each end.
  - Done when: you know why `s[::-1]` and `"".join(list)` are used, and their Big O.

- [ ] **6. Hashing (dict and set)**
  - What: remembering things you have seen so you can find them in O(1) time.
  - Why: the single most useful trick in interviews. It turns many O(n²) answers into O(n).
  - Real-world examples (what it is and why it helps): (1) Your phone's contact list finds a name instantly instead of scrolling: that is hashing. (2) Instagram checking if a username is already taken uses a set-like lookup. (3) Two Sum is like finding two items in a shop that add up exactly to your gift card amount; a dict remembers prices you already saw.
  - Know these first: topics 4 and 5, plus topic 1 (dict, set and Counter operations). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are words like duplicate, frequency, count, pair that sums to, group; start with an empty dict or set before the loop.
  - Learn from: NeetCode roadmap "Arrays & Hashing". Backup: Striver A2Z "Hashing" lecture.
  - LeetCode to solve: Two Sum (1, E) ★, Group Anagrams (49, M) ★, Top K Frequent Elements (347, M) ★ (needs: counting with a dict, then sorting by count; a heap version comes in topic 25), Longest Consecutive Sequence (128, M) ★ (needs: set lookups). Bonus: Encode and Decode Strings ★ (free on neetcode.io, Premium on LeetCode).
  - **More interview problems:** Optional: Intersection of Two Arrays (349, E) [asked at Google].
  - Stuck? Hints for this topic (no answers): (1) Ask: "what have I already seen?" Store it in a dict or set. (2) For pairs: as you walk, look up `target - x` in a dict. (3) For grouping: find a key that is the same for every item in a group (like sorted letters).
  - Done when: when you see a slow double loop, your first thought is "can a dict remove one loop?"

- [ ] **7. Prefix sums**
  - What: keep a running total so you can get the sum of any part of the list fast.
  - Why: a classic trick behind many "subarray sum" questions.
  - Real-world examples (what it is and why it helps): (1) Your bank statement shows a running balance; the money spent between two dates is balance at the end minus balance at the start. (2) A fitness app shows steps from day 5 to day 12 instantly by subtracting two running totals. (3) Ad platforms count clicks in any time range quickly the same way.
  - Know these first: topic 4 (keeping a running total in a loop) and topic 6 (dict lookups). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are words like subarray sum, range sum, sum between i and j; start by building a running total list.
  - Learn from: NeetCode video for Product of Array Except Self.
  - LeetCode to solve: Range Sum Query - Immutable (303, E), Find Pivot Index (724, E), Product of Array Except Self (238, M) ★ (needs: prefix and suffix products), Subarray Sum Equals K (560, M) (needs: prefix sum + a dict of counts).
  - **More interview problems:** Core: Contiguous Array (525, M) [Grind 169; asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Write out the running total for a small example and look at the differences. (2) sum(i..j) = prefix[j+1] - prefix[i]. (3) Store prefix sums in a dict to find "a past total that makes the difference I need".
  - Done when: you can explain why Subarray Sum Equals K needs a dict plus a prefix sum.

- [ ] **8. 2D arrays (matrix)**
  - What: lists inside lists, moving by rows and columns.
  - Why: grids are the base for later graph problems.
  - Real-world examples (what it is and why it helps): (1) A cinema seat map is a grid of rows and columns. (2) Excel sheets, chess boards and phone photos (pixels) are all 2D arrays. (3) Rotating a photo 90 degrees on your phone is the Rotate Image problem.
  - Know these first: topic 4 (indexes) and topic 1 (nested lists and nested loops). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are input is a grid or matrix; start by writing rows, cols and the 4 directions list.
  - Learn from: NeetCode videos for the problems below.
  - LeetCode to solve: Transpose Matrix (867, E), Valid Sudoku (36, M) ★, Spiral Matrix (54, M) ★, Rotate Image (48, M) ★, Set Matrix Zeroes (73, M) ★.
  - **More interview problems:** Core: Search a 2D Matrix II (240, M) [asked at Google, Amazon, Apple]. Optional: Diagonal Traverse (498, M) [asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Draw the grid and number the rows and columns. (2) Keep a list of the 4 directions: up, down, left, right. (3) Check `0 <= r < rows and 0 <= c < cols` before using a cell.
  - Done when: you can loop through a grid and check all 4 neighbours of a cell without going out of bounds.

### Stage 2: Two pointers and sliding window (end of Month 1 into Month 2)

**Daily target:** 2 to 3 Mediums a day (one of them can be from the mixed review). Leave the "Later" Hard ones for Month 6. DSA time: 45 to 60 minutes.

- [ ] **9. Two pointers**
  - What: two indexes moving through a list, often one from each end, to avoid a double loop.
  - Why: a top-5 interview pattern.
  - Real-world examples (what it is and why it helps): (1) Two people search a sorted bookshelf from both ends and meet in the middle. (2) Finding two items whose prices add up to your budget in a price-sorted list. (3) Removing duplicate contacts from a sorted list in place.
  - Know these first: topics 4 and 5, plus Python's sort() from topic 1. If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are sorted input, pairs or triplets, palindrome, in place; start with left = 0 and right = len - 1.
  - Learn from: NeetCode roadmap "Two Pointers".
  - LeetCode to solve: Squares of a Sorted Array (977, E), Two Sum II (167, M) ★, 3Sum (15, M) ★ (needs: sorting + Two Sum II), Container With Most Water (11, M) ★. Later: Trapping Rain Water (42, H) ★ (needs: running max from the left and from the right).
  - **More interview problems:** Core: Backspace String Compare (844, E) [Grind 169], 4Sum (18, M) [Striver SDE; asked at Google, Amazon, Microsoft]. Optional: Swap Adjacent in LR String (777, M) [asked at Google].
  - Stuck? Hints for this topic (no answers): (1) Is the input sorted? If not, would sorting first help? (2) Start one pointer at each end; move the one that can improve the answer. (3) For triplets, fix one number and use two pointers on the rest.
  - Done when: you can explain why the list usually needs to be sorted for this to work.
  - **Mixed review (after this topic, old + new):** Remove Duplicates from Sorted Array II (80, M), Insert Delete GetRandom O(1) (380, M), re-solve Group Anagrams (49, M) ★.

- [ ] **10. Sliding window (fixed size)**
  - What: a window of k items that slides one step at a time, updating the answer as it moves.
  - Why: the easy door into sliding window.
  - Real-world examples (what it is and why it helps): (1) The average speed over the last 5 minutes of a car trip: drop the oldest minute, add the newest. (2) A music app checking the last 10 songs you played for repeats. (3) Checking if any 7-day period in your sales data hit a target.
  - Know these first: topic 9 (two indexes moving) and topic 6 (counting with a dict). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "subarray or substring of size k"; start by building the first window, then slide it one step at a time.
  - Learn from: Striver's "Sliding Window and Two Pointer" playlist, first 2 videos (free).
  - LeetCode to solve: Maximum Average Subarray I (643, E), Contains Duplicate II (219, E), Permutation in String (567, M) ★ (needs: letter counts from topic 6).
  - Stuck? Hints for this topic (no answers): (1) Add the new item entering the window and remove the item leaving it. (2) Keep counts of what is inside the window in a dict. (3) Compare the window's counts with the target's counts.
  - Done when: you can slide a window without recomputing it from scratch each step.
  - **Mixed review (after this topic, old + new):** Find All Anagrams in a String (438, M), Continuous Subarray Sum (523, M), re-solve Product of Array Except Self (238, M) ★.

> **Quick recap before topic 11 (people often get stuck here):**
> - Redo first: Redo Maximum Average Subarray I (643, E) and Permutation in String (567, M) ★ without looking.
> - Remember: The window is two pointers, left and right. Right always moves forward. Left moves only when the window breaks the rule. A dict counts what is inside the window.

- [ ] **11. Sliding window (variable size)**
  - What: the window grows and shrinks depending on a rule (for example "no repeated letters").
  - Why: very common at medium level.
  - Real-world examples (what it is and why it helps): (1) Finding the longest stretch of days you kept your study streak without missing. (2) Netflix-style "longest run of different songs without a repeat". (3) The shortest part of a document that contains all your search words (Minimum Window Substring).
  - Know these first: topic 10 (fixed window) and topic 6 (Counter and dict counts). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "longest or shortest subarray/substring such that ..."; start with left = 0, a dict of counts, and a for loop over right.
  - Learn from: NeetCode roadmap "Sliding Window".
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Grow and shrink:** the right pointer always moves; the left pointer moves only while the window breaks the rule. Learn: NeetCode's video for Longest Substring Without Repeating Characters. Practice: Longest Substring Without Repeating Characters (3, M).
    2. **Windows with a budget:** the window stays valid while the letters you would change are k or fewer. Learn: NeetCode's video for Longest Repeating Character Replacement. Practice: Max Consecutive Ones III (1004, M), Longest Repeating Character Replacement (424, M).
    3. **Smallest window that works:** shrink from the left while the window is still valid and record the best. Learn: NeetCode's video for Minimum Window Substring. Practice: Minimum Size Subarray Sum (209, M), Minimum Window Substring (76, H).
  - LeetCode to solve: Longest Substring Without Repeating Characters (3, M) ★, Longest Repeating Character Replacement (424, M) ★. Later: Minimum Window Substring (76, H) ★ (needs: two dicts of counts).
  - **More interview problems:** Optional: Maximum Sum of Distinct Subarrays With Length K (2461, M), Subarrays with K Different Integers (992, H) [asked at Amazon].
  - Stuck? Hints for this topic (no answers): (1) Move right every step; move left only while the window breaks the rule. (2) Write the rule in one sentence first: "the window is valid when ___". (3) Update the answer when the window is valid.
  - Done when: you can say when the window grows and when it shrinks before you write code.
  - **Mixed review (after this topic, old + new):** Minimum Size Subarray Sum (209, M), Max Consecutive Ones III (1004, M), 3Sum Closest (16, M), re-solve 3Sum (15, M) ★.

### Stage 3: Stack and queue (Month 2)

**Daily target:** 2 to 3 problems a day: Easy ones first, then 2 Mediums a day. DSA time: 45 to 60 minutes.

- [ ] **12. Stack**
  - What: last in, first out, like a pile of plates. In Python, a list with append and pop.
  - Why: brackets, undo, and "go back" problems all use it.
  - Real-world examples (what it is and why it helps): (1) The browser back button: the last page you opened is the first one you go back to. (2) Undo in Word or VS Code: the last change is undone first. (3) Your code editor checking that every ( { [ has a matching closing bracket.
  - Know these first: topic 4, plus list append() and pop() from topic 1. If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are brackets, undo, "most recent", evaluate an expression; start with stack = [].
  - Learn from: NeetCode roadmap "Stack". Backup: Striver A2Z "Stack and Queues" step.
  - LeetCode to solve: Valid Parentheses (20, E) ★, Implement Queue using Stacks (232, E), Min Stack (155, M) ★, Evaluate Reverse Polish Notation (150, M) ★, Generate Parentheses (22, M) ★ (needs: recursion from topic 15, so do it after topic 15).
  - **More interview problems:** Core: Remove All Adjacent Duplicates In String (1047, E) [asked at Meta, Apple], Basic Calculator II (227, M) [Grind 169; asked at Meta, Apple], Basic Calculator (224, H) [Grind 169; asked at Google, Microsoft], Longest Valid Parentheses (32, H) [Grind 169; asked at Amazon, Meta], Maximum Frequency Stack (895, H) [Grind 169]. Optional: Minimum Remove to Make Valid Parentheses (1249, M) [asked at Meta], Minimum Add to Make Parentheses Valid (921, M) [asked at Meta], Exclusive Time of Functions (636, M) [asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Anything that must match the most recent unmatched thing points to a stack. (2) Push when you open something, pop when you close it. (3) Trace the stack on paper for a small example.
  - Done when: Valid Parentheses takes you under 10 minutes.
  - **Mixed review (after this topic, old + new):** Decode String (394, M), Simplify Path (71, M), Fruit Into Baskets (904, M), re-solve Longest Substring Without Repeating Characters (3, M) ★.

- [ ] **13. Queue and deque**
  - What: first in, first out, like a line at a shop. In Python, `collections.deque`.
  - Why: needed for BFS later in trees and graphs.
  - Real-world examples (what it is and why it helps): (1) A ticket line at a railway counter: first come, first served. (2) A printer queue: documents print in the order they were sent. (3) Customer support chats waiting for the next free agent.
  - Know these first: topic 12 (stack), plus collections.deque from topic 1. If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "in order of arrival", recent calls, level by level; start with collections.deque().
  - Learn from: Striver A2Z "Stack and Queues" step.
  - LeetCode to solve: Implement Stack using Queues (225, E), Number of Recent Calls (933, E). Later: Sliding Window Maximum (239, H) ★ (needs: monotonic deque, so do it after topic 14).
  - Stuck? Hints for this topic (no answers): (1) First in, first out means a queue; use collections.deque. (2) popleft() is O(1); list.pop(0) is O(n). (3) For "last k seconds" style problems, pop old items from the front.
  - Done when: you know why `deque.popleft()` is O(1) but `list.pop(0)` is O(n).
  - **Mixed review (after this topic, old + new):** Asteroid Collision (735, M), Maximum Points You Can Obtain from Cards (1423, M), re-solve Valid Sudoku (36, M) ★.

> **Quick recap before topic 14 (people often get stuck here):**
> - Redo first: Redo Valid Parentheses (20, E) ★ and Min Stack (155, M) ★.
> - Remember: The stack holds items still waiting for their answer. When the current item answers them, pop them. Store indexes, not values, when you need a distance.

- [ ] **14. Monotonic stack**
  - What: a stack kept always increasing or always decreasing, to find the "next bigger" or "next smaller" item fast.
  - Why: looks magic in interviews, but it is one repeating idea.
  - Real-world examples (what it is and why it helps): (1) For each day, how many days until a warmer day (weather apps)? (2) Stock apps: for each day, the next day the price went higher. (3) In a queue of people, who can each person see over shorter people in front?
  - Know these first: topic 12 (stack) and topic 4 (working with indexes). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "next greater", "next smaller", "days until warmer", areas in a histogram; start with a stack of indexes.
  - Learn from: NeetCode video for Daily Temperatures.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Next greater element:** pop smaller items when a bigger one arrives. Learn: Striver's Stack and Queue playlist, the next greater element video. Practice: Next Greater Element I (496, E), Next Greater Element II (503, M).
    2. **Store indexes for distances:** keep indexes in the stack so you can measure how far away the answer is. Learn: NeetCode's video for Daily Temperatures. Practice: Daily Temperatures (739, M), Online Stock Span (901, M).
    3. **Sort, then use a stack:** sort first, then a stack tells you which items merge. Learn: NeetCode's video for Car Fleet. Practice: Car Fleet (853, M).
    4. **Areas with smaller neighbours:** find the previous and next smaller bar for every bar. Learn: NeetCode's video for Largest Rectangle in Histogram. Practice: Largest Rectangle in Histogram (84, H).
  - LeetCode to solve: Next Greater Element I (496, E), Daily Temperatures (739, M) ★, Car Fleet (853, M) ★. Later: Largest Rectangle in Histogram (84, H) ★.
  - **More interview problems:** Core: Next Greater Element II (503, M) [asked at Google, Amazon]. Optional: Number of Visible People in a Queue (1944, H) [asked at Google].
  - Stuck? Hints for this topic (no answers): (1) Ask: "for each item, what is the next bigger (or smaller) one?" (2) Keep the stack in order; pop items that the current item answers. (3) Store indexes in the stack when you need a distance.
  - Done when: you can solve Daily Temperatures in O(n) and explain why.
  - **Mixed review (after this topic, old + new):** Online Stock Span (901, M), Remove K Digits (402, M), Boats to Save People (881, M), re-solve Longest Repeating Character Replacement (424, M) ★.

### Stage 4: Recursion and sorting (Month 2)

**Daily target:** 2 to 3 problems a day. Recursion is a base topic, so do not rush it: draw every call tree. DSA time: 45 to 60 minutes.

> **Quick recap before topic 15 (people often get stuck here):**
> - Redo first: Re-read your Python notes on functions and return values (topic 1). Redo Reverse String (344, E) with a normal loop first.
> - Remember: Write the base case first. Trust that the smaller call works; do not trace every level in your head. Draw the call tree on paper. Python stops after about 1000 nested calls.

- [ ] **15. Recursion basics**
  - What: a function that calls itself on a smaller problem, with a base case to stop.
  - Why: trees, backtracking, graphs and DP all depend on it. This is the topic people skip most, and then everything after it feels hard.
  - Real-world examples (what it is and why it helps): (1) Russian dolls: open one doll to find a smaller doll, until the smallest one (the base case). (2) Folders inside folders on your computer: to count all files, count each folder the same way. (3) Two mirrors facing each other show a picture inside a picture.
  - Know these first: topic 1 (functions and return values) and topic 2 (Big O). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are the problem is the same as a smaller version of itself; start by writing the base case.
  - Learn from: Striver's Recursion playlist (A2Z Step 1 basic recursion videos, free). Draw the call tree on paper for every example.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Base case and the call stack:** how a function calls itself and when it stops. Learn: Striver's Recursion playlist, the first introduction videos. Practice: Fibonacci Number (509, E).
    2. **Recursion that returns a value:** use the answer of the smaller call to build your answer. Learn: Striver's Recursion playlist, the functional recursion videos (sum and factorial). Practice: Reverse String (344, E), Power of Two (231, E).
    3. **Halve the problem:** solve half and reuse it, so you need only log n calls. Learn: NeetCode's video for Pow(x, n). Practice: Pow(x, n) (50, M).
    4. **Many calls and the recursion tree:** a function that calls itself twice makes a tree of calls. Learn: Striver's Recursion playlist, the multiple recursion calls (Fibonacci) video. Backup: Abdul Bari's recurrence and recursion tree videos. Practice: K-th Symbol in Grammar (779, M).
  - LeetCode to solve: Fibonacci Number (509, E), Reverse String (344, E) using recursion, Power of Two (231, E) using recursion, Pow(x, n) (50, M) ★.
  - Stuck? Hints for this topic (no answers): (1) Write the base case first: when is the answer obvious? (2) Assume the call on the smaller input already works; how do you use it? (3) Draw the call tree for a tiny input.
  - Done when: you can draw the call tree for fib(4) and say how many calls it makes.
  - **Mixed review (after this topic, old + new):** K-th Symbol in Grammar (779, M), re-solve Daily Temperatures (739, M) ★, re-solve Container With Most Water (11, M) ★.

- [ ] **16. Sorting algorithms**
  - What: how bubble, selection, insertion, merge and quick sort work, and why Python's `sort()` is O(n log n).
  - Why: merge sort teaches divide and conquer; quick sort's partition idea comes back in other problems.
  - Real-world examples (what it is and why it helps): (1) Sorting your contacts A to Z, or Amazon sorting products by price. (2) Merge sort is like two friends each sorting half of a pile of exam papers, then merging the piles. (3) Leaderboards in games sort players by score.
  - Know these first: topic 15 (recursion), topic 4 (arrays) and topic 9 (two pointers, for the merge step). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are sort, order, merge, "kth", or a problem that gets easy once the input is sorted; start by asking what to sort by.
  - Learn from: Striver A2Z Step 2 "Sorting" (free). Backup: VisuAlgo sorting animations, Abdul Bari's merge sort and quick sort videos.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Simple sorts:** selection, bubble and insertion sort, to see how sorting works. Learn: Striver A2Z Step 2, the first sorting video. Backup: VisuAlgo sorting animations. Practice: Merge Sorted Array (88, E).
    2. **Merge sort:** split in half, sort each half, merge with two pointers. Learn: Striver A2Z Step 2, the merge sort video. Practice: Sort an Array (912, M).
    3. **Quick sort and partition:** pick a pivot and move smaller items before it. Learn: Striver A2Z Step 2, the quick sort video. Practice: Sort Colors (75, M).
    4. **Python sort with a key:** sort by any rule you choose with `key=`. Learn: Python's official sorting how-to (docs.python.org, Sorting Techniques). Practice: Largest Number (179, M).
  - LeetCode to solve: Merge Sorted Array (88, E), Sort Colors (75, M), Sort an Array (912, M) by writing merge sort yourself.
  - Stuck? Hints for this topic (no answers): (1) Merge sort: split, sort both halves, then merge with two pointers. (2) Quick sort: pick a pivot and move smaller items to its left. (3) Sort Colors: three pointers (low, mid, high).
  - Done when: you can write merge sort from memory.
  - **Mixed review (after this topic, old + new):** Largest Number (179, M), Majority Element II (229, M), re-solve Evaluate Reverse Polish Notation (150, M) ★.

### Stage 5: Binary search (Month 2)

**Daily target:** 2 to 3 Mediums a day. DSA time: 45 to 60 minutes.

- [ ] **17. Binary search basics**
  - What: halving a sorted list each step to find something in O(log n).
  - Why: asked everywhere, and easy to get wrong by one index.
  - Real-world examples (what it is and why it helps): (1) Guessing a number from 1 to 100 by always guessing the middle: you need at most 7 guesses. (2) Looking up a word in a paper dictionary by opening it in the middle.
  - Know these first: topic 4 (indexes) and topic 2 (what O(log n) means). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are sorted array and "find", or n up to 10^9; start with lo, hi and the loop condition.
  - Learn from: Striver's Binary Search playlist (free, one of his best). Backup: NeetCode roadmap "Binary Search".
  - LeetCode to solve: Binary Search (704, E) ★, Search Insert Position (35, E), First Bad Version (278, E), Sqrt(x) (69, E), Find First and Last Position of Element in Sorted Array (34, M).
  - **More interview problems:** Core: Kth Missing Positive Number (1539, E) [asked at Meta, Microsoft]. Optional: Peak Index in a Mountain Array (852, E) [asked at Google].
  - Stuck? Hints for this topic (no answers): (1) Write lo, hi, mid and the loop condition before anything else. (2) Decide what happens when nums[mid] equals the target. (3) Check with a list of 1 and 2 items to catch off-by-one bugs.
  - Done when: you can write binary search with no off-by-one mistakes, 3 times in a row.
  - **Mixed review (after this topic, old + new):** Find Peak Element (162, M), Single Element in a Sorted Array (540, M), re-solve Subarray Sum Equals K (560, M).

> **Quick recap before topic 18 (people often get stuck here):**
> - Redo first: Redo Binary Search (704, E) ★ and Find First and Last Position (34, M) from memory.
> - Remember: Use one template: lo, hi, mid, and `while lo <= hi`. Ask: if x works, does every bigger x also work? If yes, you can binary search on the answer.

- [ ] **18. Binary search on rotated arrays and on the answer**
  - What: using binary search when the list is rotated, or when you search for the smallest answer that works (like eating speed).
  - Why: the medium-level version that big companies ask.
  - Real-world examples (what it is and why it helps): (1) Finding the slowest speed that still finishes a job on time (Koko Eating Bananas, or packing parcels into trucks in D days). (2) Finding where a rotated playlist starts again from song 1. (3) Delivery apps picking the smallest truck capacity that still ships everything in time.
  - Know these first: topic 17 (the binary search template) and topic 3 (rounding up a division). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "minimum speed/capacity/days so that ...", rotated sorted array; start by writing a can(x) check.
  - Learn from: NeetCode videos for the problems below. Backup: Striver's Binary Search playlist, "on answers" videos.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Rotated sorted arrays:** one half is always sorted; check which half. Learn: NeetCode's video for Find Minimum in Rotated Sorted Array. Practice: Find Minimum in Rotated Sorted Array (153, M), Search in Rotated Sorted Array (33, M).
    2. **Binary search on a 2D grid:** treat the grid as one long sorted list. Learn: NeetCode's video for Search a 2D Matrix. Practice: Search a 2D Matrix (74, M).
    3. **Binary search on the answer:** guess an answer and check if it works. Learn: Striver's Binary Search playlist, the "binary search on answers" videos. Practice: Koko Eating Bananas (875, M), Capacity to Ship Packages Within D Days (1011, M).
    4. **Binary search inside a dict:** each key keeps a sorted list you search in. Learn: NeetCode's video for Time Based Key-Value Store. Practice: Time Based Key Value Store (981, M).
    5. **Search on a split point (hard):** split two arrays so the left halves together hold half the numbers. Learn: NeetCode's video for Median of Two Sorted Arrays. Practice: Median of Two Sorted Arrays (4, H).
  - LeetCode to solve: Search a 2D Matrix (74, M) ★, Koko Eating Bananas (875, M) ★ (needs: rounding up a division), Find Minimum in Rotated Sorted Array (153, M) ★, Search in Rotated Sorted Array (33, M) ★, Time Based Key-Value Store (981, M) ★ (needs: a dict of lists). Later: Median of Two Sorted Arrays (4, H) ★ (needs: binary search on a split point).
  - **More interview problems:** Core: Find K Closest Elements (658, M) [Grind 169; asked at Apple], Random Pick with Weight (528, M) [Grind 169; asked at Google, Meta, Apple], Magnetic Force Between Two Balls (1552, M) [Striver SDE].
  - Stuck? Hints for this topic (no answers): (1) Rotated array: one half is always sorted; check which one. (2) Search on the answer: "if x works, do all bigger x work?" (3) Write a small `can(x)` function first, then binary search on x.
  - Done when: you can spot "binary search on the answer" from the problem words "minimum X such that ...".
  - **Mixed review (after this topic, old + new):** Capacity To Ship Packages Within D Days (1011, M), Minimum Number of Days to Make m Bouquets (1482, M), Search in Rotated Sorted Array II (81, M), re-solve Car Fleet (853, M) ★. Hard: Split Array Largest Sum (410, H).

### Stage 6: Linked lists (Month 3)

**Daily target:** 2 Mediums a day + 1 problem from the recap box or mixed review. DSA time: about 60 minutes.

> **Quick recap before topic 19 (people often get stuck here):**
> - Redo first: Redo Reverse String (344, E) using recursion (topic 15) and Squares of a Sorted Array (977, E) (two pointers).
> - Remember: Draw boxes and arrows for every step. Save `next` before you change a pointer. A dummy head node removes most edge cases.

- [ ] **19. Linked list basics**
  - What: nodes that point to the next node. No index, you walk from the head.
  - Why: tests careful pointer handling, a favourite in screens.
  - Real-world examples (what it is and why it helps): (1) A train: each coach is joined to the next one; you walk from the engine coach by coach. (2) A music playlist where each song points to the next song. (3) Browser history going forward and back is often built with linked nodes.
  - Know these first: topic 15 (recursion), topic 1 (classes and objects) and topic 9 (two pointers). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are input is a ListNode head; start by drawing the list and making a dummy node.
  - Learn from: Striver's Linked List playlist (A2Z Step 6, free). Backup: VisuAlgo linked list, or Scott Barrett's Udemy course.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Nodes and pointers:** a node holds a value and a link to the next node; build and print one in Python. Learn: Striver's Linked List playlist, the introduction video. Backup: VisuAlgo linked list page. Practice: Middle of the Linked List (876, E).
    2. **Reversing a list:** flip each arrow one by one. Learn: NeetCode's video for Reverse Linked List. Practice: Reverse Linked List (206, E).
    3. **Merging with a dummy node:** a fake first node makes joining lists easy. Learn: NeetCode's video for Merge Two Sorted Lists. Practice: Merge Two Sorted Lists (21, E).
    4. **Two pointers with a gap:** move one pointer n steps ahead first. Learn: NeetCode's video for Remove Nth Node From End of List. Practice: Remove Nth Node From End of List (19, M).
  - LeetCode to solve: Reverse Linked List (206, E) ★ (both loop and recursion), Merge Two Sorted Lists (21, E) ★, Middle of the Linked List (876, E), Remove Nth Node From End of List (19, M) ★.
  - **More interview problems:** Core: Intersection of Two Linked Lists (160, E) [Striver SDE; asked at Amazon, Microsoft], Delete Node in a Linked List (237, E) [Striver SDE; asked at Microsoft, Apple], Rotate List (61, M) [Striver SDE], Odd Even Linked List (328, M) [Grind 169; asked at Apple].
  - Stuck? Hints for this topic (no answers): (1) Draw boxes and arrows for every step. (2) Save `nxt = cur.next` before changing `cur.next`. (3) Use a dummy head node to avoid special cases at the start.
  - Done when: you can reverse a linked list on paper and in code without looking.
  - **Mixed review (after this topic, old + new):** Palindrome Linked List (234, E), Swap Nodes in Pairs (24, M), re-solve Koko Eating Bananas (875, M) ★, re-solve Sort Colors (75, M).

> **Quick recap before topic 20 (people often get stuck here):**
> - Redo first: Redo Reverse Linked List (206, E) ★ and Merge Two Sorted Lists (21, E) ★ without looking.
> - Remember: Fast pointer moves 2, slow moves 1. A dict can map old nodes to new nodes. LRU Cache = dict + doubly linked list.

- [ ] **20. Fast and slow pointers, harder linked lists**
  - What: one pointer moves 1 step, another moves 2, to find cycles and middles. Plus building custom data structures.
  - Why: LRU Cache is one of the most asked design-style questions.
  - Real-world examples (what it is and why it helps): (1) Finding if a running track is a loop: a fast runner will lap a slow one (fast and slow pointers). (2) LRU cache: your phone keeps recently used apps in memory and closes the least recently used one. (3) Copying a family tree where each person also points to a random relative.
  - Know these first: topic 19 (pointer changes) and topic 6 (a dict that stores nodes). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are cycle, middle, kth from end, copy, cache; start with slow and fast pointers or a dict of nodes.
  - Learn from: NeetCode roadmap "Linked List".
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Fast and slow pointers:** one moves 2 steps, one moves 1; they meet in a cycle. Learn: NeetCode's video for Linked List Cycle. Practice: Linked List Cycle (141, E), Linked List Cycle II (142, M).
    2. **Combine small moves:** find the middle, reverse the second half, then merge. Learn: NeetCode's video for Reorder List. Practice: Reorder List (143, M).
    3. **Digits with a carry:** add numbers stored as lists, one digit at a time. Learn: NeetCode's video for Add Two Numbers. Practice: Add Two Numbers (2, M).
    4. **Copying with a dict:** map each old node to its new copy. Learn: NeetCode's video for Copy List with Random Pointer. Practice: Copy List With Random Pointer (138, M).
    5. **Design: dict + doubly linked list:** fast lookup plus fast removal of the oldest item. Learn: NeetCode's video for LRU Cache. Practice: LRU Cache (146, M).
    6. **Reverse in groups (hard):** reverse k nodes at a time and reconnect. Learn: NeetCode's video for Reverse Nodes in k-Group. Practice: Reverse Nodes in K Group (25, H).
  - LeetCode to solve: Linked List Cycle (141, E) ★, Reorder List (143, M) ★, Add Two Numbers (2, M) ★, Copy List with Random Pointer (138, M) ★, Find the Duplicate Number (287, M) ★ (needs: cycle finding from Linked List Cycle (141)), LRU Cache (146, M) ★ (needs: a dict + a doubly linked list). Later: Merge k Sorted Lists (23, H) ★ (needs: a heap, so do it after topic 25), Reverse Nodes in k-Group (25, H) ★.
  - **More interview problems:** Core: LFU Cache (460, H) [Striver SDE; asked at Amazon, Apple]. Optional: Add Two Numbers II (445, M) [asked at Microsoft].
  - Stuck? Hints for this topic (no answers): (1) Fast pointer 2 steps, slow pointer 1 step: finds the middle and cycles. (2) Use a dict to map old nodes to new nodes. (3) Break the problem into pieces you already know: find middle, reverse, merge.
  - Done when: you can build LRU Cache with a dict plus a doubly linked list.
  - **Mixed review (after this topic, old + new):** Linked List Cycle II (142, M), Reverse Linked List II (92, M), Sort List (148, M), re-solve Search in Rotated Sorted Array (33, M) ★.

### Stage 7: Trees (Month 3)

**Daily target:** 2 to 3 problems a day (Easy tree problems go fast once DFS clicks). Try your first Hard (topic 24) only after you can do most tree Mediums in under 30 minutes. DSA time: about 60 minutes.

> **Quick recap before topic 21 (people often get stuck here):**
> - Redo first: Redo Pow(x, n) (50, M) ★ (recursion) and Implement Stack using Queues (225, E) (queue).
> - Remember: Every tree function starts with `if not root`. DFS = recursion. BFS = deque, and loop `len(queue)` times to handle one level.

- [ ] **21. Binary tree traversals**
  - What: visiting every node: depth-first (preorder, inorder, postorder) and breadth-first (level by level).
  - Why: trees are among the top 5 interview topics.
  - Real-world examples (what it is and why it helps): (1) Your computer's folder tree: open each folder (DFS) or look level by level (BFS). (2) A company org chart: CEO at the root, managers below, staff as leaves. (3) The HTML of every web page (the DOM) is a tree that your browser walks through.
  - Know these first: topic 15 (recursion), topic 13 (deque for BFS) and topic 1 (classes). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are input is a TreeNode root, words like level, depth, traversal; start with `if not root` and pick DFS or BFS.
  - Learn from: Striver's Tree Series (free, very popular). Backup: NeetCode roadmap "Trees".
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **What a tree is:** root, leaf, parent, child, height, depth, and the TreeNode class. Learn: Striver's Tree Series, the introduction videos. Backup: VisuAlgo BST page. Practice: Maximum Depth of Binary Tree (104, E).
    2. **DFS with recursion:** preorder, inorder and postorder visiting orders. Learn: Striver's Tree Series, the preorder, inorder and postorder videos. Practice: Binary Tree Inorder Traversal (94, E), Binary Tree Preorder Traversal (144, E), Binary Tree Postorder Traversal (145, E).
    3. **Simple recursive tree problems:** do the same thing on the left and right child. Learn: NeetCode's video for Invert Binary Tree. Practice: Invert Binary Tree (226, E), Same Tree (100, E).
    4. **BFS level by level:** use a deque and handle one level at a time. Learn: NeetCode's video for Binary Tree Level Order Traversal. Practice: Binary Tree Level Order Traversal (102, M), Binary Tree Zigzag Level Order Traversal (103, M).
  - LeetCode to solve: Binary Tree Inorder Traversal (94, E), Maximum Depth of Binary Tree (104, E) ★, Invert Binary Tree (226, E) ★, Same Tree (100, E) ★, Binary Tree Level Order Traversal (102, M) ★.
  - **More interview problems:** Core: Binary Tree Preorder Traversal (144, E) [Striver SDE], Binary Tree Postorder Traversal (145, E) [Striver SDE], Path Sum (112, E) [asked at Microsoft, Apple], Populating Next Right Pointers in Each Node (116, M) [Striver SDE; asked at Microsoft], Populating Next Right Pointers in Each Node II (117, M) [asked at Meta, Microsoft]. Optional: Check Completeness of a Binary Tree (958, M) [asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Every function starts with `if not root: return ...`. (2) For levels, loop `len(queue)` times inside the BFS loop. (3) Try the problem on a tree with 1, 2 and 3 nodes.
  - Done when: you can write DFS with recursion and BFS with a deque, both from memory.
  - **Mixed review (after this topic, old + new):** Symmetric Tree (101, E), Binary Tree Zigzag Level Order Traversal (103, M), re-solve LRU Cache (146, M) ★, re-solve Min Stack (155, M) ★.

- [ ] **22. Tree problems that return values**
  - What: the function returns something (height, sum, true/false) from each child and combines it.
  - Why: this one idea solves most tree questions.
  - Real-world examples (what it is and why it helps): (1) Finding the longest path between two people in an org chart (diameter). (2) Checking if a family tree is balanced, or the deepest generation. (3) Comparing two folder structures to see if one is inside the other.
  - Know these first: topic 21 (DFS) and topic 15 (using what a recursive call returns). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are diameter, balanced, path, view, ancestor; start by deciding what each node returns to its parent.
  - Learn from: NeetCode videos for the problems below.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Height-based problems:** each node returns its height and you update a best answer. Learn: NeetCode's video for Diameter of Binary Tree. Practice: Diameter of Binary Tree (543, E), Balanced Binary Tree (110, E).
    2. **Comparing two trees:** check the roots, then both children. Learn: NeetCode's video for Subtree of Another Tree. Practice: Subtree of Another Tree (572, E).
    3. **Passing information down:** send the max so far, or the remaining sum, to the children. Learn: NeetCode's video for Count Good Nodes in Binary Tree. Practice: Path Sum (112, E), Count Good Nodes in Binary Tree (1448, M).
    4. **Views by level:** look at the first or last node of each level. Learn: NeetCode's video for Binary Tree Right Side View. Practice: Binary Tree Right Side View (199, M).
    5. **Paths and common ancestors:** find where two paths meet. Learn: Striver's Tree Series, the root-to-node path and LCA videos. Practice: Path Sum II (113, M), Lowest Common Ancestor of a Binary Tree (236, M).
  - LeetCode to solve: Diameter of Binary Tree (543, E) ★, Balanced Binary Tree (110, E) ★, Subtree of Another Tree (572, E) ★, Binary Tree Right Side View (199, M) ★, Count Good Nodes in Binary Tree (1448, M) ★.
  - **More interview problems:** Core: Vertical Order Traversal of a Binary Tree (987, H) [Striver SDE; asked at Meta]. Optional: Sum Root to Leaf Numbers (129, M) [asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Ask: "what should each node return to its parent?" (2) Keep the overall best answer in a variable outside the recursion. (3) Handle the left and right children the same way.
  - Done when: before coding, you can say "each node returns ___ to its parent".
  - **Mixed review (after this topic, old + new):** Lowest Common Ancestor of a Binary Tree (236, M), Path Sum II (113, M), Maximum Width of Binary Tree (662, M), re-solve Reorder List (143, M) ★.

> **Quick recap before topic 23 (people often get stuck here):**
> - Redo first: Redo Binary Search (704, E) ★ and Binary Tree Inorder Traversal (94, E).
> - Remember: Inorder traversal of a BST gives a sorted list. To validate, pass down a min and max limit, not just the parent.

- [ ] **23. Binary search tree (BST)**
  - What: a tree where left is smaller and right is bigger, so you can search in O(log n).
  - Why: asked often, and inorder traversal of a BST gives a sorted list.
  - Real-world examples (what it is and why it helps): (1) A sorted phone directory stored as a tree: go left for smaller names, right for bigger. (2) Databases use tree indexes (similar to BSTs) to find a row fast. (3) Finding the 5th cheapest product in a sorted price tree.
  - Know these first: topic 21 (inorder traversal) and topic 17 (the binary search idea). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "binary search tree", kth smallest, validate, sorted array to tree; start by recalling that inorder is sorted.
  - Learn from: Striver's Tree Series, BST videos.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **The BST rule:** left is smaller, right is bigger; search and insert like binary search. Learn: Striver's Tree Series, the first BST videos. Backup: VisuAlgo BST page. Practice: Search in a Binary Search Tree (700, E).
    2. **Using the order:** go left or right to find a common ancestor. Learn: NeetCode's video for Lowest Common Ancestor of a Binary Search Tree. Practice: Lowest Common Ancestor of a Binary Search Tree (235, M).
    3. **Checking a BST:** pass a min and max limit down. Learn: NeetCode's video for Validate Binary Search Tree. Practice: Validate Binary Search Tree (98, M).
    4. **Inorder gives sorted order:** count while visiting in order. Learn: NeetCode's video for Kth Smallest Element in a BST. Practice: Kth Smallest Element in a BST (230, M).
    5. **Building trees:** rebuild a tree from its traversals or from a sorted list. Learn: NeetCode's video for Construct Binary Tree from Preorder and Inorder Traversal. Practice: Convert Sorted Array to Binary Search Tree (108, E), Construct Binary Tree from Preorder and Inorder Traversal (105, M).
  - LeetCode to solve: Search in a Binary Search Tree (700, E), Lowest Common Ancestor of a BST (235, M) ★, Validate Binary Search Tree (98, M) ★, Kth Smallest Element in a BST (230, M) ★ (needs: inorder traversal), Construct Binary Tree from Preorder and Inorder Traversal (105, M) ★ (needs: a dict of inorder positions).
  - **More interview problems:** Core: Convert Sorted Array to Binary Search Tree (108, E) [Grind 169, Striver SDE; asked at Apple], Two Sum IV - Input is a BST (653, E) [Striver SDE], Construct Binary Search Tree from Preorder Traversal (1008, M) [Striver SDE], Construct Binary Tree from Inorder and Postorder Traversal (106, M) [Striver SDE; asked at Microsoft], Recover Binary Search Tree (99, M) [Striver SDE]. Optional: Range Sum of BST (938, E) [asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Inorder traversal of a BST gives sorted values. (2) Pass a min and max limit down when checking a BST. (3) Use the BST order to go left or right, like binary search.
  - Done when: you can explain why checking only "left < node < right" is not enough for Validate BST.
  - **Mixed review (after this topic, old + new):** Delete Node in a BST (450, M), Binary Search Tree Iterator (173, M), re-solve Find Minimum in Rotated Sorted Array (153, M) ★, re-solve Copy List with Random Pointer (138, M) ★.

> **Quick recap before topic 24 (people often get stuck here):**
> - Redo first: Redo Diameter of Binary Tree (543, E) ★ and Balanced Binary Tree (110, E) ★.
> - Remember: Return one value to the parent, and update a separate best answer (a variable outside the function) with another.

- [ ] **24. Hard tree problems**
  - What: problems where you track two things at once, or turn a tree into a string and back.
  - Why: Google and Meta like these as follow-ups.
  - Real-world examples (what it is and why it helps): (1) Saving a game's world map to a file and loading it again (serialize and deserialize). (2) Finding the route with the highest total score through a tree of choices. (3) Sending a tree over the internet as text.
  - Know these first: topics 22 and 23. If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are max path sum, serialize, hard follow-ups on trees; start with the return value plus a separate global best.
  - Learn from: NeetCode videos.
  - LeetCode to solve: Binary Tree Maximum Path Sum (124, H) ★, Serialize and Deserialize Binary Tree (297, H) ★ (needs: preorder traversal + string split).
  - Stuck? Hints for this topic (no answers): (1) Return one value up, update a global best with another. (2) For serialize, write down the null children too. (3) Combine pieces you already solved: diameter, max depth, traversals.
  - Done when: you solved both, then re-solved them a week later without help.
  - **Mixed review (after this topic, old + new):** Path Sum III (437, M), All Nodes Distance K in Binary Tree (863, M), re-solve Construct Binary Tree from Preorder and Inorder Traversal (105, M) ★, Maximal Rectangle (85, H).

### Stage 8: Heaps (Month 4)

**Daily target:** 2 Mediums a day + 1 review problem. First real Hard days start here: on a Hard day, do 1 Hard + 1 review problem instead. DSA time: about 60 minutes.

> **Quick recap before topic 25 (people often get stuck here):**
> - Redo first: Redo Top K Frequent Elements (347, M) ★ and Binary Tree Level Order Traversal (102, M) ★.
> - Remember: Python heapq is a min-heap. Push tuples like (priority, item). Use negatives for a max-heap. Keeping the heap at size k gives the top k.

- [ ] **25. Heap / priority queue**
  - What: a structure that always gives you the smallest (or largest) item fast. In Python, `heapq`.
  - Why: every "top K", "closest K" or "schedule" question.
  - Real-world examples (what it is and why it helps): (1) Hospital emergency: the most serious patient is seen first, not the first to arrive. (2) Uber showing you the 5 closest drivers out of thousands. (3) Your OS choosing which task runs next by priority.
  - Know these first: topic 21 (what a tree looks like), topic 1 (heapq and tuples) and topic 16 (sorting idea). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are top k, kth largest, k closest, smallest so far, schedule by priority; start with heap = [] and import heapq.
  - Learn from: Abdul Bari's "Heap, Heap Sort, Heapify, Priority Queues" video (free). Backup: NeetCode roadmap "Heap / Priority Queue".
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **What a heap is:** a tree stored in a list, where the parent is always the smallest. Learn: Abdul Bari's "Heap, Heap Sort, Heapify, Priority Queues" video. Backup: VisuAlgo heap page. Practice: Last Stone Weight (1046, E).
    2. **Python heapq:** push, pop, and negatives for a max-heap. Learn: NeetCode's video for Kth Largest Element in a Stream. Practice: Kth Largest Element in a Stream (703, E).
    3. **Top k with a small heap:** keep only k items in the heap. Learn: NeetCode's video for K Closest Points to Origin. Practice: K Closest Points to Origin (973, M), Kth Largest Element in an Array (215, M).
    4. **Heap plus counts:** pick the most frequent item, then wait before reusing it. Learn: NeetCode's video for Task Scheduler. Practice: Task Scheduler (621, M).
    5. **Merging sorted lists:** take the smallest head from many lists. Learn: NeetCode's video for Design Twitter. Practice: Design Twitter (355, M).
  - LeetCode to solve: Kth Largest Element in a Stream (703, E) ★, Last Stone Weight (1046, E) ★, K Closest Points to Origin (973, M) ★, Kth Largest Element in an Array (215, M) ★, Task Scheduler (621, M) ★ (needs: Counter + heap + queue), Design Twitter (355, M) ★ (needs: merging lists with a heap).
  - **More interview problems:** Core: Smallest Range Covering Elements from K Lists (632, H) [Grind 169].
  - Stuck? Hints for this topic (no answers): (1) "Top k", "closest k" or "smallest so far" points to a heap. (2) heapq is a min-heap; push negatives for a max-heap. (3) Keep the heap at size k by popping when it grows bigger.
  - Done when: you know Python's heapq is a min-heap and how to fake a max-heap (store negatives).
  - **Mixed review (after this topic, old + new):** Top K Frequent Words (692, M), Sort Characters By Frequency (451, M), Kth Smallest Element in a Sorted Matrix (378, M), re-solve Binary Tree Right Side View (199, M) ★.

- [ ] **26. Two heaps**
  - What: one max-heap for the smaller half, one min-heap for the bigger half.
  - Why: a famous hard question.
  - Real-world examples (what it is and why it helps): (1) Live median house price as new sales come in every minute. (2) A game finding the middle score of all players while scores keep arriving. (3) Ride apps tracking the median waiting time in real time.
  - Know these first: topic 25. If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are median of a stream, middle value while numbers keep coming; start with two heaps, small and large.
  - Learn from: NeetCode video for Find Median from Data Stream.
  - LeetCode to solve: Find Median from Data Stream (295, H) ★. Re-solve Merge k Sorted Lists (23, H) ★ with a heap.
  - **More interview problems:** Optional: Sliding Window Median (480, H) [asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Split the numbers into a smaller half and a bigger half. (2) Keep both heaps the same size (or one bigger by 1). (3) The answer comes from the tops of the heaps.
  - Done when: you can explain how the two heaps stay balanced.
  - **Mixed review (after this topic, old + new):** Reorganize String (767, M), Single-Threaded CPU (1834, M), re-solve Validate Binary Search Tree (98, M) ★, re-solve Minimum Window Substring (76, H) ★.

### Stage 9: Backtracking (Month 4)

**Daily target:** 2 Mediums a day + 1 review problem. DSA time: about 60 minutes.

> **Quick recap before topic 27 (people often get stuck here):**
> - Redo first: Redo Pow(x, n) (50, M) ★ and draw its call tree, then redo Maximum Depth of Binary Tree (104, E) ★.
> - Remember: Choose, explore, un-choose. Save `path.copy()`, not `path`. Pass a start index so you do not reuse earlier items.

- [ ] **27. Subsets, combinations and permutations**
  - What: trying every choice with recursion, and undoing it ("backtrack") before trying the next.
  - Why: a top interview pattern, and it builds the base for DP.
  - Real-world examples (what it is and why it helps): (1) Trying outfits: shirt A or B, then jeans or trousers, and so on, to list every combination. (2) Making every possible team of 3 from 6 friends. (3) Trying every order to visit 4 shops to find the shortest trip.
  - Know these first: topic 15 (recursion and drawing the call tree) and topic 21 (DFS). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "all combinations", "all subsets", "all permutations", n up to about 15; start with a dfs(i, path) function.
  - Learn from: Striver's Recursion playlist (subsets and combinations videos). Backup: NeetCode roadmap "Backtracking".
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Pick or skip:** for each item, either take it or leave it. Learn: NeetCode's video for Subsets. Practice: Subsets (78, M).
    2. **Reuse and a target:** keep choosing until you hit the target or go over. Learn: NeetCode's video for Combination Sum. Practice: Combination Sum (39, M).
    3. **Orderings:** try every unused item in each position. Learn: NeetCode's video for Permutations. Practice: Permutations (46, M).
    4. **Skipping duplicates:** sort first and skip equal neighbours. Learn: NeetCode's video for Subsets II. Practice: Subsets II (90, M), Combination Sum II (40, M).
  - LeetCode to solve: Subsets (78, M) ★, Combination Sum (39, M) ★, Permutations (46, M) ★, Subsets II (90, M) ★, Combination Sum II (40, M) ★.
  - **More interview problems:** Core: Permutation Sequence (60, H) [Striver SDE]. Optional: Expression Add Operators (282, H) [asked at Meta], Remove Invalid Parentheses (301, H) [asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Draw the decision tree: at each step, which choices do you have? (2) Choose, call recursively, then undo the choice. (3) Use a start index so you do not pick the same set twice.
  - Done when: you can draw the decision tree for Subsets of [1,2,3].
  - **Mixed review (after this topic, old + new):** Combinations (77, M), Combination Sum III (216, M), Flatten Binary Tree to Linked List (114, M), re-solve Task Scheduler (621, M) ★.

- [ ] **28. Board and string backtracking**
  - What: the same idea on grids and strings.
  - Why: Word Search and N-Queens are classics.
  - Real-world examples (what it is and why it helps): (1) Solving a Sudoku: try a number, and if it fails later, go back and try another. (2) Word search puzzles in newspapers. (3) Placing guards on a chessboard so none attack each other (N-Queens).
  - Know these first: topic 27 and topic 8 (grid neighbours and bounds). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are board or string search, place items with rules, Sudoku, n up to about 10; start with a dfs that marks and unmarks.
  - Learn from: NeetCode videos.
  - LeetCode to solve: Letter Combinations of a Phone Number (17, M) ★, Word Search (79, M) ★, Palindrome Partitioning (131, M) ★. Later: N-Queens (51, H) ★.
  - Stuck? Hints for this topic (no answers): (1) Mark a cell visited before going deeper, unmark it after. (2) Stop early when the path can no longer work. (3) Write the base case: when is the path complete?
  - Done when: you mark a cell as visited before going deeper and unmark it after, without thinking.
  - **Mixed review (after this topic, old + new):** Permutations II (47, M), Restore IP Addresses (93, M), re-solve K Closest Points to Origin (973, M) ★, re-solve Binary Tree Maximum Path Sum (124, H) ★.

### Stage 10: Tries (Month 4)

**Daily target:** 2 Mediums a day + 1 review problem. DSA time: about 60 minutes.

> **Quick recap before topic 29 (people often get stuck here):**
> - Redo first: Redo Group Anagrams (49, M) ★ (dicts) and Maximum Depth of Binary Tree (104, E) ★ (trees).
> - Remember: A trie node is a dict of children plus an `is_end` flag. Walk one letter at a time from the root.

- [ ] **29. Trie (prefix tree)**
  - What: a tree of letters for fast word and prefix search, like autocomplete.
  - Why: asked at Google, Amazon and Microsoft.
  - Real-world examples (what it is and why it helps): (1) Google search autocomplete: type "pyt" and it suggests "python". (2) Your phone keyboard suggesting the next word. (3) Spell checkers quickly checking if a word exists.
  - Know these first: topic 6 (dicts) and topic 21 (trees). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are prefix, startsWith, autocomplete, many words to search at once; start with a TrieNode class.
  - Learn from: Striver's Trie series (free). Backup: NeetCode video for Implement Trie.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Trie nodes:** a dict of children plus an end-of-word flag; insert and search. Learn: Striver's Trie series, the first video. Practice: Implement Trie Prefix Tree (208, M).
    2. **Wildcard search:** use DFS when a letter can be anything. Learn: NeetCode's video for Design Add and Search Words Data Structure. Practice: Design Add and Search Words Data Structure (211, M).
    3. **Trie on a board (hard):** walk the board and the trie together. Learn: NeetCode's video for Word Search II. Practice: Word Search II (212, H).
  - LeetCode to solve: Implement Trie (Prefix Tree) (208, M) ★, Design Add and Search Words Data Structure (211, M) ★. Later: Word Search II (212, H) ★ (needs: Word Search (79) + the trie).
  - **More interview problems:** Core: Palindrome Pairs (336, H) [Grind 169], Maximum XOR With an Element From Array (1707, H) [Striver SDE]. Optional: Concatenated Words (472, H) [asked at Amazon].
  - Stuck? Hints for this topic (no answers): (1) A node is a dict of children plus an end-of-word flag. (2) Insert and search walk the word one letter at a time. (3) For many words on a board, put all words in the trie first.
  - Done when: you can build a Trie class with insert, search and startsWith from memory.
  - **Mixed review (after this topic, old + new):** Replace Words (648, M), Search Suggestions System (1268, M), re-solve Subsets II (90, M) ★, re-solve Find Median from Data Stream (295, H) ★.

### Stage 11: Graphs (Month 5)

**Daily target:** 2 Mediums a day + 1 review problem. When you reach the Hard ones (topics 34 and 35): 1 to 2 Hard problems a day, plus 1 review Medium. DSA time: about 60 minutes on weekdays; use the weekend for the Hard ones.

> **Quick recap before topic 30 (people often get stuck here):**
> - Redo first: Redo Word Search (79, M) ★ (grid DFS with visited) and Binary Tree Level Order Traversal (102, M) ★ (BFS).
> - Remember: Build the adjacency list with `defaultdict(list)`. Mark a node visited when you add it, not when you pop it. Keep a list of the 4 directions for grids.

- [ ] **30. Graph basics: BFS and DFS**
  - What: nodes and edges, stored as an adjacency list (dict of lists). Visit them with BFS or DFS.
  - Why: graphs are one of the two most asked hard topics.
  - Real-world examples (what it is and why it helps): (1) Google Maps: cities are nodes and roads are edges. (2) Instagram or LinkedIn: people are nodes and "follows" or "connections" are edges. (3) Counting islands on a map photo, where land cells touch each other.
  - Know these first: topic 13 (deque), topic 15 (recursion), topic 21 (DFS and BFS on trees) and topic 8 (grids). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are nodes and edges, islands, connected, friends, cities; start by building the adjacency list.
  - Learn from: Striver's Graph Series (free, very popular). Backup: NeetCode roadmap "Graphs".
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **What a graph is:** nodes, edges, directed or not, and the adjacency list. Learn: Striver's Graph Series, the introduction and representation videos. Practice: Find if Path Exists in Graph (1971, E).
    2. **BFS and DFS:** visit every node with a queue or with recursion. Learn: Striver's Graph Series, the BFS and DFS videos. Backup: Abdul Bari's BFS and DFS video. Practice: Keys and Rooms (841, M).
    3. **Grids are graphs:** each cell is a node, neighbours are edges. Learn: NeetCode's video for Number of Islands. Practice: Flood Fill (733, E), Number of Islands (200, M), Max Area of Island (695, M).
    4. **Copying a graph:** map each old node to its new copy. Learn: NeetCode's video for Clone Graph. Practice: Clone Graph (133, M).
  - LeetCode to solve: Find if Path Exists in Graph (1971, E), Flood Fill (733, E), Number of Islands (200, M) ★, Max Area of Island (695, M) ★, Clone Graph (133, M) ★ (needs: a dict from old node to new node).
  - **More interview problems:** Optional: Battleships in a Board (419, M) [asked at Microsoft], Number of Closed Islands (1254, M) [asked at Google], Making A Large Island (827, H) [asked at Meta].
  - Stuck? Hints for this topic (no answers): (1) Turn the input into an adjacency list first. (2) Mark nodes visited when you add them, not when you pop them. (3) On a grid, each cell is a node and its 4 neighbours are edges.
  - Done when: you can turn an edge list into an adjacency list and run BFS and DFS on it.
  - **Mixed review (after this topic, old + new):** Keys and Rooms (841, M), Number of Enclaves (1020, M), re-solve Kth Smallest Element in a BST (230, M) ★, re-solve Word Search (79, M) ★.

- [ ] **31. Grid BFS and multi-source BFS**
  - What: starting BFS from many cells at once to find shortest steps in a grid.
  - Why: very common at Amazon and Meta.
  - Real-world examples (what it is and why it helps): (1) A rumour spreading: everyone who hears it tells their neighbours at the same time (multi-source BFS). (2) Rotting oranges, or a fire spreading across a forest grid minute by minute. (3) Fewest moves for a robot to cross a warehouse grid.
  - Know these first: topic 30. If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "minimum steps" or "minutes" on a grid, spreading from many sources; start by putting all sources in a queue.
  - Learn from: NeetCode videos.
  - LeetCode to solve: Rotting Oranges (994, M) ★, 01 Matrix (542, M), Pacific Atlantic Water Flow (417, M) ★, Surrounded Regions (130, M) ★. Later: Word Ladder (127, H) ★ (needs: BFS + changing one letter at a time). Bonus: Islands and Treasure ★ (free on neetcode.io).
  - **More interview problems:** Optional: Evaluate Division (399, M) [asked at Amazon].
  - Stuck? Hints for this topic (no answers): (1) Put all starting cells in the queue at the same time. (2) Count steps by processing the queue level by level. (3) Sometimes it is easier to start from the border or the target and go inward.
  - Done when: you know BFS gives shortest path in an unweighted grid and DFS does not.
  - **Mixed review (after this topic, old + new):** Shortest Path in Binary Matrix (1091, M), Is Graph Bipartite? (785, M), re-solve Implement Trie (208, M) ★, re-solve Combination Sum II (40, M) ★.

> **Quick recap before topic 32 (people often get stuck here):**
> - Redo first: Redo Number of Islands (200, M) ★ and Clone Graph (133, M) ★.
> - Remember: Count in-degrees. Put all nodes with in-degree 0 in a queue. If you process fewer than n nodes, there is a cycle.

- [ ] **32. Topological sort and cycle detection**
  - What: putting tasks in an order where every task comes after the ones it depends on.
  - Why: "course schedule" style questions are very common.
  - Real-world examples (what it is and why it helps): (1) Your MCA course order: you must pass subject A before subject B. (2) Getting dressed: socks before shoes, shirt before tie. (3) npm and pip install packages in an order where each package comes after the ones it depends on.
  - Know these first: topic 30 (graph basics) and topic 13 (queue). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are prerequisites, dependencies, order of tasks, "can you finish"; start by counting in-degrees.
  - Learn from: Striver's Graph Series, topological sort videos (Kahn's algorithm).
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Cycles in directed graphs:** can every task be finished?. Learn: NeetCode's video for Course Schedule. Practice: Course Schedule (207, M).
    2. **Kahn's algorithm:** build an order with in-degrees and a queue. Learn: Striver's Graph Series, the Kahn's algorithm video. Practice: Course Schedule II (210, M).
    3. **DFS-based order and safe nodes:** find nodes that never lead into a cycle. Learn: Striver's Graph Series, the eventual safe states video. Practice: Find Eventual Safe States (802, M).
  - LeetCode to solve: Course Schedule (207, M) ★, Course Schedule II (210, M) ★, Find Eventual Safe States (802, M).
  - Stuck? Hints for this topic (no answers): (1) Draw the dependency arrows: "a must come before b". (2) Count in-degrees and start with nodes that have none. (3) If you cannot process every node, there is a cycle.
  - Done when: you can do topological sort with in-degrees and a queue.
  - **Mixed review (after this topic, old + new):** Minimum Height Trees (310, M), Course Schedule IV (1462, M), re-solve Pacific Atlantic Water Flow (417, M) ★, re-solve Median of Two Sorted Arrays (4, H) ★.

> **Quick recap before topic 33 (people often get stuck here):**
> - Redo first: Redo Number of Islands (200, M) ★ and think of each island as a group.
> - Remember: Keep a `parent` list. `find` follows parents to the root (and shortens the path). `union` joins two roots.

- [ ] **33. Union-Find (disjoint set)**
  - What: a fast way to group items and check if two items are in the same group.
  - Why: neat answers to "connected components" and "redundant edge" questions.
  - Real-world examples (what it is and why it helps): (1) Friend groups: if A knows B and B knows C, all three are in one group. (2) Social apps suggesting "people you may know" from connected groups. (3) Network engineers finding a cable that creates a loop.
  - Know these first: topic 30 and topic 1 (using a list as a parent table). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are groups, connected components, "are they connected", redundant edge; start with a parent list.
  - Learn from: Striver's Graph Series, Disjoint Set video.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Find and union:** each group has a leader; join two groups. Learn: Striver's Graph Series, the Disjoint Set video. Backup: VisuAlgo union-find page. Practice: Friend Circles (547, M).
    2. **Faster union-find:** path compression and union by size. Learn: NeetCode's video for Redundant Connection. Practice: Redundant Connection (684, M).
    3. **Union-find on names:** group accounts or strings by shared items. Learn: Striver's Graph Series, the accounts merge video. Practice: Accounts Merge (721, M).
  - LeetCode to solve: Number of Provinces (547, M), Redundant Connection (684, M) ★, Accounts Merge (721, M). Bonus: Number of Connected Components and Graph Valid Tree ★ (free on neetcode.io, Premium on LeetCode).
  - Stuck? Hints for this topic (no answers): (1) Ask: "are these two things in the same group?" (2) Write find and union first, then use them. (3) An edge that joins two nodes already in the same group makes a cycle.
  - Done when: you can write find (with path compression) and union from memory.
  - **Mixed review (after this topic, old + new):** Number of Operations to Make Network Connected (1319, M), Satisfiability of Equality Equations (990, M), re-solve Course Schedule II (210, M) ★, re-solve Design Add and Search Words (211, M) ★.

> **Quick recap before topic 34 (people often get stuck here):**
> - Redo first: Redo K Closest Points to Origin (973, M) ★ (heap) and Rotting Oranges (994, M) ★ (BFS).
> - Remember: Dijkstra is BFS with a heap of (distance, node). If you pop a node with a distance worse than its best, skip it.

- [ ] **34. Shortest paths (Dijkstra)**
  - What: shortest path when edges have weights, using a heap.
  - Why: Google and Amazon ask it.
  - Real-world examples (what it is and why it helps): (1) Google Maps finding the fastest route when roads have different travel times (Dijkstra). (2) Flight apps finding the cheapest route with at most 1 stop. (3) Internet routers sending your data along the quickest path.
  - Know these first: topic 30 (BFS) and topic 25 (heap). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are shortest or cheapest path with weights, delay, effort; start with a heap of (cost, node).
  - Learn from: Striver's Graph Series, Dijkstra videos. Backup: Abdul Bari's Dijkstra video.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **BFS shortest path:** without weights, BFS already gives the shortest path. Learn: Striver's Graph Series, the shortest path in an undirected graph video. Practice: Shortest Path in Binary Matrix (1091, M).
    2. **Dijkstra with a heap:** always expand the closest node next. Learn: Striver's Graph Series, the Dijkstra videos. Backup: Abdul Bari's Dijkstra video. Practice: Network Delay Time (743, M).
    3. **Dijkstra on grids:** the cost is the effort or height along the path. Learn: NeetCode's video for Swim in Rising Water. Practice: Path with Minimum Effort (1631, M), Swim in Rising Water (778, H).
    4. **Limited stops:** Bellman-Ford style rounds, one round per stop. Learn: NeetCode's video for Cheapest Flights Within K Stops. Practice: Cheapest Flights Within K Stops (787, M).
  - LeetCode to solve: Network Delay Time (743, M) ★, Path With Minimum Effort (1631, M), Cheapest Flights Within K Stops (787, M) ★ (needs: BFS or Bellman-Ford with a stop count). Later: Swim in Rising Water (778, H) ★ (needs: a heap, Dijkstra style).
  - **More interview problems:** Optional: Find the Safest Path in a Grid (2812, M).
  - Stuck? Hints for this topic (no answers): (1) Edges have weights? Use a heap of (distance, node). (2) Skip a popped node if you already found a shorter distance. (3) With a limit on stops, keep the stop count in the state.
  - Done when: you can write Dijkstra with heapq and say why it fails with negative edges.
  - **Mixed review (after this topic, old + new):** Path with Maximum Probability (1514, M), Number of Ways to Arrive at Destination (1976, M), re-solve Redundant Connection (684, M) ★, re-solve Word Ladder (127, H) ★.

- [ ] **35. Minimum spanning tree and harder graphs**
  - What: connecting all points with the least total cost (Prim's or Kruskal's).
  - Why: shows up at Google level.
  - Real-world examples (what it is and why it helps): (1) Connecting all villages with the least total length of road or cable. (2) Laying fibre-optic lines to every building in a campus as cheaply as possible. (3) Designing a power grid that reaches every house at the lowest cost.
  - Know these first: topic 33 (union-find), topic 34 (Dijkstra) and topic 16 (sorting edges). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are connect all points at minimum total cost; start by listing all edges with their cost.
  - Learn from: Striver's Graph Series, MST videos.
  - LeetCode to solve: Min Cost to Connect All Points (1584, M) ★. Later: Reconstruct Itinerary (332, H) ★ (needs: DFS + sorted adjacency lists). Bonus: Alien Dictionary ★ (free on neetcode.io).
  - Stuck? Hints for this topic (no answers): (1) Cheapest way to connect everything is a minimum spanning tree. (2) Kruskal: sort edges and add them with union-find. (3) Prim: grow from one node with a heap.
  - Done when: you can solve 1584 with either Prim's or Kruskal's.
  - **Mixed review (after this topic, old + new):** re-solve Network Delay Time (743, M) ★, Bus Routes (815, H), re-solve N-Queens (51, H) ★, re-solve Serialize and Deserialize Binary Tree (297, H) ★.

### Stage 12: Dynamic programming (Month 5 into Month 6)

**Daily target:** topics 36 and 37: 2 problems a day, done 3 ways (recursion, memo, loop) at first. Topics 38 to 40: 1 to 2 Hard or tough Medium problems a day + 1 review. DSA time: about 60 minutes.

> **Quick recap before topic 36 (people often get stuck here):**
> - Redo first: Redo Fibonacci Number (509, E) and Subsets (78, M) ★ (pick or skip).
> - Remember: Write plain recursion first, add `@cache`, then turn it into a loop. Say what dp[i] means in one sentence. Set the base cases first.

- [ ] **36. DP introduction (1D)**
  - What: solve small versions of the problem once, save the answers, and build up. Start with recursion + memo, then turn it into a loop.
  - Why: DP is the other most-asked hard topic, and the one most people fear. It is just recursion that remembers.
  - Real-world examples (what it is and why it helps): (1) Climbing stairs 1 or 2 steps at a time: count the ways without recounting the same step twice. (2) A robber choosing houses to rob without robbing two next-door houses, for the most money. (3) Remembering answers you already worked out, like keeping notes so you never redo the same sum.
  - Know these first: topic 15 (recursion), topic 6 (a dict as a memo) and topic 27 (pick or skip). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "number of ways", "maximum money", choices at each step that depend on earlier steps; start with plain recursion, then add a memo.
  - Learn from: Striver's DP Series (free, the most recommended DP playlist). Watch the first 5 videos. Backup: NeetCode roadmap "1-D Dynamic Programming".
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **From recursion to memo:** save answers you already computed. Learn: Striver's DP Series, lecture 1 (Fibonacci). Practice: Fibonacci Number (509, E).
    2. **Loops and saving space:** fill answers from small to big, keep only the last two. Learn: Striver's DP Series, the climbing stairs and frog jump lectures. Practice: Climbing Stairs (70, E), Min Cost Climbing Stairs (746, E).
    3. **Pick or skip DP:** take this house and skip the next, or skip this one. Learn: NeetCode's video for House Robber. Practice: House Robber (198, M), House Robber II (213, M).
  - LeetCode to solve: Climbing Stairs (70, E) ★, Min Cost Climbing Stairs (746, E) ★, House Robber (198, M) ★, House Robber II (213, M) ★.
  - Stuck? Hints for this topic (no answers): (1) Write the plain recursion first, even if it is slow. (2) Add a memo (`@cache` or a dict) for repeated calls. (3) Say in one sentence what dp[i] means.
  - Done when: you can solve House Robber 3 ways: plain recursion, recursion + memo, and a loop.
  - **Mixed review (after this topic, old + new):** Delete and Earn (740, M), Integer Break (343, M), re-solve Min Cost to Connect All Points (1584, M) ★, re-solve Palindrome Partitioning (131, M) ★.

- [ ] **37. 1D DP, harder**
  - What: the same idea when each step has many choices.
  - Why: medium-level DP that big companies ask a lot.
  - Real-world examples (what it is and why it helps): (1) Making change with the fewest coins at a shop counter (Coin Change). (2) Splitting a sentence with no spaces into real words (Word Break), like reading a hashtag. (3) Finding the longest run of growing sales numbers (Longest Increasing Subsequence).
  - Know these first: topic 36. If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are min coins, longest increasing, can the string be split, n up to about 10^4; start by writing what dp[i] means.
  - Learn from: NeetCode videos for the problems below.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Unlimited choices:** each step can reuse any coin or square. Learn: NeetCode's video for Coin Change. Practice: Coin Change (322, M), Perfect Squares (279, M).
    2. **Increasing subsequences:** dp[i] = best answer ending at i. Learn: NeetCode's video for Longest Increasing Subsequence. Practice: Longest Increasing Subsequence (300, M).
    3. **Splitting strings:** can the first part be cut off, and does the rest work?. Learn: NeetCode's video for Word Break. Practice: Word Break (139, M), Decode Ways (91, M).
    4. **Palindromes:** expand around each centre. Learn: NeetCode's video for Palindromic Substrings. Practice: Palindromic Substrings (647, M), Longest Palindromic Substring (5, M).
    5. **Track min and max:** a negative number can turn the min into the max. Learn: NeetCode's video for Maximum Product Subarray. Practice: Maximum Product Subarray (152, M).
  - LeetCode to solve: Coin Change (322, M) ★ (needs: reusing an item many times (unbounded choice)), Longest Increasing Subsequence (300, M) ★, Word Break (139, M) ★ (needs: a set of words), Decode Ways (91, M) ★, Longest Palindromic Substring (5, M) ★ (needs: expanding around the centre), Palindromic Substrings (647, M) ★ (needs: expanding around the centre), Maximum Product Subarray (152, M) ★ (needs: tracking both the min and the max), Partition Equal Subset Sum (416, M) ★ (needs: the knapsack idea from topic 39).
  - **More interview problems:** Optional: Longest Arithmetic Subsequence (1027, M) [asked at Microsoft], Word Break II (140, H) [asked at Amazon].
  - Stuck? Hints for this topic (no answers): (1) At each index, what choices do you have? (2) dp[i] often depends on a few earlier answers; which ones? (3) Try i = 0, 1, 2 by hand to find the pattern.
  - Done when: for each problem you can say "dp[i] means ___" in one sentence before coding.
  - **Mixed review (after this topic, old + new):** Perfect Squares (279, M), Combination Sum IV (377, M), Number of Longest Increasing Subsequence (673, M), re-solve Cheapest Flights Within K Stops (787, M) ★, re-solve Word Search II (212, H) ★.

> **Quick recap before topic 38 (people often get stuck here):**
> - Redo first: Redo House Robber (198, M) ★ and Coin Change (322, M) ★.
> - Remember: Say what dp[i][j] means. Fill the table in an order where the cells you need are already filled. Grids use the same neighbour moves as topic 8.

- [ ] **38. 2D DP**
  - What: a table of answers, for grids or for comparing two strings.
  - Why: LCS and Edit Distance are classics.
  - Real-world examples (what it is and why it helps): (1) Spell check suggesting "definitely" when you type "definately" (Edit Distance). (2) Git and diff tools comparing two files line by line (Longest Common Subsequence). (3) Counting the ways a robot can move from the top-left to the bottom-right of a grid.
  - Know these first: topic 37 and topic 8 (grids). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are two strings, or a grid with moves right and down; start by drawing the table with one extra row and column.
  - Learn from: Striver's DP Series, grid and strings videos.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Paths in a grid:** each cell = ways or cost from above plus from the left. Learn: Striver's DP Series, the grid lectures (unique paths). Practice: Unique Paths (62, M), Minimum Path Sum (64, M).
    2. **Two strings:** compare the last letters of both strings. Learn: Striver's DP Series, the LCS lectures. Backup: NeetCode's video for Longest Common Subsequence. Practice: Longest Common Subsequence (1143, M).
    3. **Edit operations:** insert, delete or replace, choose the cheapest. Learn: NeetCode's video for Edit Distance. Practice: Delete Operation for Two Strings (583, M), Edit Distance (72, M).
  - LeetCode to solve: Unique Paths (62, M) ★, Minimum Path Sum (64, M), Longest Common Subsequence (1143, M) ★, Edit Distance (72, M) ★ (needs: the LCS table from 1143).
  - Stuck? Hints for this topic (no answers): (1) Draw the table and fill the first row and column by hand. (2) dp[i][j] usually depends on the cell above, the left and the diagonal. (3) For two strings, compare the last letters first.
  - Done when: you can fill the LCS table by hand for two short words.
  - **Mixed review (after this topic, old + new):** Unique Paths II (63, M), Triangle (120, M), Maximal Square (221, M), Delete Operation for Two Strings (583, M), re-solve Word Break (139, M) ★, re-solve Swim in Rising Water (778, H) ★.

> **Quick recap before topic 39 (people often get stuck here):**
> - Redo first: Redo Partition Equal Subset Sum (416, M) ★ and Combination Sum (39, M) ★.
> - Remember: Each item: pick it or skip it. The state is (index, remaining target). 0/1 = each item once; unbounded = reuse items.

- [ ] **39. Knapsack-style DP**
  - What: "pick or skip each item" problems with a limit.
  - Why: many questions are knapsack in disguise.
  - Real-world examples (what it is and why it helps): (1) Packing a bag for a trip with a weight limit to carry the most useful items (0/1 knapsack). (2) Splitting a restaurant bill so both people pay exactly half. (3) Choosing which projects to do with a fixed budget for the most profit.
  - Know these first: topic 38 and topic 27 (pick or skip choices). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "choose items with a limit", subset with a target sum, equal partition; start with the state (index, remaining).
  - Learn from: Striver's DP Series, subsequence and knapsack videos. Backup: Abdul Bari's 0/1 knapsack video.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **0/1 knapsack:** each item once: take it or skip it within a limit. Learn: Striver's DP Series, the 0/1 knapsack lecture. Backup: Abdul Bari's 0/1 knapsack video. Practice: Partition Equal Subset Sum (416, M).
    2. **Counting ways to a target:** add plus or minus signs to hit a target. Learn: NeetCode's video for Target Sum. Practice: Target Sum (494, M).
    3. **Unbounded knapsack:** items can be used again. Learn: NeetCode's video for Coin Change II. Practice: Coin Change II (518, M).
    4. **Stock buy and sell states:** holding, not holding or cooling down. Learn: Striver's DP Series, the buy and sell stock lectures. Practice: Best Time to Buy and Sell Stock with Transaction Fee (714, M), Best Time to Buy and Sell Stock with Cooldown (309, M).
  - LeetCode to solve: Target Sum (494, M) ★, Coin Change II (518, M) ★, Best Time to Buy and Sell Stock with Cooldown (309, M) ★, Interleaving String (97, M) ★.
  - Stuck? Hints for this topic (no answers): (1) For each item: pick it or skip it. (2) The state is (index, remaining target). (3) Can you reuse an item? That changes which cell you look at.
  - Done when: you can spot "pick or skip" in a new problem.
  - **Mixed review (after this topic, old + new):** Ones and Zeroes (474, M), Last Stone Weight II (1049, M), Best Time to Buy and Sell Stock with Transaction Fee (714, M), re-solve Longest Increasing Subsequence (300, M) ★, re-solve Longest Common Subsequence (1143, M) ★.

> **Quick recap before topic 40 (people often get stuck here):**
> - Redo first: Redo Longest Common Subsequence (1143, M) ★ and Edit Distance (72, M) ★.
> - Remember: Hard DP is the same steps with a harder dp[i][j] meaning. Write the meaning and the base cases before any code.

- [ ] **40. Hard DP (later stage)**
  - What: harder states and interval DP.
  - Why: Google-level hard questions.
  - Real-world examples (what it is and why it helps): (1) Matching file names with wildcards like *.pdf (Wildcard or Regex Matching). (2) Popping balloons in the best order for the most points (Burst Balloons). (3) Planning job schedules over many days to keep the total difficulty lowest.
  - Know these first: topic 39. If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are hard DP: wildcards, intervals, many states; start with the recursion and memo, not the table.
  - Learn from: NeetCode videos. Backup: Striver's DP Series.
  - LeetCode to solve: Longest Increasing Path in a Matrix (329, H) ★ (needs: DFS on a grid + memo), Distinct Subsequences (115, H) ★, Burst Balloons (312, H) ★, Regular Expression Matching (10, H) ★.
  - **More interview problems:** Core: Maximum Profit in Job Scheduling (1235, H) [Grind 169, Striver SDE], Palindrome Partitioning II (132, H) [Striver SDE], Super Egg Drop (887, H) [Striver SDE]. Optional: Russian Doll Envelopes (354, H) [asked at Google], Wildcard Matching (44, H) [asked at Microsoft], Shortest Common Supersequence  (1092, H) [asked at Microsoft], Minimum Difficulty of a Job Schedule (1335, H) [asked at Microsoft].
  - Stuck? Hints for this topic (no answers): (1) Write the state and its meaning before writing any code. (2) Try plain recursion with memo first; turn it into a table later. (3) For interval problems, try every split point inside the interval.
  - Done when: you can solve at least 2 of the 4 alone after a week.
  - **Mixed review (after this topic, old + new):** Longest Palindromic Subsequence (516, M), re-solve Course Schedule (207, M) ★, Best Time to Buy and Sell Stock III (123, H), re-solve Merge k Sorted Lists (23, H) ★.

### Stage 13: Greedy and intervals (Month 6)

**Daily target:** 2 to 3 Mediums a day + 1 review. In Month 6 revision: 1 to 2 Hard problems a day (all the "Later" ones you left) + 1 re-solve. DSA time: about 60 minutes.

> **Quick recap before topic 41 (people often get stuck here):**
> - Redo first: Redo Best Time to Buy and Sell Stock (121, E) ★ and Sort an Array (912, M).
> - Remember: Many greedy problems start by sorting. If a small example breaks your greedy rule, the problem is probably DP.

- [ ] **41. Greedy**
  - What: always take the best-looking choice now, when you can show that it never hurts later.
  - Why: short code, but you must explain why it is correct.
  - Real-world examples (what it is and why it helps): (1) Giving change with the biggest coins first (works for rupee coins). (2) Planning a road trip and refuelling only when needed (Gas Station, Jump Game). (3) Picking the most meetings you can attend by always choosing the one that ends first.
  - Know these first: topic 4 and topic 16 (sorting). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are "minimum number of", "can you reach", choices that look locally best; start by sorting or tracking a running value.
  - Learn from: NeetCode roadmap "Greedy". Backup: Striver A2Z "Greedy" step.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Kadane's algorithm:** drop the running sum when it goes negative. Learn: NeetCode's video for Maximum Subarray. Practice: Maximum Subarray (53, M).
    2. **How far can you reach:** track the furthest reachable index. Learn: NeetCode's video for Jump Game. Practice: Jump Game (55, M), Jump Game II (45, M).
    3. **Running balance:** if the total works, start after the lowest point. Learn: NeetCode's video for Gas Station. Practice: Gas Station (134, M).
    4. **Sort, then be greedy:** sorting first makes the best choice clear. Learn: NeetCode's video for Hand of Straights. Practice: Hand of Straights (846, M), Partition Labels (763, M).
  - LeetCode to solve: Maximum Subarray (53, M) ★ (needs: Kadane's idea from the topic video), Jump Game (55, M) ★, Jump Game II (45, M) ★, Gas Station (134, M) ★, Hand of Straights (846, M) ★ (needs: Counter + sorting), Merge Triplets to Form Target Triplet (1899, M) ★, Partition Labels (763, M) ★, Valid Parenthesis String (678, M) ★.
  - **More interview problems:** Core: Maximum Swap (670, M) [asked at Meta, Apple].
  - Stuck? Hints for this topic (no answers): (1) Sort first, then try the simplest rule. (2) Test your rule on a small tricky example; if it breaks, it may be DP. (3) Ask: "what is the best choice right now that never hurts later?"
  - Done when: you can explain Kadane's algorithm in two sentences.
  - **Mixed review (after this topic, old + new):** Best Time to Buy and Sell Stock II (122, M), Minimum Number of Arrows to Burst Balloons (452, M), re-solve Partition Equal Subset Sum (416, M) ★, Candy (135, H), re-solve Reconstruct Itinerary (332, H) ★.

> **Quick recap before topic 42 (people often get stuck here):**
> - Redo first: Redo Last Stone Weight (1046, E) ★ (heap) and Sort Colors (75, M) (sorting).
> - Remember: Sort by start time. Compare each interval with the end of the last merged one. A min-heap of end times counts rooms.

- [ ] **42. Intervals**
  - What: problems about time ranges: sort by start, then merge or count overlaps.
  - Why: meeting-room questions are very common.
  - Real-world examples (what it is and why it helps): (1) Merging overlapping meetings in your Google Calendar. (2) Finding how many meeting rooms an office needs at the busiest time. (3) Merging booked time slots in a salon or clinic app, like the dashboards you build in Vooklu.
  - Know these first: topic 16 (sorting with a key) and topic 25 (heap). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are start and end times, meetings, overlap, merge; start by sorting by start time.
  - Learn from: NeetCode roadmap "Intervals".
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Sort and merge:** sort by start and join overlapping intervals. Learn: NeetCode's video for Merge Intervals. Practice: Merge Intervals (56, M), Insert Interval (57, M).
    2. **Removing overlaps:** sort by end and keep the ones that finish first. Learn: NeetCode's video for Non-overlapping Intervals. Practice: Non Overlapping Intervals (435, M).
    3. **Counting overlaps with a heap:** a heap of end times tells how many are open. Learn: NeetCode's video for Meeting Rooms II (free on neetcode.io). Practice: Minimum Interval to Include Each Query (1851, H).
  - LeetCode to solve: Merge Intervals (56, M) ★, Insert Interval (57, M) ★, Non-overlapping Intervals (435, M) ★. Later: Minimum Interval to Include Each Query (1851, H) ★ (needs: sorting queries + a heap). Bonus: Meeting Rooms I and II ★ (free on neetcode.io).
  - **More interview problems:** Core: Meeting Rooms III (2402, H) [asked at Google, Apple].
  - Stuck? Hints for this topic (no answers): (1) Sort by start time. (2) Compare each interval's start with the last merged end. (3) Many rooms or overlaps at once? Use a heap of end times.
  - Done when: your first move on any interval problem is "sort by start".
  - **Mixed review (after this topic, old + new):** Interval List Intersections (986, M), Remove Covered Intervals (1288, M), re-solve Task Scheduler (621, M) ★, re-solve Edit Distance (72, M) ★.

### Stage 14: Bits and maths (Month 6)

**Daily target:** 3 to 5 Easy bit problems a day (they are short), then 1 to 2 Hard revision problems a day for the rest of Month 6. DSA time: about 60 minutes.

- [ ] **43. Bit manipulation**
  - What: working on the 0s and 1s of a number with &, |, ^, <<, >>.
  - Why: short questions that show up in screens.
  - Real-world examples (what it is and why it helps): (1) File permissions in Linux (read, write, execute) are stored as bits. (2) Turning features on and off with one number of flags in games and apps.
  - Know these first: topic 3 (how numbers look in binary). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are bits, XOR, "without using + or -", single number, power of two; start by writing the numbers in binary.
  - Learn from: NeetCode roadmap "Bit Manipulation". Backup: Striver A2Z "Bit Manipulation" step.
  - Smaller chunks (use these if the full topic is too much in one go; the main resource above still covers everything):
    1. **Binary and bit operators:** &, |, ^, << and >> on small numbers. Learn: Striver A2Z, the bit manipulation introduction video. Backup: NeetCode's video for Number of 1 Bits. Practice: Number of 1 Bits (191, E).
    2. **XOR tricks:** equal numbers cancel out with XOR. Learn: NeetCode's video for Single Number. Practice: Single Number (136, E), Missing Number (268, E).
    3. **Bits with DP:** use an answer you already have for a smaller number. Learn: NeetCode's video for Counting Bits. Practice: Counting Bits (338, E).
    4. **Shifts and masks:** move bits and keep only 32 of them. Learn: NeetCode's video for Reverse Bits. Practice: Reverse Bits (190, E), Sum of Two Integers (371, M).
  - LeetCode to solve: Single Number (136, E) ★, Number of 1 Bits (191, E) ★, Counting Bits (338, E) ★, Reverse Bits (190, E) ★, Missing Number (268, E) ★, Sum of Two Integers (371, M) ★ (needs: carry with & and <<, plus a 32-bit mask in Python), Reverse Integer (7, M) ★ (needs: 32-bit number limits).
  - Stuck? Hints for this topic (no answers): (1) Write the numbers in binary on paper. (2) x ^ x = 0 and x ^ 0 = x. (3) x & (x - 1) removes the lowest 1 bit.
  - Done when: you know why x ^ x = 0 solves Single Number.
  - **Mixed review (after this topic, old + new):** Single Number II (137, M), Bitwise AND of Numbers Range (201, M), Maximum XOR of Two Numbers in an Array (421, M), re-solve Jump Game II (45, M) ★, re-solve Longest Increasing Path in a Matrix (329, H) ★.

- [ ] **44. Maths and geometry**
  - What: number and grid tricks.
  - Why: completes NeetCode 150.
  - Real-world examples (what it is and why it helps): (1) Big number maths in banking apps where numbers are too long for normal types (Multiply Strings). (2) Detecting squares from points in drawing apps and games.
  - Know these first: topic 3 and topic 8. If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are math, geometry, digits, very big numbers as strings; start with small examples to find a pattern.
  - Learn from: NeetCode roadmap "Math & Geometry".
  - LeetCode to solve: Happy Number (202, E) ★, Plus One (66, E) ★, Multiply Strings (43, M) ★, Detect Squares (2013, M) ★ (needs: a dict that counts points).
  - **More interview problems:** Optional: Count Good Numbers (1922, M) [asked at Google].
  - Stuck? Hints for this topic (no answers): (1) Try small inputs and look for a pattern. (2) Work digit by digit from the right for big numbers. (3) For points, store them in a dict keyed by (x, y).
  - Done when: all of NeetCode 150 is ticked.
  - **Mixed review (after this topic, old + new):** Final mix: First Missing Positive (41, H), Reverse Pairs (493, H), Sudoku Solver (37, H), re-solve Minimum Interval to Include Each Query (1851, H) ★, re-solve Largest Rectangle in Histogram (84, H) ★.

### Stage 15: Advanced (after Month 6, only if you aim for Google-level roles)

**Daily target:** 1 to 2 Hard problems a day, mostly on weekends.

These are less common. Learn them after NeetCode 150 is done and revised, on weekends.

> **Quick recap before topic 45 (people often get stuck here):**
> - Redo first: Redo Range Sum Query - Immutable (303, E) and Binary Tree Level Order Traversal (102, M) ★.
> - Remember: A segment tree stores the sum of a range in each node; a change updates one path from leaf to root.

- [ ] **45. Segment tree and Fenwick tree**
  - What: trees that answer "sum of a range" fast even when values change.
  - Real-world examples (what it is and why it helps): (1) A stock app answering "total sales between day 100 and day 500" while prices keep changing. (2) Game leaderboards updating scores and answering range questions fast. (3) Analytics dashboards summing values over any date range.
  - Know these first: topic 21 (trees) and topic 7 (prefix sums). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are many range queries plus updates; start by checking if a prefix sum is enough (no updates) first.
  - Learn from: CP-Algorithms (free text) "Segment Tree" page. Backup: Striver's segment tree video.
  - LeetCode to solve: Range Sum Query - Mutable (307, M), Count of Smaller Numbers After Self (315, H).
  - Stuck? Hints for this topic (no answers): (1) Each node stores the answer for a range. (2) An update changes one path from a leaf to the root. (3) Draw the tree for an array of 4 numbers.
  - Done when: you can build a segment tree for range sum.

- [ ] **46. String matching (KMP, Rabin-Karp)**
  - What: finding a word inside text faster than checking every position.
  - Real-world examples (what it is and why it helps): (1) Ctrl+F finding a word in a long document fast. (2) Plagiarism checkers finding copied text. (3) Antivirus software scanning files for known patterns.
  - Know these first: topic 5 (strings) and topic 6 (hashing). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are find a pattern inside a long text fast; start with the simple check, then the lps table.
  - Learn from: Abdul Bari's KMP video (free).
  - LeetCode to solve: Find the Index of the First Occurrence in a String (28, E), Shortest Palindrome (214, H).
  - **More interview problems:** Core: Repeated String Match (686, M) [Striver SDE].
  - Stuck? Hints for this topic (no answers): (1) Build the prefix table (lps) for the pattern first. (2) Rolling hash: update the hash when the window moves by one letter. (3) Check against the simple O(n·m) answer on small inputs.
  - Done when: you can build the KMP "lps" array by hand.

- [ ] **47. Bridges and strongly connected components**
  - What: edges whose removal breaks a graph, and groups where every node reaches every other.
  - Real-world examples (what it is and why it helps): (1) Finding a single road whose closure would cut a city in two (bridges). (2) Finding critical servers whose failure breaks the network. (3) Grouping websites that all link to each other (strongly connected components).
  - Know these first: topic 30 (DFS) and topic 32 (topological sort). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are critical edges or nodes, groups that all reach each other; start with DFS that records discovery times.
  - Learn from: Striver's Graph Series, bridges and Kosaraju videos.
  - LeetCode to solve: Critical Connections in a Network (1192, H).
  - Stuck? Hints for this topic (no answers): (1) Run DFS and record when you first reach each node. (2) Keep the lowest time each node can reach back to. (3) An edge is a bridge if the child cannot reach back above its parent.
  - Done when: you solved 1192 and can explain "low-link" values.

- [ ] **48. Advanced DP (trees, bitmask)**
  - What: DP on tree nodes, and DP where a number's bits record which items are used.
  - Real-world examples (what it is and why it helps): (1) A delivery driver visiting every stop once by the shortest route, with stops tracked as bits. (2) Planning the best way to rob houses arranged like a tree. (3) Splitting tasks between k workers so each gets the same amount.
  - Know these first: topic 40 (DP), topic 43 (bits) and topic 22 (tree recursion). If a problem in this topic confuses you, go back to these before looking at any answer.
  - How to spot and start: clues are DP on trees or with n up to about 20 items to pick; start by defining the state as a tuple or bitmask.
  - Learn from: Striver's DP Series, later videos.
  - LeetCode to solve: House Robber III (337, M), Partition to K Equal Sum Subsets (698, M), Shortest Path Visiting All Nodes (847, H).
  - Stuck? Hints for this topic (no answers): (1) Tree DP: each node returns a small tuple of answers to its parent. (2) Bitmask DP: the bits of a number say which items are used. (3) Write the state, then the transitions, then the memo.
  - Done when: you solved all three, at least one without help.

---

## Month map (45 to 60 minutes of DSA a day, about 180 days)

| Month | Topics | NeetCode 150 groups to finish | NeetCode problems |
|---|---|---|---|
| 1 | 1 to 9 (Python, Big O, arrays, strings, hashing, prefix sums, matrix, two pointers) | Arrays & Hashing (9), Two Pointers (5) | 14 |
| 2 | 10 to 18 (sliding window, stack, queue, recursion, sorting, binary search) | Sliding Window (6), Stack (7), Binary Search (7) | 20 |
| 3 | 19 to 24 (linked lists, trees) | Linked List (11), Trees (15) | 26 |
| 4 | 25 to 29 (heaps, backtracking, tries) | Heap / Priority Queue (7), Backtracking (9), Tries (3) | 19 |
| 5 | 30 to 38 (graphs, DP part 1) | Graphs (13), Advanced Graphs (6), 1-D DP (12) | 31 |
| 6 | 39 to 44 (DP part 2, greedy, intervals, bits, maths) + revision | 2-D DP (11), Greedy (8), Intervals (6), Math & Geometry (8), Bit Manipulation (7) | 40 |
| After 6 | 45 to 48 (advanced) | none | none |

Honest note: with the daily targets plus the recaps and mixed reviews, you will solve about 350 to 400 problems in 6 months. That needs 45 to 60 minutes a day; 30 minutes is not enough. Months 5 and 6 (graphs and dynamic programming) are the hardest. If you fall behind, add one extra hour on Sunday. Do not drop topics to catch up; push the month map back instead. Skip the "Later" hard problems on your first pass and come back to them in Month 6.

A few NeetCode problems sit earlier in this file than in NeetCode's own groups (for example Spiral Matrix, Rotate Image, Set Matrix Zeroes, Pow(x, n) and Best Time to Buy and Sell Stock), because they fit there better. The total is still all 150.

---

## How to not quit (your stuck plan)

You stopped DSA before because one hard topic made you skip, and skipping made the next topic harder. This plan changes what you do when you get stuck.

1. **The 20-minute rule.** Try a problem alone for 20 minutes. Then you are allowed to watch the explanation. Getting stuck is part of the method, not a sign to stop.
2. **Watch, close, rewrite.** After watching a solution, close the video and write the code yourself. Copying does not count.
3. **Re-solve on day 1, 3 and 7.** Every problem you needed help on goes on your stuck list. Solve it again from scratch the next day, 3 days later, and 7 days later. When it takes under 15 minutes, cross it off.
4. **Park, never skip.** If a whole topic still makes no sense after 2 days, check its "Know these first" line and spend one day on the topic it depends on. Then come back. If it still feels hard, park it on the stuck list, move to the next topic, and return to it every Sunday until it clicks.
5. **The bad-day minimum.** On a tired or busy day, do 10 minutes: re-solve one old Easy problem. That still counts, keeps your LeetCode streak and keeps the habit alive. Never zero days.
6. **Never miss twice.** Missing one day is fine. Missing two days in a row is how you quit before. If you missed yesterday, today is a must.
7. **AI only to explain, never to write.** You may ask AI to explain an idea after your 20 minutes. Never let it write your solution code.

### Stuck list (copy this into your notes)

| Problem (LeetCode #) | Date stuck | Re-solve day 1 | Day 3 | Day 7 | Cleared? |
|---|---|---|---|---|---|
| | | ☐ | ☐ | ☐ | ☐ |

### Mistake journal (add a line every time you get a problem wrong)

Keep this in your notes. Read it before every Sunday review and before interviews. Your own mistakes repeat, so this is the fastest way to stop them.

| Date | Problem (LeetCode #) | Topic | What tripped me up | The trick I missed |
|---|---|---|---|---|
| | | | | |

Example of a good line: "3 Jan, 739, monotonic stack, I stored values not indexes, store indexes when you need a distance."

---

## Daily LeetCode routine (45 to 60 minutes)

- **Solve at least 1 LeetCode problem every day** and submit it, so your LeetCode activity grid stays full and your streak keeps going.
- Minutes 0 to 5: re-solve one problem from your stuck list, or one problem from the current mixed review set.
- Starting a hard topic: use the first 10 to 15 minutes for its quick recap box.
- Minutes 5 to 50: today's topic. Watch the topic video if it is a new topic, then solve the stage's daily target (3 to 5 Easy, 2 to 3 Medium, or 1 to 2 Hard) from that topic's list.
- Last 5 to 10 minutes: write "the trick was ..." for each problem in your notes and tick them.
- 1-hour days: do the lower end of the daily target in 30 minutes.
- After you finish studying a topic, solve its "LeetCode to solve" list in order: Easy first, then Medium. Leave the "Later" Hard ones for your Month 6 revision.
- When you get a problem wrong or needed the answer: add one line to your mistake journal.
- From Month 3: time one problem a day (30 min Medium, 45 min Hard) and say your approach out loud. Join the weekly contest on Sundays.
- Extra: also try LeetCode's free daily question when you have time. It keeps the streak even on days you only re-solve.
- Tip: push your Python solutions to a GitHub repo too (one file per problem). It shows steady work on GitHub as well as LeetCode.

---

## Progress checklist

Tick each topic above as you finish it. Quick view:

| Stage | Topics | Done? |
|---|---|---|
| 0 Getting ready | 1 to 3 | ☐ |
| 1 Arrays, strings, hashing | 4 to 8 | ☐ |
| 2 Two pointers, sliding window | 9 to 11 | ☐ |
| 3 Stack and queue | 12 to 14 | ☐ |
| 4 Recursion and sorting | 15 to 16 | ☐ |
| 5 Binary search | 17 to 18 | ☐ |
| 6 Linked lists | 19 to 20 | ☐ |
| 7 Trees | 21 to 24 | ☐ |
| 8 Heaps | 25 to 26 | ☐ |
| 9 Backtracking | 27 to 28 | ☐ |
| 10 Tries | 29 | ☐ |
| 11 Graphs | 30 to 35 | ☐ |
| 12 Dynamic programming | 36 to 40 | ☐ |
| 13 Greedy and intervals | 41 to 42 | ☐ |
| 14 Bits and maths | 43 to 44 | ☐ |
| 15 Advanced (optional) | 45 to 48 | ☐ |

NeetCode 150 solved: ___ / 150. Core extras solved: ___ / 58. Optional extras solved: ___ / 43. Current LeetCode streak: ___ days.

---

## Sources

Problem lists:

- NeetCode 150 and Blind 75 (which problems are on each list): https://raw.githubusercontent.com/neetcode-gh/leetcode/main/.problemSiteData.json
- Grind 169, official page: https://techinterviewhandbook.org/grind75/about
- Grind 169, full list as read: https://gist.github.com/underscoDe/f129cc07dc4732cab0730f451451dea8
- Striver's SDE Sheet, official page: https://takeuforward.org/interviews/strivers-sde-sheet-top-coding-interview-problems/
- Striver's SDE Sheet, problem list as read: https://raw.githubusercontent.com/chetan6780/Striver-SDE-Sheet/master/README.md
- Striver's SDE Sheet with LeetCode links (discussion post): https://leetcode.com/discuss/study-guide/2084075/strivers-sde-sheet-list-leetcode-link

Company question frequency (all-time lists, as read Dec 2026):

- Google: https://raw.githubusercontent.com/liquidslr/interview-company-wise-problems/main/Google/5.%20All.csv
- Amazon: https://raw.githubusercontent.com/liquidslr/interview-company-wise-problems/main/Amazon/5.%20All.csv
- Meta: https://raw.githubusercontent.com/liquidslr/interview-company-wise-problems/main/Meta/5.%20All.csv
- Microsoft: https://raw.githubusercontent.com/liquidslr/interview-company-wise-problems/main/Microsoft/5.%20All.csv
- Apple: https://raw.githubusercontent.com/liquidslr/interview-company-wise-problems/main/Apple/5.%20All.csv

Problem numbers and difficulty (used to match names to LeetCode numbers):

- https://raw.githubusercontent.com/kamyu104/LeetCode-Solutions/master/README.md
- https://raw.githubusercontent.com/krishnadey30/LeetCode-Questions-CompanyWise/master/google_alltime.csv (and the same folder's amazon, facebook, microsoft, apple, bloomberg, uber and adobe files)

How to read and start a problem:

- UMPIRE method (CodePath): https://github.com/codepath/compsci_guides/wiki/UMPIRE-Interview-Strategy
- Constraints and the 10^8 steps rule: https://leetcode.com/discuss/post/7324952/understanding-time-complexity-the-108-op-qqno/

Interview trends (the "Why DSA is still worth it" numbers):

- https://leetcode.com/discuss/post/8446005/
- https://leetcode.com/discuss/post/7015792/2020-2025-company-wise-dsa-interview-top-redj/

Learning resource comparison:

- https://scrimba.com/articles/best-data-structures-and-algorithms-courses-2026/

Note: these community lists are kept by volunteers, so a few problem difficulties or company tags may be slightly out of date. LeetCode's own page for each problem is always the final word.
