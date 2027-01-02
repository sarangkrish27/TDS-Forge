<script setup>
import { computed, ref } from 'vue'
import BankView from './BankView.vue'
import TierPicker from './TierPicker.vue'
import { msqByTier, TIERS } from '../data/tiers.js'
import { progress } from '../composables/useProgress.js'

const props = defineProps({
  initialTopic: { type: String, default: '' },
  initialTier: { type: String, default: '' },
})

const DESCS = {
  normal: 'The original 24 select-all-valid questions. Learn where over- and under-selection cost marks.',
  exam: 'May 2026 difficulty: statements are mostly true with one subtle flaw — a wrong denominator, an absolute word, a reversed cause.',
  hard: 'A step above the paper: interacting constraints where each statement must be checked against every condition in the stem.',
}
const INTROS = {
  normal:
    'Select every valid statement, then check. Per-option explanations show exactly where you over- or under-selected, because in the real paper both mistakes cost marks.',
  exam:
    'Exam-level MSQ in the May 2026 style: most statements sound true, so hunt the one flaw in each — wrong denominator, “always/never”, correct fact with a wrong conclusion. The number of correct statements varies.',
  hard:
    'Harder than the exam: statements interact with capacity, guardrail and irreversibility constraints at once. Verify each statement against the stem’s numbers before selecting it.',
}

const tier = ref(props.initialTier || null)
const topicFilter = ref(props.initialTopic || '')
const tiers = computed(() =>
  TIERS.map((t) => {
    const bank = msqByTier[t.id]
    const attempted = bank.filter((q) => progress.attempts[q.id])
    return {
      ...t,
      desc: DESCS[t.id],
      count: bank.length,
      done: attempted.length,
      extra: attempted.filter((q) => progress.attempts[q.id].correct).length + ' correct',
    }
  }),
)
function open(id) {
  tier.value = id
  window.scrollTo(0, 0)
}
function back() {
  tier.value = null
  topicFilter.value = ''
  window.scrollTo(0, 0)
}
</script>

<template>
  <TierPicker
    v-if="!tier"
    title="MSQ Practice — choose your level"
    intro="Three levels of select-all-valid practice. Normal practice is the original bank; Exam level matches the previous-term paper, where statements are mostly true with one subtle flaw; Harder than exam pushes one step beyond it."
    :tiers="tiers"
    @select="open"
  />
  <BankView
    v-else
    kind="msq"
    :questions="msqByTier[tier]"
    :key="tier"
    :initial-topic="topicFilter"
    :tier-label="tiers.find((t) => t.id === tier).label"
    :intro="INTROS[tier]"
    back-label="← All MSQ sections"
    @back="back"
  />
</template>
