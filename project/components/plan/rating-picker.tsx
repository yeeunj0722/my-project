'use client'

import { useId } from 'react'
import { FieldError } from './field-error'

type RatingPickerProps = {
  /** 오류가 있을 때 이 칸으로 옮기기 위한 이름 */
  name: string
  label: string
  hint?: string
  guide?: string
  error?: string
  value: number | null
  onChange: (value: number) => void
  groupLabel: string
}

const OPTIONS = [1, 2, 3, 4, 5]

export function RatingPicker({ name, label, hint, guide, error, value, onChange, groupLabel }: RatingPickerProps) {
  const groupId = useId()

  return (
    <fieldset aria-describedby={`${groupId}-guide ${groupId}-error`} className="flex flex-col gap-2">
      <legend className="sr-only">{groupLabel}</legend>
      <div className="flex items-baseline justify-between gap-2" aria-hidden="true">
        <span className="text-base font-semibold">{label}</span>
        {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
      </div>
      <div className="grid grid-cols-5 gap-2">
        {OPTIONS.map((option) => {
          const id = `${groupId}-${option}`
          return (
            <div key={option} className="relative">
              <input
                id={id}
                type="radio"
                name={groupId}
                data-field={name}
                value={option}
                checked={value === option}
                onChange={() => onChange(option)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-base font-semibold text-foreground tabular-nums transition-colors hover:bg-muted peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground"
              >
                <span className="sr-only">{`${label} `}</span>
                {option}
              </label>
            </div>
          )
        })}
      </div>
      {guide && (
        <p id={`${groupId}-guide`} className="text-sm text-muted-foreground">
          {guide}
        </p>
      )}
      <FieldError id={`${groupId}-error`}>{error}</FieldError>
    </fieldset>
  )
}
