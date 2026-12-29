import { describe, expect, it } from 'vitest'
import { daysLeftLabel, daysUntil } from '@/lib/dates'
import { TODAY } from '@/lib/mock-data'

// 페이즈 1에서 now를 인자로 받게 바꾸면 이 테스트도 함께 고친다.
describe('daysUntil', () => {
  it('오늘은 0일이다', () => {
    expect(daysUntil(TODAY)).toBe(0)
  })

  it('달이 바뀌어도 날짜 차이를 센다', () => {
    expect(daysUntil('2027-02-01')).toBe(30)
  })

  it('날짜 형식이 아니면 null이다', () => {
    expect(daysUntil('')).toBeNull()
  })
})

describe('daysLeftLabel', () => {
  it('지난 날짜, 오늘, 남은 날을 구분한다', () => {
    expect(daysLeftLabel('2027-01-01')).toBe('지난 날짜')
    expect(daysLeftLabel('2027-01-02')).toBe('오늘 시험')
    expect(daysLeftLabel('2027-01-05')).toBe('3일 남음')
  })
})
