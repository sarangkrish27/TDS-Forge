<script setup>
defineProps({
  view: { type: String, required: true },
  theme: { type: String, required: true },
})
const emit = defineEmits(['go', 'toggle-theme'])
const views = [
  { id: 'home', label: 'Home' },
  { id: 'notes', label: 'Notes' },
  { id: 'mcq', label: 'MCQ' },
  { id: 'msq', label: 'MSQ' },
  { id: 'subjective', label: 'Subjective' },
  { id: 'mock', label: 'Mock' },
  { id: 'tracker', label: 'Tracker' },
  { id: 'cheat', label: 'Cheat sheet' },
  { id: 'cards', label: 'Flashcards' },
]
</script>

<template>
  <header class="site">
    <div class="wrap header-in">
      <button type="button" class="logo" @click="emit('go', 'home')" aria-label="TDS Forge home">
        <span class="logo-mark" aria-hidden="true">◆</span>
        <span>TDS Forge<small>Specify. Verify. Score.</small></span>
      </button>
      <nav class="pill" aria-label="Main sections">
        <button
          v-for="v in views"
          :key="v.id"
          type="button"
          :aria-current="view === v.id ? 'page' : undefined"
          @click="emit('go', v.id)"
        >
          {{ v.label }}
        </button>
      </nav>
      <button
        type="button"
        class="theme-pill"
        :aria-pressed="theme === 'dark'"
        @click="emit('toggle-theme')"
      >
        {{ theme === 'dark' ? '☀ Light' : '☾ Dark' }}
      </button>
    </div>
  </header>
</template>
