<script setup>
import { subjective } from '../data/subjective.js'
import { subjectiveState } from '../composables/useProgress.js'

function words(text) {
  const t = (text || '').trim()
  return t ? t.split(/\s+/).length : 0
}
</script>

<template>
  <section class="card">
    <h2>Subjective Practice</h2>
    <p class="muted">
      Ten tasks mirroring the May paper’s short-answer types — write a robust prompt, pick context
      cards, ask stakeholder questions, design a rubric, audit by probability × impact, fix flawed
      AI advice in one edit, and read an agent trace. Write your answer first, inside the word
      limit, and only then reveal the model answer and grade yourself honestly against the rubric.
      Remember the shape that earns marks: decision first, mechanism or number second, risk and
      next check last.
    </p>
  </section>

  <section v-for="(t, idx) in subjective" :key="t.id" class="card">
    <div class="meta">
      <span class="badge">Task {{ idx + 1 }} · {{ t.topic }}</span>
      <span class="badge">{{ t.marks }} marks</span>
      <span class="badge">≤ {{ t.wordLimit }} words</span>
      <span v-if="subjectiveState(t.id).selfScore != null" class="badge done">
        ✓ Self-graded {{ subjectiveState(t.id).selfScore }} / {{ t.marks }}
      </span>
    </div>
    <h3>{{ t.title }}</h3>
    <p class="prompt-text">{{ t.prompt }}</p>

    <label :for="'ans-' + t.id"><strong>Your answer</strong></label>
    <textarea
      :id="'ans-' + t.id"
      class="answer"
      v-model="subjectiveState(t.id).draft"
      placeholder="Write your answer here, decision first…"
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
      <div v-if="t.examinerNote" class="deep"><strong>What the examiner rewards.</strong> {{ t.examinerNote }}</div>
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
