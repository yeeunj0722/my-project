import { ChevronDown } from 'lucide-react'
import { dateLabel } from '@/lib/dates'
import { messages } from '@/lib/messages'
import type { Settings } from '@/lib/types'
import { DAILY_HOURS, DAY_HOURS, type Drafts, field, parseInteger } from '@/lib/validation'
import { cn } from '@/lib/utils'
import { HoursField } from './hours-field'

type DailyHoursEditorProps = {
  today: string
  settings: Settings
  dates: string[]
  /** 시험 날짜를 고른 과목이 있는지 */
  hasExamDate: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  drafts: Drafts
  errors: Record<string, string>
  onDraft: (name: string, text: string | null) => void
  onChange: (settings: Settings) => void
}

export function DailyHoursEditor({
  today,
  settings,
  dates,
  hasExamDate,
  open,
  onOpenChange,
  drafts,
  errors,
  onDraft,
  onChange,
}: DailyHoursEditorProps) {
  const { dailyHours, hoursByDate } = settings

  const changeDailyHours = (text: string) => {
    const hours = parseInteger(text, DAILY_HOURS)
    onDraft(field.dailyHours, hours === null ? text : null)
    if (hours !== null) onChange({ ...settings, dailyHours: hours })
  }

  const changeHoursOn = (date: string, text: string) => {
    const hours = parseInteger(text, DAY_HOURS)
    onDraft(field.hoursOn(date), hours === null ? text : null)
    if (hours === null) return
    // 기본값과 같은 값을 적으면 고치지 않은 날로 되돌린다.
    const { [date]: _previous, ...others } = hoursByDate
    onChange({ ...settings, hoursByDate: hours === dailyHours ? others : { ...others, [date]: hours } })
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 pb-2">
      <HoursField
        name={field.dailyHours}
        label="하루 최대 공부 가능 시간"
        value={drafts[field.dailyHours] ?? String(dailyHours ?? '')}
        error={errors[field.dailyHours]}
        onChange={changeDailyHours}
      />

      <button
        type="button"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className="flex h-11 items-center justify-between text-base font-medium focus-visible:outline-2 focus-visible:outline-foreground"
      >
        날짜별로 다르게 넣기
        <ChevronDown aria-hidden="true" className={cn('size-5', open && 'rotate-180')} />
      </button>

      {open && dates.length === 0 && (
        <p className="pb-2 text-sm text-muted-foreground">
          {hasExamDate ? messages.subjects.nothingToPlan : messages.subjects.pickExamDateFirst}
        </p>
      )}
      {open && dates.length > 0 && (
        <ul className="flex flex-col gap-3 pb-2">
          {dates.map((date) => {
            const name = field.hoursOn(date)
            const isEdited = name in drafts || date in hoursByDate
            return (
              <li key={date}>
                <HoursField
                  name={name}
                  label={date === today ? `${dateLabel(date)} 오늘` : dateLabel(date)}
                  badge={isEdited ? '고침' : undefined}
                  value={drafts[name] ?? String(hoursByDate[date] ?? dailyHours ?? '')}
                  error={errors[name]}
                  onChange={(text) => changeHoursOn(date, text)}
                />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
