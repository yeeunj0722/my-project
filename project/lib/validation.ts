import { addDays, daysUntil } from './dates'
import { messages } from './messages'
import { isFinished } from './planner'
import type { ReadySettings, ReadySubject, Settings, Subject } from './types'

export const DAILY_HOURS = { min: 1, max: 16 }
export const DAY_HOURS = { min: 0, max: 16 } // 날짜별 시간과 시험 당일 공부 시간
export const GOAL_HOURS = { min: 1, max: 20 }
export const NAME_MAX_LENGTH = 30
export const SCOPE_MAX_LENGTH = 300
export const SUBJECTS_MAX = 10
/** 연도를 잘못 적어 플랜이 끝없이 길어지는 일을 막는다. */
export const EXAM_DAYS_AHEAD_MAX = 365

/** 저장할 수 없어 화면에만 두는 입력. 키는 아래 field의 값이다. */
export type Drafts = Record<string, string>

/** 입력칸의 이름. 오류와 입력 중인 값을 이 이름으로 찾는다. */
export const field = {
  dailyHours: 'dailyHours',
  hoursOn: (date: string) => `hours:${date}`,
  subject: (id: string, name: SubjectField) => `${id}:${name}`,
}
export type SubjectField = 'name' | 'importance' | 'weakness' | 'goalHours' | 'examDate' | 'examDayHours'

/** 범위 안의 정수면 숫자로, 빈칸이나 잘못된 값이면 null로 바꾼다. */
export function parseInteger(text: string, { min, max }: { min: number; max: number }) {
  if (!/^\d+$/.test(text.trim())) return null
  const value = Number(text)
  return value >= min && value <= max ? value : null
}

export function examDateError(date: string, today: string) {
  const days = daysUntil(date, today)
  if (days === null || days < 0) return messages.errors.examDate
  return days > EXAM_DAYS_AHEAD_MAX ? messages.errors.examDateTooFar : null
}

export function activeSubjects(subjects: Subject[], today: string) {
  return subjects.filter((subject) => !isFinished(subject, today))
}

/** 공부 시간을 고칠 수 있는 날. 오늘부터 마지막 시험 전날까지, 그날 시작 시각이 있으면 시험 날까지. */
export function editableDates(subjects: Subject[], today: string) {
  const exams = activeSubjects(subjects, today).filter((subject) => !examDateError(subject.examDate, today))
  if (exams.length === 0) return []
  const last = exams.map((subject) => subject.examDate).reduce((a, b) => (a > b ? a : b))
  const includeLast = exams.some((subject) => subject.examDate === last && subject.examTime !== null)
  const count = (daysUntil(last, today) ?? 0) + (includeLast ? 1 : 0)
  return Array.from({ length: count }, (_, i) => addDays(today, i))
}

/** 고칠 칸과 안내 문구를 화면에 나오는 순서대로 모은다. 끝난 시험은 검사하지 않는다. */
export function findErrors(input: { settings: Settings; subjects: Subject[]; drafts: Drafts; today: string }) {
  const { settings, subjects, drafts, today } = input
  const errors: Record<string, string> = {}

  if (field.dailyHours in drafts || settings.dailyHours === null) {
    errors[field.dailyHours] = messages.errors.dailyHours
  }
  for (const date of editableDates(subjects, today)) {
    if (field.hoursOn(date) in drafts) errors[field.hoursOn(date)] = messages.errors.hoursOnDay
  }
  for (const subject of activeSubjects(subjects, today)) {
    const key = (name: SubjectField) => field.subject(subject.id, name)
    if (subject.name.trim() === '') errors[key('name')] = messages.errors.name
    if (subject.importance === null) errors[key('importance')] = messages.errors.importance
    if (subject.weakness === null) errors[key('weakness')] = messages.errors.weakness
    if (key('goalHours') in drafts) errors[key('goalHours')] = messages.errors.goalHours
    const dateError = examDateError(drafts[key('examDate')] ?? subject.examDate, today)
    if (dateError) errors[key('examDate')] = dateError
    if (subject.examTime !== null && key('examDayHours') in drafts) {
      errors[key('examDayHours')] = messages.errors.hoursOnDay
    }
  }
  return errors
}

export function isReadySubject(subject: Subject): subject is ReadySubject {
  return subject.importance !== null && subject.weakness !== null
}

export function isReadySettings(settings: Settings): settings is ReadySettings {
  return settings.dailyHours !== null
}
