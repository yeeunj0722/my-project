import { daysUntil } from './dates'
import { isFinished } from './planner'
import type { Plan, Slot, Subject } from './types'

/** 이어진 같은 과목의 칸을 묶은 할 일 */
export type TaskGroup = { subjectId: string; name: string; slots: Slot[] }

export type DayView = {
  date: string
  exams: { name: string; time: string | null }[]
  tasks: TaskGroup[]
  hours: number
  /** 배정된 일이 없는 날의 종류. 일이 있으면 null이다. */
  emptyKind: 'examDay' | 'rest' | 'nothingLeft' | null
}

function groupSlots(slots: Slot[], names: Map<string, string>) {
  const groups: TaskGroup[] = []
  for (const slot of slots) {
    const last = groups.at(-1)
    if (last?.subjectId === slot.subjectId) last.slots.push(slot)
    else groups.push({ subjectId: slot.subjectId, name: names.get(slot.subjectId) ?? '', slots: [slot] })
  }
  return groups
}

/**
 * 저장된 플랜에서 오늘부터 보여줄 내용을 뽑는다. 끝난 시험의 칸은 플랜에서 지우지 않고
 * 여기서만 빼므로, “되돌리기”를 누르면 그대로 다시 나온다.
 */
export function viewPlan(plan: Plan, subjects: Subject[], today: string) {
  const names = new Map(subjects.map((subject) => [subject.id, subject.name]))
  const open = new Set(subjects.filter((subject) => !isFinished(subject, today)).map((subject) => subject.id))
  const visible = (slots: Slot[]) => slots.filter((slot) => open.has(slot.subjectId))

  // 과목을 삭제하면 시험이 없는 날이 뒤에 남을 수 있어 마지막 시험 날까지만 보여준다.
  const lastExamIndex = plan.days.findLastIndex((day) => day.exams.length > 0)
  const days = plan.days.slice(0, lastExamIndex + 1).filter((day) => day.date >= today)

  return {
    days: days.map((day, index): DayView => {
      const slots = visible(day.slots)
      const emptyKind =
        slots.length > 0
          ? null
          : index === days.length - 1
            ? 'examDay'
            : day.availableHours === 0
              ? 'rest'
              : 'nothingLeft'
      return {
        date: day.date,
        exams: day.exams.map(({ subjectId, time }) => ({ name: names.get(subjectId) ?? '', time })),
        tasks: groupSlots(slots, names),
        hours: slots.length,
        emptyKind,
      }
    }),
    extra: groupSlots(visible(plan.extra), names),
  }
}

/** '중요 4 · 부족 3 · 시험 2일 전'. 남은 일수는 그 할 일이 있는 날을 기준으로 센다. */
export function reasonLabel(slot: Slot, date: string) {
  const days = daysUntil(slot.examDate, date)
  return `중요 ${slot.importance} · 부족 ${slot.weakness} · ${days === 0 ? '시험 당일' : `시험 ${days}일 전`}`
}
