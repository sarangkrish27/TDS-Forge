<script setup>
import { computed, ref } from 'vue'
import QuestionCard from './QuestionCard.vue'
import { mcq } from '../data/mcq.js'
import { msq } from '../data/msq.js'
import { subjective } from '../data/subjective.js'
import { progress } from '../composables/useProgress.js'

const emit = defineEmits(['go'])
const all = [...mcq, ...msq]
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
    if (!groups[k]) groups[k] = { name: k, total: 0, attempted: 0, correct: 0 }
    groups[k].total++
    const a = progress.attempts[q.id]
    if (a) {
      groups[k].attempted++
      if (a.correct) groups[k].correct++
    }
  }
  return Object.values(groups).map((g) => ({
    ...g,
    pct: g.attempted ? Math.round((g.correct / g.attempted) * 100) : null,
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
const correctTotal = computed(
  () => all.filter((q) => progress.attempts[q.id]?.correct).length,
)

// Snapshot so a card does not vanish the moment you retry it correctly.
function snapshotMistakes() {
  return all.filter((q) => progress.attempts[q.id] && !progress.attempts[q.id].correct)
}
const mistakes = ref(snapshotMistakes())
function refreshMistakes() {
  mistakes.value = snapshotMistakes()
}
const bookmarkedQuestions = computed(() => all.filter((q) => progress.bookmarks.includes(q.id)))
const bookmarkedTasks = computed(() =>
  subjective.filter((t) => progress.bookmarks.includes(t.id)),
)

function retryTopic(g) {
  // Send the student to the bank that holds this topic, filtered to it.
  const inMcq = mcq.some((q) => q.topic === g.name)
  emit('go', inMcq ? 'mcq' : 'msq', { topic: g.name })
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
      alike. Weakest topics are listed first: revise the note, then retry the questions. Your
      mistakes and bookmarks live here too, so the last two days of revision write themselves.
    </p>
    <p>
      <strong>{{ correctTotal }} / {{ attemptedTotal }} attempted correct</strong>
      <span class="muted"> · {{ mistakes.length }} in the mistake notebook · {{ progress.bookmarks.length }} bookmarked</span>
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
          <span class="badge" :class="levelClass(g)">{{ g.correct }}/{{ g.attempted }} · {{ g.pct }}%</span>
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
          <thead><tr><th>Topic</th><th>Attempted</th><th>Correct</th><th>Accuracy</th></tr></thead>
          <tbody>
            <tr v-for="g in byTopic" :key="g.name">
              <td>{{ g.name }}</td>
              <td>{{ g.attempted }} / {{ g.total }}</td>
              <td>{{ g.correct }}</td>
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
          <thead><tr><th>Week</th><th>Attempted</th><th>Correct</th><th>Accuracy</th></tr></thead>
          <tbody>
            <tr v-for="g in byWeek" :key="g.name">
              <td>{{ g.name }}</td>
              <td>{{ g.attempted }} / {{ g.total }}</td>
              <td>{{ g.correct }}</td>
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
        Every objective question you last answered wrong. Retry them here; a correct retry removes
        the question from the notebook (use Refresh to update the list).
      </p>
      <div class="btn-row left">
        <button type="button" class="btn secondary" @click="refreshMistakes">Refresh list</button>
      </div>
    </section>
    <p v-if="!mistakes.length" class="card muted">
      No mistakes recorded. Either everything attempted is correct — excellent — or nothing has
      been attempted yet.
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
          <strong>Set {{ t.set }} · {{ t.title }}</strong> ({{ t.marks }} marks)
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
