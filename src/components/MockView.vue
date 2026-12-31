<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import QuestionCard from './QuestionCard.vue'
import { mcq } from '../data/mcq.js'
import { msq } from '../data/msq.js'

const emit = defineEmits(['go'])

const set = ref(null)
const results = ref({})
const secondsLeft = ref(0)
const finished = ref(false)
let timer = null

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}
function start() {
  set.value = [...shuffle(mcq).slice(0, 11), ...shuffle(msq).slice(0, 4)]
  results.value = {}
  finished.value = false
  secondsLeft.value = 45 * 60
  stopTimer()
  timer = setInterval(() => {
    secondsLeft.value = Math.max(0, secondsLeft.value - 1)
    if (secondsLeft.value <= 0) finish()
  }, 1000)
}
function finish() {
  finished.value = true
  stopTimer()
}
function onChecked(q, correct) {
  results.value[q.id] = correct
  if (Object.keys(results.value).length === set.value.length) finish()
}
onBeforeUnmount(stopTimer)

const answered = computed(() => Object.keys(results.value).length)
const score = computed(() =>
  (set.value || []).reduce((sum, q) => sum + (results.value[q.id] ? (q.kind === 'msq' ? 2 : 1) : 0), 0),
)
const maxScore = computed(() =>
  (set.value || []).reduce((sum, q) => sum + (q.kind === 'msq' ? 2 : 1), 0),
)
const clock = computed(() => {
  const mm = String(Math.floor(secondsLeft.value / 60)).padStart(2, '0')
  const ss = String(secondsLeft.value % 60).padStart(2, '0')
  return mm + ':' + ss
})
</script>

<template>
  <section class="card">
    <h2>Timed Mixed Mock</h2>
    <p class="muted">
      11 MCQ (1 mark each) + 4 MSQ (2 marks each) = 19 marks in 45 minutes, sampled fresh each
      time in roughly the May proportions. Afterwards, write two subjective answers under their
      word limits — that mirrors the other half of the real paper. Mock answers also update your
      overall progress, so your home-page bars stay honest.
    </p>

    <div v-if="!set" class="btn-row left">
      <button type="button" class="btn" @click="start">Start mock (45:00) →</button>
    </div>

    <div v-else-if="!finished" class="mock-bar">
      <span class="timer" :class="{ low: secondsLeft < 300 }" role="timer" aria-label="Time remaining">{{ clock }}</span>
      <span><strong>{{ answered }} / {{ set.length }} answered</strong></span>
      <button type="button" class="btn secondary" @click="finish">Finish mock</button>
    </div>

    <div v-else>
      <p class="lead"><strong>Mock score: {{ score }} / {{ maxScore }}</strong> ({{ answered }} of {{ set.length }} answered)</p>
      <p class="muted">
        Review the explanations below for anything you missed — name the trap that caught you —
        then complete two subjective tasks under word limits. That is the other half of the real paper.
      </p>
      <div class="btn-row left">
        <button type="button" class="btn" @click="start">New mock set</button>
        <button type="button" class="btn secondary" @click="emit('go', 'subjective')">Go to subjective practice</button>
      </div>
    </div>
  </section>

  <template v-if="set">
    <QuestionCard
      v-for="(q, i) in set"
      :key="q.id + '-' + i"
      :question="q"
      :index="i"
      hide-prior
      :restore="finished"
      @checked="onChecked"
    />
  </template>
</template>
