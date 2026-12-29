/** 하루가 바뀌는 시각. 새벽 4시 59분까지는 전날로 본다. */
export const DAY_START_HOUR = 5

const DAY_MS = 24 * 60 * 60 * 1000
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']
const RELATIVE_DAYS = ['오늘', '내일', '모레']

function toUtc(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function addDays(date: string, days: number) {
  return new Date(toUtc(date) + days * DAY_MS).toISOString().slice(0, 10)
}

/** 새벽 5시 기준의 오늘. 기기의 현지 시각을 쓴다. */
export function todayOf(now: Date) {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const calendarDate = `${now.getFullYear()}-${month}-${day}`
  return now.getHours() < DAY_START_HOUR ? addDays(calendarDate, -1) : calendarDate
}

/** todayOf 날짜의 0시부터 지난 분. 새벽 1시는 전날의 25시로 센다. */
export function minutesIntoDay(now: Date) {
  const hours = now.getHours() < DAY_START_HOUR ? now.getHours() + 24 : now.getHours()
  return hours * 60 + now.getMinutes()
}

/** 'HH:mm'을 0시부터 지난 분으로 바꾼다. */
export function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function daysUntil(date: string, today: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  return Math.round((toUtc(date) - toUtc(today)) / DAY_MS)
}

export function daysLeftLabel(date: string, today: string) {
  const days = daysUntil(date, today)
  if (days === null) return null
  if (days < 0) return '지난 날짜'
  if (days === 0) return '오늘 시험'
  return `${days}일 남음`
}

/** '1월 2일(토)' */
export function dateLabel(date: string) {
  const [, month, day] = date.split('-').map(Number)
  return `${month}월 ${day}일(${WEEKDAYS[new Date(toUtc(date)).getUTCDay()]})`
}

/** '오늘 · 1월 2일(토)'. 글피부터는 날짜만 쓴다. */
export function relativeDateLabel(date: string, today: string) {
  const relative = RELATIVE_DAYS[daysUntil(date, today) ?? -1]
  return relative ? `${relative} · ${dateLabel(date)}` : dateLabel(date)
}

/** '19:00'을 '오후 7:00'으로 바꾼다. */
export function timeLabel(time: string) {
  const [hours, minutes] = time.split(':')
  const hour = Number(hours)
  return `${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}:${minutes}`
}
