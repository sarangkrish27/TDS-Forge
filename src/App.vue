<script setup>
import { ref } from 'vue'
import AppHeader from './components/AppHeader.vue'
import HomeView from './components/HomeView.vue'
import NotesView from './components/NotesView.vue'
import McqView from './components/McqView.vue'
import MsqView from './components/MsqView.vue'
import SubjectiveView from './components/SubjectiveView.vue'
import MockView from './components/MockView.vue'
import { applyTheme, initialTheme } from './composables/useProgress.js'

const view = ref('home')
const theme = ref(initialTheme())

function go(next) {
  view.value = next
  window.scrollTo(0, 0)
}
function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  applyTheme(theme.value)
}
</script>

<template>
  <AppHeader :view="view" :theme="theme" @go="go" @toggle-theme="toggleTheme" />
  <main class="wrap">
    <HomeView v-if="view === 'home'" @go="go" />
    <NotesView v-else-if="view === 'notes'" />
    <McqView v-else-if="view === 'mcq'" />
    <MsqView v-else-if="view === 'msq'" />
    <SubjectiveView v-else-if="view === 'subjective'" />
    <MockView v-else-if="view === 'mock'" @go="go" />
  </main>
  <footer class="site">
    <div class="wrap">
      <div class="card" style="margin-bottom: 0">
        <p style="margin-bottom: 0.4rem">
          <strong>TDS Forge — Specify. Verify. Score.</strong> Predictions are based on the May 2026
          end-term paper structure, the
          <a href="https://github.com/sanand0/tools-in-data-science-public/tree/main/2026-09" target="_blank" rel="noopener">Sep 2026 course content</a>,
          and the themes on <a href="https://talks.s-anand.net/" target="_blank" rel="noopener">Prof. Anand’s Talks page</a>.
          All notes and questions here are original practice material written for revision — they are
          predictions, not the actual paper.
        </p>
        <p class="small" style="margin-bottom: 0">
          Built with Vue 3 + Vite. Run it locally with <code>npm install</code> then <code>npm run dev</code> —
          see the README in the project zip.
        </p>
      </div>
    </div>
  </footer>
</template>
