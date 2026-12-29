'use client'

import { useId } from 'react'
import { daysLeftLabel } from '@/lib/dates'
import { messages } from '@/lib/messages'
import { autoGoalHours } from '@/lib/planner'
import type { Subject } from '@/lib/types'
import { SCOPE_MAX_LENGTH } from '@/lib/validation'
import { RatingPicker } from './rating-picker'

type SubjectCardProps = {
  index: number
  today: string
  subject: Subject
  onChange: (patch: Partial<Subject>) => void
  onDelete: () => void
}

const fieldClass =
  'w-full rounded-lg border border-border bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground'

export function SubjectCard({ index, today, subject, onChange, onDelete }: SubjectCardProps) {
  const id = useId()
  const cardTitle = `과목 ${index + 1}`
  const daysLeft = daysLeftLabel(subject.examDate, today)

  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-5 rounded-lg border border-border p-4">
      <div className="-my-1 flex items-center justify-between">
        <h2 id={`${id}-title`} className="text-sm font-semibold text-muted-foreground">
          {cardTitle}
        </h2>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`${cardTitle} 삭제`}
          className="-mr-2 flex h-11 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
        >
          삭제
        </button>
      </div>

      <input
        type="text"
        value={subject.name}
        onChange={(e) => onChange({ name: e.target.value })}
        placeholder="과목 이름"
        aria-label={`${cardTitle} 이름`}
        className={`${fieldClass} -mt-2 h-12 text-lg font-bold`}
      />

      <RatingPicker
        label="중요도"
        hint="5가 가장 중요"
        groupLabel={`${cardTitle} 중요도, 5가 가장 중요`}
        value={subject.importance}
        onChange={(importance) => onChange({ importance })}
      />

      <div className="flex flex-col gap-2">
        <RatingPicker
          label="부족한 정도"
          hint="5가 가장 부족"
          groupLabel={`${cardTitle} 부족한 정도, 5가 가장 부족`}
          value={subject.weakness}
          onChange={(weakness) => onChange({ weakness })}
        />
        {subject.weakness !== null && (
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {'공부 시간 '}
            <strong className="font-bold text-foreground">{`${autoGoalHours(subject.weakness)}시간`}</strong>
            {'으로 계산해요'}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-date`} className="text-base font-semibold">
          시험 날짜
        </label>
        <div className="flex items-center gap-3">
          <input
            id={`${id}-date`}
            type="date"
            value={subject.examDate}
            onChange={(e) => onChange({ examDate: e.target.value })}
            className={`${fieldClass} h-12 min-w-0 flex-1`}
          />
          {daysLeft && (
            <span className="shrink-0 text-base font-bold tabular-nums" aria-live="polite">
              {daysLeft}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={`${id}-scope`} className="text-base font-semibold">
            시험 범위 (선택)
          </label>
          <span className="text-sm text-muted-foreground tabular-nums" aria-label={`${subject.scope.length}자 입력, 최대 ${SCOPE_MAX_LENGTH}자`}>
            {`${subject.scope.length}/${SCOPE_MAX_LENGTH}`}
          </span>
        </div>
        <textarea
          id={`${id}-scope`}
          value={subject.scope}
          maxLength={SCOPE_MAX_LENGTH}
          rows={3}
          onChange={(e) => onChange({ scope: e.target.value })}
          aria-describedby={`${id}-scope-note`}
          className={`${fieldClass} resize-none py-3 leading-relaxed`}
        />
        <p id={`${id}-scope-note`} className="text-sm leading-relaxed text-muted-foreground">
          {messages.subjects.scopePrivacy}
        </p>
      </div>
    </section>
  )
}
