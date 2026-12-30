'use client'

import { useId } from 'react'
import { addDays, daysLeftLabel } from '@/lib/dates'
import { messages } from '@/lib/messages'
import { autoExamDayHours, autoGoalHours, availableHoursOn } from '@/lib/planner'
import type { Settings, Subject } from '@/lib/types'
import {
  DAY_HOURS,
  type Drafts,
  EXAM_DAYS_AHEAD_MAX,
  examDateError,
  field,
  GOAL_HOURS,
  NAME_MAX_LENGTH,
  parseInteger,
  SCOPE_MAX_LENGTH,
  type SubjectField,
} from '@/lib/validation'
import { ActionButton } from './action-button'
import { FieldError } from './field-error'
import { HoursField } from './hours-field'
import { RatingPicker } from './rating-picker'

type SubjectCardProps = {
  index: number
  today: string
  settings: Settings
  subject: Subject
  drafts: Drafts
  errors: Record<string, string>
  onDraft: (name: string, text: string | null) => void
  onChange: (patch: Partial<Subject>) => void
  onFinish: () => void
  onDelete: () => void
}

// 날짜와 시각 칸은 안쪽 달력 버튼에 포커스가 가면 focus-visible이 풀려 focus-within을 쓴다.
const fieldClass =
  'w-full rounded-md border border-input bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-foreground aria-invalid:border-destructive'

export function SubjectCard({
  index,
  today,
  settings,
  subject,
  drafts,
  errors,
  onDraft,
  onChange,
  onFinish,
  onDelete,
}: SubjectCardProps) {
  const id = useId()
  const cardTitle = `과목 ${index + 1}`
  const key = (name: SubjectField) => field.subject(subject.id, name)

  const examDate = drafts[key('examDate')] ?? subject.examDate
  const daysLeft = daysLeftLabel(examDate, today)

  const goalEdited = key('goalHours') in drafts || subject.goalHoursOverride !== null
  const autoGoal = subject.weakness === null ? null : autoGoalHours(subject.weakness)

  const examDayEdited = key('examDayHours') in drafts || subject.examDayHoursOverride !== null
  const availableHours = availableHoursOn(settings, subject.examDate)
  const autoExamDay =
    subject.examTime === null || availableHours === null ? null : autoExamDayHours(subject.examTime, availableHours)

  const changeGoalHours = (text: string) => {
    // 자동으로 채울 값이 없을 때 비우면 아직 고치지 않은 상태로 본다.
    if (text === '' && subject.weakness === null) return resetGoalHours()
    const hours = parseInteger(text, GOAL_HOURS)
    onDraft(key('goalHours'), hours === null ? text : null)
    if (hours !== null) onChange({ goalHoursOverride: hours })
  }

  const resetGoalHours = () => {
    onDraft(key('goalHours'), null)
    onChange({ goalHoursOverride: null })
  }

  const changeExamDate = (date: string) => {
    // 연도를 적는 중이거나 지난 날짜면 저장하지 않는다. 저장하면 끝난 시험으로 넘어간다.
    const isValid = date === '' || examDateError(date, today) === null
    onDraft(key('examDate'), isValid ? null : date)
    if (isValid) onChange({ examDate: date })
  }

  const changeExamDayHours = (text: string) => {
    const hours = parseInteger(text, DAY_HOURS)
    onDraft(key('examDayHours'), hours === null ? text : null)
    if (hours !== null) onChange({ examDayHoursOverride: hours })
  }

  const resetExamDayHours = () => {
    onDraft(key('examDayHours'), null)
    onChange({ examDayHoursOverride: null })
  }

  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-5 rounded-lg border border-border bg-card p-4">
      <div className="-my-1 flex items-center justify-between">
        <h2 id={`${id}-title`} className="text-sm font-semibold text-muted-foreground">
          {cardTitle}
        </h2>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`${cardTitle} 삭제`}
          className="-mr-2 flex h-11 items-center rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
        >
          삭제
        </button>
      </div>

      <div className="-mt-2 flex flex-col gap-2">
        <input
          type="text"
          data-field={key('name')}
          value={subject.name}
          maxLength={NAME_MAX_LENGTH}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="과목 이름"
          aria-label={`${cardTitle} 이름`}
          aria-invalid={key('name') in errors}
          aria-describedby={`${id}-name-error`}
          className={`${fieldClass} h-12 text-lg font-bold`}
        />
        <FieldError id={`${id}-name-error`}>{errors[key('name')]}</FieldError>
      </div>

      <RatingPicker
        name={key('importance')}
        label="중요도"
        groupLabel={`${cardTitle} 중요도`}
        guide={messages.subjects.importanceGuide}
        error={errors[key('importance')]}
        value={subject.importance}
        onChange={(importance) => onChange({ importance })}
      />

      <RatingPicker
        name={key('weakness')}
        label="부족한 정도"
        hint="5가 가장 부족"
        groupLabel={`${cardTitle} 부족한 정도, 5가 가장 부족`}
        error={errors[key('weakness')]}
        value={subject.weakness}
        onChange={(weakness) => onChange({ weakness })}
      />

      <HoursField
        name={key('goalHours')}
        label="목표 공부 시간"
        status={goalEdited ? '직접 고침' : '(자동 계산)'}
        value={drafts[key('goalHours')] ?? String(subject.goalHoursOverride ?? autoGoal ?? '')}
        error={errors[key('goalHours')]}
        onChange={changeGoalHours}
        onReset={goalEdited ? resetGoalHours : undefined}
      />

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-date`} className="text-base font-semibold">
          시험 날짜
        </label>
        <div className="flex items-center gap-3">
          <input
            id={`${id}-date`}
            data-field={key('examDate')}
            type="date"
            min={today}
            max={addDays(today, EXAM_DAYS_AHEAD_MAX)}
            value={examDate}
            onChange={(e) => changeExamDate(e.target.value)}
            aria-invalid={key('examDate') in errors}
            aria-describedby={`${id}-date-error`}
            className={`${fieldClass} h-12 min-w-0 flex-1`}
          />
          {daysLeft && (
            <span className="shrink-0 text-base font-bold tabular-nums" aria-live="polite">
              {daysLeft}
            </span>
          )}
        </div>
        <FieldError id={`${id}-date-error`}>{errors[key('examDate')]}</FieldError>
        {examDate === today && (
          <ActionButton variant="secondary" onClick={onFinish}>
            시험 끝났어요
          </ActionButton>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-time`} className="text-base font-semibold">
          시험 시작 시각 (선택)
        </label>
        <div className="flex items-center gap-1">
          <input
            id={`${id}-time`}
            type="time"
            value={subject.examTime ?? ''}
            onChange={(e) => onChange({ examTime: e.target.value || null })}
            aria-describedby={`${id}-time-note`}
            className={`${fieldClass} h-12 min-w-0 flex-1`}
          />
          {subject.examTime !== null && (
            <button
              type="button"
              onClick={() => onChange({ examTime: null })}
              aria-label={`${cardTitle} 시험 시작 시각 지우기`}
              className="flex h-12 shrink-0 items-center rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
            >
              지우기
            </button>
          )}
        </div>
        {subject.examTime !== null && (
          <HoursField
            name={key('examDayHours')}
            label="시험 당일 공부 시간"
            status={examDayEdited ? '직접 고침' : '(자동 계산)'}
            value={drafts[key('examDayHours')] ?? String(subject.examDayHoursOverride ?? autoExamDay ?? '')}
            error={errors[key('examDayHours')]}
            onChange={changeExamDayHours}
            onReset={examDayEdited ? resetExamDayHours : undefined}
          />
        )}
        <p id={`${id}-time-note`} className="text-sm leading-relaxed text-muted-foreground">
          {subject.examTime === null ? messages.subjects.examTimeEmpty : messages.subjects.examTimeSet}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={`${id}-scope`} className="text-base font-semibold">
            시험 범위 (선택)
          </label>
          <span
            className="text-sm text-muted-foreground tabular-nums"
            aria-label={`${subject.scope.length}자 입력, 최대 ${SCOPE_MAX_LENGTH}자`}
          >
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
