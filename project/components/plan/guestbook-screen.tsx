'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CONTENT_MAX_LENGTH,
  ENTRIES_SHOWN,
  type GuestbookEntry,
  type GuestbookError,
  parseContent,
  postedAtLabel,
} from '@/lib/guestbook'
import { messages } from '@/lib/messages'
import { ActionButton } from './action-button'
import { FieldError } from './field-error'

const TIMEOUT_MS = 20_000

const ERROR_MESSAGES: Record<GuestbookError, string> = {
  invalid: messages.guestbook.invalid,
  busy: messages.guestbook.busy,
  unavailable: messages.guestbook.sendFailed,
}

type GuestbookScreenProps = {
  draft: string
  onDraftChange: (draft: string) => void
}

export function GuestbookScreen({ draft, onDraftChange }: GuestbookScreenProps) {
  const [entries, setEntries] = useState<GuestbookEntry[] | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string>()

  // 늦게 온 예전 목록이 새 목록을 덮지 않게, 마지막 요청의 답만 쓴다.
  const lastLoad = useRef(0)
  const load = useCallback(async () => {
    const current = ++lastLoad.current
    try {
      const response = await fetch('/api/guestbook', { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) })
      if (!response.ok) throw new Error(String(response.status))
      const body: { entries: GuestbookEntry[] } = await response.json()
      if (current === lastLoad.current) setEntries(body.entries)
    } catch {
      if (current === lastLoad.current) setLoadFailed(true)
    }
  }, [])

  useEffect(() => {
    void load()
    return () => {
      lastLoad.current++
    }
  }, [load])

  const reload = () => {
    setLoadFailed(false)
    void load()
  }

  const send = async (event: React.FormEvent) => {
    event.preventDefault()
    if (sending) return
    const content = parseContent(draft)
    if (content === null) return setError(messages.guestbook.invalid)

    setSending(true)
    setError(undefined)
    try {
      const response = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      const body: { entry?: GuestbookEntry; error?: GuestbookError } = await response.json()
      const { entry } = body
      if (!entry) return setError(ERROR_MESSAGES[body.error ?? 'unavailable'])

      onDraftChange('')
      if (entries) setEntries([entry, ...entries].slice(0, ENTRIES_SHOWN))
      else reload()
    } catch {
      setError(messages.guestbook.sendFailed)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">방명록</h1>

      <form onSubmit={send} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="guestbook-content" className="text-base font-semibold">
              남길 글
            </label>
            <span
              className="text-sm text-muted-foreground tabular-nums"
              aria-label={`${draft.length}자 입력, 최대 ${CONTENT_MAX_LENGTH}자`}
            >
              {`${draft.length}/${CONTENT_MAX_LENGTH}`}
            </span>
          </div>
          <textarea
            id="guestbook-content"
            value={draft}
            maxLength={CONTENT_MAX_LENGTH}
            rows={3}
            readOnly={sending}
            onChange={(e) => {
              onDraftChange(e.target.value)
              setError(undefined)
            }}
            aria-invalid={error !== undefined}
            aria-describedby="guestbook-note guestbook-error"
            className="w-full resize-none rounded-md border border-input bg-background px-3 py-3 text-base leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground aria-invalid:border-destructive"
          />
          <p id="guestbook-note" className="text-sm leading-relaxed text-muted-foreground">
            {messages.guestbook.privacy}
          </p>
          <FieldError id="guestbook-error">{error}</FieldError>
        </div>
        <ActionButton type="submit" disabled={sending} className="disabled:opacity-50">
          {sending ? messages.guestbook.sending : '남기기'}
        </ActionButton>
      </form>

      {entries === null && loadFailed && (
        <div className="flex flex-col gap-3">
          <p role="alert" className="text-center text-base text-muted-foreground">
            {messages.guestbook.loadFailed}
          </p>
          <ActionButton variant="secondary" onClick={reload}>
            다시 불러오기
          </ActionButton>
        </div>
      )}
      {entries === null && !loadFailed && (
        <p role="status" className="py-6 text-center text-base text-muted-foreground">
          {messages.guestbook.loading}
        </p>
      )}
      {entries?.length === 0 && (
        <p className="py-6 text-center text-base text-muted-foreground">{messages.guestbook.empty}</p>
      )}
      {entries && entries.length > 0 && (
        <ul aria-label="남긴 글" className="flex flex-col gap-4">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
              <p className="text-base whitespace-pre-wrap">{entry.content}</p>
              <time dateTime={entry.createdAt} className="text-sm text-muted-foreground tabular-nums">
                {postedAtLabel(entry.createdAt)}
              </time>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
