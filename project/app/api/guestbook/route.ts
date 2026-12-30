import { connect } from '@/lib/db'
import { ENTRIES_SHOWN, type GuestbookError, parseContent, POSTS_PER_MINUTE } from '@/lib/guestbook'

function fail(error: GuestbookError, status: number) {
  return Response.json({ error }, { status })
}

function unavailable(error: unknown) {
  // 드라이버의 오류 문구에는 DB 주소가 들어 있을 수 있어 종류만 남긴다.
  const { name, code } = error as { name?: string; code?: string }
  console.error('guestbook: DB 요청 실패', name, code)
  return fail('unavailable', 503)
}

export async function GET() {
  try {
    const sql = connect()
    // 그냥 id로 정렬하면 글자로 바꾼 id를 써서 9가 10보다 앞에 온다.
    const entries = await sql`
      select id::text, content, created_at as "createdAt"
      from guestbook
      order by guestbook.id desc
      limit ${ENTRIES_SHOWN}
    `
    return Response.json({ entries })
  } catch (error) {
    return unavailable(error)
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const content = parseContent(body?.content)
  if (content === null) return fail('invalid', 400)

  try {
    const sql = connect()
    const [entry] = await sql`
      insert into guestbook (content)
      select ${content}
      where (
        select count(*) from guestbook where created_at > now() - interval '1 minute'
      ) < ${POSTS_PER_MINUTE}
      returning id::text, content, created_at as "createdAt"
    `
    return entry ? Response.json({ entry }, { status: 201 }) : fail('busy', 429)
  } catch (error) {
    return unavailable(error)
  }
}
