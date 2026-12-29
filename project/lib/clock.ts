/**
 * 앱이 쓰는 지금 시각. 개발 모드에서는 주소에 ?now=2027-01-05T17:00을 붙이면
 * 페이지를 연 순간을 그 시각으로 본다. 새벽 5시나 시험 당일을 확인할 때 쓴다.
 */
export function currentTime() {
  if (process.env.NODE_ENV === 'development') {
    const start = new Date(new URLSearchParams(window.location.search).get('now') ?? '')
    if (!Number.isNaN(start.getTime())) return new Date(start.getTime() + performance.now())
  }
  return new Date()
}
