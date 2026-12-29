import type { AppData, Subject } from './types'

export function emptyData(): AppData {
  return {
    version: 1,
    settings: { dailyHours: null, hoursByDate: {} },
    subjects: [],
    plan: null,
    aiTasks: {},
    checks: [],
  }
}

export function emptySubject(id: string): Subject {
  return {
    id,
    name: '',
    importance: null,
    weakness: null,
    examDate: '',
    examTime: null,
    goalHoursOverride: null,
    examDayHoursOverride: null,
    scope: '',
    finishedOn: null,
  }
}

/** 과목과 그 과목의 체크, AI 할 일, 플랜의 칸을 지운다. 다른 과목의 칸은 그대로 둔다. */
export function removeSubject(data: AppData, id: string): AppData {
  const others = <T extends { subjectId: string }>(items: T[]) => items.filter((item) => item.subjectId !== id)
  const { [id]: _removed, ...aiTasks } = data.aiTasks
  return {
    ...data,
    subjects: data.subjects.filter((subject) => subject.id !== id),
    plan: data.plan && {
      days: data.plan.days.map((day) => ({ ...day, exams: others(day.exams), slots: others(day.slots) })),
      extra: others(data.plan.extra),
    },
    aiTasks,
    checks: others(data.checks),
  }
}
