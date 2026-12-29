import { beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyData, emptySubject, removeSubject } from '@/lib/app-data'
import { makePlan } from '@/lib/planner'
import { loadData, saveData, STORAGE_KEY } from '@/lib/storage'
import type { AppData, ReadySubject } from '@/lib/types'

const store = new Map<string, string>()

beforeEach(() => {
  store.clear()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  })
})

function sample(): AppData {
  const ready = (id: string): ReadySubject => ({
    ...emptySubject(id), name: id, importance: 3, weakness: 2, examDate: '2027-01-04',
  })
  const subjects = [ready('가'), ready('나')]
  const settings = { dailyHours: 3, hoursByDate: { '2027-01-03': 2 } }
  const plan = makePlan({ subjects, settings, checks: [], now: new Date(2027, 0, 2, 9) })
  return {
    version: 1,
    settings,
    subjects: [...subjects, emptySubject('다')], // 입력 중인 과목도 저장한다
    plan,
    aiTasks: { 가: [{ id: 't1', text: '1장', edited: false }], 나: [] },
    checks: ['가', '나'].map((subjectId, i) => ({
      slotId: `s${i + 1}`, subjectId, date: '2027-01-02', text: '', aiTaskId: null, isExtra: false,
    })),
  }
}

describe('저장과 불러오기', () => {
  it('저장한 값을 그대로 불러온다', () => {
    saveData(sample())
    expect(loadData()).toEqual(sample())
  })

  it('저장한 값이 없으면 빈 상태다', () => {
    expect(loadData()).toEqual(emptyData())
  })

  it.each([
    ['깨진 JSON', '{"version":1,'],
    ['다른 형태', '[1,2]'],
    ['null', 'null'],
    ['모르는 버전', JSON.stringify({ ...sample(), version: 2 })],
    ['빠진 칸', JSON.stringify({ ...sample(), checks: undefined })],
    ['잘못된 과목', JSON.stringify({ ...sample(), subjects: [{ id: 1 }] })],
    ['잘못된 플랜', JSON.stringify({ ...sample(), plan: { days: [{}], extra: [] } })],
    ['잘못된 시간', JSON.stringify({ ...sample(), settings: { dailyHours: '5', hoursByDate: {} } })],
  ])('%s이면 빈 상태로 시작한다', (_name, raw) => {
    store.set(STORAGE_KEY, raw)
    expect(loadData()).toEqual(emptyData())
  })

  it('저장소가 막혀 있어도 오류를 내지 않는다', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked })
    expect(loadData()).toEqual(emptyData())
    expect(() => saveData(sample())).not.toThrow()
  })
})

describe('removeSubject', () => {
  it('그 과목의 기록만 지우고 다른 과목은 그대로 둔다', () => {
    const before = sample()
    const after = removeSubject(before, '가')
    expect(JSON.stringify(after)).not.toContain('"가"')
    const left = (data: AppData) => data.plan!.days.map((day) => day.slots.filter((slot) => slot.subjectId === '나'))
    expect(left(after)).toEqual(left(before))
    expect(after.checks).toHaveLength(1)
  })
})
