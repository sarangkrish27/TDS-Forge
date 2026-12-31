import { reactive, watch } from 'vue'

// Progress + theme persistence. Keys match the original study site so
// progress carries over. Everything is stored only in this browser.
const STORE_KEY = 'tds-endterm-sep2026-v1'
export const THEME_KEY = 'tds-endterm-theme-v1'

function defaultProgress() {
  return { attempts: {}, notesRead: [], subjective: {}, bookmarks: [], flashcards: {} }
}

function load() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY)
    if (!raw) return defaultProgress()
    const parsed = JSON.parse(raw)
    return {
      attempts: parsed.attempts || {},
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

export function recordAttempt(id, selected, correct) {
  progress.attempts[id] = { selected: [...selected], correct }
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
