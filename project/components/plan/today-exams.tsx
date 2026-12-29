import { timeLabel } from '@/lib/dates'
import { messages } from '@/lib/messages'
import type { Subject } from '@/lib/types'

type TodayExamsProps = {
  exams: Subject[]
  onFinish: (id: string) => void
  onUndo: (id: string) => void
}

export function TodayExams({ exams, onFinish, onUndo }: TodayExamsProps) {
  return (
    <section aria-labelledby="today-exams-title" className="overflow-hidden rounded-lg border border-foreground">
      <h2 id="today-exams-title" className="bg-foreground px-4 py-2 text-sm font-bold text-background">
        {messages.exam.today}
      </h2>
      <ul className="flex flex-col gap-2 p-3 pl-4">
        {exams.map((subject) => {
          const isDone = subject.finishedOn !== null
          return (
            <li key={subject.id} className="flex items-center gap-3">
              <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
                <span className="min-w-0 text-base font-semibold">{subject.name}</span>
                <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                  {isDone ? '시험 끝' : subject.examTime && timeLabel(subject.examTime)}
                </span>
              </span>
              <button
                type="button"
                onClick={() => (isDone ? onUndo(subject.id) : onFinish(subject.id))}
                aria-label={`${subject.name} ${isDone ? '되돌리기' : '시험 끝났어요'}`}
                className="flex h-11 shrink-0 items-center rounded-lg border border-border px-3 text-sm font-bold hover:bg-muted focus-visible:outline-2 focus-visible:outline-foreground"
              >
                {isDone ? '되돌리기' : '시험 끝났어요'}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
