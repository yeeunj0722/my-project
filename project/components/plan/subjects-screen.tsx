'use client'

import { useState } from 'react'
import { APP_NAME, messages } from '@/lib/messages'
import type { Subject } from '@/lib/types'
import { DAILY_HOURS_MAX, DAILY_HOURS_MIN, parseInteger } from '@/lib/validation'
import { ActionButton } from './action-button'
import { BoltIcon } from './bolt-icon'
import { SubjectCard } from './subject-card'

type SubjectsScreenProps = {
  today: string
  dailyHours: number | null
  onDailyHoursChange: (value: number | null) => void
  subjects: Subject[]
  onSubjectChange: (id: string, patch: Partial<Subject>) => void
  onSubjectDelete: (id: string) => void
  onSubjectAdd: () => void
  onMakePlan: () => void
}

export function SubjectsScreen({
  today,
  dailyHours,
  onDailyHoursChange,
  subjects,
  onSubjectChange,
  onSubjectDelete,
  onSubjectAdd,
  onMakePlan,
}: SubjectsScreenProps) {
  // 잘못 적은 값도 고칠 수 있게 화면에 남기고, 저장은 올바른 값만 한다.
  const [draft, setDraft] = useState<string | null>(null)
  const hoursText = draft ?? String(dailyHours ?? '')
  const hoursInvalid = draft !== null

  const changeHours = (text: string) => {
    const hours = parseInteger(text, DAILY_HOURS_MIN, DAILY_HOURS_MAX)
    setDraft(hours === null ? text : null)
    onDailyHoursChange(hours)
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance">{APP_NAME}</h1>
        <p className="text-sm text-muted-foreground">{messages.subjects.savedHere}</p>
      </header>

      <div className="flex flex-col gap-2 rounded-lg bg-muted p-4">
        <label htmlFor="daily-hours" className="text-base font-semibold">
          하루 최대 공부 가능 시간
        </label>
        <div className="flex items-center gap-2">
          <input
            id="daily-hours"
            type="number"
            inputMode="numeric"
            min={DAILY_HOURS_MIN}
            max={DAILY_HOURS_MAX}
            value={hoursText}
            onChange={(e) => changeHours(e.target.value)}
            aria-invalid={hoursInvalid}
            aria-describedby={hoursInvalid ? 'daily-hours-error' : undefined}
            className="h-12 w-20 rounded-lg border border-border bg-background px-3 text-center text-lg font-bold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground aria-invalid:border-destructive"
          />
          <span className="text-base">시간</span>
        </div>
        {hoursInvalid && (
          <p id="daily-hours-error" className="text-sm text-destructive">
            {messages.errors.dailyHours}
          </p>
        )}
      </div>

      {subjects.length === 0 && (
        <p className="py-10 text-center text-base text-muted-foreground">{messages.subjects.empty}</p>
      )}

      <div className="flex flex-col gap-4">
        {subjects.map((subject, index) => (
          <SubjectCard
            key={subject.id}
            index={index}
            today={today}
            subject={subject}
            onChange={(patch) => onSubjectChange(subject.id, patch)}
            onDelete={() => onSubjectDelete(subject.id)}
          />
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <ActionButton variant="secondary" onClick={onSubjectAdd}>
          + 과목 추가
        </ActionButton>
        <ActionButton onClick={onMakePlan}>
          <BoltIcon className="size-5" />
          플랜 짜기
        </ActionButton>
      </div>
    </div>
  )
}
