'use client'

import { useState } from 'react'
import { flushSync } from 'react-dom'
import { APP_NAME, messages } from '@/lib/messages'
import type { Settings, Subject } from '@/lib/types'
import { activeSubjects, type Drafts, editableDates, field, findErrors, SUBJECTS_MAX } from '@/lib/validation'
import { ActionButton } from './action-button'
import { BoltIcon } from './bolt-icon'
import { DailyHoursEditor } from './daily-hours-editor'
import { FinishedExams } from './finished-exams'
import { SubjectCard } from './subject-card'

type SubjectsScreenProps = {
  today: string
  settings: Settings
  onSettingsChange: (settings: Settings) => void
  subjects: Subject[]
  drafts: Drafts
  onDraft: (name: string, text: string | null) => void
  onSubjectChange: (id: string, patch: Partial<Subject>) => void
  onSubjectDelete: (id: string) => void
  onSubjectAdd: () => void
  /** 플랜에 넣을 과목이 없으면 만들지 않고 false를 돌려준다. */
  onMakePlan: () => boolean
}

function focusField(name: string) {
  const target = document.querySelector<HTMLElement>(`[data-field="${CSS.escape(name)}"]`)
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'center' })
}

export function SubjectsScreen({
  today,
  settings,
  onSettingsChange,
  subjects,
  drafts,
  onDraft,
  onSubjectChange,
  onSubjectDelete,
  onSubjectAdd,
  onMakePlan,
}: SubjectsScreenProps) {
  const [datesOpen, setDatesOpen] = useState(false)
  // “플랜 짜기”를 눌렀을 때 오류가 있던 칸. 고치면 findErrors에서 빠져 문구도 사라진다.
  const [reported, setReported] = useState<string[]>([])
  // 넣을 과목이 없다고 안내한 순간의 목록. 과목을 고치면 안내를 거둔다.
  const [rejected, setRejected] = useState<Subject[] | null>(null)

  const active = activeSubjects(subjects, today)
  const finished = subjects.filter((subject) => !active.includes(subject))
  const isFull = active.length >= SUBJECTS_MAX

  const errors = findErrors({ settings, subjects, drafts, today })
  const visibleErrors = Object.fromEntries(
    Object.entries(errors).filter(([name]) => {
      // 범위를 벗어난 시간은 바로 알리고, 빈칸이나 적는 중인 날짜는 누른 뒤에 알린다.
      const isWrongNumber = Boolean(drafts[name]) && !name.endsWith(':examDate')
      return isWrongNumber || reported.includes(name)
    }),
  )

  const submit = () => {
    if (active.length === 0) return setRejected(subjects)
    const names = Object.keys(errors)
    if (names.length === 0) {
      if (!onMakePlan()) setRejected(subjects)
      return
    }
    flushSync(() => {
      setReported(names)
      if (names.some((name) => name.startsWith(field.hoursOn('')))) setDatesOpen(true)
    })
    focusField(names[0])
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance">{APP_NAME}</h1>
        <p className="text-sm text-muted-foreground">{messages.subjects.savedHere}</p>
      </header>

      <DailyHoursEditor
        today={today}
        settings={settings}
        dates={editableDates(subjects, today)}
        hasExamDate={active.some((subject) => subject.examDate !== '')}
        open={datesOpen}
        onOpenChange={setDatesOpen}
        drafts={drafts}
        errors={visibleErrors}
        onDraft={onDraft}
        onChange={onSettingsChange}
      />

      {active.length === 0 && (
        <p className="py-10 text-center text-base text-muted-foreground">{messages.subjects.empty}</p>
      )}

      <div className="flex flex-col gap-4 empty:hidden">
        {active.map((subject, index) => (
          <SubjectCard
            key={subject.id}
            index={index}
            today={today}
            settings={settings}
            subject={subject}
            drafts={drafts}
            errors={visibleErrors}
            onDraft={onDraft}
            onChange={(patch) => onSubjectChange(subject.id, patch)}
            onFinish={() => onSubjectChange(subject.id, { finishedOn: today })}
            onDelete={() => onSubjectDelete(subject.id)}
          />
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <ActionButton
          variant="secondary"
          onClick={onSubjectAdd}
          disabled={isFull}
          aria-describedby="subjects-limit"
          className="disabled:opacity-50 disabled:hover:bg-background"
        >
          + 과목 추가
        </ActionButton>
        <p id="subjects-limit" className="text-center text-sm text-muted-foreground empty:hidden">
          {isFull && messages.subjects.limitReached}
        </p>
        <ActionButton onClick={submit}>
          <BoltIcon className="size-5" />
          플랜 짜기
        </ActionButton>
        <p role="alert" className="text-center text-sm text-destructive empty:hidden">
          {rejected === subjects && messages.subjects.nothingToPlan}
        </p>
      </div>

      {finished.length > 0 && (
        <FinishedExams
          today={today}
          subjects={finished}
          onUndo={(id) => onSubjectChange(id, { finishedOn: null })}
          onDelete={onSubjectDelete}
        />
      )}
    </div>
  )
}
