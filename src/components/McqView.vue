<script setup>
import { computed, ref } from 'vue'
import BankView from './BankView.vue'
import TierPicker from './TierPicker.vue'
import { mcqByTier, TIERS } from '../data/tiers.js'
import { progress } from '../composables/useProgress.js'

const props = defineProps({
  initialTopic: { type: String, default: '' },
  initialTier: { type: String, default: '' },
})

const DESCS = {
  normal: 'The original 56 scenario questions. Build the concepts and decision rules first.',
  exam: 'May 2026 difficulty: every option sounds defensible and differs by one load-bearing detail — scope, order, denominator or enforcement point.',
  hard: 'A step above the paper: interacting constraints and tempting metrics, where a correct-sounding option fails one stated condition.',
}
const INTROS = {
  normal:
    'One best decision per scenario, exactly as the paper sets it. Commit to an answer before checking, then read the explanation for every option — including why the tempting wrong ones fail. That is where the learning is.',
  exam:
    'Exam-level MCQ in the May 2026 style: options are deliberately close, so read the constraint in the stem — budget, capacity, threshold, irreversibility — before choosing. Several options are partially right; only one is best under that constraint.',
  hard:
    'Harder than the exam: three constraints pull at once and the tempting metric often misleads. Slow down, compute the numbers, and check which stated condition each option quietly violates.',
}

const tier = ref(props.initialTier || null)
const topicFilter = ref(props.initialTopic || '')
const tiers = computed(() =>
  TIERS.map((t) => {
    const bank = mcqByTier[t.id]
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
    title="MCQ Practice — choose your level"
    intro="Three levels of multiple-choice practice. Normal practice is the original bank; Exam level matches the previous-term paper, where nearly every option feels correct; Harder than exam pushes one step beyond it."
    :tiers="tiers"
    @select="open"
  />
  <BankView
    v-else
    kind="mcq"
    :questions="mcqByTier[tier]"
    :key="tier"
    :initial-topic="topicFilter"
    :tier-label="tiers.find((t) => t.id === tier).label"
    :intro="INTROS[tier]"
    back-label="← All MCQ sections"
    @back="back"
  />
</template>
