<script setup>
import { ref } from 'vue'
import AppHeader from './components/AppHeader.vue'
import HomeView from './components/HomeView.vue'
import NotesView from './components/NotesView.vue'
import McqView from './components/McqView.vue'
import MsqView from './components/MsqView.vue'
import SubjectiveView from './components/SubjectiveView.vue'
import MockView from './components/MockView.vue'
import TrackerView from './components/TrackerView.vue'
import CheatSheetView from './components/CheatSheetView.vue'
import FlashcardsView from './components/FlashcardsView.vue'
import { applyTheme, initialTheme } from './composables/useProgress.js'

const view = ref('home')
const theme = ref(initialTheme())
const navPayload = ref({})
const fullMockActive = ref(false)
const pendingNav = ref(null)

function go(next, payload) {
  if (fullMockActive.value && view.value === 'mock' && next !== 'mock') {
    pendingNav.value = { next, payload: payload || {} }
    window.scrollTo(0, 0)
    return
  }
  view.value = next
  navPayload.value = payload || {}
  pendingNav.value = null
  window.scrollTo(0, 0)
}
function confirmLeaveMock() {
  const target = pendingNav.value
  pendingNav.value = null
  fullMockActive.value = false
  if (target) go(target.next, target.payload)
}
function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  applyTheme(theme.value)
}
</script>

<template>
  <AppHeader :view="view" :theme="theme" @go="go" @toggle-theme="toggleTheme" />
  <main class="wrap">
    <div v-if="pendingNav" class="card callout" role="alert">
      <strong>Leave the paper-pattern mock?</strong> A paper-pattern mock is in progress. Leaving now discards
      this attempt — nothing will be scored.
      <div class="btn-row left" style="margin-top: 0.6rem">
        <button type="button" class="btn danger" @click="confirmLeaveMock">Yes, leave and discard</button>
        <button type="button" class="btn secondary" @click="pendingNav = null">Stay in the mock</button>
      </div>
    </div>
    <HomeView v-if="view === 'home'" @go="go" />
    <NotesView v-else-if="view === 'notes'" :key="'notes-' + (navPayload.search || '')" :initial-search="navPayload.search || ''" />
    <McqView v-else-if="view === 'mcq'" :key="'mcq-' + (navPayload.tier || '') + '-' + (navPayload.topic || '')" :initial-topic="navPayload.topic || ''" :initial-tier="navPayload.tier || ''" />
    <MsqView v-else-if="view === 'msq'" :key="'msq-' + (navPayload.tier || '') + '-' + (navPayload.topic || '')" :initial-topic="navPayload.topic || ''" :initial-tier="navPayload.tier || ''" />
    <SubjectiveView v-else-if="view === 'subjective'" :key="'subjective-' + (navPayload.tier || '')" :initial-tier="navPayload.tier || ''" />
    <MockView v-else-if="view === 'mock'" @go="go" @mock-active="fullMockActive = $event" />
    <TrackerView v-else-if="view === 'tracker'" @go="go" />
    <CheatSheetView v-else-if="view === 'cheat'" />
    <FlashcardsView v-else-if="view === 'cards'" />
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
          Made by <a href="https://hi-sarang.vercel.app/" target="_blank" rel="noopener">Sarang</a>
        </p>
      </div>
    </div>
  </footer>
</template>
