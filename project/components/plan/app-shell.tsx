'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { emptySubject, removeSubject, startNewPeriod } from '@/lib/app-data'
import { currentTime } from '@/lib/clock'
import { todayOf } from '@/lib/dates'
import { messages } from '@/lib/messages'
import { isPlannable, makePlan } from '@/lib/planner'
import { loadData, saveData, STORAGE_KEY } from '@/lib/storage'
import { toggleCheck } from '@/lib/today-view'
import type { Check, Settings, Subject } from '@/lib/types'
import { activeSubjects, type Drafts, field, findErrors, isReadySettings, isReadySubject } from '@/lib/validation'
import { BottomTabs, type TabKey } from './bottom-tabs'
import { ConfirmDialog } from './confirm-dialog'
import { EmptyState } from './empty-state'
import { GuestbookScreen } from './guestbook-screen'
import { PlanScreen } from './plan-screen'
import { SubjectsScreen } from './subjects-screen'
import { TodayScreen } from './today-screen'

const noSubscription = () => () => {}

function focusField(name: string) {
  const target = document.querySelector<HTMLElement>(`[data-field="${CSS.escape(name)}"]`)
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'center' })
}

/**
 * 서버는 저장된 값과 기기 시각을 모른다. 브라우저에서 읽기 전에는 아무것도 그리지 않아
 * 다른 화면이 잠깐 보였다가 바뀌는 일을 막는다.
 */
export function AppShell() {
  const isBrowser = useSyncExternalStore(noSubscription, () => true, () => false)
  return isBrowser ? <LoadedApp /> : null
}

function LoadedApp() {
  const [data, setData] = useState(loadData)
  const [today, setToday] = useState(() => todayOf(currentTime()))
  const [tab, setTab] = useState<TabKey>(data.plan ? 'today' : 'subjects')
  const [drafts, setDrafts] = useState<Drafts>({})
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmingNewPeriod, setConfirmingNewPeriod] = useState(false)
  const [datesOpen, setDatesOpen] = useState(false)
  const [reported, setReported] = useState<string[]>([])
  // 플랜에 넣을 과목이 없다고 안내한 순간의 목록. 과목을 고치면 안내를 거둔다.
  const [rejected, setRejected] = useState<Subject[] | null>(null)

  // 다른 탭에 다녀와도 쓰던 방명록 글이 남게 여기서 들고 있는다.
  const [guestbookDraft, setGuestbookDraft] = useState('')

  const savedData = useRef(data)
  useEffect(() => {
    if (savedData.current === data) return
    savedData.current = data
    saveData(data)
  }, [data])

  // 다른 탭에서 바꾼 값을 따라가, 오래된 값으로 덮어쓰지 않게 한다.
  useEffect(() => {
    const reload = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return
      const latest = loadData()
      savedData.current = latest
      setData(latest)
    }
    window.addEventListener('storage', reload)
    return () => window.removeEventListener('storage', reload)
  }, [])

  // 앱을 켜 둔 채 새벽 5시가 지나거나, 다른 앱에 있다가 돌아오면 날짜를 새로 계산한다.
  useEffect(() => {
    const refresh = () => setToday(todayOf(currentTime()))
    const timer = window.setInterval(refresh, 30_000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])

  const goTo = (next: TabKey) => {
    setTab(next)
    window.scrollTo({ top: 0 })
  }

  const changeSettings = (settings: Settings) => setData((prev) => ({ ...prev, settings }))

  const changeDraft = (name: string, text: string | null) =>
    setDrafts(({ [name]: _previous, ...others }) => (text === null ? others : { ...others, [name]: text }))

  const updateSubject = (id: string, patch: Partial<Subject>) =>
    setData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((subject) => (subject.id === id ? { ...subject, ...patch } : subject)),
    }))

  const addSubject = () => {
    const subject = emptySubject(crypto.randomUUID())
    setData((prev) => ({ ...prev, subjects: [...prev.subjects, subject] }))
  }

  const deleteSubject = () => {
    if (deletingId) setData((prev) => removeSubject(prev, deletingId))
    setDeletingId(null)
  }

  /**
   * “플랜 짜기”와 “다시 짜기”. 체크한 기록은 그대로 두고 플랜만 새로 짠다.
   * 고칠 칸이 있으면 짜지 않고 과목 화면의 첫 오류로 간다.
   */
  const createPlan = (isReplan: boolean) => {
    const now = currentTime()
    const nowToday = todayOf(now)
    const { settings, checks } = data
    const active = activeSubjects(data.subjects, nowToday)
    setToday(nowToday)

    const errors = Object.keys(findErrors({ settings, subjects: active, drafts, today: nowToday }))
    if (active.length > 0 && errors.length > 0) {
      flushSync(() => {
        setTab('subjects')
        setReported(errors)
        if (errors.some((name) => name.startsWith(field.hoursOn('')))) setDatesOpen(true)
      })
      focusField(errors[0])
      return
    }

    // 다시 짤 때는 오늘 시험이 이미 시작해 배정할 과목이 없어도 막지 않는다.
    const canPlan = isReplan ? active.length > 0 : active.some((subject) => isPlannable(subject, now))
    if (!canPlan || !isReadySettings(settings)) return setRejected(data.subjects)

    const plan = makePlan({ subjects: active.filter(isReadySubject), settings, checks, now })
    setData((prev) => ({ ...prev, plan }))
    goTo('plan')
  }

  const changeChecks = (change: (checks: Check[]) => Check[]) =>
    setData((prev) => ({ ...prev, checks: change(prev.checks) }))

  const finishExam = (id: string) => updateSubject(id, { finishedOn: today })
  const undoExam = (id: string) => updateSubject(id, { finishedOn: null })

  const startOver = () => {
    setData(startNewPeriod)
    setDrafts({})
    setReported([])
    setDatesOpen(false)
    setConfirmingNewPeriod(false)
    goTo('subjects')
  }

  const allFinished = data.subjects.length > 0 && activeSubjects(data.subjects, today).length === 0
  const needsPlan = tab === 'plan' || tab === 'today'

  return (
    <>
      <main className="mx-auto w-full max-w-[480px] px-4 pt-8 pb-32">
        {tab === 'subjects' && (
          <SubjectsScreen
            today={today}
            settings={data.settings}
            onSettingsChange={changeSettings}
            subjects={data.subjects}
            drafts={drafts}
            onDraft={changeDraft}
            onSubjectChange={updateSubject}
            onSubjectDelete={setDeletingId}
            onSubjectAdd={addSubject}
            datesOpen={datesOpen}
            onDatesOpenChange={setDatesOpen}
            reported={reported}
            nothingToPlan={rejected === data.subjects}
            onMakePlan={() => createPlan(false)}
          />
        )}
        {needsPlan && !data.plan && (
          <EmptyState
            message={messages.plan.none}
            actionLabel="과목 넣으러 가기"
            onAction={() => goTo('subjects')}
          />
        )}
        {needsPlan && data.plan && allFinished && (
          <EmptyState
            message={messages.exam.allFinished}
            actionLabel="새 시험 기간 시작"
            onAction={() => setConfirmingNewPeriod(true)}
          />
        )}
        {tab === 'plan' && data.plan && !allFinished && (
          <PlanScreen today={today} plan={data.plan} subjects={data.subjects} />
        )}
        {tab === 'today' && data.plan && !allFinished && (
          <TodayScreen
            today={today}
            plan={data.plan}
            subjects={data.subjects}
            checks={data.checks}
            onToggle={(slot, date, isExtra) => changeChecks((checks) => toggleCheck(checks, slot, date, isExtra))}
            onUncheck={(slotId) => changeChecks((checks) => checks.filter((check) => check.slotId !== slotId))}
            onFinishExam={finishExam}
            onUndoExam={undoExam}
            onReplan={() => createPlan(true)}
          />
        )}
        {tab === 'guestbook' && <GuestbookScreen draft={guestbookDraft} onDraftChange={setGuestbookDraft} />}
      </main>
      <BottomTabs active={tab} onChange={goTo} />
      <ConfirmDialog
        open={deletingId !== null}
        {...messages.confirm.deleteSubject}
        confirmLabel="삭제"
        onConfirm={deleteSubject}
        onCancel={() => setDeletingId(null)}
      />
      <ConfirmDialog
        open={confirmingNewPeriod}
        {...messages.confirm.newPeriod}
        confirmLabel="모두 지우기"
        onConfirm={startOver}
        onCancel={() => setConfirmingNewPeriod(false)}
      />
    </>
  )
}
