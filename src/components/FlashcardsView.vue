<script setup>
import { computed, ref } from 'vue'
import { notes } from '../data/notes.js'
import { progress, setFlashcard } from '../composables/useProgress.js'

// Cards are generated from every note's rapid-recall checks.
const allCards = notes.flatMap((n) =>
  n.recall.map((r, i) => ({
    id: n.id + '-' + i,
    note: n.title,
    week: n.week,
    q: r.q,
    a: r.a,
  })),
)

const deck = ref([...allCards])
const pos = ref(0)
const flipped = ref(false)
const onlyUnknown = ref(false)

const visibleDeck = computed(() =>
  onlyUnknown.value
    ? deck.value.filter((c) => progress.flashcards[c.id] !== 'known')
    : deck.value,
)
const card = computed(() => visibleDeck.value[pos.value] || null)
const knownCount = computed(
  () => allCards.filter((c) => progress.flashcards[c.id] === 'known').length,
)
const unknownCount = computed(
  () => allCards.filter((c) => progress.flashcards[c.id] === 'unknown').length,
)

function shuffle() {
  const a = [...deck.value]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  deck.value = a
  pos.value = 0
  flipped.value = false
}
function move(delta) {
  const len = visibleDeck.value.length
  if (!len) return
  pos.value = (pos.value + delta + len) % len
  flipped.value = false
}
function grade(known) {
  if (!card.value) return
  setFlashcard(card.value.id, known)
  // In "only unknown" mode the graded card may leave the deck; stay in place.
  if (!onlyUnknown.value || !known) move(1)
  else {
    flipped.value = false
    if (pos.value >= visibleDeck.value.length) pos.value = Math.max(0, visibleDeck.value.length - 1)
  }
}
function toggleOnlyUnknown() {
  onlyUnknown.value = !onlyUnknown.value
  pos.value = 0
  flipped.value = false
}
</script>

<template>
  <section class="card">
    <h2>Flashcards</h2>
    <p class="muted">
      {{ allCards.length }} cards generated from the notes’ rapid-recall checks. Say the answer
      aloud, flip the card, then grade yourself honestly — your know / don’t-know progress is saved.
    </p>
    <p>
      <strong>{{ knownCount }} known · {{ unknownCount }} don’t know · {{ allCards.length - knownCount - unknownCount }} unseen</strong>
    </p>
    <div class="bar" role="img" :aria-label="knownCount + ' of ' + allCards.length + ' flashcards known'">
      <div :style="{ width: Math.round((knownCount / allCards.length) * 100) + '%' }"></div>
    </div>
    <div class="btn-row left" style="margin-top: 1rem">
      <button type="button" class="btn secondary" @click="shuffle">Shuffle deck</button>
      <button
        type="button"
        class="btn secondary"
        :aria-pressed="onlyUnknown"
        @click="toggleOnlyUnknown"
      >
        {{ onlyUnknown ? 'Showing: don’t-know + unseen' : 'Show only don’t-know + unseen' }}
      </button>
    </div>
  </section>

  <section v-if="card" class="card flashcard">
    <div class="meta">
      <span class="badge">{{ card.week }}</span>
      <span class="badge">Card {{ pos + 1 }} / {{ visibleDeck.length }}</span>
      <span
        v-if="progress.flashcards[card.id]"
        class="badge"
        :class="progress.flashcards[card.id] === 'known' ? 'done' : 'missed'"
      >
        {{ progress.flashcards[card.id] === 'known' ? '✓ Known' : '✗ Don’t know yet' }}
      </span>
    </div>
    <p class="small muted">{{ card.note }}</p>
    <p class="flash-q">{{ card.q }}</p>
    <div v-if="flipped" class="flash-a" aria-live="polite">{{ card.a }}</div>
    <div class="btn-row left">
      <button type="button" class="btn" @click="flipped = !flipped">
        {{ flipped ? 'Hide answer' : 'Flip — show answer' }}
      </button>
      <button type="button" class="btn secondary" @click="move(-1)">← Previous</button>
      <button type="button" class="btn secondary" @click="move(1)">Next →</button>
    </div>
    <div v-if="flipped" class="btn-row left" style="margin-top: 0.6rem">
      <button type="button" class="btn" @click="grade(true)">✓ I knew this</button>
      <button type="button" class="btn danger" @click="grade(false)">✗ I didn’t know</button>
    </div>
  </section>
  <section v-else class="card">
    <h3>Deck cleared 🎉</h3>
    <p class="muted">
      Every card is marked known. Switch back to the full deck to run through them again, or
      shuffle for a final check.
    </p>
    <div class="btn-row left">
      <button type="button" class="btn" @click="toggleOnlyUnknown">Show full deck</button>
    </div>
  </section>
</template>
