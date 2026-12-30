/** 화면에 나오는 안내 문구. 말투를 바꿀 때는 이 파일만 고친다. */
export const APP_NAME = '토르공부법'

export const messages = {
  subjects: {
    savedHere: '이 기기에만 저장돼요',
    importanceGuide: '1 = P/F 과목, 5 = 전공필수',
    scopePrivacy: '적은 내용은 구글 AI로 보내져요. 이름이나 학번은 적지 마세요.',
    empty: '아직 넣은 과목이 없어요',
    nothingToPlan: '시험이 남은 과목을 추가해 주세요',
    pickExamDateFirst: '시험 날짜를 먼저 골라 주세요',
    examTimeEmpty: '비워 두면 시험 당일에는 이 과목을 플랜에 넣지 않아요',
    examTimeSet: '시험 시작 전까지 플랜에 넣어요',
    limitReached: '과목은 10개까지 넣을 수 있어요',
  },
  errors: {
    dailyHours: '1부터 16 사이의 정수로 적어 주세요',
    hoursOnDay: '0부터 16 사이의 정수로 적어 주세요',
    goalHours: '1부터 20 사이의 정수로 적어 주세요',
    name: '과목 이름을 적어 주세요',
    importance: '중요도를 골라 주세요',
    weakness: '부족한 정도를 골라 주세요',
    examDate: '오늘 이후의 날짜를 골라 주세요',
    examDateTooFar: '1년 안의 날짜를 골라 주세요',
  },
  exam: {
    today: '오늘 시험',
    allFinished: '시험이 모두 끝났어요. 고생했어요!',
  },
  ai: {
    waiting: '할 일을 나누고 있어요',
    disclaimer: 'AI가 나눈 할 일이라 실제 범위와 다를 수 있어요',
    unavailable: '지금은 AI를 쓸 수 없어요. 플랜은 그대로 쓸 수 있어요',
    failed: '할 일을 나누지 못했어요. 잠시 뒤 다시 눌러 주세요',
  },
  plan: {
    none: '아직 플랜이 없어요',
    restDay: '공부를 쉬는 날이에요',
    nothingLeft: '남은 할 일이 없어요',
    allAssigned: '모든 과목이 플랜에 들어갔어요',
  },
  today: {
    extraDone: (hours: number) => `${hours}시간 더 했어요`,
    lateNight: '늦은 밤이라면 내일 아침에 다시 짜는 게 좋아요',
    allDone: '오늘 할 일을 다 끝냈어요',
  },
  guestbook: {
    privacy: '누구나 볼 수 있어요. 개인정보는 적지 마세요.',
    loading: '방명록을 불러오고 있어요',
    empty: '아직 남긴 글이 없어요. 첫 글을 남겨 보세요',
    loadFailed: '방명록을 불러오지 못했어요',
    sending: '남기고 있어요',
    invalid: '1자부터 200자까지 적어 주세요',
    busy: '지금 글이 많이 올라오고 있어요. 1분 뒤 다시 남겨 주세요',
    sendFailed: '글을 남기지 못했어요. 잠시 뒤 다시 눌러 주세요',
  },
  confirm: {
    deleteSubject: { title: '이 과목을 삭제할까요?', description: '체크한 기록도 지워져요' },
    loseEditedTasks: { title: '직접 고친 할 일이 사라져요' },
    newPeriod: { title: '과목과 플랜, 체크 기록이 모두 지워져요' },
  },
}
