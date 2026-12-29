'use client'

import { extraTimeItems, planDays, type PlanDay, type PlanTask } from '@/lib/mock-data'
import { messages } from '@/lib/messages'
import { cn } from '@/lib/utils'
import { ActionButton } from './action-button'

type PlanScreenProps = {
  isSplit: boolean
  onSplit: () => void
}

export function PlanScreen({ isSplit, onSplit }: PlanScreenProps) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">데일리 플랜</h1>

      <div aria-live="polite">
        {isSplit ? (
          <div className="flex flex-col gap-1 rounded-lg bg-muted px-4 py-3">
            <p className="text-base font-bold">할 일을 모두 나눴어요</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {messages.ai.disclaimer}
            </p>
          </div>
        ) : (
          <ActionButton onClick={onSplit}>AI로 할 일 나누기</ActionButton>
        )}
      </div>

      <ol className="flex flex-col gap-4">
        {planDays.map((day) => (
          <li key={day.id}>
            <DayCard day={day} showSubtasks={isSplit} />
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
        <ul className="flex flex-col gap-1">
          {extraTimeItems.map((item) => (
            <li key={item.id} className="flex items-center justify-between text-base">
              <span>{item.subject}</span>
              <span className="tabular-nums">{`${item.hours}시간`}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function DayCard({ day, showSubtasks }: { day: PlanDay; showSubtasks: boolean }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-border">
      {day.exams.length > 0 && (
        <p className="border-b border-border bg-foreground px-4 py-2 text-sm font-bold text-background">
          {`시험: ${day.exams.join(', ')}`}
        </p>
      )}
      <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3">
        <h2 className="text-base font-bold">{day.label}</h2>
        <span className="shrink-0 text-sm font-semibold text-muted-foreground tabular-nums">{day.totalLabel}</span>
      </div>
      {day.tasks.length > 0 && (
        <ol className="flex flex-col gap-1 px-2 pb-3">
          {day.tasks.map((task) => (
            <li key={task.id}>
              <TaskRow task={task} showSubtasks={showSubtasks} />
            </li>
          ))}
        </ol>
      )}
    </article>
  )
}

function TaskRow({ task, showSubtasks }: { task: PlanTask; showSubtasks: boolean }) {
  const isTop = task.rank === 1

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
          {task.rank}
        </span>
        <span className={cn('min-w-0 flex-1', isTop ? 'text-xl font-bold' : 'text-base font-semibold')}>
          {task.subject}
        </span>
        <span className={cn('shrink-0 tabular-nums', isTop ? 'text-base font-bold' : 'text-base')}>
          {`${task.hours}시간`}
        </span>
      </div>
      <p className="pl-7 text-sm text-muted-foreground">{task.reason}</p>
      {showSubtasks && task.subtasks.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1.5 border-t border-border pt-2 pl-7">
          {task.subtasks.map((subtask) => (
            <li key={subtask} className="flex gap-2 text-sm leading-relaxed">
              <span className="shrink-0 text-muted-foreground tabular-nums">1시간</span>
              <span>{subtask}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
