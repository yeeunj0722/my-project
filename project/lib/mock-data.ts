export type Subject = {
  id: string
  name: string
  importance: number
  weakness: number
  examDate: string
  scope: string
}

export type PlanTask = {
  id: string
  rank: number
  subject: string
  hours: number
  reason: string
  subtasks: string[]
}

export type PlanDay = {
  id: string
  label: string
  totalLabel: string
  exams: string[]
  tasks: PlanTask[]
}

export type TodayTask = {
  id: string
  subject: string
  hours: number
  detail: string
}

export const TODAY = '2027-01-02'
export const TODAY_LABEL = '1월 2일(토)'

export const SCOPE_MAX_LENGTH = 300

export const initialDailyHours = 5

export const initialSubjects: Subject[] = [
  {
    id: 'os',
    name: '운영체제',
    importance: 5,
    weakness: 4,
    examDate: '2027-01-05',
    scope: '5장 스케줄링, 6장 동기화',
  },
  {
    id: 'network',
    name: '네트워크',
    importance: 4,
    weakness: 3,
    examDate: '2027-01-04',
    scope: '3장 전송 계층, 4장 네트워크 계층',
  },
  {
    id: 'liberal',
    name: '교양',
    importance: 2,
    weakness: 2,
    examDate: '2027-01-05',
    scope: '',
  },
]

const networkSubtasks = [
  '3장 TCP 연결 과정 정리',
  '3장 혼잡 제어 정리',
  '3장 연습 문제 풀이',
  '4장 IP 주소와 서브넷 정리',
  '4장 라우팅 알고리즘 정리',
  '4장 연습 문제 풀이',
]

const osSubtasks = [
  '5장 스케줄링 기본 개념 정리',
  '5장 FCFS, SJF 비교 정리',
  '5장 라운드 로빈 정리',
  '5장 연습 문제 풀이',
  '6장 임계 구역 문제 정리',
  '6장 뮤텍스와 세마포어 정리',
  '6장 생산자-소비자 문제 풀이',
  '6장 연습 문제 풀이',
]

export const planDays: PlanDay[] = [
  {
    id: 'd1',
    label: '오늘 · 1월 2일(토)',
    totalLabel: '5시간',
    exams: [],
    tasks: [
      {
        id: 'd1-1',
        rank: 1,
        subject: '네트워크',
        hours: 5,
        reason: '중요 4 · 부족 3 · 시험 2일 전',
        subtasks: networkSubtasks.slice(0, 5),
      },
    ],
  },
  {
    id: 'd2',
    label: '내일 · 1월 3일(일)',
    totalLabel: '5시간',
    exams: [],
    tasks: [
      {
        id: 'd2-1',
        rank: 1,
        subject: '네트워크',
        hours: 1,
        reason: '중요 4 · 부족 3 · 시험 1일 전',
        subtasks: networkSubtasks.slice(5, 6),
      },
      {
        id: 'd2-2',
        rank: 2,
        subject: '운영체제',
        hours: 4,
        reason: '중요 5 · 부족 4 · 시험 2일 전',
        subtasks: osSubtasks.slice(0, 4),
      },
    ],
  },
  {
    id: 'd3',
    label: '모레 · 1월 4일(월)',
    totalLabel: '5시간',
    exams: ['네트워크'],
    tasks: [
      {
        id: 'd3-1',
        rank: 1,
        subject: '운영체제',
        hours: 4,
        reason: '중요 5 · 부족 4 · 시험 1일 전',
        subtasks: osSubtasks.slice(4, 8),
      },
      {
        id: 'd3-2',
        rank: 2,
        subject: '교양',
        hours: 1,
        reason: '중요 2 · 부족 2 · 시험 1일 전',
        subtasks: [],
      },
    ],
  },
  {
    id: 'd4',
    label: '1월 5일(화)',
    totalLabel: '시험 날',
    exams: ['운영체제', '교양'],
    tasks: [],
  },
]

export const extraTimeItems = [{ id: 'extra-1', subject: '교양', hours: 3 }]

export const todayTasks: TodayTask[] = networkSubtasks.slice(0, 5).map((detail, index) => ({
  id: `today-${index + 1}`,
  subject: '네트워크',
  hours: 1,
  detail,
}))

export const initialCheckedTaskIds = ['today-1', 'today-2']

export const overdueCount = 0
