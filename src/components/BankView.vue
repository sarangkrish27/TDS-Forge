<script setup>
import { computed, ref } from 'vue'
import QuestionCard from './QuestionCard.vue'
import { attemptOf, isBookmarked } from '../composables/useProgress.js'

const props = defineProps({
  kind: { type: String, required: true },
  questions: { type: Array, required: true },
  initialTopic: { type: String, default: '' },
})

const search = ref('')
const topic = ref(props.initialTopic || 'All topics')
const level = ref('All levels')
const status = ref('All')

const topics = computed(() => ['All topics', ...[...new Set(props.questions.map((q) => q.topic))].sort()])
const filtered = computed(() =>
  props.questions.filter((q) => {
    if (topic.value !== 'All topics' && q.topic !== topic.value) return false
    if (level.value !== 'All levels' && q.difficulty !== level.value) return false
    if (status.value !== 'All') {
      const a = attemptOf(q.id)
      if (status.value === 'Unattempted' && a) return false
      if (status.value === 'Correct' && !(a && a.correct)) return false
      if (status.value === 'Missed' && !(a && !a.correct)) return false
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
  () => props.questions.filter((q) => attemptOf(q.id)?.correct).length,
)
const title = computed(() => (props.kind === 'mcq' ? 'MCQ Practice' : 'MSQ Practice — select all valid'))
const intro = computed(() =>
  props.kind === 'mcq'
    ? 'One best decision per scenario, exactly as the paper sets it. Commit to an answer before checking, then read the explanation for every option — including why the tempting wrong ones fail. That is where the learning is.'
    : 'Select every valid statement, then check. Per-option explanations show exactly where you over- or under-selected, because in the real paper both mistakes cost marks.',
)
</script>

<template>
  <section class="card">
    <h2>{{ title }}</h2>
    <p class="muted">{{ intro }}</p>
    <p><strong>{{ attempted }} / {{ questions.length }} attempted · {{ correctCount }} correct</strong></p>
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
          <option>All levels</option><option>Easy</option><option>Medium</option><option>Hard</option>
        </select>
      </label>
      <label>Status
        <select v-model="status">
          <option>All</option><option>Unattempted</option><option>Correct</option><option>Missed</option><option>Bookmarked</option>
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
