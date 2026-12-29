import { isFinished } from './planner'
import type { Check, Plan, Slot, Subject } from './types'

/** 1시간짜리 한 줄 */
export type TaskItem = { slot: Slot; name: string; checked: boolean }

/** 칸을 체크하거나 취소한다. date는 그 칸이 어느 날 몫인지이고, extra는 체크한 날이다. */
export function toggleCheck(checks: Check[], slot: Slot, date: string, isExtra: boolean): Check[] {
  const others = checks.filter((check) => check.slotId !== slot.id)
  if (others.length < checks.length) return others
  return [
    ...checks,
    { slotId: slot.id, subjectId: slot.subjectId, date, text: '', aiTaskId: slot.aiTaskId, isExtra },
  ]
}

/** 화면 3에 보여줄 내용. 끝난 시험의 할 일은 빼고, 체크한 기록은 남긴다. */
export function viewToday(input: { plan: Plan; subjects: Subject[]; checks: Check[]; today: string }) {
  const { plan, subjects, checks, today } = input
  const names = new Map(subjects.map((subject) => [subject.id, subject.name]))
  const open = new Set(subjects.filter((subject) => !isFinished(subject, today)).map((subject) => subject.id))
  const checkedIds = new Set(checks.map((check) => check.slotId))

  const items = (slots: Slot[]): TaskItem[] =>
    slots
      .filter((slot) => open.has(slot.subjectId))
      .map((slot) => ({ slot, name: names.get(slot.subjectId) ?? '', checked: checkedIds.has(slot.id) }))

  const tasks = items(plan.days.find((day) => day.date === today)?.slots ?? [])
  const extra = items(plan.extra)
  const checkedToday = checks.filter((check) => check.date === today)
  const extraIds = new Set(extra.map((item) => item.slot.id))
  const shownIds = new Set([...tasks.map((item) => item.slot.id), ...extraIds])

  return {
    exams: subjects.filter((subject) => subject.examDate === today),
    tasks,
    doneHours: tasks.filter((item) => item.checked).length,
    extra,
    /** “시간이 남으면 보기”에서 오늘 더 한 시간 */
    extraDoneHours: checkedToday.filter((check) => extraIds.has(check.slotId)).length,
    /** 다시 짜거나 시험이 끝나 위의 두 칸에 없는 오늘의 체크 */
    doneEarlier: checkedToday
      .filter((check) => !shownIds.has(check.slotId))
      .map((check) => ({ check, name: names.get(check.subjectId) ?? '' })),
    overdue: plan.days
      .filter((day) => day.date < today)
      .map((day) => ({ date: day.date, items: items(day.slots) }))
      .filter((day) => day.items.length > 0),
  }
}
