import { neon } from '@neondatabase/serverless'

/** 서버 함수에서만 부른다. 요청이 올 때 연결해, DB 주소가 없어도 빌드와 다른 화면은 그대로 된다. */
export function connect() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set')
  return neon(url)
}
