<script setup>
import HeroSection from './HeroSection.vue'
import ProgressSummary from './ProgressSummary.vue'

const emit = defineEmits(['go'])

const priorities = [
  ['High', 'Web security — OWASP, IDOR, XSS, SQL injection, SSRF, JWT (Week 7); AI & agent security — prompt injection, lethal trifecta, tool security (Week 8); agents, tools & control (Week 5); trustworthy RAG (Week 4); prompt/context & structured output (Week 3); reliability & observability (Week 2); metrics & statistics traps; audit & verification mindset; short-answer technique.',
   'Weeks 7–8 are new in your term (May had scraping/CI-CD/MLOps instead), and the May paper concentrated its marks on security, agent traces, metrics and audit judgment. These are the topics most likely to be sampled, so they deserve the largest share of your remaining days.'],
  ['Medium', 'Delegation, loops & swarms (Week 6); APIs, auth & deployment (Weeks 1–2); LLM/agent costs (Week 3).',
   'Week 6 is new but tests management judgment more than trick details; the Week 2 basics recur every term; and costs are a favourite calculation trap, because a tiny per-request price quietly becomes a huge monthly bill.'],
  ['Low', 'Dev-tooling details (editor setup, LaTeX, package-manager commands); local-LLM internals; embedding/chunking internals.',
   'Most content pages were not tested at all in May, so skim these only to know what problem each tool solves. May-only topics (scraping/OSINT, Terraform, MLflow/fine-tuning) are deliberately excluded here, because your term replaced them.'],
]
const plan = [
  ['Days 1–2', 'Notes: Web security + AI & agent security. Then every MCQ/MSQ tagged Week 7–8, reading the full explanation even when you answer correctly.'],
  ['Days 3–4', 'Notes: Agents & control, RAG, Prompt/context. Subjective tasks 1, 4, 7 and 10 (prompt, rubric, trace, eval design), written under their word limits.'],
  ['Day 5', 'Notes: Reliability, APIs/auth/deployment, Costs. MCQ/MSQ from Weeks 2–3. Subjective task 2 (context cards).'],
  ['Day 6', 'Notes: Metrics traps + Audit mindset + Exam technique. Subjective tasks 3, 5 and 6 (stakeholders, audit budget, one-edit fix).'],
  ['Day 7', 'Notes: Delegation/loops/swarms; skim Dev tooling. Finish Normal practice, then start Exam level MCQ/MSQ where options get close. Subjective tasks 8 and 9.'],
  ['Day 8', 'Paper-pattern mock: 80 marks in 90 minutes (22 MCQ + 8 MSQ + 9 subjective, Exam tier), no feedback until you submit. Then review every explanation and name the trap that caught you.'],
  ['Day 9', 'Open the Tracker: redo your mistake notebook and weakest topics first, then a Harder-than-exam set if Exam level feels comfortable. Flashcards, then the cheat sheet.'],
  ['Day 10 — 9 Jan', 'Light revision only: flashcards, the one-page cheat sheet, and model answers. Sleep early. In the exam, commit to your answer before doubting it.'],
]
const mindset = [
  ['Specify clearly, verify systematically.', 'That is the core professional skill the course is teaching, and it is exactly what the paper rewards.'],
  ['“Can’t” beats “please don’t”.', 'Enforce rules in code and tools; do not rely on asking a model nicely and hoping it complies.'],
  ['Verification is a budget.', 'Spend your checks where probability × impact is highest, not evenly everywhere.'],
  ['Context over clever prompts.', 'The right facts, examples and constraints beat prompt tricks every time.'],
  ['Traces and logs are evidence.', 'Decide from records of what actually happened, not from fluent narration about it.'],
  ['Calibrate confidence.', 'State what you know, what you don’t, and what would change your mind.'],
  ['Metrics can measure the wrong thing.', 'Pair every metric with a guardrail, because people optimise whatever is measured (Goodhart’s law).'],
]
</script>

<template>
  <HeroSection @go="emit('go', $event)" />
  <ProgressSummary @go="emit('go', $event)" />

  <section class="card">
    <h2>How the paper is structured (May 2026 pattern)</h2>
    <p>
      Questions Q2–Q40, 80 marks in total. The short-answer section alone carried more than half
      the paper — which is why TDS Forge gives subjective practice equal weight to MCQ and MSQ,
      instead of letting you hide in multiple choice. Subjective answers are graded by AI agents
      against a rubric, not by a human examiner, so every marking point must be written
      explicitly: decision first, numbered points, numbers with units, stated exclusions.
    </p>
    <div class="split" role="img" aria-label="Marks split: MCQ 22 marks, MSQ 17 marks, subjective 41 marks">
      <div class="s-mcq">MCQ · 22</div>
      <div class="s-msq">MSQ · 17</div>
      <div class="s-sub">Subjective · 41 (51%)</div>
    </div>
    <table>
      <thead><tr><th>Section</th><th>Questions (May)</th><th>Marks</th><th>What it really tests</th></tr></thead>
      <tbody>
        <tr><td>MCQ</td><td>Q2–Q23 (22 questions)</td><td>22</td><td>One best decision in a new scenario; the distractors are plausible wrong actions, not silly ones.</td></tr>
        <tr><td>MSQ</td><td>Q24–Q31 (8 questions)</td><td>17</td><td>Selecting <em>all</em> valid statements (5, 6 or 8 options; one question worth 3 marks) — a correct-only subset earns partial marks, but one wrong option zeroes the question.</td></tr>
        <tr><td>Short answer</td><td>Q32–Q40 (9 questions)</td><td>41</td><td>Judgment under constraints: write a prompt, pick context, ask stakeholders, design a rubric, audit by probability × impact. AI-graded against a rubric — implied points earn nothing.</td></tr>
      </tbody>
    </table>
    <div class="callout">
      <strong>Prediction, not a guarantee.</strong> Your term’s Weeks 6–8 (agentic organisation, web
      security, AI security) replace May’s scraping, CI/CD/Terraform and MLOps/fine-tuning. Expect
      your Weeks 6–8 to be sampled instead — this site is weighted accordingly.
    </div>
  </section>

  <div class="grid2">
    <section class="card">
      <h2>Predicted topic priorities</h2>
      <table>
        <thead><tr><th>Priority</th><th>Topics &amp; reasoning</th></tr></thead>
        <tbody>
          <tr v-for="p in priorities" :key="p[0]">
            <td><span class="badge" :class="p[0].toLowerCase()">{{ p[0] }}</span></td>
            <td><p>{{ p[1] }}</p><p class="muted small">{{ p[2] }}</p></td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="card">
      <h2>The professor’s mindset</h2>
      <p class="muted">The same ideas recur across the course talks — and they are exactly what the May paper rewarded.</p>
      <ul class="tight">
        <li v-for="m in mindset" :key="m[0]"><strong>{{ m[0] }}</strong> {{ m[1] }}</li>
      </ul>
    </section>
  </div>

  <section class="card">
    <h2>Suggested day-by-day plan</h2>
    <p class="muted">Ten days, weighted toward the High-priority topics first, with the mock saved for when the notes have had a chance to settle.</p>
    <table>
      <thead><tr><th>When</th><th>Focus</th></tr></thead>
      <tbody>
        <tr v-for="p in plan" :key="p[0]"><td><strong>{{ p[0] }}</strong></td><td>{{ p[1] }}</td></tr>
      </tbody>
    </table>
  </section>
</template>
