<script setup>
// Section picker shown when MCQ / MSQ / Subjective is opened: three level
// cards (Normal practice / Exam level / Harder than exam) with counts and
// the student's progress per tier. Clicking a card opens that tier only, so
// new questions never clutter the existing practice page or the top nav.
defineProps({
  title: { type: String, required: true },
  intro: { type: String, required: true },
  tiers: { type: Array, required: true }, // {id,label,desc,count,done,extra}
})
const emit = defineEmits(['select'])
</script>

<template>
  <section class="card">
    <h2>{{ title }}</h2>
    <p class="muted">{{ intro }}</p>
    <p class="small muted">
      Start with Normal practice to build the concepts, move to Exam level when the options should
      start feeling close, and use Harder than exam to stress-test judgment under conflicting
      constraints. Your progress is tracked separately for each level.
    </p>
  </section>

  <div class="tier-grid">
    <button
      v-for="t in tiers"
      :key="t.id"
      type="button"
      class="tier-card"
      :aria-label="`Open ${t.label}: ${t.count} questions, ${t.done} done`"
      @click="emit('select', t.id)"
    >
      <span class="badge" :class="t.id === 'hard' ? 'high' : t.id === 'exam' ? 'medium' : 'low'">
        {{ t.label }}
      </span>
      <span class="tier-count">{{ t.count }}</span>
      <span class="tier-desc">{{ t.desc }}</span>
      <span class="bar" role="img" :aria-label="`${t.label} progress: ${t.done} of ${t.count}`">
        <span :style="{ width: (t.count ? Math.round((t.done / t.count) * 100) : 0) + '%' }"></span>
      </span>
      <span class="tier-progress">
        {{ t.done }} / {{ t.count }} done<template v-if="t.extra"> · {{ t.extra }}</template>
      </span>
      <span class="tier-cta">Open {{ t.label }} →</span>
    </button>
  </div>
</template>
