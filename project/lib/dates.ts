import { TODAY } from './mock-data'

const DAY_MS = 24 * 60 * 60 * 1000

function toUtc(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function daysUntil(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  return Math.round((toUtc(date) - toUtc(TODAY)) / DAY_MS)
}

export function daysLeftLabel(date: string) {
  const days = daysUntil(date)
  if (days === null) return null
  if (days < 0) return '지난 날짜'
  if (days === 0) return '오늘 시험'
  return `${days}일 남음`
}
