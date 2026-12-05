import { GRADE_LABELS, t } from '../labels'
import type { GradeCode } from '../types'

interface Props {
  grade: GradeCode
  testId?: string
}

export default function GradeBadge({ grade, testId }: Props) {
  return (
    <span className={`grade-badge grade-${grade.toLowerCase()}`} data-testid={testId} title={`${t.grade} ${grade}`}>
      <span className="grade-code">{grade}</span>
      <span className="grade-label">{GRADE_LABELS[grade]}</span>
    </span>
  )
}
