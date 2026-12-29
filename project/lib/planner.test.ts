import { describe, expect, it } from 'vitest'
import { addDays, todayOf } from '@/lib/dates'
import { autoExamDayHours, goalHours, isFinished, isPlannable, makePlan } from '@/lib/planner'
import type { Check, Plan, ReadySettings, ReadySubject, Slot } from '@/lib/types'

const D1 = '2027-01-02'
const D2 = '2027-01-03'
const D3 = '2027-01-04'
const D4 = '2027-01-05'

function at(date: string, hour = 9, minute = 0) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d, hour, minute)
}

function subject(id: string, importance: number, weakness: number, examDate: string, more: Partial<ReadySubject> = {}): ReadySubject {
  return {
    id, name: id, importance, weakness, examDate,
    examTime: null, goalHoursOverride: null, examDayHoursOverride: null, scope: '', finishedOn: null,
    ...more,
  }
}

const os = subject('운영체제', 5, 4, D4)
const network = subject('네트워크', 4, 3, D3)
const liberal = subject('교양', 2, 2, D4)
const example = [os, network, liberal]
const five: ReadySettings = { dailyHours: 5, hoursByDate: {} }

function check(slots: Slot[], date: string, isExtra = false): Check[] {
  return slots.map((slot) => ({
    slotId: slot.id, subjectId: slot.subjectId, date, text: '', aiTaskId: null, isExtra,
  }))
}

/** '네트워크 1, 운영체제 4'처럼 이어진 칸을 묶는다 */
function group(slots: Slot[]) {
  const groups: [string, number][] = []
  for (const { subjectId } of slots) {
    const last = groups.at(-1)
    if (last?.[0] === subjectId) last[1]++
    else groups.push([subjectId, 1])
  }
  return groups.map(([id, hours]) => `${id} ${hours}`).join(', ')
}

function show(plan: Plan) {
  return { days: plan.days.map((day) => group(day.slots)), extra: group(plan.extra) }
}

function plan(subjects: ReadySubject[], now: Date, checks: Check[] = [], settings = five) {
  return makePlan({ subjects, settings, checks, now })
}

describe('PRD 5.4의 예시', () => {
  const first = plan(example, at(D1))

  it('A. 처음 짠 플랜', () => {
    expect(show(first)).toEqual({
      days: ['네트워크 5', '네트워크 1, 운영체제 4', '운영체제 4, 교양 1', ''],
      extra: '교양 3',
    })
  })

  it('B. 네트워크를 2시간만 하고 다음 날 다시 짬', () => {
    expect(show(plan(example, at(D2), check(first.days[0].slots.slice(0, 2), D1)))).toEqual({
      days: ['네트워크 2, 운영체제 3', '운영체제 5', ''],
      extra: '네트워크 2, 교양 4',
    })
  })

  it('C. 둘째 날만 2시간', () => {
    expect(show(plan(example, at(D1), [], { dailyHours: 5, hoursByDate: { [D2]: 2 } }))).toEqual({
      days: ['네트워크 4, 운영체제 1', '운영체제 2', '운영체제 5', ''],
      extra: '네트워크 2, 교양 4',
    })
  })

  it('D. 네트워크 2시간을 체크하고 바로 다시 짬', () => {
    expect(show(plan(example, at(D1), check(first.days[0].slots.slice(0, 2), D1)))).toEqual({
      days: ['네트워크 3', '네트워크 1, 운영체제 4', '운영체제 4, 교양 1', ''],
      extra: '교양 3',
    })
  })

  it('E. “시간이 남으면 보기”의 교양 1시간을 체크하고 바로 다시 짬', () => {
    expect(show(plan(example, at(D1), check(first.extra.slice(0, 1), D1, true)))).toEqual({
      days: ['네트워크 4', '네트워크 2, 운영체제 3', '운영체제 5', ''],
      extra: '교양 3',
    })
  })

  it('F. 교양의 시작 시각만 오후 7시', () => {
    expect(show(plan([os, network, { ...liberal, examTime: '19:00' }], at(D1)))).toEqual({
      days: ['네트워크 5', '네트워크 1, 운영체제 4', '운영체제 4, 교양 1', '교양 3'],
      extra: '',
    })
  })
})

describe('자동 계산', () => {
  it('목표 공부 시간은 부족한 정도 × 2이고, 고친 값이 먼저다', () => {
    expect(goalHours(os)).toBe(8)
    expect(goalHours({ ...os, goalHoursOverride: 3 })).toBe(3)
  })

  it('하루 5시간일 때 오전 10시, 오후 1시, 오후 7시 시험은 0, 3, 5시간이다', () => {
    expect(['10:00', '13:00', '19:00'].map((time) => autoExamDayHours(time, 5))).toEqual([0, 3, 5])
  })

  it('1시간이 안 되는 시간은 버리고 음수가 되지 않는다', () => {
    expect(autoExamDayHours('13:50', 5)).toBe(3)
    expect(autoExamDayHours('08:00', 5)).toBe(0)
  })
})

describe('시험 당일', () => {
  const evening = subject('교양', 2, 2, D4, { examTime: '19:00' })

  it('오후 5시에 다시 짜면 2시간까지만 배정한다', () => {
    expect(show(plan([evening], at(D4, 17)))).toEqual({ days: ['교양 2'], extra: '교양 2' })
  })

  it('오늘 체크한 시간은 시험 당일 공부 시간에서도 뺀다', () => {
    const early = { ...evening, examTime: '13:00' } // 당일 3시간
    const checks = check(plan([early], at(D4)).days[0].slots.slice(0, 2), D4)
    expect(show(plan([early], at(D4), checks))).toEqual({ days: ['교양 1'], extra: '교양 1' })
  })

  it('시작 시각이 없거나 지났으면 계산에서 빼고 시험 표시는 남긴다', () => {
    for (const today of [{ ...evening, examTime: null }, { ...evening, examTime: '09:00' }]) {
      const result = plan([today], at(D4))
      expect(show(result)).toEqual({ days: [''], extra: '' })
      expect(result.days[0].exams).toHaveLength(1)
    }
  })

  it('다음 날 새벽 1시에는 오후 7시 시험이 이미 지났다', () => {
    expect(isPlannable(evening, at('2027-01-06', 1))).toBe(false)
  })

  it('시험 날짜의 새벽 2시는 아직 전날이다', () => {
    expect(show(plan([{ ...evening, examTime: null }], at(D4, 2))).days).toEqual(['교양 4', ''])
  })

  it('직접 고친 시험 당일 시간을 쓴다', () => {
    expect(show(plan([{ ...evening, examDayHoursOverride: 1 }], at(D4)))).toEqual({
      days: ['교양 1'], extra: '교양 3',
    })
  })
})

describe('다시 짜기', () => {
  it('밀린 일의 체크는 오늘 배정할 시간을 줄이지 않는다', () => {
    const overdue = check(plan(example, at(D1)).days[0].slots.slice(0, 2), D1)
    expect(plan(example, at(D2), overdue).days[0].slots).toHaveLength(5)
  })

  it('오늘 체크한 시간이 공부 가능 시간보다 많으면 오늘은 배정하지 않는다', () => {
    const done = check(plan(example, at(D1)).days[0].slots, D1)
    const result = plan(example, at(D1), done, { dailyHours: 5, hoursByDate: { [D1]: 2 } })
    expect(result.days[0]).toMatchObject({ availableHours: 2, slots: [] })
  })

  it('목표보다 많이 체크한 과목은 더 배정하지 않는다', () => {
    const done = check(plan([liberal], at(D1)).days[0].slots, D1)
    expect(show(plan([{ ...liberal, goalHoursOverride: 1 }], at(D1), done))).toEqual({
      days: ['', '', '', ''], extra: '',
    })
  })

  it('새 칸의 id가 체크 기록과 겹치지 않는다', () => {
    const checks = check(plan(example, at(D1)).days[0].slots.slice(0, 2), D1)
    const next = plan(example, at(D1), checks)
    const ids = [...next.days.flatMap((day) => day.slots), ...next.extra].map((slot) => slot.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(checks.some((item) => ids.includes(item.slotId))).toBe(false)
  })

  it('끝난 과목은 플랜과 시험 표시에서 빠진다', () => {
    expect(isFinished(network, D4)).toBe(true)
    const result = plan([{ ...os, finishedOn: D1 }, network], at(D1))
    expect(result.days.map((day) => day.date)).toEqual([D1, D2, D3])
    expect(result.extra).toEqual([])
    expect(plan([{ ...os, finishedOn: D1 }], at(D1))).toEqual({ days: [], extra: [] })
  })
})

describe('순서', () => {
  it('점수가 같으면 중요도, 시험, 입력 순으로 먼저 확보한다', () => {
    const now = at(D3)
    const pick = (subjects: ReadySubject[]) =>
      group(makePlan({ subjects, settings: { dailyHours: 2, hoursByDate: {} }, checks: [], now }).days[0].slots)
    const x = subject('가', 2, 4, D4, { goalHoursOverride: 2 })
    expect(pick([x, { ...x, id: '나', importance: 4, weakness: 2 }])).toBe('나 2')
    expect(pick([x, { ...x, id: '나' }])).toBe('가 2')
    expect(pick([{ ...x, examTime: '10:00' }, { ...x, id: '나' }])).toBe('나 2')
  })

  it('기한이 같으면 시작 시각이 없는 과목을 먼저 둔다', () => {
    const a = subject('가', 5, 1, D4, { examTime: '10:00' })
    const b = subject('나', 1, 1, D4)
    expect(show(plan([a, b], at(D3))).days[0]).toBe('나 2, 가 2')
  })
})

describe('무작위 입력', () => {
  // 실패를 재현할 수 있게 시드를 고정한 난수(mulberry32)
  function random(seed: number) {
    return (max: number) => {
      seed = (seed + 0x6d2b79f5) | 0
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return Math.floor((((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * max)
    }
  }

  it('시간을 넘기거나 시험 뒤에 배정하지 않고, 점수 순으로 최대한 확보한다', () => {
    for (let seed = 0; seed < 3000; seed++) {
      const pick = random(seed)
      const now = at(D1, pick(24), pick(60))
      const today = todayOf(now)
      const settings: ReadySettings = { dailyHours: 1 + pick(16), hoursByDate: {} }
      for (let i = 0; i < 8; i++) if (pick(4) === 0) settings.hoursByDate[addDays(today, i)] = pick(17)
      const subjects = Array.from({ length: 1 + pick(10) }, (_, i) =>
        subject(`과목${i}`, 1 + pick(5), 1 + pick(5), addDays(today, pick(8)), {
          examTime: pick(2) ? `${String(pick(24)).padStart(2, '0')}:${String(pick(60)).padStart(2, '0')}` : null,
          goalHoursOverride: pick(3) ? null : 1 + pick(20),
          examDayHoursOverride: pick(3) ? null : pick(17),
          finishedOn: pick(10) ? null : today,
        }),
      )
      const checks: Check[] = Array.from({ length: pick(6) }, (_, i) => ({
        slotId: `s${i + 1}`, subjectId: `과목${pick(subjects.length)}`,
        date: pick(2) ? today : addDays(today, -1), text: '', aiTaskId: null, isExtra: false,
      }))
      const usedToday = checks.filter((item) => item.date === today).length
      const result = plan(subjects, now, checks, settings)
      const label = `seed ${seed}`

      const capacities = result.days.map((day, i) => {
        const hours = settings.hoursByDate[day.date] ?? settings.dailyHours
        return Math.max(hours - (i === 0 ? usedToday : 0), 0)
      })
      result.days.forEach((day, i) => expect(day.slots.length, label).toBeLessThanOrEqual(capacities[i]))

      // 구현과 다른 방법으로 과목마다 쓸 수 있는 칸 수를 센다.
      const nowMinutes = now.getHours() * 60 + now.getMinutes() + (now.getHours() < 5 ? 1440 : 0)
      const limits = new Map<string, number>()
      for (const item of subjects) {
        const own = result.days.flatMap((day) => day.slots).filter((slot) => slot.subjectId === item.id)
        const spare = result.extra.filter((slot) => slot.subjectId === item.id)
        const index = result.days.findIndex((day) => day.date === item.examDate)
        const minutes = item.examTime
          ? Number(item.examTime.slice(0, 2)) * 60 + Number(item.examTime.slice(3))
          : null
        const over = item.finishedOn !== null || (item.examDate === today && (minutes === null || minutes <= nowMinutes))
        if (over) {
          expect(own.length + spare.length, label).toBe(0)
          continue
        }
        const checked = checks.filter((entry) => entry.subjectId === item.id).length
        const goal = item.goalHoursOverride ?? item.weakness * 2
        expect(own.length + spare.length, label).toBe(Math.max(goal - checked, 0))

        let examDay = 0
        if (minutes !== null) {
          const hours = settings.hoursByDate[item.examDate] ?? settings.dailyHours
          examDay = item.examDayHoursOverride ?? Math.min(hours, Math.max(0, Math.floor((minutes - 600) / 60)))
          if (item.examDate === today) {
            examDay = Math.min(examDay - usedToday, Math.floor((minutes - nowMinutes) / 60))
          }
          examDay = Math.min(Math.max(examDay, 0), capacities[index])
        }
        limits.set(item.id, capacities.slice(0, index).reduce((a, b) => a + b, 0) + examDay)

        result.days.forEach((day, i) => {
          const last = day.slots.findLastIndex((slot) => slot.subjectId === item.id)
          if (last < 0) return
          expect(i, label).toBeLessThanOrEqual(index)
          if (i === index) expect(last, label).toBeLessThan(examDay)
        })
      }

      // 점수가 높은 과목부터, 기한마다 칸 수를 넘지 않는 한 가장 많이 받아야 한다.
      const ranked = subjects
        .filter((item) => limits.has(item.id))
        .sort((a, b) =>
          b.importance * b.weakness - a.importance * a.weakness ||
          b.importance - a.importance ||
          a.examDate.localeCompare(b.examDate) ||
          (a.examTime ?? '').localeCompare(b.examTime ?? ''))
      const got: { limit: number; hours: number }[] = []
      for (const item of ranked) {
        const limit = limits.get(item.id)!
        const checked = checks.filter((entry) => entry.subjectId === item.id).length
        let most = Math.max((item.goalHoursOverride ?? item.weakness * 2) - checked, 0)
        for (const bound of [limit, ...got.map((entry) => entry.limit)]) {
          if (bound < limit) continue
          const used = got.filter((entry) => entry.limit <= bound).reduce((sum, entry) => sum + entry.hours, 0)
          most = Math.min(most, bound - used)
        }
        const hours = result.days.flatMap((day) => day.slots).filter((slot) => slot.subjectId === item.id).length
        expect(hours, label).toBe(most)
        got.push({ limit, hours })
      }
    }
  })
})
