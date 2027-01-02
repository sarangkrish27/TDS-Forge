// Tier aggregation. The Normal banks (mcq / msq / subjective exports) are the
// original questions, unchanged — mocks keep drawing only from those. Exam
// level mirrors May 2026 difficulty (close options); Harder than exam is a
// step above. Tracker/home totals use the *All aggregates.
import { mcq } from './mcq.js'
import { mcqExam } from './mcq-exam.js'
import { mcqHard } from './mcq-hard.js'
import { msq } from './msq.js'
import { msqExam } from './msq-exam.js'
import { msqHard } from './msq-hard.js'
import { subjective } from './subjective.js'
import { subjectiveExam } from './subjective-exam.js'
import { subjectiveHard } from './subjective-hard.js'

export const TIERS = [
  { id: 'normal', label: 'Normal practice' },
  { id: 'exam', label: 'Exam level' },
  { id: 'hard', label: 'Harder than exam' },
]

export function tierLabel(id) {
  const t = TIERS.find((x) => x.id === id)
  return t ? t.label : 'Normal practice'
}

export const mcqByTier = { normal: mcq, exam: mcqExam, hard: mcqHard }
export const msqByTier = { normal: msq, exam: msqExam, hard: msqHard }
export const subjectiveByTier = { normal: subjective, exam: subjectiveExam, hard: subjectiveHard }

export const mcqAll = [...mcq, ...mcqExam, ...mcqHard]
export const msqAll = [...msq, ...msqExam, ...msqHard]
export const subjectiveAll = [...subjective, ...subjectiveExam, ...subjectiveHard]
export const objectiveAll = [...mcqAll, ...msqAll]
