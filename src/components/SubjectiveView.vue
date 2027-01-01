<script setup>
import { computed, ref } from 'vue'
import { subjective } from '../data/subjective.js'
import { isBookmarked, subjectiveState, toggleBookmark } from '../composables/useProgress.js'

const setFilter = ref('All sets')
const shown = computed(() =>
  subjective.filter((t) => {
    if (setFilter.value === 'Set 1' && t.set !== 1) return false
    if (setFilter.value === 'Set 2' && t.set !== 2) return false
    if (setFilter.value === 'Bookmarked' && !isBookmarked(t.id)) return false
    return true
  }),
)

function words(text) {
  const t = (text || '').trim()
  return t ? t.split(/\s+/).length : 0
}
</script>

<template>
  <section class="card">
    <h2>Subjective Practice</h2>
    <p class="muted">
      Twenty tasks in two sets, mirroring the May paper’s short-answer types — write a robust
      prompt, pick context cards, ask stakeholder questions, design a rubric, audit by probability
      × impact, fix flawed AI advice in one edit, and read an agent trace. Set 2 uses fresh
      scenarios, including paired audit and flawed-advice sequences. Write your answer first,
      inside the word limit, and only then reveal the model answer and grade yourself honestly
      against the rubric. Remember the shape that earns marks: decision first, mechanism or
      number second, risk and next check last.
    </p>
    <div class="callout">
      <strong>Subjective answers are graded by AI agents against a rubric</strong> — not by a human
      examiner. Write each marking point explicitly: decision in the first line, keywords from
      the question, numbered points, numbers with units, explicit exclusions (“I would NOT…”).
      Implied points earn nothing: if it isn’t written, it isn’t marked.
    </div>
    <div class="filters">
      <label>Set
        <select v-model="setFilter">
          <option>All sets</option><option>Set 1</option><option>Set 2</option><option>Bookmarked</option>
        </select>
      </label>
    </div>
    <p class="small muted">Showing {{ shown.length }} of {{ subjective.length }} tasks</p>
  </section>

  <p v-if="!shown.length" class="card muted">No tasks match that filter yet. Bookmark a task with its ☆ button and it will appear here.</p>
  <section v-for="t in shown" :key="t.id" class="card">
    <div class="meta">
      <span class="badge">Set {{ t.set }} · {{ t.topic }}</span>
      <span class="badge">{{ t.marks }} marks</span>
      <span class="badge">≤ {{ t.wordLimit }} words</span>
      <span v-if="subjectiveState(t.id).selfScore != null" class="badge done">
        ✓ Self-graded {{ subjectiveState(t.id).selfScore }} / {{ t.marks }}
      </span>
      <button
        type="button"
        class="bookmark-btn"
        :aria-pressed="isBookmarked(t.id)"
        :aria-label="(isBookmarked(t.id) ? 'Remove bookmark from' : 'Bookmark') + ' this task'"
        @click="toggleBookmark(t.id)"
      >
        {{ isBookmarked(t.id) ? '★ Bookmarked' : '☆ Bookmark' }}
      </button>
    </div>
    <h3>{{ t.title }}</h3>
    <p class="prompt-text">{{ t.prompt }}</p>

    <label :for="'ans-' + t.id"><strong>Your answer</strong></label>
    <textarea
      :id="'ans-' + t.id"
      class="answer"
      v-model="subjectiveState(t.id).draft"
      placeholder="Decision: … then numbered points, one rubric point each…"
    ></textarea>
    <div class="word-count" :class="{ over: words(subjectiveState(t.id).draft) > t.wordLimit }">
      {{ words(subjectiveState(t.id).draft) }} / {{ t.wordLimit }} words
      <template v-if="words(subjectiveState(t.id).draft) > t.wordLimit"> — over the limit; cut adjectives and restatement first.</template>
    </div>

    <div class="btn-row left">
      <button
        type="button"
        class="btn"
        :class="{ secondary: subjectiveState(t.id).revealed }"
        @click="subjectiveState(t.id).revealed = !subjectiveState(t.id).revealed"
      >
        {{ subjectiveState(t.id).revealed ? 'Hide model answer' : 'Reveal model answer & rubric' }}
      </button>
    </div>

    <div v-if="subjectiveState(t.id).revealed">
      <h3 style="margin-top: 1.1rem">Model answer</h3>
      <div class="model-answer">{{ t.modelAnswer }}</div>
      <div v-if="t.examinerNote" class="deep"><strong>What the AI grader checks.</strong> {{ t.examinerNote }}</div>
      <h3>Rubric — grade yourself honestly</h3>
      <ul class="tight">
        <li v-for="(r, i) in t.rubric" :key="i">{{ r }}</li>
      </ul>
      <div class="score-row">
        <strong>Your score:</strong>
        <button
          v-for="s in t.marks + 1"
          :key="s"
          type="button"
          class="score-btn"
          :aria-pressed="subjectiveState(t.id).selfScore === s - 1"
          @click="subjectiveState(t.id).selfScore = s - 1"
        >
          {{ s - 1 }}
        </button>
        <span class="muted small">out of {{ t.marks }}</span>
      </div>
    </div>
  </section>
</template>
