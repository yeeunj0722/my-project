'use client'

import type { Subject } from '@/lib/mock-data'
import { ActionButton } from './action-button'
import { SubjectCard } from './subject-card'

type SubjectsScreenProps = {
  dailyHours: string
  onDailyHoursChange: (value: string) => void
  subjects: Subject[]
  onSubjectChange: (id: string, patch: Partial<Subject>) => void
  onSubjectDelete: (id: string) => void
  onSubjectAdd: () => void
  onMakePlan: () => void
}

export function SubjectsScreen({
  dailyHours,
  onDailyHoursChange,
  subjects,
  onSubjectChange,
  onSubjectDelete,
  onSubjectAdd,
  onMakePlan,
}: SubjectsScreenProps) {
  const hours = Number(dailyHours)
  const hoursInvalid = dailyHours === '' || !Number.isInteger(hours) || hours < 1 || hours > 24

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance">벼락치기 플랜</h1>
        <p className="text-sm text-muted-foreground">이 기기에만 저장돼요</p>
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
            min={1}
            max={24}
            value={dailyHours}
            onChange={(e) => onDailyHoursChange(e.target.value)}
            aria-invalid={hoursInvalid}
            aria-describedby={hoursInvalid ? 'daily-hours-error' : undefined}
            className="h-12 w-20 rounded-lg border border-border bg-background px-3 text-center text-lg font-bold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground aria-invalid:border-destructive"
          />
          <span className="text-base">시간</span>
        </div>
        {hoursInvalid && (
          <p id="daily-hours-error" className="text-sm text-destructive">
            1~24 사이의 숫자로 적어 주세요
          </p>
        )}
      </div>

      <div className="flex flex-col gap-4">
        {subjects.map((subject, index) => (
          <SubjectCard
            key={subject.id}
            index={index}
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
        <ActionButton onClick={onMakePlan}>플랜 짜기</ActionButton>
      </div>
    </div>
  )
}
