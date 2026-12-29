'use client'

import { relativeDateLabel, timeLabel } from '@/lib/dates'
import { messages } from '@/lib/messages'
import { type DayView, reasonLabel, type TaskGroup, viewPlan } from '@/lib/plan-view'
import type { Plan, Subject } from '@/lib/types'
import { cn } from '@/lib/utils'

type PlanScreenProps = {
  today: string
  plan: Plan
  subjects: Subject[]
}

export function PlanScreen({ today, plan, subjects }: PlanScreenProps) {
  const { days, extra } = viewPlan(plan, subjects, today)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">데일리 플랜</h1>

      {days.length === 0 && <p className="text-base text-muted-foreground">{messages.plan.nothingLeft}</p>}
      <ol className="flex flex-col gap-4 empty:hidden">
        {days.map((day) => (
          <li key={day.date}>
            <DayCard day={day} today={today} />
          </li>
        ))}
      </ol>

      <section
        aria-labelledby="extra-time-title"
        className="flex flex-col gap-2 rounded-lg border-2 border-dashed border-border px-4 py-4 text-muted-foreground"
      >
        <h2 id="extra-time-title" className="text-sm font-semibold">
          시간이 남으면 보기
        </h2>
        {extra.length === 0 ? (
          <p className="text-base">{messages.plan.allAssigned}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {extra.map((task) => (
              <li key={task.subjectId} className="flex items-baseline justify-between gap-3 text-base">
                <span className="min-w-0">{task.name}</span>
                <span className="shrink-0 tabular-nums">{`${task.slots.length}시간`}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function examLines(exams: DayView['exams']) {
  const untimed = exams.filter((exam) => exam.time === null).map((exam) => exam.name)
  const timed = exams.flatMap(({ name, time }) => (time === null ? [] : [`${name} ${timeLabel(time)}`]))
  return [...(untimed.length > 0 ? [untimed.join(', ')] : []), ...timed]
}

function DayCard({ day, today }: { day: DayView; today: string }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-border">
      {day.exams.length > 0 && (
        <div className="border-b border-border bg-foreground px-4 py-2 text-sm font-bold text-background">
          {examLines(day.exams).map((line, index) => (
            <p key={index}>{`시험: ${line}`}</p>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3">
        <h2 className="text-base font-bold">{relativeDateLabel(day.date, today)}</h2>
        <span className="shrink-0 text-sm font-semibold text-muted-foreground tabular-nums">
          {day.emptyKind === 'examDay' ? '시험 날' : `${day.hours}시간`}
        </span>
      </div>
      {day.emptyKind === 'rest' && <EmptyDay>{messages.plan.restDay}</EmptyDay>}
      {day.emptyKind === 'nothingLeft' && <EmptyDay>{messages.plan.nothingLeft}</EmptyDay>}
      {day.tasks.length > 0 && (
        <ol className="flex flex-col gap-1 px-2 pb-3">
          {day.tasks.map((task, index) => (
            <li key={task.subjectId}>
              <TaskRow task={task} rank={index + 1} date={day.date} />
            </li>
          ))}
        </ol>
      )}
    </article>
  )
}

function EmptyDay({ children }: { children: string }) {
  return <p className="px-4 pb-4 text-base text-muted-foreground">{children}</p>
}

function TaskRow({ task, rank, date }: { task: TaskGroup; rank: number; date: string }) {
  const isTop = rank === 1

  return (
    <div
      className={cn(
        'flex flex-col gap-1 rounded-lg py-3 pr-2',
        isTop ? 'border-l-[6px] border-highlight bg-muted pl-3' : 'pl-[18px]',
      )}
    >
      <div className="flex items-baseline gap-3">
        <span className="w-4 shrink-0 text-sm font-bold text-muted-foreground tabular-nums">
          <span className="sr-only">순위 </span>
          {rank}
        </span>
        <span className={cn('min-w-0 flex-1', isTop ? 'text-xl font-bold' : 'text-base font-semibold')}>
          {task.name}
        </span>
        <span className={cn('shrink-0 text-base tabular-nums', isTop && 'font-bold')}>
          {`${task.slots.length}시간`}
        </span>
      </div>
      <p className="pl-7 text-sm text-muted-foreground">{reasonLabel(task.slots[0], date)}</p>
    </div>
  )
}
