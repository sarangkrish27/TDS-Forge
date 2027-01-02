<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import QuestionCard from './QuestionCard.vue'
import OutputFormat from './OutputFormat.vue'
import FormattedText from './FormattedText.vue'
import { mcq } from '../data/mcq.js'
import { msq } from '../data/msq.js'
import { mcqExam } from '../data/mcq-exam.js'
import { msqExam } from '../data/msq-exam.js'
import { subjectiveExam } from '../data/subjective-exam.js'
import { validateExactCount } from '../composables/validation.js'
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

/* Paper-pattern mock: 90 minutes, 80 marks, May shape, Exam tier, no feedback until submit */
const FULL_SECONDS = 90 * 60
const phase = ref('idle') // idle | running | review
const section = ref('objective')
const fullObjective = ref([])
const fullSubjective = ref([])
const fullAnswers = ref({})
const fullDrafts = ref({})
const rubricChecks = ref({})
const selfScores = ref({})
/* Gemini AI grading of subjective answers (local dev/preview server only).
   The browser sends each task + answer to the same-origin local endpoint
   with no key; the key stays in .env on the student's computer. On the
   hosted/static build there is no endpoint, so grading reports unavailable
   and rubric self-scoring remains the fallback. */
const aiGrades = ref({})
const aiStatus = ref({}) // taskId -> 'grading' | 'done' | 'error'
const aiErrors = ref({})
const aiUnavailable = ref('')
const aiGrading = ref(false)
let aiController = null
const AI_GRADES_KEY = 'tds-forge-ai-grades-v1'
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
const unansweredMcq = computed(() => fullObjective.value.filter((q) => q.kind === 'mcq' && !(fullAnswers.value[q.id] || []).length))
const countViolations = computed(() =>
  fullSubjective.value
    .map((t) => ({ task: t, warning: validateExactCount(t, fullDrafts.value[t.id]) }))
    .filter((x) => x.warning),
)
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
const typeBreakdown = computed(() => {
  const rows = [
    { label: 'MCQ (22 × 1)', earned: 0, max: 0 },
    { label: 'MSQ (7 × 2 + 1 × 3)', earned: 0, max: 0 },
    { label: 'Subjective (9 May types)', earned: subjectiveScore.value, max: fullSubjectiveMax.value },
  ]
  for (const q of fullObjective.value) {
    const r = fullResult(q)
    const row = q.kind === 'msq' ? rows[1] : rows[0]
    row.earned += r.earned; row.max += r.max
  }
  return rows
})
// AI grades take precedence; self-scores fill only tasks Gemini has not
// graded (hosted build, grading failure, or not yet graded).
const subjectiveScore = computed(() =>
  fullSubjective.value.reduce(
    (s, t) => s + (aiGrades.value[t.id]?.score ?? selfScores.value[t.id] ?? 0),
    0,
  ),
)
const aiGradedCount = computed(() => fullSubjective.value.filter((t) => aiGrades.value[t.id]).length)
const allSubjectiveScored = computed(() =>
  fullSubjective.value.every((t) => aiGrades.value[t.id] || selfScores.value[t.id] != null),
)
const aiPendingTasks = computed(() => {
  const pending = fullSubjective.value.filter((t) => !aiGrades.value[t.id])
  return pending.length ? pending : fullSubjective.value // all graded -> re-grade all
})
const aiPendingCalls = computed(() =>
  aiPendingTasks.value.filter((t) => words(fullDrafts.value[t.id]) > 0).length,
)

// The nine May subjective types in May order (delegation brief is
// practice-only). Audit→choose-3 and one-edit→valid-statements are adjacent
// pairs on the same scenario/data, as in May Q36→Q37 and Q38→Q39.
function pickSubjective() {
  return subjectiveExam.filter((t) => !t.practiceOnly).sort((a, b) => a.examOrder - b.examOrder)
}
function pickMsq() {
  const designated = msqExam.find((q) => q.marks === 3) // 8 options, 3 marks
  const rest = shuffle(msqExam.filter((q) => q.marks !== 3)).slice(0, 7)
  return shuffle([...rest, designated])
}
function stopFullTimer() { if (fullTimer) { clearInterval(fullTimer); fullTimer = null } }
function resetAiGrading() {
  if (aiController) aiController.abort()
  aiController = null
  aiGrades.value = {}; aiStatus.value = {}; aiErrors.value = {}
  aiUnavailable.value = ''; aiGrading.value = false
}
function answerHash(text) {
  let h = 5381
  const s = text || ''
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0
  return h.toString(36) + ':' + s.length
}
function persistAiGrade(task, grade) {
  try {
    const stored = JSON.parse(window.localStorage.getItem(AI_GRADES_KEY) || '{}')
    stored[task.id] = { hash: answerHash(fullDrafts.value[task.id]), grade, gradedAt: Date.now() }
    window.localStorage.setItem(AI_GRADES_KEY, JSON.stringify(stored))
  } catch (e) { /* storage unavailable — grades live in memory */ }
}
function restoreAiGrades() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(AI_GRADES_KEY) || '{}')
    for (const t of fullSubjective.value) {
      const entry = stored[t.id]
      // Only restore a grade for the exact same answer text, never a stale one.
      if (entry?.grade && entry.hash === answerHash(fullDrafts.value[t.id])) {
        aiGrades.value[t.id] = entry.grade
        aiStatus.value[t.id] = 'done'
      }
    }
  } catch (e) { /* ignore corrupt storage */ }
}
function blankGrade(task) {
  const rubric = task.rubric.map((line) => {
    const m = String(line).match(/^(.*?)\s*[—–-]\s*(\d+(?:\.\d+)?)\s*marks?\.?\s*$/i)
    return {
      point: m ? m[1].trim() : line,
      awarded: 0,
      max: m ? Number(m[2]) : 0,
      evidence: 'not stated',
      reason: 'Left blank.',
    }
  })
  return {
    score: 0,
    maxScore: task.marks,
    rubric,
    formatCompliant: false,
    feedback: 'Left blank — no marks. In the exam, even a partial attempt in the required format can earn rubric points.',
    missedPoints: rubric.map((r) => r.point),
  }
}
// Returns 'done' | 'unavailable' | 'error' | 'cancelled'.
async function gradeOneWithGemini(task, signal) {
  if (words(fullDrafts.value[task.id]) === 0) {
    aiGrades.value[task.id] = blankGrade(task)
    aiStatus.value[task.id] = 'done'
    delete aiErrors.value[task.id]
    persistAiGrade(task, aiGrades.value[task.id])
    return 'done'
  }
  aiStatus.value[task.id] = 'grading'
  delete aiErrors.value[task.id]
  let response
  try {
    response = await fetch('/api/grade-subjective', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        task: {
          id: task.id,
          title: task.title,
          topic: task.topic,
          prompt: task.prompt,
          outputFormat: task.outputFormat,
          marks: task.marks,
          wordLimit: task.wordLimit,
          rubric: task.rubric,
          modelAnswer: task.modelAnswer,
          examinerNote: task.examinerNote || '',
        },
        answer: fullDrafts.value[task.id] || '',
        contextAnswer: task.pairSource ? fullDrafts.value[task.pairSource] || '' : '',
      }),
    })
  } catch (e) {
    if (e?.name === 'AbortError') {
      aiStatus.value[task.id] = aiGrades.value[task.id] ? 'done' : undefined
      return 'cancelled'
    }
    // No endpoint (hosted/static build) or local server unreachable.
    aiStatus.value[task.id] = aiGrades.value[task.id] ? 'done' : undefined
    aiUnavailable.value =
      'AI grading runs only locally with your Gemini API key in .env — see README. You can still self-score below.'
    return 'unavailable'
  }
  let data = null
  try { data = await response.json() } catch (e) { /* non-JSON: hosted 404 page etc. */ }
  if (!response.ok || !data?.grade) {
    aiStatus.value[task.id] = aiGrades.value[task.id] ? 'done' : 'error'
    if (response.status === 404 || response.status === 503 || data?.error?.code === 'AI_GRADING_UNAVAILABLE') {
      aiUnavailable.value =
        data?.error?.message ||
        'AI grading runs only locally with your Gemini API key in .env — see README. You can still self-score below.'
      if (!aiGrades.value[task.id]) aiStatus.value[task.id] = undefined
      return 'unavailable'
    }
    aiErrors.value[task.id] =
      data?.error?.message || 'AI grading failed for this task. Try again, or self-score it below.'
    return 'error'
  }
  aiGrades.value[task.id] = data.grade
  aiStatus.value[task.id] = 'done'
  aiUnavailable.value = ''
  persistAiGrade(task, data.grade)
  return 'done'
}
async function gradeSubjectiveWithGemini(tasks) {
  if (aiGrading.value || phase.value !== 'review') return
  aiGrading.value = true
  aiUnavailable.value = ''
  aiController = new AbortController()
  const signal = aiController.signal
  const queue = [...tasks]
  let stopped = false
  async function worker() {
    while (queue.length && !stopped && !signal.aborted) {
      const task = queue.shift()
      const outcome = await gradeOneWithGemini(task, signal)
      if (outcome === 'unavailable' || outcome === 'cancelled') stopped = true
    }
  }
  try {
    // Limited parallelism: at most 3 Gemini calls in flight.
    await Promise.all([worker(), worker(), worker()])
  } finally {
    aiGrading.value = false
    aiController = null
  }
}
function cancelAiGrading() {
  if (aiController) aiController.abort()
}
function startFull() {
  resetAiGrading()
  fullObjective.value = [...shuffle(mcqExam).slice(0, 22), ...pickMsq()]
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
  if (unanswered > 0 || overLimit.value.length || countViolations.value.length) confirmSubmit.value = true
  else submitFull()
}
function submitFull() {
  if (phase.value !== 'running') return
  stopFullTimer(); confirmSubmit.value = false; phase.value = 'review'
  restoreAiGrades()
  for (const q of fullObjective.value) recordAttempt(q, fullAnswers.value[q.id] || [])
  window.scrollTo(0, 0)
}
function abandonFull() {
  resetAiGrading()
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
  if (aiController) aiController.abort()
  stopTimer(); stopFullTimer()
  window.removeEventListener('beforeunload', beforeUnload)
  emit('mock-active', false)
})
</script>

<template>
  <section class="card">
    <h2>Mock Tests</h2>
    <div class="btn-row left" role="tablist" aria-label="Mock type">
      <button type="button" class="btn" :class="{ secondary: mode !== 'full' }" @click="mode = 'full'">Paper-pattern mock · 80 marks · 90 min</button>
      <button type="button" class="btn" :class="{ secondary: mode !== 'quick' }" @click="mode = 'quick'">Quick mock · 45 min</button>
    </div>
  </section>

  <template v-if="mode === 'full'">
    <section class="card">
      <h2>Paper-Pattern Mock — 90 minutes, 80 marks, exam conditions</h2>
      <p class="muted">
        The true May paper shape, drawn from the <strong>Exam tier</strong>:
        <strong>22 MCQ (1 mark each) + 8 MSQ (seven at 2 marks, one 8-option question at
        3 marks = 17) + 9 subjective tasks in May type order</strong> (robust prompt, context
        cards, stakeholder questions, rubric, audit, choose-3, one-edit, valid statements,
        trace deductions = 41 marks) — <strong>80 marks in total</strong>
        <template v-if="phase !== 'idle'">(this set: {{ fullObjectiveMax }} objective +
        {{ fullSubjectiveMax }} subjective = {{ fullTotalMax }})</template>.
        Audit→choose-3 and one-edit→valid-statements stay paired on the same data, and your
        audit answer is carried forward into choose-3. One 90:00 countdown for everything.
        <strong>No feedback, explanations or model answers until you submit</strong> or time
        expires. <strong>No negative marking:</strong> never leave an MCQ blank — guess if
        unsure. MSQ is the opposite: pick only options you’re sure of, because one wrong
        option zeroes the question while missing a correct one only loses its share
        (partial marks). After you submit, the subjective answers can be graded by Gemini
        when you run the site locally with your API key in .env (see README); on the hosted
        site, self-score them against the rubrics instead.
      </p>

      <div v-if="phase === 'idle'" class="btn-row left">
        <button type="button" class="btn" @click="startFull">Start paper-pattern mock · 80 marks (90:00) →</button>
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
          <template v-if="unansweredMcq.length">
            <strong>{{ unansweredMcq.length }} MCQ(s) are still blank — there is no negative
            marking, so guess an answer for each rather than leaving it empty.</strong>
          </template>
          <template v-if="overLimit.length">{{ overLimit.length }} subjective answer(s) are over the word limit.</template>
          <template v-if="countViolations.length">
            Exact-count problems: {{ countViolations.map((x) => x.task.title).join('; ') }}.
          </template>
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
          · Subjective score: {{ formatMarks(subjectiveScore) }} / {{ fullSubjectiveMax }}
          <template v-if="aiGradedCount"> (AI-graded {{ aiGradedCount }}/{{ fullSubjective.length }}<template v-if="aiGradedCount < fullSubjective.length">, rest self-scored</template>)</template>
          <template v-if="!allSubjectiveScored"> (grade with Gemini or self-score every task below to finalise)</template>
        </p>
        <p class="lead">
          <strong>Final total: {{ formatMarks(objectiveScore + subjectiveScore) }} / {{ fullTotalMax }}</strong>
          <span class="muted"> · time used {{ clockOf(FULL_SECONDS - fullSeconds) }} of 90:00</span>
        </p>
        <div class="ai-panel">
          <h3>AI grading — Gemini (local only)</h3>
          <p class="muted small">
            Sends each subjective question, required format, rubric, model answer and your
            answer to Gemini through the local server on your computer — one call per task,
            graded point by point against the rubric. Your API key stays in .env and never
            reaches the browser. Blank answers score 0 without a call.
          </p>
          <div class="btn-row left">
            <button type="button" class="btn" :disabled="aiGrading"
              @click="gradeSubjectiveWithGemini(aiPendingTasks)">
              {{ aiGradedCount === fullSubjective.length ? 'Re-grade' : 'Grade' }} subjective with Gemini
              ({{ aiPendingCalls }} API call{{ aiPendingCalls === 1 ? '' : 's' }})
            </button>
            <button v-if="aiGrading" type="button" class="btn secondary" @click="cancelAiGrading">
              Cancel grading
            </button>
          </div>
          <p v-if="aiGrading" class="muted small" role="status" aria-live="polite">
            Grading… {{ aiGradedCount }} of {{ fullSubjective.length }} subjective tasks done.
            Scores and the final total update as each task returns.
          </p>
          <p v-else-if="aiGradedCount === fullSubjective.length" class="muted small" role="status">
            All {{ fullSubjective.length }} subjective tasks AI-graded — breakdown under each
            task below. Re-grading makes fresh API calls.
          </p>
          <div v-if="aiUnavailable" class="callout" role="alert" style="margin-bottom: 0">
            <strong>AI grading unavailable here.</strong> {{ aiUnavailable }}
          </div>
        </div>
        <h3>Breakdown by type</h3>
        <table>
          <thead><tr><th>Type</th><th>Marks</th></tr></thead>
          <tbody>
            <tr v-for="r in typeBreakdown" :key="r.label">
              <td>{{ r.label }}</td><td>{{ formatMarks(r.earned) }} / {{ r.max }}</td>
            </tr>
          </tbody>
        </table>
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
          question below — name the trap that caught you — then grade the subjective tasks with
          Gemini above, or self-score them honestly against their rubrics.
        </p>
        <div class="btn-row left">
          <button type="button" class="btn" @click="startFull">New paper-pattern mock set</button>
          <button type="button" class="btn secondary" @click="emit('go', 'tracker')">Open tracker</button>
        </div>
      </template>
    </section>

    <template v-if="phase === 'running' && section === 'objective'">
      <section v-for="(q, i) in fullObjective" :key="q.id" class="card">
        <div class="meta">
          <span class="badge">{{ q.kind === 'msq' ? 'MSQ' : 'MCQ' }} {{ i + 1 }} · {{ q.topic }}</span>
          <span class="badge">{{ scoreQuestion(q, []).max }} mark{{ scoreQuestion(q, []).max > 1 ? 's' : '' }}{{ q.kind === 'msq' ? ' · ' + q.options.length + ' options · select all valid · partial marks for correct-only picks' : ' · no negative marking — never leave blank' }}</span>
          <span v-if="(fullAnswers[q.id] || []).length" class="badge done">✓ Answered</span>
        </div>
        <fieldset>
          <legend>{{ q.scenario }}</legend>
          <pre v-if="q.dataTable" class="data-table">{{ q.dataTable }}</pre>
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
          <strong>Required output format</strong> exactly — exact keys and labels, one item per
          line, in order, no extra sections — because the grader checks format as well as content.
          The exam answer box is plain text only: no tables, no formatting — labels and order
          earn the marks, alignment earns nothing.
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
        <div v-if="t.pairNote" class="pair-note">
          <strong>Paired question.</strong> {{ t.pairNote }}
          <template v-if="t.pairSource">
            <div class="pair-answer">{{ fullDrafts[t.pairSource] || '(Your audit answer from the previous question will appear here — write it first, then use it to choose your 3.)' }}</div>
          </template>
        </div>
        <OutputFormat :format="t.outputFormat" />
        <label :for="'full-ans-' + t.id"><strong>Your answer</strong></label>
        <textarea :id="'full-ans-' + t.id" class="answer" v-model="fullDrafts[t.id]"
          placeholder="Write in the required output format above — exact labels/keys, in order…"></textarea>
        <div class="word-count" :class="{ over: words(fullDrafts[t.id]) > t.wordLimit }">
          {{ words(fullDrafts[t.id]) }} / {{ t.wordLimit }} words
          <template v-if="words(fullDrafts[t.id]) > t.wordLimit"> — over the limit; cut before submitting.</template>
        </div>
        <div v-if="validateExactCount(t, fullDrafts[t.id])" class="count-warning" role="alert">
          {{ validateExactCount(t, fullDrafts[t.id]) }}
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
        <h3>Subjective review — Gemini grades, model answers &amp; self-scoring fallback</h3>
        <p class="muted">
          Use “Grade subjective with Gemini” at the top for a strict rubric-by-rubric AI grade
          per task. If AI grading is unavailable, tick each rubric point your answer genuinely
          earned and give yourself a score instead — it adds into your final total above, and
          inflating it only cheats your revision plan.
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
        <div class="ai-panel">
          <div class="meta" style="margin-bottom: 0.4rem">
            <span class="badge">Gemini grade</span>
            <span v-if="aiGrades[t.id]" class="badge done">
              {{ formatMarks(aiGrades[t.id].score) }} / {{ aiGrades[t.id].maxScore }} marks
            </span>
            <span v-if="aiGrades[t.id]" class="badge" :class="aiGrades[t.id].formatCompliant ? 'done' : 'missed'">
              {{ aiGrades[t.id].formatCompliant ? 'Format followed' : 'Format not followed' }}
            </span>
            <span v-if="aiStatus[t.id] === 'grading'" class="badge partial" role="status">Grading…</span>
          </div>
          <template v-if="aiGrades[t.id]">
            <p v-if="aiGrades[t.id].feedback" style="margin: 0.4rem 0">{{ aiGrades[t.id].feedback }}</p>
            <ul class="ai-rubric">
              <li v-for="(r, ri) in aiGrades[t.id].rubric" :key="ri">
                <span class="badge" :class="r.awarded >= r.max ? 'done' : r.awarded > 0 ? 'partial' : 'missed'">
                  {{ formatMarks(r.awarded) }}/{{ formatMarks(r.max) }}
                </span>
                <span>
                  <strong>{{ r.point }}</strong>
                  <span class="ai-evidence">Evidence: {{ r.evidence === 'not stated' ? 'not stated' : '“' + r.evidence + '”' }}</span>
                  <span v-if="r.reason" class="ai-evidence">{{ r.reason }}</span>
                </span>
              </li>
            </ul>
            <template v-if="aiGrades[t.id].missedPoints?.length">
              <p style="margin: 0.6rem 0 0.3rem"><strong>Missed points</strong></p>
              <ul class="tight">
                <li v-for="(p, pi) in aiGrades[t.id].missedPoints" :key="pi">{{ p }}</li>
              </ul>
            </template>
          </template>
          <div v-if="aiErrors[t.id]" class="callout" role="alert">
            <strong>AI grading failed for this task.</strong> {{ aiErrors[t.id] }}
          </div>
          <div class="btn-row left" style="margin-top: 0.6rem">
            <button type="button" class="btn secondary" :disabled="aiGrading"
              @click="gradeSubjectiveWithGemini([t])">
              {{ aiGrades[t.id] ? 'Re-grade this task with Gemini (1 API call)'
                : aiErrors[t.id] ? 'Retry AI grading for this task (1 API call)'
                : 'Grade this task with Gemini (1 API call)' }}
            </button>
          </div>
          <p v-if="aiGrades[t.id]" class="muted small" style="margin-bottom: 0">
            This AI score counts toward your final total. Self-scoring below only fills tasks
            Gemini has not graded.
          </p>
        </div>
        <h3>Rubric — self-score fallback: tick what you honestly earned</h3>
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
        bars stay honest. <strong>No negative marking:</strong> never leave an MCQ blank — guess
        if unsure. <strong>MSQ strategy is the opposite:</strong> pick only options you’re sure
        of — one wrong option zeroes the question, while missing a correct one only loses its
        share (partial marks).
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
