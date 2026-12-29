import { describe, expect, it } from 'vitest'
import { emptyData, emptySubject, startNewPeriod } from '@/lib/app-data'
import { makePlan } from '@/lib/planner'
import { type TaskItem, toggleCheck, viewToday } from '@/lib/today-view'
import type { Check, ReadySubject, Subject } from '@/lib/types'

const D1 = '2027-01-02'
const D2 = '2027-01-03'

function subject(id: string, importance: number, weakness: number, examDate: string): ReadySubject {
  return { ...emptySubject(id), name: id, importance, weakness, examDate }
}

const subjects = [
  subject('운영체제', 5, 4, '2027-01-05'),
  subject('네트워크', 4, 3, '2027-01-04'),
  subject('교양', 2, 2, '2027-01-05'),
]
const settings = { dailyHours: 5, hoursByDate: {} }
const planOn = (day: number, checks: Check[]) =>
  makePlan({ subjects, settings, checks, now: new Date(2027, 0, day, 9) })

const plan = planOn(2, [])
const [first, second] = plan.days[0].slots
const view = (checks: Check[], today = D1, list: Subject[] = subjects, current = plan) =>
  viewToday({ plan: current, subjects: list, checks, today })
const marks = (items: TaskItem[]) => items.map((item) => `${item.name}${item.checked ? ' v' : ''}`).join(', ')

describe('체크', () => {
  it('체크하고 다시 누르면 취소된다', () => {
    const checks = toggleCheck([], first, D1, false)
    expect(checks).toEqual([
      { slotId: first.id, subjectId: '네트워크', date: D1, text: '', aiTaskId: null, isExtra: false },
    ])
    expect(view(checks)).toMatchObject({ doneHours: 1, extraDoneHours: 0, doneEarlier: [] })
    expect(toggleCheck(checks, first, D1, false)).toEqual([])
  })

  it('“시간이 남으면 보기”의 체크는 진행 시간에 더하지 않는다', () => {
    const result = view(toggleCheck([], plan.extra[0], D1, true))
    expect(result).toMatchObject({ doneHours: 0, extraDoneHours: 1 })
    expect(marks(result.extra)).toBe('교양 v, 교양, 교양')
  })

  it('어제 더 한 시간은 오늘 세지 않는다', () => {
    expect(view(toggleCheck([], plan.extra[0], D1, true), D2).extraDoneHours).toBe(0)
  })
})

describe('밀린 일', () => {
  const checks = toggleCheck(toggleCheck([], first, D1, false), second, D1, false)

  it('지난 날짜의 일을 날짜별로 묶는다', () => {
    const { overdue } = view(checks, D2)
    expect(overdue.map((day) => [day.date, marks(day.items)])).toEqual([
      [D1, '네트워크 v, 네트워크 v, 네트워크, 네트워크, 네트워크'],
    ])
    expect(view(checks, D1).overdue).toEqual([])
  })

  it('밀린 일을 체크해도 오늘 진행 시간은 그대로다', () => {
    const late = toggleCheck(checks, plan.days[0].slots[2], D1, false)
    expect(view(late, D2)).toMatchObject({ doneHours: 0, doneEarlier: [] })
    expect(planOn(3, late).days[0].slots).toHaveLength(5)
  })

  it('시험이 끝난 과목은 밀린 일에 없다', () => {
    const done = subjects.map((item) => (item.id === '네트워크' ? { ...item, finishedOn: D2 } : item))
    expect(view(checks, D2, done).overdue).toEqual([])
  })
})

describe('같은 날 다시 짠 뒤', () => {
  const checks = toggleCheck(toggleCheck([], first, D1, false), plan.extra[0], D1, true)
  const next = planOn(2, checks)

  it('오늘의 체크를 “오늘 끝낸 일”에 모으고 진행 시간은 0부터 센다', () => {
    const result = view(checks, D1, subjects, next)
    expect(result.doneEarlier.map((item) => item.name)).toEqual(['네트워크', '교양'])
    expect(result).toMatchObject({ doneHours: 0, extraDoneHours: 0 })
    expect(result.tasks).toHaveLength(3)
  })

  it('취소한 시간은 다음에 다시 짤 때 플랜에 들어간다', () => {
    const left = checks.filter((check) => check.slotId !== first.id)
    expect(view(left, D1, subjects, next).tasks).toHaveLength(3)
    expect(planOn(2, left).days[0].slots).toHaveLength(4)
  })
})

describe('시험 당일', () => {
  it('시험을 끝내면 남은 할 일만 빠지고 체크한 기록은 남는다', () => {
    const list = subjects.map((item) => (item.id === '네트워크' ? { ...item, examDate: D1, finishedOn: D1 } : item))
    const result = view(toggleCheck([], first, D1, false), D1, list)
    expect(result.tasks).toEqual([])
    expect(result.doneEarlier).toHaveLength(1)
    expect(result.exams.map((item) => item.id)).toEqual(['네트워크'])
  })
})

it('새 시험 기간에는 하루 최대 시간만 남는다', () => {
  const data = { ...emptyData(), settings: { dailyHours: 5, hoursByDate: { [D1]: 2 } }, subjects, plan }
  expect(startNewPeriod(data)).toEqual({ ...emptyData(), settings: { dailyHours: 5, hoursByDate: {} } })
})
