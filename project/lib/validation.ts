export const DAILY_HOURS_MIN = 1
export const DAILY_HOURS_MAX = 16
export const SCOPE_MAX_LENGTH = 300

/** 범위 안의 정수면 숫자로, 빈칸이나 잘못된 값이면 null로 바꾼다. */
export function parseInteger(text: string, min: number, max: number) {
  const value = Number(text)
  return text.trim() !== '' && Number.isInteger(value) && value >= min && value <= max ? value : null
}
