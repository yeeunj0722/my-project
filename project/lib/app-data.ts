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

/** 새 시험 기간을 시작한다. 하루 최대 공부 가능 시간의 기본값만 남긴다. */
export function startNewPeriod(data: AppData): AppData {
  return { ...emptyData(), settings: { dailyHours: data.settings.dailyHours, hoursByDate: {} } }
}

/** 과목과 그 과목의 체크, AI 할 일, 플랜의 칸을 지운다. 다른 과목의 칸은 그대로 둔다. */
export function removeSubject(data: AppData, id: string): AppData {
  const others = <T extends { subjectId: string }>(items: T[]) => items.filter((item) => item.subjectId !== id)
  const { [id]: _removed, ...aiTasks } = data.aiTasks
  const subjects = data.subjects.filter((subject) => subject.id !== id)
  return {
    ...data,
    subjects,
    // 과목이 하나도 없으면 플랜도 없는 상태로 돌아간다.
    plan: subjects.length === 0 || !data.plan ? null : {
      days: data.plan.days.map((day) => ({ ...day, exams: others(day.exams), slots: others(day.slots) })),
      extra: others(data.plan.extra),
    },
    aiTasks,
    checks: others(data.checks),
  }
}
