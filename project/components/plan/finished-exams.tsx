import { dateLabel } from '@/lib/dates'
import type { Subject } from '@/lib/types'

type FinishedExamsProps = {
  today: string
  subjects: Subject[]
  onUndo: (id: string) => void
  onDelete: (id: string) => void
}

const buttonClass =
  'flex h-11 shrink-0 items-center rounded-md px-2 text-sm font-medium hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground'

export function FinishedExams({ today, subjects, onUndo, onDelete }: FinishedExamsProps) {
  const recentFirst = [...subjects].sort((a, b) => b.examDate.localeCompare(a.examDate))

  return (
    <section
      aria-labelledby="finished-exams-title"
      className="flex flex-col gap-1 rounded-lg border-2 border-dashed border-border px-4 py-3 text-muted-foreground"
    >
      <h2 id="finished-exams-title" className="text-sm font-semibold">
        끝난 시험
      </h2>
      <ul>
        {recentFirst.map((subject) => {
          const name = subject.name || '이름 없는 과목'
          return (
            <li key={subject.id} className="flex items-center gap-1">
              <span className="flex min-w-0 flex-1 flex-wrap gap-x-3 py-2 text-base">
                <span className="min-w-0">{name}</span>
                <span className="shrink-0 tabular-nums">{dateLabel(subject.examDate)}</span>
              </span>
              {subject.finishedOn === today && (
                <button type="button" onClick={() => onUndo(subject.id)} aria-label={`${name} 되돌리기`} className={buttonClass}>
                  되돌리기
                </button>
              )}
              <button type="button" onClick={() => onDelete(subject.id)} aria-label={`${name} 삭제`} className={buttonClass}>
                삭제
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
