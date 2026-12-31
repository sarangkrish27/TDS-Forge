# TDS Forge — Specify. Verify. Score.

A Vue 3 + Vite study app for the **Tools in Data Science (SE2002)** end-term exam on
**10 January 2027** (Sep 2026 term, IIT Madras BS).

Inside: 13 revision notes, 40 MCQ, 16 MSQ, 10 subjective tasks with model answers and
self-grading rubrics, and a 45-minute timed mock — predicted from the May 2026 paper
pattern and the Sep 2026 course content. Progress and your light/dark choice save
automatically in your browser (localStorage). No external fonts, CDNs or images are
loaded at runtime, so it works offline after install.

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
    ├── App.vue                 # view switching + theme
    ├── assets/main.css         # design system (light + dark)
    ├── components/
    │   ├── AppHeader.vue       # logo, pill nav, dark-mode toggle
    │   ├── HeroSection.vue     # hero with floating cards
    │   ├── HomeView.vue        # overview, priorities, day plan
    │   ├── ProgressSummary.vue # progress bars + reset
    │   ├── NotesView.vue
    │   ├── BankView.vue        # shared MCQ/MSQ bank with filters
    │   ├── McqView.vue / MsqView.vue
    │   ├── QuestionCard.vue    # one question, checking, explanations
    │   ├── SubjectiveView.vue  # drafts, word count, model answers, self-score
    │   └── MockView.vue        # timed mixed mock
    ├── composables/
    │   └── useProgress.js      # progress + theme store (localStorage)
    └── data/
        ├── notes.js            # 13 notes
        ├── mcq.js              # 40 MCQ
        ├── msq.js              # 16 MSQ
        └── subjective.js       # 10 subjective tasks
```

## Sources

Predictions are based on the May 2026 end-term paper structure, the
[Sep 2026 course content](https://github.com/sanand0/tools-in-data-science-public/tree/main/2026-09),
and the themes on [Prof. Anand's Talks page](https://talks.s-anand.net/).
All notes and questions are original practice material — predictions, not the actual paper.
