import { describe, expect, it } from 'vitest'
import { parseContent, postedAtLabel } from './guestbook'

describe('parseContent', () => {
  it('앞뒤 빈칸을 빼고 글 안의 줄바꿈은 남긴다', () => {
    expect(parseContent('  안녕\n반가워 \n')).toBe('안녕\n반가워')
  })

  it('빈 글과 글자가 아닌 값은 거절한다', () => {
    for (const value of ['', ' \n ', '\0', null, undefined, 3, {}]) expect(parseContent(value)).toBeNull()
  })

  it('200자까지 받고, 이모지도 한 글자로 센다', () => {
    expect(parseContent('가'.repeat(200))).toHaveLength(200)
    expect(parseContent('가'.repeat(201))).toBeNull()
    expect(parseContent('⚡🙂'.repeat(100))).not.toBeNull()
    expect(parseContent('🙂'.repeat(201))).toBeNull()
  })
})

it('남긴 시각은 새벽에도 실제 날짜로 보여준다', () => {
  expect(postedAtLabel(new Date(2027, 0, 2, 19, 5).toISOString())).toBe('1월 2일(토) 오후 7:05')
  expect(postedAtLabel(new Date(2027, 0, 3, 1, 0).toISOString())).toBe('1월 3일(일) 오전 1:00')
})
