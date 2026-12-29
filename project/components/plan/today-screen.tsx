'use client'

import { Check as CheckIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { dateLabel } from '@/lib/dates'
import { messages } from '@/lib/messages'
import { viewToday } from '@/lib/today-view'
import type { Check, Plan, Slot, Subject } from '@/lib/types'
import { cn } from '@/lib/utils'
import { ActionButton } from './action-button'
import { BoltIcon } from './bolt-icon'
import { TodayExams } from './today-exams'

type TodayScreenProps = {
  today: string
  plan: Plan
  subjects: Subject[]
  checks: Check[]
  onToggle: (slot: Slot, date: string, isExtra: boolean) => void
  onUncheck: (slotId: string) => void
  onFinishExam: (id: string) => void
  onUndoExam: (id: string) => void
  onReplan: () => void
}

export function TodayScreen({
  today,
  plan,
  subjects,
  checks,
  onToggle,
  onUncheck,
  onFinishExam,
  onUndoExam,
  onReplan,
}: TodayScreenProps) {
  const view = viewToday({ plan, subjects, checks, today })
  const totalHours = view.tasks.length

  // 방금 체크한 밀린 일은 화면을 떠날 때까지 남겨, 잘못 눌렀을 때 바로 취소할 수 있게 한다.
  const [justChecked, setJustChecked] = useState<string[]>([])
  const overdue = view.overdue
    .map((day) => ({ ...day, items: day.items.filter((item) => !item.checked || justChecked.includes(item.slot.id)) }))
    .filter((day) => day.items.length > 0)
  const overdueCount = overdue.flatMap((day) => day.items).filter((item) => !item.checked).length

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">오늘 할 일</h1>
          <p className="text-sm text-muted-foreground">{dateLabel(today)}</p>
        </div>
        <p className="shrink-0 text-3xl font-bold tabular-nums" aria-live="polite">
          <span className="sr-only">완료한 시간 </span>
          {`${view.doneHours} / ${totalHours}시간`}
        </p>
      </header>

      {view.exams.length > 0 && <TodayExams exams={view.exams} onFinish={onFinishExam} onUndo={onUndoExam} />}

      {totalHours > 0 && view.doneHours === totalHours && (
        <p role="status" className="py-2 text-center text-lg font-bold">
          {messages.today.allDone}
        </p>
      )}

      {totalHours === 0 ? (
        <p className="py-6 text-center text-base text-muted-foreground">{messages.plan.nothingLeft}</p>
      ) : (
        <TaskSection title="할 일">
          <ul>
            {view.tasks.map(({ slot, name, checked }) => (
              <TaskRow key={slot.id} name={name} checked={checked} onToggle={() => onToggle(slot, today, false)} />
            ))}
          </ul>
        </TaskSection>
      )}

      {view.doneEarlier.length > 0 && (
        <TaskSection title="오늘 끝낸 일" note={`${view.doneEarlier.length}시간`} muted>
          <ul>
            {view.doneEarlier.map(({ check, name }) => (
              <TaskRow key={check.slotId} name={name} checked onToggle={() => onUncheck(check.slotId)} />
            ))}
          </ul>
        </TaskSection>
      )}

      {overdue.length === 0 ? (
        <p className="text-base text-muted-foreground">밀린 일 0개</p>
      ) : (
        <TaskSection title={`밀린 일 ${overdueCount}개`}>
          {overdue.map((day) => (
            <div key={day.date}>
              <h3 className="px-4 pt-2 text-sm font-medium text-muted-foreground">{`${dateLabel(day.date)} 몫`}</h3>
              <ul>
                {day.items.map(({ slot, name, checked }) => (
                  <TaskRow
                    key={slot.id}
                    name={name}
                    checked={checked}
                    onToggle={() => {
                      setJustChecked((prev) => [...prev, slot.id])
                      onToggle(slot, day.date, false)
                    }}
                  />
                ))}
              </ul>
            </div>
          ))}
        </TaskSection>
      )}

      {view.extra.length > 0 && (
        <TaskSection
          title="시간이 남으면 보기"
          note={view.extraDoneHours > 0 ? messages.today.extraDone(view.extraDoneHours) : undefined}
          muted
        >
          <ul>
            {view.extra.map(({ slot, name, checked }) => (
              <TaskRow key={slot.id} name={name} checked={checked} onToggle={() => onToggle(slot, today, true)} />
            ))}
          </ul>
        </TaskSection>
      )}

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

type TaskSectionProps = {
  title: string
  note?: string
  /** 플랜 밖의 내용은 점선과 흐린 색으로 구분한다 */
  muted?: boolean
  children: React.ReactNode
}

function TaskSection({ title, note, muted = false, children }: TaskSectionProps) {
  const id = useId()

  return (
    <section
      aria-labelledby={id}
      className={cn(
        'overflow-hidden rounded-lg border-border pb-1',
        muted ? 'border-2 border-dashed text-muted-foreground' : 'border',
      )}
    >
      <div className="flex items-baseline justify-between gap-3 px-4 pt-3 pb-1 text-sm font-semibold">
        <h2 id={id}>{title}</h2>
        {note && (
          <span className="shrink-0 tabular-nums" aria-live="polite">
            {note}
          </span>
        )}
      </div>
      {children}
    </section>
  )
}

function TaskRow({ name, checked, onToggle }: { name: string; checked: boolean; onToggle: () => void }) {
  return (
    <li>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={onToggle}
        className="flex min-h-13 w-full items-center gap-4 px-4 py-2 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
      >
        <span
          aria-hidden="true"
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-md border-2',
            checked ? 'border-foreground bg-foreground text-background' : 'border-muted-foreground/60',
          )}
        >
          {checked && <CheckIcon className="size-4" strokeWidth={3} />}
        </span>
        <span
          className={cn('min-w-0 text-base font-semibold', checked && 'text-muted-foreground line-through opacity-70')}
        >
          {`${name} 1시간`}
        </span>
      </button>
    </li>
  )
}
