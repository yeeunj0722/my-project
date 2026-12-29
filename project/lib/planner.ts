import { addDays, daysUntil, minutesIntoDay, timeToMinutes, todayOf } from './dates'
import type { Check, Plan, PlanDay, ReadySettings, ReadySubject, Settings, Slot, Subject } from './types'

/** 부족한 정도 1마다 잡는 공부 시간 */
export const HOURS_PER_WEAKNESS = 2
/** 시험 당일 공부를 시작하는 시각 */
export const EXAM_DAY_START_HOUR = 9
/** 시험 전에 준비와 이동으로 비워 두는 시간 */
export const EXAM_DAY_BUFFER_HOURS = 1

export function autoGoalHours(weakness: number) {
  return weakness * HOURS_PER_WEAKNESS
}

export function goalHours(subject: Pick<ReadySubject, 'weakness' | 'goalHoursOverride'>) {
  return subject.goalHoursOverride ?? autoGoalHours(subject.weakness)
}

export function autoExamDayHours(examTime: string, availableHours: number) {
  const hours = Math.floor(timeToMinutes(examTime) / 60 - EXAM_DAY_START_HOUR - EXAM_DAY_BUFFER_HOURS)
  return Math.min(Math.max(hours, 0), availableHours)
}

export function availableHoursOn<T extends number | null>(
  settings: Settings & { dailyHours: T },
  date: string,
): number | T {
  return settings.hoursByDate[date] ?? settings.dailyHours
}

/** 시험 다음 날이 되었거나 “시험 끝났어요”를 누른 과목 */
export function isFinished(subject: Pick<Subject, 'examDate' | 'finishedOn'>, today: string) {
  return subject.finishedOn !== null || (daysUntil(subject.examDate, today) ?? 0) < 0
}

/** 아직 공부를 배정할 수 있는 과목. 오늘 시험이면 시작 시각이 남아 있어야 한다. */
export function isPlannable(
  subject: Pick<Subject, 'examDate' | 'examTime' | 'finishedOn'>,
  now: Date,
) {
  const today = todayOf(now)
  if (isFinished(subject, today)) return false
  if (subject.examDate !== today) return true
  return subject.examTime !== null && timeToMinutes(subject.examTime) > minutesIntoDay(now)
}

type Candidate = {
  subject: ReadySubject
  order: number
  score: number
  /** 쓸 수 있는 칸은 전체 칸 줄의 [0, deadline)이다 */
  deadline: number
  remaining: number
  reserved: number
}

function compareExam(a: ReadySubject, b: ReadySubject) {
  // 시작 시각이 없으면 ''이 되어 그날 가장 이른 시험이 된다
  const left = `${a.examDate} ${a.examTime ?? ''}`
  const right = `${b.examDate} ${b.examTime ?? ''}`
  return left < right ? -1 : left > right ? 1 : 0
}

function byScore(a: Candidate, b: Candidate) {
  return (
    b.score - a.score ||
    b.subject.importance - a.subject.importance ||
    compareExam(a.subject, b.subject) ||
    a.order - b.order
  )
}

function byDeadline(a: Candidate, b: Candidate) {
  return a.deadline - b.deadline || compareExam(a.subject, b.subject) || byScore(a, b)
}

/** 체크 기록에 남은 칸 id와 겹치지 않는 번호부터 시작한다. */
function slotFactory(checks: Check[]) {
  let next = Math.max(0, ...checks.map((check) => Number(check.slotId.slice(1)) || 0)) + 1
  return ({ id, importance, weakness, examDate }: ReadySubject): Slot => ({
    id: `s${next++}`,
    subjectId: id,
    importance,
    weakness,
    examDate,
    aiTaskId: null,
  })
}

/**
 * PRD 5장의 규칙으로 플랜을 짠다. 처음 짜기와 다시 짜기에 함께 쓴다.
 * 끝난 과목은 검사를 거치지 않으므로 빼고 넘긴다. 들어 있어도 계산에서는 빠진다.
 */
export function makePlan(input: {
  subjects: ReadySubject[]
  settings: ReadySettings
  checks: Check[]
  now: Date
}): Plan {
  const { subjects, settings, checks, now } = input
  const today = todayOf(now)
  const active = subjects.filter((subject) => !isFinished(subject, today))
  if (active.length === 0) return { days: [], extra: [] }

  const checkedToday = checks.filter((check) => check.date === today).length
  const lastExam = active.map((subject) => subject.examDate).reduce((a, b) => (a > b ? a : b))

  // 날짜별 칸을 한 줄로 잇는다. start는 그날 첫 칸의 위치다.
  const days: (PlanDay & { start: number; capacity: number })[] = []
  let total = 0
  for (let date = today; date <= lastExam; date = addDays(date, 1)) {
    const availableHours = availableHoursOn(settings, date)
    const capacity = Math.max(availableHours - (date === today ? checkedToday : 0), 0)
    const exams = active
      .filter((subject) => subject.examDate === date)
      .sort(compareExam)
      .map((subject) => ({ subjectId: subject.id, time: subject.examTime }))
    days.push({ date, availableHours, exams, slots: [], start: total, capacity })
    total += capacity
  }

  function deadlineOf(subject: ReadySubject) {
    const day = days[daysUntil(subject.examDate, today) ?? 0]
    if (subject.examTime === null) return day.start
    let hours = subject.examDayHoursOverride ?? autoExamDayHours(subject.examTime, day.availableHours)
    if (day.date === today) {
      const hoursLeft = Math.floor((timeToMinutes(subject.examTime) - minutesIntoDay(now)) / 60)
      hours = Math.min(hours - checkedToday, hoursLeft)
    }
    return day.start + Math.min(Math.max(hours, 0), day.capacity)
  }

  const candidates = active
    .filter((subject) => isPlannable(subject, now))
    .map((subject, order): Candidate => {
      const checked = checks.filter((check) => check.subjectId === subject.id).length
      return {
        subject,
        order,
        score: subject.importance * subject.weakness,
        deadline: deadlineOf(subject),
        remaining: Math.max(goalHours(subject) - checked, 0),
        reserved: 0,
      }
    })
    .sort(byScore)

  // 1단계: 점수가 높은 과목부터 기한에서 거꾸로 빈칸을 확보한다.
  const taken = new Array<boolean>(total).fill(false)
  for (const candidate of candidates) {
    for (let i = candidate.deadline - 1; i >= 0 && candidate.reserved < candidate.remaining; i--) {
      if (taken[i]) continue
      taken[i] = true
      candidate.reserved++
    }
  }

  // 2단계: 확보한 시간만 모아 기한이 빠른 과목부터 앞에서 채운다.
  const newSlot = slotFactory(checks)
  const queue = [...candidates]
    .sort(byDeadline)
    .flatMap(({ subject, reserved }) => Array.from({ length: reserved }, () => newSlot(subject)))

  return {
    days: days.map(({ start, capacity, ...day }) => ({
      ...day,
      slots: queue.slice(start, start + capacity),
    })),
    extra: candidates.flatMap(({ subject, remaining, reserved }) =>
      Array.from({ length: remaining - reserved }, () => newSlot(subject)),
    ),
  }
}
