<script setup>
import { computed, ref } from 'vue'
import QuestionCard from './QuestionCard.vue'
import { attemptOf, isBookmarked } from '../composables/useProgress.js'
import { attemptScore } from '../composables/scoring.js'

const props = defineProps({
  kind: { type: String, required: true },
  questions: { type: Array, required: true },
  initialTopic: { type: String, default: '' },
  tierLabel: { type: String, default: '' },
  intro: { type: String, default: '' },
  backLabel: { type: String, default: '' },
})
const emit = defineEmits(['back'])

const search = ref('')
const topic = ref(props.initialTopic || 'All topics')
const level = ref('All levels')
const status = ref('All')

const topics = computed(() => ['All topics', ...[...new Set(props.questions.map((q) => q.topic))].sort()])
const LEVEL_ORDER = ['Easy', 'Medium', 'Hard', 'Exam level', 'Harder than exam']
const levels = computed(() =>
  LEVEL_ORDER.filter((l) => props.questions.some((q) => q.difficulty === l)),
)
const filtered = computed(() =>
  props.questions.filter((q) => {
    if (topic.value !== 'All topics' && q.topic !== topic.value) return false
    if (level.value !== 'All levels' && q.difficulty !== level.value) return false
    if (status.value !== 'All') {
      const a = attemptOf(q.id)
      const r = attemptScore(q, a)
      if (status.value === 'Unattempted' && a) return false
      if (status.value === 'Correct' && !(r && r.correct)) return false
      if (status.value === 'Partial' && !(r && r.partial)) return false
      if (status.value === 'Missed' && !(r && r.status === 'zero')) return false
      if (status.value === 'Bookmarked' && !isBookmarked(q.id)) return false
    }
    if (search.value) {
      const hay = (q.scenario + ' ' + q.topic + ' ' + q.options.join(' ')).toLowerCase()
      if (!hay.includes(search.value.toLowerCase())) return false
    }
    return true
  }),
)
const attempted = computed(() => props.questions.filter((q) => attemptOf(q.id)).length)
const correctCount = computed(
  () => props.questions.filter((q) => attemptScore(q, attemptOf(q.id))?.correct).length,
)
const partialCount = computed(
  () => props.questions.filter((q) => attemptScore(q, attemptOf(q.id))?.partial).length,
)
const title = computed(() => {
  const base = props.kind === 'mcq' ? 'MCQ Practice' : 'MSQ Practice — select all valid'
  return props.tierLabel ? `${base} — ${props.tierLabel}` : base
})
const introText = computed(
  () =>
    props.intro ||
    (props.kind === 'mcq'
      ? 'One best decision per scenario, exactly as the paper sets it. Commit to an answer before checking, then read the explanation for every option — including why the tempting wrong ones fail. That is where the learning is.'
      : 'Select every valid statement, then check. Per-option explanations show exactly where you over- or under-selected.'),
)
</script>

<template>
  <section class="card">
    <div v-if="backLabel" class="btn-row left" style="margin-bottom: 0.7rem">
      <button type="button" class="btn secondary" @click="emit('back')">{{ backLabel }}</button>
    </div>
    <h2>{{ title }}</h2>
    <p class="muted">{{ introText }}</p>
    <div v-if="kind === 'msq'" class="callout">
      <strong>MSQ partial marking:</strong> pick only options you’re sure of — one wrong option
      zeroes the question, while missing a correct one only loses its share. A correct-only
      subset earns partial marks (2 of 3 correct = 1.33/2; on a 3-mark question the share scales with its marks); never guess an extra option.
    </div>
    <p><strong>{{ attempted }} / {{ questions.length }} attempted · {{ correctCount }} correct<template v-if="kind === 'msq'"> · {{ partialCount }} partial</template></strong></p>
    <div class="filters">
      <label class="grow">Search
        <input v-model="search" type="search" placeholder="Search scenarios…" />
      </label>
      <label>Topic
        <select v-model="topic">
          <option v-for="t in topics" :key="t">{{ t }}</option>
        </select>
      </label>
      <label>Level
        <select v-model="level">
          <option>All levels</option>
          <option v-for="l in levels" :key="l">{{ l }}</option>
        </select>
      </label>
      <label>Status
        <select v-model="status">
          <option>All</option><option>Unattempted</option><option>Correct</option><option v-if="kind === 'msq'">Partial</option><option>Missed</option><option>Bookmarked</option>
        </select>
      </label>
    </div>
    <p class="small muted">Showing {{ filtered.length }} of {{ questions.length }}</p>
  </section>

  <p v-if="!filtered.length" class="card muted">No questions match those filters. Try widening the topic, level or status.</p>
  <QuestionCard
    v-for="(q, i) in filtered"
    :key="q.id"
    :question="q"
    :index="questions.indexOf(q)"
  />
</template>
