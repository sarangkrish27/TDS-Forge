// Exact-count validation for subjective answers (May paper: "exactly five
// cards", "exactly three claims", "exactly four letters", one edit).
// Warns, never hard-blocks drafting: a wrong count in the real paper is
// invalid, so the student should see it while writing, not after submit.
// Driven by per-task `validation` metadata in the data files:
//   { kind: 'letters', count, label }   letters on the Load/Audit/Valid line
//   { kind: 'letters-format', label }   letters separated by commas only
//   { kind: 'numbered', count, label }  numbered items (1. 2. 3. …)
//   { kind: 'audit-lines', count }      one labelled line per claim A–H
//   { kind: 'one-edit' }                Span replaced + Replacement ≤25 words
function words(text) {
  const t = (text || '').trim()
  return t ? t.split(/\s+/).length : 0
}
function lettersIn(line) {
  // Letters after the label colon if present, else the whole line.
  const after = line.includes(':') ? line.slice(line.indexOf(':') + 1) : line
  return (after.toUpperCase().match(/\b[A-L]\b/g) || [])
}
export function validateExactCount(task, text) {
  const v = task && task.validation
  const body = (text || '').trim()
  if (!v || !body) return null
  const lines = body.split('\n').map((l) => l.trim()).filter(Boolean)

  if (v.kind === 'letters') {
    const line = lines.find((l) => /^(load|cards|audit first|valid)\b/i.test(l)) || lines[0]
    const letters = lettersIn(line)
    if (letters.length !== v.count)
      return `⚠ Exact count: the task asks for exactly ${v.count} ${v.label} — your first line lists ${letters.length}. Fix the count before submitting; the grader checks it.`
    if (new Set(letters).size !== letters.length)
      return `⚠ Exact count: a letter is repeated in your ${v.label} — each of the ${v.count} must be different.`
    return null
  }
  if (v.kind === 'letters-format') {
    const line = lines.find((l) => /^valid\b/i.test(l)) || lines[0]
    const letters = lettersIn(line)
    if (!letters.length)
      return `⚠ Format: list the valid option letters separated by commas (e.g. A, D, G) — nothing else.`
    if (lines.length > 1 || words(body) > letters.length + 1)
      return `⚠ Format: May asks for the valid letters separated by commas only — extra justification earns nothing and risks contradicting your letters.`
    return null
  }
  if (v.kind === 'numbered') {
    const nums = lines
      .map((l) => l.match(/^(\d+)[.)]\s/))
      .filter(Boolean)
      .map((m) => Number(m[1]))
    const distinct = [...new Set(nums)]
    if (distinct.length !== v.count)
      return `⚠ Exact count: the task asks for exactly ${v.count} ${v.label} — you have ${distinct.length} numbered item(s). Number them 1–${v.count}.`
    return null
  }
  if (v.kind === 'audit-lines') {
    const claimLines = lines.filter((l) => /^[A-H]\s*:/.test(l))
    if (claimLines.length !== v.count)
      return `⚠ Exact count: one labelled line per claim, all ${v.count} (A–H) — you have ${claimLines.length}. Do not choose priorities in this part.`
    return null
  }
  if (v.kind === 'one-edit') {
    const span = lines.find((l) => /^span replaced\s*:/i.test(l))
    const repl = lines.find((l) => /^replacement\s*:/i.test(l))
    if (!span || !repl)
      return '⚠ Exact count: exactly one edit — label both “Span replaced:” and “Replacement:” so the grader can match the single edit.'
    const spanWords = words(span.replace(/^span replaced\s*:/i, '').replace(/["“”]/g, ''))
    const replWords = words(repl.replace(/^replacement\s*:/i, '').replace(/["“”]/g, '').replace(/\(\d+ words\)/, ''))
    const isInsert = /none|insert/i.test(span)
    if ((!isInsert && spanWords > 25) || replWords > 25)
      return `⚠ Exact count: one contiguous edit only — span ≤25 words (yours ${isInsert ? 'insert' : spanWords}) and replacement ≤25 words (yours ${replWords}).`
    return null
  }
  return null
}
