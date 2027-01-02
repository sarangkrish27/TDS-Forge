<script setup>
import { computed, ref, watch } from 'vue'
import { attemptOf, isBookmarked, recordAttempt, toggleBookmark } from '../composables/useProgress.js'
import { attemptScore, formatMarks, scoreQuestion } from '../composables/scoring.js'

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

const prior = computed(() => attemptOf(props.question.id))
const priorResult = computed(() => attemptScore(props.question, prior.value))
const result = computed(() => (checked.value ? scoreQuestion(props.question, selected.value) : null))
const isMsq = computed(() => props.question.kind === 'msq')

function restoreFromAttempt() {
  const a = attemptOf(props.question.id)
  if (a) {
    selected.value = [...(a.selected || [])]
    checked.value = true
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
  checked.value = true
  const scored = recordAttempt(props.question, selected.value)
  emit('checked', props.question, scored)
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
      <span class="badge">{{ scoreQuestion(question, []).max }} mark{{ scoreQuestion(question, []).max > 1 ? 's' : '' }}{{ isMsq ? ' · ' + question.options.length + ' options' : '' }}</span>
      <span class="badge" :class="question.difficulty === 'Medium' ? 'medium' : question.difficulty === 'Easy' ? 'low' : 'high'">
        {{ question.difficulty }}
      </span>
      <span v-if="!hidePrior && priorResult && !checked" class="badge"
        :class="priorResult.correct ? 'done' : priorResult.partial ? 'partial' : 'missed'">
        <template v-if="priorResult.correct">✓ Previously correct</template>
        <template v-else-if="priorResult.partial">◐ Previously partial — {{ formatMarks(priorResult.earned) }}/{{ priorResult.max }}</template>
        <template v-else>✗ Previously missed</template>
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
      <pre v-if="question.dataTable" class="data-table">{{ question.dataTable }}</pre>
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
      <p class="verdict" :class="result.correct ? 'ok' : result.partial ? 'partial' : 'bad'">
        <template v-if="result.correct">✓ Correct — {{ formatMarks(result.earned) }}/{{ result.max }} — well judged.</template>
        <template v-else-if="result.partial">◐ Partial marks — {{ formatMarks(result.earned) }}/{{ result.max }}. You picked only correct options but missed {{ result.missed }}; in the exam this still earns partial marks.</template>
        <template v-else-if="isMsq && result.wrongSelected > 0">✗ 0/{{ result.max }} — a wrong option was selected, so no marks<template v-if="result.correctSelected"> even though {{ result.correctSelected }} correct option{{ result.correctSelected > 1 ? 's were' : ' was' }} picked</template>. One wrong option zeroes the whole MSQ.</template>
        <template v-else-if="isMsq">✗ 0/{{ result.max }} — no option selected, so no marks. The correct options are marked ✓ above.</template>
        <template v-else>✗ 0/{{ result.max }} — not quite. The correct option is marked ✓ above.</template>
      </p>
      <div class="explanation">
        <span class="exp-label">Explanation:</span> {{ question.explanation }}
        <div v-if="question.takeaway" class="takeaway">{{ question.takeaway }}</div>
      </div>
    </div>
  </section>
</template>
