<script setup>
import { computed, ref, watch } from 'vue'
import { attemptOf, isBookmarked, recordAttempt, toggleBookmark } from '../composables/useProgress.js'

const props = defineProps({
  question: { type: Object, required: true },
  index: { type: Number, default: 0 },
  hidePrior: { type: Boolean, default: false },
  restore: { type: Boolean, default: false },
  locked: { type: Boolean, default: false },
})
const emit = defineEmits(['checked'])

const selected = ref([])
const checked = ref(false)
const wasCorrect = ref(false)

const prior = computed(() => attemptOf(props.question.id))
const isMsq = computed(() => props.question.kind === 'msq')

function restoreFromAttempt() {
  const a = attemptOf(props.question.id)
  if (a) {
    selected.value = [...a.selected]
    checked.value = true
    wasCorrect.value = a.correct
  }
}
if (props.restore) restoreFromAttempt()
watch(
  () => props.restore,
  (v) => { if (v && !checked.value) restoreFromAttempt() },
)

function toggle(i) {
  if (checked.value) return
  if (isMsq.value) {
    const at = selected.value.indexOf(i)
    if (at === -1) selected.value.push(i)
    else selected.value.splice(at, 1)
  } else {
    selected.value = [i]
  }
}

function check() {
  if (!selected.value.length) return
  const answer = props.question.answer
  const correct =
    selected.value.length === answer.length && answer.every((i) => selected.value.includes(i))
  wasCorrect.value = correct
  checked.value = true
  recordAttempt(props.question.id, selected.value, correct)
  emit('checked', props.question, correct)
}

function retry() {
  selected.value = []
  checked.value = false
}

function optionClass(i) {
  const isAnswer = props.question.answer.includes(i)
  const isSelected = selected.value.includes(i)
  return {
    selected: !checked.value && isSelected,
    correct: checked.value && isAnswer,
    wrong: checked.value && isSelected && !isAnswer,
  }
}
function notePrefix(i) {
  const isAnswer = props.question.answer.includes(i)
  const isSelected = selected.value.includes(i)
  if (isAnswer) return '✓ Correct option — '
  if (isSelected) return '✗ Your choice — '
  return 'Not a correct option — '
}
</script>

<template>
  <section class="card">
    <div class="meta">
      <span class="badge">Q{{ index + 1 }} · {{ question.topic }}</span>
      <span class="badge">{{ question.week }}</span>
      <span class="badge" :class="question.difficulty === 'Hard' ? 'high' : question.difficulty === 'Medium' ? 'medium' : 'low'">
        {{ question.difficulty }}
      </span>
      <span v-if="!hidePrior && prior && !checked" class="badge" :class="prior.correct ? 'done' : 'missed'">
        {{ prior.correct ? '✓ Previously correct' : '✗ Previously missed' }}
      </span>
      <button
        type="button"
        class="bookmark-btn"
        :aria-pressed="isBookmarked(question.id)"
        :aria-label="(isBookmarked(question.id) ? 'Remove bookmark from' : 'Bookmark') + ' this question'"
        @click="toggleBookmark(question.id)"
      >
        {{ isBookmarked(question.id) ? '★ Bookmarked' : '☆ Bookmark' }}
      </button>
    </div>
    <fieldset>
      <legend>{{ question.scenario }}</legend>
      <label
        v-for="(opt, i) in question.options"
        :key="i"
        class="option"
        :class="optionClass(i)"
      >
        <input
          :type="isMsq ? 'checkbox' : 'radio'"
          :name="question.id"
          :checked="selected.includes(i)"
          :disabled="checked"
          @change="toggle(i)"
        />
        <span class="opt-text">
          {{ opt }}
          <span v-if="checked" class="opt-note">{{ notePrefix(i) }}{{ question.optionNotes[i] || '' }}</span>
        </span>
      </label>
    </fieldset>
    <div class="btn-row left">
      <button v-if="!checked && !locked" type="button" class="btn" :disabled="!selected.length" @click="check">
        Check answer
      </button>
      <button v-else-if="!locked" type="button" class="btn secondary" @click="retry">Try again</button>
    </div>
    <div v-if="checked" aria-live="polite">
      <p class="verdict" :class="wasCorrect ? 'ok' : 'bad'">
        <template v-if="wasCorrect">✓ Correct — well judged.</template>
        <template v-else>✗ Not quite — the correct option{{ question.answer.length > 1 ? 's are' : ' is' }} marked ✓ above.</template>
      </p>
      <div class="explanation">
        <span class="exp-label">Explanation:</span> {{ question.explanation }}
        <div v-if="question.takeaway" class="takeaway">{{ question.takeaway }}</div>
      </div>
    </div>
  </section>
</template>
