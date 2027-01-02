<script setup>
import { computed, ref } from 'vue'
import QuestionCard from './QuestionCard.vue'
import { mcqAll, msqAll, objectiveAll, subjectiveAll, tierLabel } from '../data/tiers.js'
import { progress } from '../composables/useProgress.js'
import { attemptScore, formatMarks } from '../composables/scoring.js'

const emit = defineEmits(['go'])
const all = objectiveAll
const tab = ref('topics') // topics | mistakes | bookmarks

// Map a question topic to the note that revises it (search term for Notes view).
const NOTE_FOR = [
  [/observability/i, 'Observability'],
  [/cors|api|http/i, 'APIs, Auth'],
  [/auth|passkey|cookie|crypto|secret/i, 'APIs, Auth'],
  [/deploy|docker|static|canary|flag/i, 'Reliability'],
  [/git|data format/i, 'Dev Tooling'],
  [/structured|prompt|context|multimodal/i, 'Prompt, Context'],
  [/rag|chunk/i, 'RAG'],
  [/agent|tool|webmcp|idempot|state machine|hitl/i, 'Agents, Tools'],
  [/delegation|swarm|async|parallel|a2a|skill|shared-memory|long-horizon/i, 'Delegation'],
  [/web security|bug-bounty/i, 'Web Security'],
  [/ai security|sandbox|dpdp|privacy|tracing|eval/i, 'AI & Agent Security'],
  [/cost/i, 'Costs'],
  [/metric|statistic|a\/b/i, 'Metrics'],
  [/audit/i, 'Audit'],
  [/local llm/i, 'RAG'],
]
function noteSearch(topic) {
  for (const [re, term] of NOTE_FOR) if (re.test(topic)) return term
  return ''
}

function groupStats(keyOf) {
  const groups = {}
  for (const q of all) {
    const k = keyOf(q)
    if (!groups[k]) groups[k] = { name: k, total: 0, attempted: 0, correct: 0, partial: 0, earned: 0, max: 0 }
    groups[k].total++
    const a = progress.attempts[q.id]
    if (a) {
      const r = attemptScore(q, a)
      groups[k].attempted++
      groups[k].earned += r.earned
      groups[k].max += r.max
      if (r.correct) groups[k].correct++
      if (r.partial) groups[k].partial++
    }
  }
  return Object.values(groups).map((g) => ({
    ...g,
    // Accuracy is by marks earned, so an MSQ partial counts fractionally.
    pct: g.max ? Math.round((g.earned / g.max) * 100) : null,
  }))
}
const byTopic = computed(() =>
  groupStats((q) => q.topic).sort((a, b) => {
    if (a.pct === null && b.pct === null) return a.name.localeCompare(b.name)
    if (a.pct === null) return 1
    if (b.pct === null) return -1
    return a.pct - b.pct || b.attempted - a.attempted
  }),
)
const byWeek = computed(() =>
  groupStats((q) => q.week).sort((a, b) => a.name.localeCompare(b.name)),
)
const weakest = computed(() =>
  byTopic.value.filter((g) => g.attempted >= 1 && g.pct !== null && g.pct < 70).slice(0, 5),
)
const attemptedTotal = computed(() => all.filter((q) => progress.attempts[q.id]).length)
const attemptResults = computed(() =>
  all.filter((q) => progress.attempts[q.id]).map((q) => attemptScore(q, progress.attempts[q.id])),
)
const correctTotal = computed(() => attemptResults.value.filter((r) => r.correct).length)
const partialTotal = computed(() => attemptResults.value.filter((r) => r.partial).length)
const marksEarned = computed(() => attemptResults.value.reduce((s, r) => s + r.earned, 0))
const marksMax = computed(() => attemptResults.value.reduce((s, r) => s + r.max, 0))
const byTier = computed(() =>
  ['normal', 'exam', 'hard'].map((id) => {
    const bank = all.filter((q) => (q.tier || 'normal') === id)
    const attempted = bank.filter((q) => progress.attempts[q.id])
    const results = attempted.map((q) => attemptScore(q, progress.attempts[q.id]))
    return {
      id,
      label: tierLabel(id),
      total: bank.length,
      attempted: attempted.length,
      correct: results.filter((r) => r.correct).length,
      partial: results.filter((r) => r.partial).length,
      earned: results.reduce((s, r) => s + r.earned, 0),
      max: results.reduce((s, r) => s + r.max, 0),
    }
  }),
)

// Snapshot so a card does not vanish the moment you retry it correctly.
function snapshotMistakes() {
  // Anything short of full marks stays in the notebook — partial MSQ included.
  return all.filter(
    (q) => progress.attempts[q.id] && !attemptScore(q, progress.attempts[q.id]).correct,
  )
}
const mistakes = ref(snapshotMistakes())
function refreshMistakes() {
  mistakes.value = snapshotMistakes()
}
const bookmarkedQuestions = computed(() => all.filter((q) => progress.bookmarks.includes(q.id)))
const bookmarkedTasks = computed(() =>
  subjectiveAll.filter((t) => progress.bookmarks.includes(t.id)),
)

function retryTopic(g) {
  // Send the student to the bank and level that hold their missed questions
  // on this topic, filtered to it (Normal if nothing missed there yet).
  const inMcq = mcqAll.some((q) => q.topic === g.name)
  const bank = inMcq ? mcqAll : msqAll
  const missed = bank.filter(
    (q) =>
      q.topic === g.name &&
      progress.attempts[q.id] &&
      !attemptScore(q, progress.attempts[q.id]).correct,
  )
  const tierCounts = {}
  for (const q of missed) tierCounts[q.tier || 'normal'] = (tierCounts[q.tier || 'normal'] || 0) + 1
  const tier =
    Object.entries(tierCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'normal'
  emit('go', inMcq ? 'mcq' : 'msq', { topic: g.name, tier })
}
function reviseTopic(g) {
  emit('go', 'notes', { search: noteSearch(g.name) })
}
function levelClass(g) {
  if (g.pct === null) return ''
  return g.pct < 50 ? 'high' : g.pct < 70 ? 'medium' : 'low'
}
</script>

<template>
  <section class="card">
    <h2>Weak-Topic Tracker &amp; Mistake Notebook</h2>
    <p class="muted">
      Accuracy per topic and per week from everything you have attempted — practice and mocks
      alike, with MSQ partial marks counted fractionally. Weakest topics are listed first: revise
      the note, then retry the questions. Your mistakes and bookmarks live here too, so the last
      two days of revision write themselves.
    </p>
    <p>
      <strong>{{ formatMarks(marksEarned) }} / {{ marksMax }} marks from {{ attemptedTotal }} attempted</strong>
      <span class="muted"> · {{ correctTotal }} full marks · {{ partialTotal }} partial · {{ mistakes.length }} in the mistake notebook · {{ progress.bookmarks.length }} bookmarked</span>
    </p>
    <p class="small muted">
      By level:
      <template v-for="(g, i) in byTier" :key="g.id">
        <strong>{{ g.label }}</strong> {{ formatMarks(g.earned) }}/{{ g.max }} marks ({{ g.correct }} full<template v-if="g.partial">, {{ g.partial }} partial</template>) of {{ g.total }} questions<template v-if="i < byTier.length - 1"> · </template>
      </template>
    </p>
    <div class="btn-row left" role="tablist" aria-label="Tracker sections">
      <button type="button" class="btn" :class="{ secondary: tab !== 'topics' }" @click="tab = 'topics'">Topics &amp; weeks</button>
      <button type="button" class="btn" :class="{ secondary: tab !== 'mistakes' }" @click="tab = 'mistakes'">Mistakes ({{ mistakes.length }})</button>
      <button type="button" class="btn" :class="{ secondary: tab !== 'bookmarks' }" @click="tab = 'bookmarks'">Bookmarked ({{ progress.bookmarks.length }})</button>
    </div>
  </section>

  <template v-if="tab === 'topics'">
    <section v-if="weakest.length" class="card">
      <h3>Revise these first</h3>
      <p class="muted small">Topics under 70% accuracy, weakest first.</p>
      <div v-for="g in weakest" :key="g.name" class="tracker-row">
        <span>
          <strong>{{ g.name }}</strong>
          <span class="badge" :class="levelClass(g)">{{ formatMarks(g.earned) }}/{{ g.max }} marks · {{ g.pct }}%</span>
        </span>
        <span class="btn-row left">
          <button type="button" class="btn secondary" @click="reviseTopic(g)">Revise the note</button>
          <button type="button" class="btn secondary" @click="retryTopic(g)">Retry these questions</button>
        </span>
      </div>
    </section>
    <section v-else class="card">
      <h3>Revise these first</h3>
      <p class="muted">
        Nothing under 70% yet — either you are in great shape, or you have not attempted enough
        questions for the tracker to judge. Attempt a bank or take a mock and this fills in.
      </p>
    </section>

    <div class="grid2">
      <section class="card">
        <h3>Accuracy by topic</h3>
        <table>
          <thead><tr><th>Topic</th><th>Attempted</th><th>Marks</th><th>Accuracy</th></tr></thead>
          <tbody>
            <tr v-for="g in byTopic" :key="g.name">
              <td>{{ g.name }}</td>
              <td>{{ g.attempted }} / {{ g.total }}</td>
              <td>{{ formatMarks(g.earned) }} / {{ g.max }}</td>
              <td>
                <span v-if="g.pct !== null" class="badge" :class="levelClass(g)">{{ g.pct }}%</span>
                <span v-else class="muted">not attempted</span>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
      <section class="card">
        <h3>Accuracy by week</h3>
        <table>
          <thead><tr><th>Week</th><th>Attempted</th><th>Marks</th><th>Accuracy</th></tr></thead>
          <tbody>
            <tr v-for="g in byWeek" :key="g.name">
              <td>{{ g.name }}</td>
              <td>{{ g.attempted }} / {{ g.total }}</td>
              <td>{{ formatMarks(g.earned) }} / {{ g.max }}</td>
              <td>
                <span v-if="g.pct !== null" class="badge" :class="levelClass(g)">{{ g.pct }}%</span>
                <span v-else class="muted">not attempted</span>
              </td>
            </tr>
          </tbody>
        </table>
        <p class="muted small">
          Weeks 4–8 carry the newest material and the most predicted marks — a weak week there
          deserves a note re-read before more questions.
        </p>
      </section>
    </div>
  </template>

  <template v-else-if="tab === 'mistakes'">
    <section class="card">
      <h3>Mistake notebook</h3>
      <p class="muted">
        Every objective question you last answered without full marks — partial MSQ included.
        Retry them here; a full-marks retry removes the question from the notebook (use Refresh
        to update the list).
      </p>
      <div class="btn-row left">
        <button type="button" class="btn secondary" @click="refreshMistakes">Refresh list</button>
      </div>
    </section>
    <p v-if="!mistakes.length" class="card muted">
      No mistakes or partials recorded. Either everything attempted earned full marks —
      excellent — or nothing has been attempted yet.
    </p>
    <QuestionCard
      v-for="q in mistakes"
      :key="q.id"
      :question="q"
      :index="all.indexOf(q)"
    />
  </template>

  <template v-else>
    <section class="card">
      <h3>Bookmarked</h3>
      <p class="muted">
        Questions and subjective tasks you starred with ☆. Use the Bookmarked filter inside MCQ,
        MSQ and Subjective too.
      </p>
    </section>
    <p v-if="!bookmarkedQuestions.length && !bookmarkedTasks.length" class="card muted">
      Nothing bookmarked yet. Tap ☆ Bookmark on any question or subjective task to pin it here.
    </p>
    <section v-if="bookmarkedTasks.length" class="card">
      <h3>Bookmarked subjective tasks</h3>
      <ul class="tight">
        <li v-for="t in bookmarkedTasks" :key="t.id">
          <strong>{{ t.tier ? tierLabel(t.tier) : 'Set ' + t.set }} · {{ t.title }}</strong> ({{ t.marks }} marks)
        </li>
      </ul>
      <div class="btn-row left">
        <button type="button" class="btn secondary" @click="emit('go', 'subjective')">Open subjective practice</button>
      </div>
    </section>
    <QuestionCard
      v-for="q in bookmarkedQuestions"
      :key="q.id"
      :question="q"
      :index="all.indexOf(q)"
    />
  </template>
</template>
