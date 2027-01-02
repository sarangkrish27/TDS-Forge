<script setup>
import { computed } from 'vue'
import { progress } from '../composables/useProgress.js'
import { notes } from '../data/notes.js'
import { objectiveAll } from '../data/tiers.js'

const emit = defineEmits(['go'])
const EXAM_DATE = new Date(2027, 0, 10)
const daysLeft = Math.max(0, Math.ceil((EXAM_DATE.getTime() - Date.now()) / 86400000))
const objectiveDone = computed(
  () => objectiveAll.filter((q) => progress.attempts[q.id]).length,
)
const objectiveTotal = objectiveAll.length
const objectivePct = computed(() => Math.round((objectiveDone.value / objectiveTotal) * 100))
</script>

<template>
  <section class="hero">
    <div class="float-card fc-tl" aria-hidden="true">
      <div class="fc-title">{{ daysLeft }} days to go</div>
      <div class="fc-sub">End-term · 10 Jan 2027</div>
      <div class="mini-bar"><div :style="{ width: Math.max(4, 100 - daysLeft * 4) + '%' }"></div></div>
    </div>
    <div class="float-card fc-tr" aria-hidden="true">
      <div class="fc-title">May 2026 marks split</div>
      <div class="fc-sub">MCQ 22 · MSQ 17 · Subjective 41</div>
      <div class="mini-bar"><div style="width: 51%"></div></div>
    </div>
    <div class="float-card fc-bl" aria-hidden="true">
      <div class="fc-title">Your progress</div>
      <div class="fc-sub">{{ objectiveDone }} / {{ objectiveTotal }} objective · {{ progress.notesRead.length }} / {{ notes.length }} notes</div>
      <div class="mini-bar"><div :style="{ width: objectivePct + '%' }"></div></div>
    </div>
    <div class="float-card fc-purple" aria-hidden="true">
      <div class="fc-sub">The professor's rule</div>
      <div class="fc-title">“Can't” beats “please don't”</div>
      <span class="chip">Enforce in code</span><span class="chip">Verify</span>
    </div>

    <span class="eyebrow">IIT Madras BS · Tools in Data Science (SE2002) · Sep 2026</span>
    <h1>Specify. Verify.<br /><span class="grey">Then score.</span></h1>
    <p class="sub">
      Master Tools in Data Science for the <strong>10 January 2027</strong> end-term: revision notes
      written in plain English, scenario practice in the exact shape of the paper at three levels — Normal, Exam level and Harder than exam — and a timed mock —
      all predicted from how the May 2026 paper was actually built.
    </p>
    <div class="btn-row">
      <button type="button" class="btn" @click="emit('go', 'notes')">Start with the notes →</button>
      <button type="button" class="btn secondary" @click="emit('go', 'mock')">Take the mock</button>
    </div>
  </section>
</template>
