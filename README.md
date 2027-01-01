# TDS Forge — Specify. Verify. Score.

A Vue 3 + Vite study app for the **Tools in Data Science (SE2002)** end-term exam on
**10 January 2027** (Sep 2026 term, IIT Madras BS).

Inside: 13 revision notes, **56 MCQ**, **24 MSQ**, **20 subjective tasks** (Set 1 + Set 2,
including paired audit and flawed-advice sequences) with model answers and self-grading
rubrics, a **90-minute full-length mock** under exam conditions (22 MCQ + 8 MSQ + 5 subjective,
no feedback until you submit), the original 45-minute quick mock, a **weak-topic tracker and
mistake notebook** with bookmarks, a printable **one-page cheat sheet**, and **flashcards**
generated from the notes' recall checks. Everything is predicted from the May 2026 paper
pattern and the Sep 2026 course content. The site opens in **light mode by default** on every
first visit, whatever your device setting; use the **☾ Dark** toggle in the header for dark
mode. Progress, bookmarks, flashcard grades and your explicit light/dark choice save
automatically in your browser (localStorage). No external fonts, CDNs
or images are loaded at runtime, so it works offline after install.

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
├── vite.config.js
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
    │   └── useProgress.js      # progress + theme store (localStorage)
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
