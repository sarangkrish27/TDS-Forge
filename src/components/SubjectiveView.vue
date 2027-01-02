<script setup>
import { computed, ref } from 'vue'
import TierPicker from './TierPicker.vue'
import OutputFormat from './OutputFormat.vue'
import FormattedText from './FormattedText.vue'
import { subjectiveByTier, TIERS, tierLabel } from '../data/tiers.js'
import { isBookmarked, progress, subjectiveState, toggleBookmark } from '../composables/useProgress.js'
import { validateExactCount } from '../composables/validation.js'

const props = defineProps({ initialTier: { type: String, default: '' } })

const DESCS = {
  normal: 'The original 20 tasks in two sets, mirroring the May paper’s short-answer types.',
  exam: 'Paper-exact: the nine May short-answer types at May marks, word limits and formats (200/60/400/400/100/120/90/30/30), plus a practice-only delegation brief.',
  hard: 'A step above the paper: conflicting constraints and incomplete data where you must state assumptions explicitly.',
}
const INTROS = {
  normal:
    'Twenty tasks in two sets, mirroring the May paper’s short-answer types — write a robust prompt, pick context cards, ask stakeholder questions, design a rubric, audit by probability × impact, fix flawed AI advice in one edit, and read an agent trace. Set 2 uses fresh scenarios, including paired audit and flawed-advice sequences. Write your answer first, inside the word limit, and only then reveal the model answer and grade yourself honestly against the rubric.',
  exam:
    'Paper-exact Exam level: the nine May short-answer types in May order, at May marks and May word limits — prompt 200, cards 60, stakeholder 400, rubric 400 (max 60/check), audit 100, choose-3 120 (max 30/claim), one-edit 90, valid statements 30, trace 30 — with May formats (exactly five letters + one uncertainty; letters separated by commas only). These nine are the paper-pattern mock’s subjective section; the delegation brief is practice-only. Normal/Harder limits are practice scaffolding. Write first, inside the limit, then reveal the model answer.',
  hard:
    'Harder than the exam: constraints conflict and data is incomplete, so state your assumptions out loud and show which constraint each decision protects. Write first, then compare with the model answer.',
}

const tier = ref(props.initialTier || null)
const setFilter = ref('All tasks')
const tasks = computed(() => (tier.value ? subjectiveByTier[tier.value] : []))
const tiers = computed(() =>
  TIERS.map((t) => {
    const bank = subjectiveByTier[t.id]
    const done = bank.filter((task) => progress.subjective[task.id]?.selfScore != null).length
    return { ...t, desc: DESCS[t.id], count: bank.length, done, extra: done + ' self-graded' }
  }),
)
const shown = computed(() =>
  tasks.value.filter((t) => {
    if (tier.value === 'normal' && setFilter.value === 'Set 1' && t.set !== 1) return false
    if (tier.value === 'normal' && setFilter.value === 'Set 2' && t.set !== 2) return false
    if (setFilter.value === 'Bookmarked' && !isBookmarked(t.id)) return false
    return true
  }),
)

function open(id) {
  tier.value = id
  setFilter.value = 'All tasks'
  window.scrollTo(0, 0)
}
function back() {
  tier.value = null
  setFilter.value = 'All tasks'
  window.scrollTo(0, 0)
}
function words(text) {
  const t = (text || '').trim()
  return t ? t.split(/\s+/).length : 0
}
</script>

<template>
  <TierPicker
    v-if="!tier"
    title="Subjective Practice — choose your level"
    intro="Three levels of short-answer practice — where 51% of the marks live. Normal practice is the original two sets; Exam level is paper-exact (May types, marks, word limits and formats); Harder than exam adds conflicting constraints and incomplete data."
    :tiers="tiers"
    @select="open"
  />

  <template v-else>
    <section class="card">
      <div class="btn-row left" style="margin-bottom: 0.7rem">
        <button type="button" class="btn secondary" @click="back">← All subjective sections</button>
      </div>
      <h2>Subjective Practice — {{ tierLabel(tier) }}</h2>
      <p class="muted">{{ INTROS[tier] }}</p>
      <div class="callout">
        <strong>Subjective answers are graded by AI agents against a rubric</strong> — not by a human
        examiner. Write each marking point explicitly: decision in the first line, keywords from
        the question, numbered points, numbers with units, explicit exclusions (“I would NOT…”).
        Implied points earn nothing: if it isn’t written, it isn’t marked. Follow each task’s
        stated <strong>Required output format</strong> exactly — exact keys and labels, one item
        per line, in order, no extra sections — because the grader checks format as well as
        content. The exam answer box is plain text only: no tables, no formatting — labels and
        order earn the marks, alignment earns nothing.
      </div>
      <div class="filters">
        <label>{{ tier === 'normal' ? 'Set' : 'Filter' }}
          <select v-model="setFilter">
            <option>All tasks</option>
            <template v-if="tier === 'normal'"><option>Set 1</option><option>Set 2</option></template>
            <option>Bookmarked</option>
          </select>
        </label>
      </div>
      <p class="small muted">Showing {{ shown.length }} of {{ tasks.length }} tasks</p>
    </section>

    <p v-if="!shown.length" class="card muted">No tasks match that filter yet. Bookmark a task with its ☆ button and it will appear here.</p>
    <section v-for="t in shown" :key="t.id" class="card">
      <div class="meta">
        <span class="badge">{{ tier === 'normal' ? 'Set ' + t.set : tierLabel(tier) }} · {{ t.topic }}</span>
        <span class="badge">{{ t.marks }} marks</span>
        <span class="badge">≤ {{ t.wordLimit }} words</span>
        <span v-if="tier === 'exam' && !t.practiceOnly" class="badge done">Paper-exact · mock Q{{ t.examOrder }}</span>
        <span v-if="t.practiceOnly" class="badge">Practice only — not in paper mock</span>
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
      <div v-if="t.pairNote" class="pair-note">
        <strong>Paired question.</strong> {{ t.pairNote }}
        <template v-if="t.pairSource">
          <div class="pair-answer">{{ subjectiveState(t.pairSource).draft || '(Your answer to the previous paired task will appear here once you write it — in the paper mock it is carried forward automatically.)' }}</div>
        </template>
      </div>
      <OutputFormat :format="t.outputFormat" />

      <label :for="'ans-' + t.id"><strong>Your answer</strong></label>
      <textarea
        :id="'ans-' + t.id"
        class="answer"
        v-model="subjectiveState(t.id).draft"
        placeholder="Write in the required output format above — exact labels/keys, in order…"
      ></textarea>
      <div class="word-count" :class="{ over: words(subjectiveState(t.id).draft) > t.wordLimit }">
        {{ words(subjectiveState(t.id).draft) }} / {{ t.wordLimit }} words
        <template v-if="words(subjectiveState(t.id).draft) > t.wordLimit"> — over the limit; cut adjectives and restatement first.</template>
      </div>
      <div v-if="validateExactCount(t, subjectiveState(t.id).draft)" class="count-warning" role="alert">
        {{ validateExactCount(t, subjectiveState(t.id).draft) }}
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
        <div class="model-answer"><FormattedText :text="t.modelAnswer" /></div>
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
</template>
