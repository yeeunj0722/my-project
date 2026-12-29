import { describe, expect, it } from 'vitest'
import { emptySubject } from '@/lib/app-data'
import { messages } from '@/lib/messages'
import type { Settings, Subject } from '@/lib/types'
import { DAILY_HOURS, DAY_HOURS, type Drafts, editableDates, findErrors, parseInteger } from '@/lib/validation'

const TODAY = '2027-01-02'
const settings: Settings = { dailyHours: 5, hoursByDate: {} }
const good: Subject = { ...emptySubject('a'), name: '교양', importance: 2, weakness: 2, examDate: '2027-01-05' }

function errorsOf(subjects: Subject[], drafts: Drafts = {}, custom = settings) {
  return findErrors({ settings: custom, subjects, drafts, today: TODAY })
}

describe('parseInteger', () => {
  it('범위 안의 정수만 받는다', () => {
    expect(['1', '16', ' 5 '].map((text) => parseInteger(text, DAILY_HOURS))).toEqual([1, 16, 5])
    for (const text of ['', ' ', '0', '17', '2.5', '-1', '1e1', '0x5', '다섯']) {
      expect(parseInteger(text, DAILY_HOURS), text).toBeNull()
    }
    expect(parseInteger('0', DAY_HOURS)).toBe(0)
  })
})

describe('findErrors', () => {
  it('올바른 값에는 오류가 없다', () => {
    expect(errorsOf([good])).toEqual({})
  })

  it('빈 과목의 오류를 화면 순서대로 모으고, 목표 시간은 따로 알리지 않는다', () => {
    const errors = errorsOf([emptySubject('b')], {}, { dailyHours: null, hoursByDate: {} })
    expect(Object.keys(errors)).toEqual(['dailyHours', 'b:name', 'b:importance', 'b:weakness', 'b:examDate'])
  })

  it('이름이 띄어쓰기뿐이면 빈칸으로 본다', () => {
    expect(errorsOf([{ ...good, name: '  ' }])).toEqual({ 'a:name': messages.errors.name })
  })

  it('저장하지 못한 값이 있으면 그 칸의 오류다', () => {
    expect(errorsOf([good], { dailyHours: '20', 'hours:2027-01-03': '', 'a:goalHours': '25' })).toEqual({
      dailyHours: messages.errors.dailyHours,
      'hours:2027-01-03': messages.errors.hoursOnDay,
      'a:goalHours': messages.errors.goalHours,
    })
  })

  it('화면에 없는 칸의 값은 검사하지 않는다', () => {
    expect(errorsOf([good], { 'hours:2027-01-09': '99', 'a:examDayHours': '99', '지운 과목:goalHours': '99' })).toEqual({})
    expect(errorsOf([{ ...good, examTime: '19:00' }], { 'a:examDayHours': '99' })).toHaveProperty('a:examDayHours')
  })

  it('지난 날짜와 1년 뒤의 날짜는 막고, 오늘 시험은 막지 않는다', () => {
    expect(errorsOf([good], { 'a:examDate': '2027-01-01' })).toEqual({ 'a:examDate': messages.errors.examDate })
    expect(errorsOf([good], { 'a:examDate': '9999-12-31' })).toEqual({ 'a:examDate': messages.errors.examDateTooFar })
    expect(errorsOf([{ ...good, examDate: TODAY }])).toEqual({})
  })

  it('끝난 시험은 잘못된 값이 있어도 검사하지 않는다', () => {
    const passed = { ...emptySubject('b'), examDate: '2027-01-01' }
    const finished = { ...emptySubject('c'), examDate: TODAY, finishedOn: TODAY }
    expect(errorsOf([passed, finished, good], { 'b:goalHours': '99' })).toEqual({})
  })
})

describe('editableDates', () => {
  it('마지막 시험 전날까지, 그날 시작 시각이 있으면 시험 날까지다', () => {
    const early = { ...good, id: 'b', examDate: '2027-01-04', examTime: '19:00' }
    expect(editableDates([good, early], TODAY)).toEqual(['2027-01-02', '2027-01-03', '2027-01-04'])
    expect(editableDates([{ ...good, examTime: '19:00' }], TODAY).at(-1)).toBe('2027-01-05')
  })

  it('시험 날짜가 없거나 끝난 시험뿐이면 비어 있다', () => {
    expect(editableDates([emptySubject('b')], TODAY)).toEqual([])
    expect(editableDates([{ ...good, examDate: '2027-01-01' }], TODAY)).toEqual([])
  })
})
