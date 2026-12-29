'use client'

import { Check } from 'lucide-react'
import { dateLabel } from '@/lib/dates'
import { messages } from '@/lib/messages'
import { overdueCount, todayTasks } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { ActionButton } from './action-button'
import { BoltIcon } from './bolt-icon'

type TodayScreenProps = {
  today: string
  checkedIds: string[]
  onToggle: (id: string) => void
  onReplan: () => void
}

export function TodayScreen({ today, checkedIds, onToggle, onReplan }: TodayScreenProps) {
  const doneHours = todayTasks.filter((t) => checkedIds.includes(t.id)).reduce((sum, t) => sum + t.hours, 0)
  const totalHours = todayTasks.reduce((sum, t) => sum + t.hours, 0)

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">오늘 할 일</h1>
          <p className="text-sm text-muted-foreground">{dateLabel(today)}</p>
        </div>
        <p className="shrink-0 text-3xl font-bold tabular-nums" aria-live="polite">
          <span className="sr-only">완료한 시간 </span>
          {`${doneHours} / ${totalHours}시간`}
        </p>
      </header>

      <ul className="flex flex-col overflow-hidden rounded-lg border border-border">
        {todayTasks.map((task) => {
          const checked = checkedIds.includes(task.id)
          return (
            <li key={task.id} className="border-b border-border last:border-b-0">
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                aria-label={`${task.subject} ${task.hours}시간, ${task.detail}`}
                onClick={() => onToggle(task.id)}
                className="flex min-h-16 w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-md border-2',
                    checked ? 'border-foreground bg-foreground text-background' : 'border-muted-foreground/60',
                  )}
                >
                  {checked && <Check className="size-4" strokeWidth={3} />}
                </span>
                <span className={cn('flex min-w-0 flex-col', checked && 'text-muted-foreground opacity-60')}>
                  <span className={cn('text-base font-semibold', checked && 'line-through')}>
                    {`${task.subject} ${task.hours}시간`}
                  </span>
                  <span className="text-sm leading-relaxed">{task.detail}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <p className="text-base text-muted-foreground">{`밀린 일 ${overdueCount}개`}</p>

      <div className="flex flex-col gap-3">
        <ActionButton onClick={onReplan}>
          <BoltIcon className="size-5" />
          다시 짜기
        </ActionButton>
        <p className="text-center text-sm text-muted-foreground">{messages.today.lateNight}</p>
      </div>
    </div>
  )
}
