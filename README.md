# TDS Forge — Specify. Verify. Score.

A Vue 3 + Vite study app for the **Tools in Data Science (SE2002)** end-term exam on
**10 January 2027** (Sep 2026 term, IIT Madras BS).

Inside: 13 revision notes and practice at three levels for every question type —
**Normal practice** (56 MCQ, 24 MSQ, 20 subjective tasks in Set 1 + Set 2, including paired
audit and flawed-advice sequences), **Exam level** at May 2026 difficulty with close,
confusable options (30 MCQ, 16 MSQ, 10 subjective), and **Harder than exam** (20 MCQ,
12 MSQ, 6 subjective). Open MCQ, MSQ or Subjective and pick a level from the section
cards; each level keeps its own filters, bookmarks and progress. Model answers and
self-grading rubrics included, plus a **90-minute, 80-mark paper-pattern mock** drawn
from the Exam tier under exam conditions (22 MCQ + 8 MSQ + the 9 May subjective types
in May order, no feedback until you submit) whose subjective answers can be graded by
**Gemini** when you run the site locally with your own API key (see below), the
original 45-minute quick mock. MSQ scoring follows the
institute partial-marking rule everywhere (practice, both mocks, tracker): a correct-only
subset earns proportional partial marks, any wrong option selected earns zero, a **weak-topic tracker and
mistake notebook** with bookmarks, a printable **one-page cheat sheet**, and **flashcards**
generated from the notes' recall checks. Everything is predicted from the May 2026 paper
pattern and the Sep 2026 course content. The site opens in **light mode by default** on every
first visit, whatever your device setting; use the **☾ Dark** toggle in the header for dark
mode. Progress, bookmarks, flashcard grades and your explicit light/dark choice save
automatically in your browser (localStorage). No external fonts, CDNs
or images are loaded at runtime; the only network call the app ever makes is the
optional local Gemini grading described below.

Made by [Sarang](https://hi-sarang.vercel.app/).

## Run it locally

You need **Node.js 18 or newer** (check with `node -v`). Then:

```bash
unzip tds-forge-vue.zip
cd tds-forge
npm install
npm run dev
```

Open the localhost URL that Vite prints (usually http://localhost:5173).

## AI grading of the paper-pattern mock (Gemini, local only)

After you submit the 90-minute paper-pattern mock, **Grade subjective with Gemini**
sends each of the 9 subjective tasks — question, required output format, rubric,
model answer and your answer — to Gemini, one API call per task, and shows a strict
rubric-by-rubric grade (marks per point, evidence quotes, missed points, feedback)
that feeds your final total out of 80. Blank answers score 0 without a call.
Self-scoring against the rubrics stays available as the fallback.

This works **only when you run the site locally** (`npm run dev`, or `npm run build`
+ `npm run preview`), because the API key must never reach the browser:

1. Get a key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Copy the example env file and paste your key into the copy:

   ```bash
   cp .env.example .env
   # edit .env so the first line reads:  GEMINI_API_KEY=<your key>
   ```

3. Restart `npm run dev` (the key is read at server start), do the mock, submit,
   and click **Grade subjective with Gemini**.

Security rules — please keep all of them:

- **Never commit `.env`.** It is listed in `.gitignore`; `.env.example` (placeholder
  only) is the file that goes to git. Check `git status` before committing.
- **Never rename the variable to `VITE_GEMINI_API_KEY`** or otherwise expose it to
  client code: Vite bakes every `VITE_*` variable into the public JavaScript bundle,
  which would leak your key to anyone who opens the site. The key is read only by
  the local Node server (`vite.config.js` + `server/grade-subjective.mjs`), which
  calls Gemini server-side; the browser only talks to the same-origin
  `/api/grade-subjective` endpoint and never sees the key.
- **Never deploy or share a build expecting AI grading to work there.** The hosted /
  static site has no grading endpoint, so it shows “AI grading runs only locally…”
  and falls back to self-scoring — by design. Do not put your key in any hosting
  dashboard for this site either; there is no server side to hold it safely.
- Don't expose the dev server to your network (`--host`) while your key is set:
  the grading endpoint only accepts loopback, same-origin requests, but the safe
  habit is to keep it on localhost.
- Optional: set `GEMINI_MODEL=` in `.env` to override the default grading model
  (`gemini-2.5-flash`). Restart the dev server after changing `.env`.

Your answers are sent only to Google's Gemini API (via your local server) when you
click the grade button, and the returned grades are saved in your browser's
localStorage so re-submitting the same answers restores them. Nothing else leaves
your computer. `npm test` runs the grading-endpoint tests with a mocked Gemini —
no real key needed.

## Production build

```bash
npm run build     # outputs dist/
npm run preview   # serves the production build locally
```

## Project structure

```
tds-forge/
├── index.html                  # Vite entry page
├── package.json
├── vite.config.js              # Vue + local-only Gemini grading endpoint
├── .env.example                # copy to .env, paste your key (never commit .env)
├── server/
│   └── grade-subjective.mjs    # Node-only grading handler (key never in browser)
├── tests/
│   └── grade-subjective.test.mjs  # mocked-Gemini handler tests (npm test)
└── src/
    ├── main.js                 # createApp entry
    ├── App.vue                 # view switching + theme + leave-mock guard
    ├── assets/main.css         # design system (light + dark, print sheet)
    ├── components/
    │   ├── AppHeader.vue       # logo, pill nav, dark-mode toggle
    │   ├── HeroSection.vue     # hero with floating cards
    │   ├── HomeView.vue        # overview, priorities, day plan
    │   ├── ProgressSummary.vue # progress bars + reset
    │   ├── NotesView.vue
    │   ├── BankView.vue        # shared MCQ/MSQ bank with filters (incl. Bookmarked)
    │   ├── McqView.vue / MsqView.vue
    │   ├── QuestionCard.vue    # one question, checking, explanations, bookmark
    │   ├── SubjectiveView.vue  # Set 1/Set 2 filter, drafts, word count, self-score
    │   ├── MockView.vue        # 90-min full mock + 45-min quick mock
    │   ├── TrackerView.vue     # per-topic/week accuracy, mistakes, bookmarks
    │   ├── CheatSheetView.vue  # printable one-page cheat sheet
    │   └── FlashcardsView.vue  # recall-check flashcards, know/don't-know
    ├── composables/
    │   ├── useProgress.js      # progress + theme store (localStorage)
│   └── scoring.js          # shared MCQ/MSQ scoring (MSQ partial marking)
    └── data/
        ├── notes.js            # 13 notes
        ├── mcq.js              # MCQ 1–40
        ├── mcq-extra.js        # MCQ 41–56 (thin-coverage topics)
        ├── msq.js              # MSQ 1–16
        ├── msq-extra.js        # MSQ 17–24 (thin-coverage topics)
        ├── subjective.js       # subjective Set 1 (10 tasks)
        └── subjective-extra.js # subjective Set 2 (10 tasks)
```

## Sources

Predictions are based on the May 2026 end-term paper structure, the
[Sep 2026 course content](https://github.com/sanand0/tools-in-data-science-public/tree/main/2026-09),
and the themes on [Prof. Anand's Talks page](https://talks.s-anand.net/).
All notes and questions are original practice material — predictions, not the actual paper.
