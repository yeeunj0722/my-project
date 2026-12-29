import { describe, expect, it } from 'vitest'
import { emptyData, emptySubject, removeSubject } from '@/lib/app-data'
import { reasonLabel, viewPlan } from '@/lib/plan-view'
import { makePlan } from '@/lib/planner'
import type { ReadySubject, Subject } from '@/lib/types'

const D1 = '2027-01-02'
const D2 = '2027-01-03'
const D3 = '2027-01-04'

function subject(id: string, importance: number, weakness: number, examDate: string, more: Partial<ReadySubject> = {}): ReadySubject {
  return { ...emptySubject(id), name: id, importance, weakness, examDate, ...more }
}

const os = subject('운영체제', 5, 4, '2027-01-05')
const network = subject('네트워크', 4, 3, D3)
const liberal = subject('교양', 2, 2, '2027-01-05')
const example = [os, network, liberal]

function planOf(subjects: ReadySubject[], hoursByDate = {}) {
  return makePlan({ subjects, settings: { dailyHours: 5, hoursByDate }, checks: [], now: new Date(2027, 0, 2, 9) })
}

function show(plan: ReturnType<typeof planOf>, subjects: Subject[] = example, today = D1) {
  const { days, extra } = viewPlan(plan, subjects, today)
  const text = (groups: typeof extra) => groups.map((group) => `${group.name} ${group.slots.length}`).join(', ')
  return { days: days.map((day) => text(day.tasks) || day.emptyKind), extra: text(extra) }
}

describe('viewPlan', () => {
  it('A의 플랜을 과목별로 묶고, 마지막 날은 시험 날로 남긴다', () => {
    expect(show(planOf(example))).toEqual({
      days: ['네트워크 5', '네트워크 1, 운영체제 4', '운영체제 4, 교양 1', 'examDay'],
      extra: '교양 3',
    })
  })

  it('쉬는 날과 할 일이 없는 날을 구분한다', () => {
    const one = [{ ...liberal, goalHoursOverride: 1 }]
    expect(show(planOf(one, { [D2]: 0 }), one).days).toEqual(['교양 1', 'rest', 'nothingLeft', 'examDay'])
  })

  it('끝낸 시험의 칸만 빼고, 되돌리면 그대로 나온다', () => {
    const plan = planOf(example)
    const finished = example.map((item) => (item.id === '네트워크' ? { ...item, finishedOn: D1 } : item))
    expect(show(plan, finished).days).toEqual(['nothingLeft', '운영체제 4', '운영체제 4, 교양 1', 'examDay'])
    expect(show(plan, example)).toEqual(show(planOf(example)))
  })

  it('다시 짜지 않고 다음 날 열면 지난 날짜를 숨긴다', () => {
    expect(viewPlan(planOf(example), example, D2).days[0].date).toBe(D2)
  })

  it('이름을 고치면 바로 따라가고, 중요도는 짠 순간의 값을 쓴다', () => {
    const plan = planOf(example)
    const renamed = example.map((item) => ({ ...item, name: `새 ${item.name}`, importance: 1 }))
    expect(show(plan, renamed).days[0]).toBe('새 네트워크 5')
    expect(reasonLabel(plan.days[0].slots[0], D1)).toBe('중요 4 · 부족 3 · 시험 2일 전')
  })

  it('마지막 시험의 과목을 삭제하면 그 뒤의 빈 날은 보여주지 않는다', () => {
    const data = { ...emptyData(), subjects: example, plan: planOf(example) }
    const left = removeSubject(removeSubject(data, '운영체제'), '교양')
    expect(viewPlan(left.plan!, left.subjects, D1).days.at(-1)?.date).toBe(D3)
    const none = removeSubject(left, '네트워크')
    expect(viewPlan(none.plan!, none.subjects, D1)).toEqual({ days: [], extra: [] })
  })

  it('시험 당일의 할 일은 시험 당일로 쓴다', () => {
    const evening = [os, network, { ...liberal, examTime: '19:00' }]
    const last = viewPlan(planOf(evening), evening, D1).days[3]
    expect(last).toMatchObject({ hours: 3, emptyKind: null, exams: [{ name: '운영체제', time: null }, { name: '교양', time: '19:00' }] })
    expect(reasonLabel(last.tasks[0].slots[0], last.date)).toBe('중요 2 · 부족 2 · 시험 당일')
  })
})
