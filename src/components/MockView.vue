<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import QuestionCard from './QuestionCard.vue'
import OutputFormat from './OutputFormat.vue'
import FormattedText from './FormattedText.vue'
import { mcq } from '../data/mcq.js'
import { msq } from '../data/msq.js'
import { subjective } from '../data/subjective.js'
import { recordAttempt } from '../composables/useProgress.js'
import { formatMarks, scoreQuestion } from '../composables/scoring.js'

const emit = defineEmits(['go', 'mock-active'])
const mode = ref('full') // full | quick

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function clockOf(s) {
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}
function words(text) {
  const t = (text || '').trim()
  return t ? t.split(/\s+/).length : 0
}

/* Quick mock (original 45-minute mixed set, instant feedback) */
const set = ref(null)
const results = ref({})
const secondsLeft = ref(0)
const finished = ref(false)
let timer = null
function stopTimer() { if (timer) { clearInterval(timer); timer = null } }
function startQuick() {
  set.value = [...shuffle(mcq).slice(0, 11), ...shuffle(msq).slice(0, 4)]
  results.value = {}; finished.value = false; secondsLeft.value = 45 * 60
  stopTimer()
  timer = setInterval(() => {
    secondsLeft.value = Math.max(0, secondsLeft.value - 1)
    if (secondsLeft.value <= 0) finishQuick()
  }, 1000)
}
function finishQuick() { finished.value = true; stopTimer() }
function onChecked(q, result) {
  results.value[q.id] = result
  if (Object.keys(results.value).length === set.value.length) finishQuick()
}
const answered = computed(() => Object.keys(results.value).length)
const score = computed(() => (set.value || []).reduce((s, q) => s + (results.value[q.id]?.earned || 0), 0))
const maxScore = computed(() => (set.value || []).reduce((s, q) => s + scoreQuestion(q, []).max, 0))
const clock = computed(() => clockOf(secondsLeft.value))

/* Full-length mock: 90 minutes, exam conditions, no feedback until submit */
const FULL_SECONDS = 90 * 60
const phase = ref('idle') // idle | running | review
const section = ref('objective')
const fullObjective = ref([])
const fullSubjective = ref([])
const fullAnswers = ref({})
const fullDrafts = ref({})
const rubricChecks = ref({})
const selfScores = ref({})
const fullSeconds = ref(FULL_SECONDS)
const confirmSubmit = ref(false)
const confirmAbandon = ref(false)
let fullTimer = null

const fullObjectiveMax = computed(() => fullObjective.value.reduce((s, q) => s + scoreQuestion(q, []).max, 0))
const fullSubjectiveMax = computed(() => fullSubjective.value.reduce((s, t) => s + t.marks, 0))
const fullTotalMax = computed(() => fullObjectiveMax.value + fullSubjectiveMax.value)
const fullClock = computed(() => clockOf(fullSeconds.value))
const objectiveAnswered = computed(() => fullObjective.value.filter((q) => (fullAnswers.value[q.id] || []).length).length)
const subjectiveAnswered = computed(() => fullSubjective.value.filter((t) => words(fullDrafts.value[t.id]) > 0).length)
const overLimit = computed(() => fullSubjective.value.filter((t) => words(fullDrafts.value[t.id]) > t.wordLimit))
function fullResult(q) {
  return scoreQuestion(q, fullAnswers.value[q.id] || [])
}
const objectiveScore = computed(() => fullObjective.value.reduce((s, q) => s + fullResult(q).earned, 0))
const topicBreakdown = computed(() => {
  const groups = {}
  for (const q of fullObjective.value) {
    if (!groups[q.topic]) groups[q.topic] = { topic: q.topic, total: 0, earned: 0, max: 0 }
    const r = fullResult(q)
    groups[q.topic].total++
    groups[q.topic].earned += r.earned
    groups[q.topic].max += r.max
  }
  return Object.values(groups).sort((a, b) => a.earned / a.max - b.earned / b.max || a.topic.localeCompare(b.topic))
})
const subjectiveScore = computed(() => fullSubjective.value.reduce((s, t) => s + (selfScores.value[t.id] || 0), 0))
const allSelfScored = computed(() => fullSubjective.value.every((t) => selfScores.value[t.id] != null))

function pickSubjective() {
  const pool = shuffle(subjective)
  const picked = []; const seen = new Set()
  for (const t of pool) {
    if (picked.length >= 5) break
    if (!seen.has(t.topic)) { picked.push(t); seen.add(t.topic) }
  }
  for (const t of pool) {
    if (picked.length >= 5) break
    if (!picked.includes(t)) picked.push(t)
  }
  return picked
}
function stopFullTimer() { if (fullTimer) { clearInterval(fullTimer); fullTimer = null } }
function startFull() {
  fullObjective.value = [...shuffle(mcq).slice(0, 22), ...shuffle(msq).slice(0, 8)]
  fullSubjective.value = pickSubjective()
  fullAnswers.value = {}; fullDrafts.value = {}; rubricChecks.value = {}; selfScores.value = {}
  section.value = 'objective'; confirmSubmit.value = false; confirmAbandon.value = false
  fullSeconds.value = FULL_SECONDS; phase.value = 'running'
  stopFullTimer()
  fullTimer = setInterval(() => {
    fullSeconds.value = Math.max(0, fullSeconds.value - 1)
    if (fullSeconds.value <= 0) submitFull()
  }, 1000)
}
function toggleFullAnswer(q, i) {
  if (phase.value !== 'running') return
  const cur = fullAnswers.value[q.id] || []
  fullAnswers.value[q.id] = q.kind === 'msq'
    ? (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i])
    : [i]
}
function requestSubmit() {
  const unanswered = (fullObjective.value.length - objectiveAnswered.value) +
    (fullSubjective.value.length - subjectiveAnswered.value)
  if (unanswered > 0 || overLimit.value.length) confirmSubmit.value = true
  else submitFull()
}
function submitFull() {
  if (phase.value !== 'running') return
  stopFullTimer(); confirmSubmit.value = false; phase.value = 'review'
  for (const q of fullObjective.value) recordAttempt(q, fullAnswers.value[q.id] || [])
  window.scrollTo(0, 0)
}
function abandonFull() {
  stopFullTimer(); phase.value = 'idle'; confirmAbandon.value = false; confirmSubmit.value = false
}
function toggleRubric(taskId, i) {
  const next = [...(rubricChecks.value[taskId] || [])]
  next[i] = !next[i]
  rubricChecks.value[taskId] = next
}
watch(phase, (p) => emit('mock-active', p === 'running'))
function beforeUnload(e) {
  if (phase.value === 'running') { e.preventDefault(); e.returnValue = '' }
}
window.addEventListener('beforeunload', beforeUnload)
onBeforeUnmount(() => {
  stopTimer(); stopFullTimer()
  window.removeEventListener('beforeunload', beforeUnload)
  emit('mock-active', false)
})
</script>

<template>
  <section class="card">
    <h2>Mock Tests</h2>
    <div class="btn-row left" role="tablist" aria-label="Mock type">
      <button type="button" class="btn" :class="{ secondary: mode !== 'full' }" @click="mode = 'full'">Full-length mock · 90 min</button>
      <button type="button" class="btn" :class="{ secondary: mode !== 'quick' }" @click="mode = 'quick'">Quick mock · 45 min</button>
    </div>
  </section>

  <template v-if="mode === 'full'">
    <section class="card">
      <h2>Full-Length Mock — 90 minutes, exam conditions</h2>
      <p class="muted">
        A true simulation in the May paper’s proportions: <strong>22 MCQ (1 mark each) + 8 MSQ
        (2 marks each) + 5 subjective tasks</strong> sampled across types
        <template v-if="phase !== 'idle'">— this set totals <strong>{{ fullTotalMax }} marks</strong>
        ({{ fullObjectiveMax }} objective + {{ fullSubjectiveMax }} subjective)</template>
        <template v-else>(about 60 marks in total, stated exactly when your set is drawn)</template>.
        One 90:00 countdown for everything. <strong>No feedback, explanations or model answers
        until you submit</strong> or time expires — exactly like the real paper. You may change any
        answer before submitting, and move freely between the Objective and Subjective sections.
        <strong>MSQ strategy:</strong> pick only options you’re sure of — one wrong option zeroes
        the question, while missing a correct one only loses its share (partial marks).
      </p>

      <div v-if="phase === 'idle'" class="btn-row left">
        <button type="button" class="btn" @click="startFull">Start full mock (90:00) →</button>
      </div>

      <template v-else-if="phase === 'running'">
        <div class="mock-bar">
          <span class="timer" :class="{ low: fullSeconds < 600 }" role="timer" aria-label="Time remaining">{{ fullClock }}</span>
          <span><strong>Objective {{ objectiveAnswered }} / {{ fullObjective.length }}</strong>
            · <strong>Subjective {{ subjectiveAnswered }} / {{ fullSubjective.length }}</strong> answered</span>
          <span class="btn-row left">
            <button type="button" class="btn" @click="requestSubmit">Submit mock</button>
            <button type="button" class="btn danger" @click="confirmAbandon = true">Abandon</button>
          </span>
        </div>
        <div v-if="confirmSubmit" class="callout" role="alert">
          <strong>Submit now?</strong>
          <template v-if="objectiveAnswered < fullObjective.length || subjectiveAnswered < fullSubjective.length">
            You still have unanswered questions (objective {{ fullObjective.length - objectiveAnswered }},
            subjective {{ fullSubjective.length - subjectiveAnswered }}).
          </template>
          <template v-if="overLimit.length">{{ overLimit.length }} subjective answer(s) are over the word limit.</template>
          Once submitted, answers are locked and explanations are revealed.
          <div class="btn-row left" style="margin-top: 0.6rem">
            <button type="button" class="btn" @click="submitFull">Yes, submit</button>
            <button type="button" class="btn secondary" @click="confirmSubmit = false">Keep working</button>
          </div>
        </div>
        <div v-if="confirmAbandon" class="callout" role="alert">
          <strong>Abandon this mock?</strong> Your answers in this attempt will be discarded and nothing will be scored.
          <div class="btn-row left" style="margin-top: 0.6rem">
            <button type="button" class="btn danger" @click="abandonFull">Yes, abandon</button>
            <button type="button" class="btn secondary" @click="confirmAbandon = false">Keep working</button>
          </div>
        </div>
        <div class="btn-row left" style="margin-top: 1rem" role="tablist" aria-label="Mock sections">
          <button type="button" class="btn" :class="{ secondary: section !== 'objective' }" @click="section = 'objective'">
            Objective ({{ objectiveAnswered }}/{{ fullObjective.length }})
          </button>
          <button type="button" class="btn" :class="{ secondary: section !== 'subjective' }" @click="section = 'subjective'">
            Subjective ({{ subjectiveAnswered }}/{{ fullSubjective.length }})
          </button>
        </div>
      </template>

      <template v-else>
        <p class="lead">
          <strong>Objective score: {{ formatMarks(objectiveScore) }} / {{ fullObjectiveMax }}</strong>
          · Subjective self-score: {{ subjectiveScore }} / {{ fullSubjectiveMax }}
          <template v-if="!allSelfScored"> (self-score every task below to finalise)</template>
        </p>
        <p class="lead">
          <strong>Final total: {{ formatMarks(objectiveScore + subjectiveScore) }} / {{ fullTotalMax }}</strong>
          <span class="muted"> · time used {{ clockOf(FULL_SECONDS - fullSeconds) }} of 90:00</span>
        </p>
        <h3>Per-topic breakdown (objective)</h3>
        <table>
          <thead><tr><th>Topic</th><th>Marks</th><th>Accuracy</th></tr></thead>
          <tbody>
            <tr v-for="g in topicBreakdown" :key="g.topic">
              <td>{{ g.topic }}</td>
              <td>{{ formatMarks(g.earned) }} / {{ g.max }}</td>
              <td><span class="badge" :class="g.earned / g.max < 0.5 ? 'high' : g.earned / g.max < 0.7 ? 'medium' : 'low'">{{ Math.round((g.earned / g.max) * 100) }}%</span></td>
            </tr>
          </tbody>
        </table>
        <p class="muted small">
          Objective results have been added to your tracker and mistake notebook. Review every
          question below — name the trap that caught you — then self-score the subjective tasks
          honestly against their rubrics.
        </p>
        <div class="btn-row left">
          <button type="button" class="btn" @click="startFull">New full mock set</button>
          <button type="button" class="btn secondary" @click="emit('go', 'tracker')">Open tracker</button>
        </div>
      </template>
    </section>

    <template v-if="phase === 'running' && section === 'objective'">
      <section v-for="(q, i) in fullObjective" :key="q.id" class="card">
        <div class="meta">
          <span class="badge">{{ q.kind === 'msq' ? 'MSQ' : 'MCQ' }} {{ i + 1 }} · {{ q.topic }}</span>
          <span class="badge">{{ q.kind === 'msq' ? '2 marks · select all valid · partial marks for correct-only picks' : '1 mark' }}</span>
          <span v-if="(fullAnswers[q.id] || []).length" class="badge done">✓ Answered</span>
        </div>
        <fieldset>
          <legend>{{ q.scenario }}</legend>
          <label v-for="(opt, oi) in q.options" :key="oi" class="option"
            :class="{ selected: (fullAnswers[q.id] || []).includes(oi) }">
            <input :type="q.kind === 'msq' ? 'checkbox' : 'radio'" :name="'full-' + q.id"
              :checked="(fullAnswers[q.id] || []).includes(oi)" @change="toggleFullAnswer(q, oi)" />
            <span class="opt-text">{{ opt }}</span>
          </label>
        </fieldset>
      </section>
      <section class="card">
        <div class="btn-row left">
          <button type="button" class="btn" @click="section = 'subjective'">Go to Subjective section →</button>
        </div>
      </section>
    </template>

    <template v-if="phase === 'running' && section === 'subjective'">
      <section class="card">
        <div class="callout" style="margin: 0">
          <strong>Subjective answers are graded by AI agents against a rubric</strong> — not by a
          human examiner. Write each marking point explicitly: decision in the first line,
          keywords from the question, numbered points, numbers with units, explicit exclusions
          (“I would NOT…”). Implied points earn nothing. Follow each task’s stated
          <strong>Required output format</strong> exactly — exact keys, labels, columns and
          order, no extra sections — because the grader checks format as well as content.
        </div>
      </section>
      <section v-for="(t, i) in fullSubjective" :key="t.id" class="card">
        <div class="meta">
          <span class="badge">Subjective {{ i + 1 }} · {{ t.topic }}</span>
          <span class="badge">{{ t.marks }} marks</span>
          <span class="badge">≤ {{ t.wordLimit }} words</span>
        </div>
        <h3>{{ t.title }}</h3>
        <p class="prompt-text">{{ t.prompt }}</p>
        <OutputFormat :format="t.outputFormat" />
        <label :for="'full-ans-' + t.id"><strong>Your answer</strong></label>
        <textarea :id="'full-ans-' + t.id" class="answer" v-model="fullDrafts[t.id]"
          placeholder="Write in the required output format above — exact labels/keys, in order…"></textarea>
        <div class="word-count" :class="{ over: words(fullDrafts[t.id]) > t.wordLimit }">
          {{ words(fullDrafts[t.id]) }} / {{ t.wordLimit }} words
          <template v-if="words(fullDrafts[t.id]) > t.wordLimit"> — over the limit; cut before submitting.</template>
        </div>
      </section>
      <section class="card">
        <div class="btn-row left">
          <button type="button" class="btn secondary" @click="section = 'objective'">← Back to Objective</button>
          <button type="button" class="btn" @click="requestSubmit">Submit mock</button>
        </div>
      </section>
    </template>

    <template v-if="phase === 'review'">
      <section class="card"><h3>Objective review — every question, with explanations</h3></section>
      <QuestionCard v-for="(q, i) in fullObjective" :key="'review-' + q.id"
        :question="q" :index="i" hide-prior restore locked />
      <section class="card">
        <h3>Subjective review — model answers &amp; honest self-scoring</h3>
        <p class="muted">
          Tick each rubric point your answer genuinely earned, then give yourself a score. It adds
          into your final total above — inflating it only cheats your revision plan.
        </p>
      </section>
      <section v-for="(t, i) in fullSubjective" :key="'review-' + t.id" class="card">
        <div class="meta">
          <span class="badge">Subjective {{ i + 1 }} · {{ t.topic }}</span>
          <span class="badge">{{ t.marks }} marks</span>
          <span class="badge">≤ {{ t.wordLimit }} words · you wrote {{ words(fullDrafts[t.id]) }}</span>
        </div>
        <h3>{{ t.title }}</h3>
        <p class="prompt-text">{{ t.prompt }}</p>
        <OutputFormat :format="t.outputFormat" />
        <h3>Your answer</h3>
        <div class="model-answer">{{ fullDrafts[t.id] || '(left blank)' }}</div>
        <h3>Model answer</h3>
        <div class="model-answer"><FormattedText :text="t.modelAnswer" /></div>
        <div v-if="t.examinerNote" class="deep"><strong>What the AI grader checks.</strong> {{ t.examinerNote }}</div>
        <h3>Rubric — tick what you honestly earned</h3>
        <label v-for="(r, ri) in t.rubric" :key="ri" class="option">
          <input type="checkbox" :checked="!!(rubricChecks[t.id] || [])[ri]" @change="toggleRubric(t.id, ri)" />
          <span class="opt-text">{{ r }}</span>
        </label>
        <div class="score-row">
          <strong>Your score:</strong>
          <button v-for="s in t.marks + 1" :key="s" type="button" class="score-btn"
            :aria-pressed="selfScores[t.id] === s - 1" @click="selfScores[t.id] = s - 1">{{ s - 1 }}</button>
          <span class="muted small">out of {{ t.marks }}</span>
        </div>
      </section>
    </template>
  </template>

  <template v-else>
    <section class="card">
      <h2>Timed Mixed Mock (quick)</h2>
      <p class="muted">
        11 MCQ (1 mark each) + 4 MSQ (2 marks each) = 19 marks in 45 minutes, sampled fresh each
        time in roughly the May proportions, with instant feedback as you check each answer.
        Afterwards, write two subjective answers under their word limits — that mirrors the other
        half of the real paper. Mock answers also update your overall progress, so your home-page
        bars stay honest. <strong>MSQ strategy:</strong> pick only options you’re sure of — one
        wrong option zeroes the question, while missing a correct one only loses its share
        (partial marks).
      </p>
      <div v-if="!set" class="btn-row left">
        <button type="button" class="btn" @click="startQuick">Start mock (45:00) →</button>
      </div>
      <div v-else-if="!finished" class="mock-bar">
        <span class="timer" :class="{ low: secondsLeft < 300 }" role="timer" aria-label="Time remaining">{{ clock }}</span>
        <span><strong>{{ answered }} / {{ set.length }} answered</strong></span>
        <button type="button" class="btn secondary" @click="finishQuick">Finish mock</button>
      </div>
      <div v-else>
        <p class="lead"><strong>Mock score: {{ formatMarks(score) }} / {{ maxScore }}</strong> ({{ answered }} of {{ set.length }} answered)</p>
        <p class="muted">
          Review the explanations below for anything you missed — name the trap that caught you —
          then complete two subjective tasks under word limits. That is the other half of the real paper.
        </p>
        <div class="btn-row left">
          <button type="button" class="btn" @click="startQuick">New mock set</button>
          <button type="button" class="btn secondary" @click="emit('go', 'subjective')">Go to subjective practice</button>
        </div>
      </div>
    </section>
    <template v-if="set">
      <QuestionCard v-for="(q, i) in set" :key="q.id + '-' + i"
        :question="q" :index="i" hide-prior :restore="finished" @checked="onChecked" />
    </template>
  </template>
</template>
