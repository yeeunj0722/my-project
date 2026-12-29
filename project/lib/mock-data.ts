export type TodayTask = {
  id: string
  subject: string
  hours: number
  detail: string
}

const networkSubtasks = [
  '3장 TCP 연결 과정 정리',
  '3장 혼잡 제어 정리',
  '3장 연습 문제 풀이',
  '4장 IP 주소와 서브넷 정리',
  '4장 라우팅 알고리즘 정리',
  '4장 연습 문제 풀이',
]

export const todayTasks: TodayTask[] = networkSubtasks.slice(0, 5).map((detail, index) => ({
  id: `today-${index + 1}`,
  subject: '네트워크',
  hours: 1,
  detail,
}))

export const initialCheckedTaskIds = ['today-1', 'today-2']

export const overdueCount = 0
