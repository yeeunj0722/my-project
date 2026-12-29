import { useId } from 'react'
import { FieldError } from './field-error'

type HoursFieldProps = {
  /** 오류가 있을 때 이 칸으로 옮기기 위한 이름 */
  name: string
  label: string
  /** 이름 아래의 작은 글자 */
  status?: string
  badge?: string
  value: string
  error?: string
  onChange: (text: string) => void
  onReset?: () => void
}

export function HoursField({ name, label, status, badge, value, error, onChange, onReset }: HoursFieldProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <label htmlFor={id} className="text-base font-semibold">
            {label}
          </label>
          {status && (
            <span id={`${id}-status`} className="text-sm text-muted-foreground">
              {status}
            </span>
          )}
        </div>
        {badge && (
          <span id={`${id}-badge`} className="shrink-0 text-sm font-semibold text-muted-foreground">
            {badge}
          </span>
        )}
        <div className="flex shrink-0 items-center gap-2">
          <input
            id={id}
            data-field={name}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={`${id}-status ${id}-badge ${id}-error`}
            className="h-12 w-20 rounded-lg border border-border bg-background px-3 text-center text-lg font-bold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground aria-invalid:border-destructive"
          />
          <span className="text-base">시간</span>
        </div>
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="-my-1 flex h-11 items-center self-start text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-foreground"
        >
          자동 계산으로 되돌리기
        </button>
      )}
    </div>
  )
}
