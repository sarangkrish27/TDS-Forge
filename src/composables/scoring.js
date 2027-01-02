// Shared objective scoring — the single source of truth for practice,
// both mocks and the tracker.
//
// Institute MSQ rule: selecting a subset of the correct options with NO
// wrong option earns partial marks, proportional to the share picked
// (question marks × correct selected ÷ total correct; most MSQs are
// 2 marks, the paper-pattern mock's designated MSQ is 3). Selecting any wrong
// option zeroes the whole question, however many correct ones were also
// picked. An empty selection earns 0. MCQ is unchanged: 1 mark for the
// correct option, otherwise 0.
export function scoreQuestion(question, selected = []) {
  const isMsq = question.kind === 'msq'
  const max = Number.isFinite(question.marks) ? question.marks : isMsq ? 2 : 1
  const answer = new Set(question.answer || [])
  const picks = [...new Set((selected || []).filter((i) => Number.isInteger(i)))]
  const correctSelected = picks.filter((i) => answer.has(i)).length
  const wrongSelected = picks.length - correctSelected
  const totalCorrect = answer.size
  const missed = totalCorrect - correctSelected

  let earned = 0
  if (isMsq) {
    if (wrongSelected === 0 && totalCorrect > 0) {
      earned = (max * correctSelected) / totalCorrect
    }
  } else if (picks.length === 1 && correctSelected === 1) {
    earned = max
  }

  const correct = earned === max
  const partial = earned > 0 && earned < max
  return {
    earned,
    max,
    correct,
    partial,
    status: correct ? 'full' : partial ? 'partial' : 'zero',
    correctSelected,
    wrongSelected,
    missed,
    totalCorrect,
  }
}

// Score a stored attempt. Attempts saved before partial marking existed
// only carry { selected, correct }; recomputing from the stored selected
// indices gives them their partial marks retroactively. (Option-order
// migration in useProgress.js runs first, so indices are current.)
export function attemptScore(question, attempt) {
  if (!attempt) return null
  if (Array.isArray(attempt.selected)) return scoreQuestion(question, attempt.selected)
  if (Number.isFinite(attempt.earned) && Number.isFinite(attempt.max)) {
    const { earned, max } = attempt
    const correct = earned === max
    const partial = earned > 0 && earned < max
    return {
      earned,
      max,
      correct,
      partial,
      status: correct ? 'full' : partial ? 'partial' : 'zero',
      correctSelected: 0,
      wrongSelected: 0,
      missed: 0,
      totalCorrect: (question.answer || []).length,
    }
  }
  return scoreQuestion(question, [])
}

// Marks to 2 decimal places with trailing zeros trimmed: 2, 1.33, 0.67, 0.
export function formatMarks(value) {
  const rounded = Math.round((Number(value) || 0) * 100) / 100
  return String(rounded === 0 ? 0 : rounded)
}
