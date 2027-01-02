import { reactive, watch } from 'vue'
import { scoreQuestion } from './scoring.js'

// Progress + theme persistence. Keys match the original study site so
// progress carries over. Everything is stored only in this browser.
const STORE_KEY = 'tds-endterm-sep2026-v1'
export const THEME_KEY = 'tds-endterm-theme-v1'
// v3: attempts also store earned/max/status from the shared scoring helper
// (MSQ partial marking). Older attempts keep { selected, correct } and are
// rescored from their selected indices wherever they are displayed.
const STORE_VERSION = 3

// Jan 2027 answer-pattern fix: MCQ/MSQ options were reordered (answer keys
// unchanged) so position/length no longer predict correctness. Attempts saved
// before that store selected option indices in the OLD order, so they are
// remapped once on load. Each string maps old index -> new index per question
// (character at the old index is the new index). Bookmarks are by question id
// and need no migration.
const OPTION_INDEX_MIGRATION_V2 = {
  'mcq-01': '2301', 'mcq-02': '1302', 'mcq-03': '3021', 'mcq-04': '2031',
  'mcq-05': '3210', 'mcq-06': '3120', 'mcq-07': '1302', 'mcq-08': '1320',
  'mcq-09': '3012', 'mcq-10': '0213', 'mcq-11': '1302', 'mcq-12': '1023',
  'mcq-13': '2103', 'mcq-14': '3012', 'mcq-15': '0231', 'mcq-16': '3120',
  'mcq-17': '3012', 'mcq-18': '0123', 'mcq-19': '2310', 'mcq-20': '2310',
  'mcq-21': '1302', 'mcq-22': '0132', 'mcq-23': '3102', 'mcq-24': '1203',
  'mcq-25': '0132', 'mcq-26': '1032', 'mcq-27': '1230', 'mcq-28': '3012',
  'mcq-29': '1203', 'mcq-30': '1203', 'mcq-31': '0312', 'mcq-32': '3120',
  'mcq-33': '2103', 'mcq-34': '3021', 'mcq-35': '0312', 'mcq-36': '3021',
  'mcq-37': '0123', 'mcq-38': '0321', 'mcq-39': '1023', 'mcq-40': '2103',
  'mcq-41': '1023', 'mcq-42': '3120', 'mcq-43': '2031', 'mcq-44': '0312',
  'mcq-45': '1230', 'mcq-46': '1032', 'mcq-47': '0321', 'mcq-48': '3210',
  'mcq-49': '1032', 'mcq-50': '2310', 'mcq-51': '2013', 'mcq-52': '3021',
  'mcq-53': '3201', 'mcq-54': '3120', 'mcq-55': '0321', 'mcq-56': '3201',
  'msq-01': '153402', 'msq-02': '025341', 'msq-03': '315402', 'msq-04': '120453',
  'msq-05': '341025', 'msq-06': '140325', 'msq-07': '534210', 'msq-08': '123054',
  'msq-09': '053124', 'msq-10': '314025', 'msq-11': '403215', 'msq-12': '425013',
  'msq-13': '451320', 'msq-14': '532014', 'msq-15': '452031', 'msq-16': '413205',
  'msq-17': '123504', 'msq-18': '243510', 'msq-19': '321450', 'msq-20': '234105',
  'msq-21': '052134', 'msq-22': '013254', 'msq-23': '135402', 'msq-24': '023145',
}

function migrateAttempts(attempts) {
  const migrated = {}
  for (const [id, attempt] of Object.entries(attempts || {})) {
    const map = OPTION_INDEX_MIGRATION_V2[id]
    if (!map || !attempt || !Array.isArray(attempt.selected)) {
      migrated[id] = attempt
      continue
    }
    const selected = [...new Set(attempt.selected.map((i) => Number(map[i])).filter((i) => Number.isInteger(i)))]
    migrated[id] = { ...attempt, selected }
  }
  return migrated
}

function defaultProgress() {
  return { version: STORE_VERSION, attempts: {}, notesRead: [], subjective: {}, bookmarks: [], flashcards: {} }
}

function load() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY)
    if (!raw) return defaultProgress()
    const parsed = JSON.parse(raw)
    return {
      version: STORE_VERSION,
      attempts:
        // Option-order migration applies only to pre-v2 stores; v2+ indices
        // are already in the current option order and must not remap again.
        parsed.version >= 2
          ? parsed.attempts || {}
          : migrateAttempts(parsed.attempts || {}),
      notesRead: parsed.notesRead || [],
      subjective: parsed.subjective || {},
      bookmarks: parsed.bookmarks || [],
      flashcards: parsed.flashcards || {},
    }
  } catch (e) {
    return defaultProgress()
  }
}

export const progress = reactive(load())
export const storageOK = (() => {
  try {
    window.localStorage.setItem('__tds_forge_probe__', '1')
    window.localStorage.removeItem('__tds_forge_probe__')
    return true
  } catch (e) {
    return false
  }
})()

watch(
  progress,
  () => {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(progress))
    } catch (e) {
      /* storage unavailable (private mode) — progress lives in memory */
    }
  },
  { deep: true },
)

export function attemptOf(id) {
  return progress.attempts[id] || null
}

export function recordAttempt(question, selected) {
  const result = scoreQuestion(question, selected)
  progress.attempts[question.id] = {
    selected: [...selected],
    correct: result.correct, // full marks only; partials are not "correct"
    earned: result.earned,
    max: result.max,
    status: result.status,
  }
  return result
}

export function toggleNoteRead(id) {
  const i = progress.notesRead.indexOf(id)
  if (i === -1) progress.notesRead.push(id)
  else progress.notesRead.splice(i, 1)
}

export function subjectiveState(id) {
  if (!progress.subjective[id]) {
    progress.subjective[id] = { draft: '', selfScore: null, revealed: false }
  }
  return progress.subjective[id]
}

export function resetProgress() {
  const fresh = defaultProgress()
  progress.version = fresh.version
  progress.attempts = fresh.attempts
  progress.notesRead = fresh.notesRead
  progress.subjective = fresh.subjective
  progress.bookmarks = fresh.bookmarks
  progress.flashcards = fresh.flashcards
}

export function isBookmarked(id) {
  return progress.bookmarks.includes(id)
}

export function toggleBookmark(id) {
  const i = progress.bookmarks.indexOf(id)
  if (i === -1) progress.bookmarks.push(id)
  else progress.bookmarks.splice(i, 1)
}

export function setFlashcard(id, known) {
  progress.flashcards[id] = known ? 'known' : 'unknown'
}

export function initialTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme)
  document.documentElement.style.colorScheme = theme
  try {
    window.localStorage.setItem(THEME_KEY, theme)
  } catch (e) {
    /* ignore */
  }
}
