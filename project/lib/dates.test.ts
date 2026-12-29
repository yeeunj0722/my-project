import { describe, expect, it } from 'vitest'
import {
  addDays, dateLabel, daysLeftLabel, daysUntil, minutesIntoDay, relativeDateLabel, timeLabel, todayOf,
} from '@/lib/dates'

const TODAY = '2027-01-02'

describe('새벽 5시 기준의 오늘', () => {
  it('4시 59분은 전날, 5시는 새 날짜다', () => {
    expect(todayOf(new Date(2027, 0, 3, 4, 59, 59))).toBe('2027-01-02')
    expect(todayOf(new Date(2027, 0, 3, 5, 0))).toBe('2027-01-03')
  })

  it('해가 바뀌는 새벽에도 전날로 본다', () => {
    expect(todayOf(new Date(2027, 0, 1, 0, 0))).toBe('2026-12-31')
  })

  it('새벽 1시는 전날의 25시다', () => {
    expect(minutesIntoDay(new Date(2027, 0, 3, 1, 30))).toBe(25 * 60 + 30)
    expect(minutesIntoDay(new Date(2027, 0, 3, 5, 0))).toBe(5 * 60)
  })
})

describe('날짜 계산', () => {
  it('달과 윤일을 넘어간다', () => {
    expect(addDays('2027-01-31', 1)).toBe('2027-02-01')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(daysUntil('2027-02-01', TODAY)).toBe(30)
  })

  it('날짜 형식이 아니면 null이다', () => {
    expect(daysUntil('', TODAY)).toBeNull()
    expect(daysLeftLabel('', TODAY)).toBeNull()
  })
})

describe('날짜 표시', () => {
  it('지난 날짜, 오늘, 남은 날을 구분한다', () => {
    expect(daysLeftLabel('2027-01-01', TODAY)).toBe('지난 날짜')
    expect(daysLeftLabel('2027-01-02', TODAY)).toBe('오늘 시험')
    expect(daysLeftLabel('2027-01-05', TODAY)).toBe('3일 남음')
  })

  it('요일을 붙이고 모레까지는 상대 날짜를 쓴다', () => {
    expect(dateLabel('2027-01-05')).toBe('1월 5일(화)')
    expect(relativeDateLabel('2027-01-02', TODAY)).toBe('오늘 · 1월 2일(토)')
    expect(relativeDateLabel('2027-01-03', TODAY)).toBe('내일 · 1월 3일(일)')
    expect(relativeDateLabel('2027-01-04', TODAY)).toBe('모레 · 1월 4일(월)')
    expect(relativeDateLabel('2027-01-05', TODAY)).toBe('1월 5일(화)')
    expect(relativeDateLabel('2027-01-01', TODAY)).toBe('1월 1일(금)')
  })

  it('시각을 오전과 오후로 쓴다', () => {
    expect(['00:05', '09:30', '12:00', '19:00'].map(timeLabel)).toEqual([
      '오전 12:05', '오전 9:30', '오후 12:00', '오후 7:00',
    ])
  })
})
