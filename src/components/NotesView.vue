<script setup>
import { computed, ref } from 'vue'
import { notes } from '../data/notes.js'
import { progress, toggleNoteRead } from '../composables/useProgress.js'

const props = defineProps({ initialSearch: { type: String, default: '' } })
const search = ref(props.initialSearch || '')
const priority = ref('All')
const revealed = ref({})

const filtered = computed(() =>
  notes.filter((n) => {
    if (priority.value !== 'All' && n.priority !== priority.value) return false
    if (search.value) {
      const hay = (n.title + ' ' + n.idea + ' ' + n.points.join(' ')).toLowerCase()
      if (!hay.includes(search.value.toLowerCase())) return false
    }
    return true
  }),
)

function toggleRecall(key) {
  revealed.value[key] = !revealed.value[key]
}
</script>

<template>
  <section class="card">
    <h2>Revision Notes</h2>
    <p class="muted">
      Thirteen notes organised by exam theme rather than by content page, because the paper tests
      principles inside new scenarios. Each note gives you the idea in plain English, a fuller
      explanation of why it matters, what typically goes wrong, the safe decision rule, the traps
      traps the questions set, and rapid recall checks. Read the High-priority notes first.
      One fact shapes the last note: subjective answers are graded by AI agents against a
      rubric, not by a human examiner — MCQ/MSQ are objective and separate.
    </p>
    <div class="filters">
      <label class="grow">Search
        <input v-model="search" type="search" placeholder="Search notes…" />
      </label>
      <label>Priority
        <select v-model="priority">
          <option>All</option><option>High</option><option>Medium</option><option>Low</option>
        </select>
      </label>
    </div>
    <p class="small muted">
      Showing {{ filtered.length }} of {{ notes.length }} · {{ progress.notesRead.length }} marked read
    </p>
  </section>

  <p v-if="!filtered.length" class="card muted">No notes match that search. Try a shorter word, or clear the priority filter.</p>

  <details v-for="n in filtered" :key="n.id" class="note">
    <summary>
      <span class="note-title">{{ n.title }}</span>
      <span class="meta" style="margin-bottom: 0">
        <span class="badge">{{ n.week }}</span>
        <span class="badge" :class="n.priority.toLowerCase()">{{ n.priority }} priority</span>
        <span v-if="progress.notesRead.includes(n.id)" class="badge done">✓ Read</span>
      </span>
    </summary>
    <div class="note-body">
      <p class="lead" style="margin-top: 1rem">{{ n.idea }}</p>
      <div v-if="n.deepDive" class="deep">
        <strong>In plain words.</strong> {{ n.deepDive }}
      </div>
      <h3>The points that earn marks</h3>
      <ul class="tight">
        <li v-for="(p, i) in n.points" :key="i">{{ p }}</li>
      </ul>
      <h3>What goes wrong</h3>
      <p>{{ n.goesWrong }}</p>
      <div class="rule"><strong>Safe decision rule:</strong> {{ n.safeRule }}</div>
      <h3>Traps to avoid</h3>
      <ul class="tight">
        <li v-for="(t, i) in n.traps" :key="i">{{ t }}</li>
      </ul>
      <h3>Rapid recall — answer aloud, then reveal</h3>
      <div v-for="(r, i) in n.recall" :key="i" class="recall">
        <div class="q">{{ r.q }}</div>
        <button type="button" class="link-btn" @click="toggleRecall(n.id + '-' + i)">
          {{ revealed[n.id + '-' + i] ? 'Hide answer' : 'Show answer' }}
        </button>
        <div v-if="revealed[n.id + '-' + i]" class="a">{{ r.a }}</div>
      </div>
      <div class="btn-row left" style="margin-top: 1rem">
        <button
          type="button"
          class="btn"
          :class="{ secondary: progress.notesRead.includes(n.id) }"
          @click="toggleNoteRead(n.id)"
        >
          {{ progress.notesRead.includes(n.id) ? '✓ Marked read — undo' : 'Mark as read' }}
        </button>
      </div>
    </div>
  </details>
</template>
