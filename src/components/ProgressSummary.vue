<script setup>
import { computed, ref } from 'vue'
import { progress, resetProgress, storageOK } from '../composables/useProgress.js'
import { attemptScore } from '../composables/scoring.js'
import { notes } from '../data/notes.js'
import { mcqAll as mcq, msqAll as msq, subjectiveAll as subjective } from '../data/tiers.js'

const emit = defineEmits(['go'])
const EXAM_DATE = new Date(2027, 0, 10)
const daysLeft = Math.max(0, Math.ceil((EXAM_DATE.getTime() - Date.now()) / 86400000))
const confirmingReset = ref(false)

function stats(bank) {
  const att = bank.filter((q) => progress.attempts[q.id])
  const results = att.map((q) => attemptScore(q, progress.attempts[q.id]))
  return {
    attempted: att.length,
    correct: results.filter((r) => r.correct).length,
    partial: results.filter((r) => r.partial).length,
  }
}
const mcqStats = computed(() => stats(mcq))
const msqStats = computed(() => stats(msq))
const subjDone = computed(
  () => subjective.filter((t) => progress.subjective[t.id]?.selfScore != null).length,
)
const bars = computed(() => [
  { label: 'MCQ attempted', done: mcqStats.value.attempted, total: mcq.length, extra: mcqStats.value.correct + ' correct' },
  { label: 'MSQ attempted', done: msqStats.value.attempted, total: msq.length, extra: msqStats.value.correct + ' correct · ' + msqStats.value.partial + ' partial' },
  { label: 'Subjective self-graded', done: subjDone.value, total: subjective.length, extra: '' },
  { label: 'Notes read', done: progress.notesRead.length, total: notes.length, extra: '' },
])

function doReset() {
  resetProgress()
  confirmingReset.value = false
}
</script>

<template>
  <section class="card">
    <h2>Where you stand</h2>
    <p class="lead">
      This site is built from how the May 2026 paper was actually constructed, applied to your
      Sep 2026 content. That paper contained almost no verbatim recall: roughly
      <strong>70% of marks tested content principles</strong> through brand-new scenarios, and roughly
      <strong>30% tested transfer reasoning</strong> — metrics, audit risk and judgment that no single
      page teaches. Every question asked, in effect: <em>what is the safest, most defensible decision here?</em>
      So that is exactly what you will practise here, one scenario at a time, with every explanation
      written out in full sentences.
    </p>
    <div class="stats">
      <div class="stat"><div class="num">{{ daysLeft }}</div><div class="lbl">days to 10 Jan 2027</div></div>
      <div class="stat">
        <div class="num">{{ mcqStats.correct + msqStats.correct }} / {{ mcq.length + msq.length }}</div>
        <div class="lbl">objective questions correct</div>
      </div>
      <div class="stat"><div class="num">{{ progress.notesRead.length }} / {{ notes.length }}</div><div class="lbl">notes marked read</div></div>
    </div>
    <div v-for="b in bars" :key="b.label" class="progress-row">
      <div class="progress-head">
        <span>{{ b.label }}</span>
        <span>{{ b.done }} / {{ b.total }}<template v-if="b.extra"> · {{ b.extra }}</template></span>
      </div>
      <div class="bar" role="img" :aria-label="`${b.label}: ${b.done} of ${b.total}`">
        <div :style="{ width: (b.total ? Math.round((b.done / b.total) * 100) : 0) + '%' }"></div>
      </div>
    </div>
    <p class="small muted">
      Every practice type now has three levels — <strong>Normal practice</strong> (56 MCQ · 24 MSQ ·
      20 subjective), <strong>Exam level</strong> at May 2026 difficulty with close, confusable
      options (30 · 16 · 10), and <strong>Harder than exam</strong> (20 · 12 · 6). Open MCQ, MSQ or
      Subjective and pick your level. The paper-pattern mock (80 marks, 90 min) draws from the
      Exam tier in the true May shape; the quick mock still draws from the Normal bank.
    </p>
    <div class="btn-row left" style="margin-top: 1rem">
      <button type="button" class="btn" @click="emit('go', 'notes')">Start with the notes →</button>
      <button type="button" class="btn secondary" @click="emit('go', 'mcq')">Practise MCQ</button>
      <button type="button" class="btn secondary" @click="emit('go', 'mock')">Take the mock test</button>
    </div>
    <p class="small muted" style="margin-top: 1rem">
      <template v-if="storageOK">Your progress saves automatically in this browser, so you can stop and come back.</template>
      <template v-else>Browser storage is unavailable here, so progress is kept only while this tab stays open.</template>
    </p>
    <div v-if="!confirmingReset">
      <button type="button" class="btn danger" @click="confirmingReset = true">Reset all progress</button>
    </div>
    <div v-else>
      <p><strong>Are you sure?</strong> This erases all attempts, drafts, self-scores, bookmarks, flashcard progress and notes marked read on this device. It cannot be undone.</p>
      <div class="btn-row left">
        <button type="button" class="btn danger" @click="doReset">Yes, erase everything</button>
        <button type="button" class="btn secondary" @click="confirmingReset = false">Keep my progress</button>
      </div>
    </div>
  </section>
</template>
