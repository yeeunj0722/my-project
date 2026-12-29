export type Settings = {
  dailyHours: number | null
  hoursByDate: Record<string, number> // 직접 고친 날만 담는다
}

export type Subject = {
  id: string
  name: string
  importance: number | null // 고르기 전에는 null
  weakness: number | null
  examDate: string // YYYY-MM-DD
  examTime: string | null // HH:mm
  goalHoursOverride: number | null // null이면 자동 계산
  examDayHoursOverride: number | null
  scope: string
  finishedOn: string | null // “시험 끝났어요”를 누른 날짜
}

/** 입력값 검사를 통과해 플랜 계산에 넘길 수 있는 과목 */
export type ReadySubject = Subject & { importance: number; weakness: number }

export type ReadySettings = Settings & { dailyHours: number }

/** 한 칸 = 1시간. 플랜을 짠 순간의 과목 값을 함께 담는다. */
export type Slot = {
  id: string
  subjectId: string
  importance: number
  weakness: number
  examDate: string
  aiTaskId: string | null
}

export type PlanDay = {
  date: string
  availableHours: number // 쉬는 날(0)과 할 일이 없는 날을 구분한다
  exams: { subjectId: string; time: string | null }[]
  slots: Slot[]
}

export type Plan = { days: PlanDay[]; extra: Slot[] }

export type AiTask = { id: string; text: string; edited: boolean }

export type Check = {
  slotId: string
  subjectId: string
  date: string // 어느 날짜 몫인지. extra는 체크한 날
  text: string
  aiTaskId: string | null
  isExtra: boolean
}

export type AppData = {
  version: 1
  settings: Settings
  subjects: Subject[]
  plan: Plan | null
  aiTasks: Record<string, AiTask[]> // 과목 id별, 받은 순서
  checks: Check[]
}
