import { emptyData } from './app-data'
import type { AppData } from './types'

export const STORAGE_KEY = 'thor-study'

type Guard = (value: unknown) => boolean

const isString: Guard = (value) => typeof value === 'string'
const isNumber: Guard = (value) => Number.isFinite(value)
const isBoolean: Guard = (value) => typeof value === 'boolean'
const isDate: Guard = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
const nullable = (guard: Guard): Guard => (value) => value === null || guard(value)
const listOf = (guard: Guard): Guard => (value) => Array.isArray(value) && value.every(guard)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const recordOf = (guard: Guard): Guard => (value) => isRecord(value) && Object.values(value).every(guard)
const shape = (guards: Record<string, Guard>): Guard => (value) =>
  isRecord(value) && Object.entries(guards).every(([key, guard]) => guard(value[key]))

const isSlot = shape({
  id: isString,
  subjectId: isString,
  importance: isNumber,
  weakness: isNumber,
  examDate: isDate,
  aiTaskId: nullable(isString),
})

const isAppData = shape({
  version: (value) => value === 1,
  settings: shape({ dailyHours: nullable(isNumber), hoursByDate: recordOf(isNumber) }),
  subjects: listOf(
    shape({
      id: isString,
      name: isString,
      importance: nullable(isNumber),
      weakness: nullable(isNumber),
      examDate: isString, // 고르기 전에는 빈 글자
      examTime: nullable(isString),
      goalHoursOverride: nullable(isNumber),
      examDayHoursOverride: nullable(isNumber),
      scope: isString,
      finishedOn: nullable(isDate),
    }),
  ),
  plan: nullable(
    shape({
      days: listOf(
        shape({
          date: isDate,
          availableHours: isNumber,
          exams: listOf(shape({ subjectId: isString, time: nullable(isString) })),
          slots: listOf(isSlot),
        }),
      ),
      extra: listOf(isSlot),
    }),
  ),
  aiTasks: recordOf(listOf(shape({ id: isString, text: isString, edited: isBoolean }))),
  checks: listOf(
    shape({
      slotId: isString,
      subjectId: isString,
      date: isDate,
      text: isString,
      aiTaskId: nullable(isString),
      isExtra: isBoolean,
    }),
  ),
})

/** 저장된 값을 읽는다. 값이 없거나 깨졌으면 빈 상태로 시작한다. */
export function loadData(): AppData {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (isAppData(value)) return value as AppData
  } catch {
    // 깨진 JSON이거나 저장소를 쓸 수 없는 브라우저
  }
  return emptyData()
}

export function saveData(data: AppData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // 저장소가 막혀 있거나 가득 차도 앱은 계속 쓸 수 있어야 한다
  }
}
