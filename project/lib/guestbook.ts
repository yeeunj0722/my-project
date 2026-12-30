import { dateLabel, timeLabel } from './dates'

export const CONTENT_MAX_LENGTH = 200
export const ENTRIES_SHOWN = 50
/** 도배를 막는 한도. IP를 저장하지 않으려고 모두 합쳐 센다. */
export const POSTS_PER_MINUTE = 10

export type GuestbookEntry = { id: string; content: string; createdAt: string }
export type GuestbookError = 'invalid' | 'busy' | 'unavailable'

/** 앞뒤 빈칸을 뺀 글. 저장할 수 없는 값이면 null. */
export function parseContent(value: unknown) {
  if (typeof value !== 'string') return null
  // Postgres의 text에는 NUL 문자를 넣을 수 없다.
  const content = value.replaceAll('\0', '').trim()
  // DB의 char_length처럼 이모지도 한 글자로 센다.
  const length = [...content].length
  return length >= 1 && length <= CONTENT_MAX_LENGTH ? content : null
}

/** '1월 2일(토) 오후 7:05'. 새벽 5시 기준이 아니라 기기의 실제 날짜를 쓴다. */
export function postedAtLabel(createdAt: string) {
  const at = new Date(createdAt)
  const pad = (value: number) => String(value).padStart(2, '0')
  const date = `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`
  return `${dateLabel(date)} ${timeLabel(`${pad(at.getHours())}:${pad(at.getMinutes())}`)}`
}
