'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { emptySubject, removeSubject } from '@/lib/app-data'
import { currentTime } from '@/lib/clock'
import { todayOf } from '@/lib/dates'
import { messages } from '@/lib/messages'
import { initialCheckedTaskIds } from '@/lib/mock-data'
import { isPlannable, makePlan } from '@/lib/planner'
import { loadData, saveData, STORAGE_KEY } from '@/lib/storage'
import type { Settings, Subject } from '@/lib/types'
import { activeSubjects, type Drafts, isReadySettings, isReadySubject } from '@/lib/validation'
import { BottomTabs, type TabKey } from './bottom-tabs'
import { ConfirmDialog } from './confirm-dialog'
import { EmptyState } from './empty-state'
import { PlanScreen } from './plan-screen'
import { SubjectsScreen } from './subjects-screen'
import { TodayScreen } from './today-screen'

const noSubscription = () => () => {}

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
  // 플랜 화면(페이즈 4)과 오늘 화면(페이즈 5)을 연결할 때까지 쓰는 예시 상태
  const [isSplit, setIsSplit] = useState(false)
  const [checkedIds, setCheckedIds] = useState<string[]>(initialCheckedTaskIds)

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

  /** 입력값 검사를 통과한 뒤에 부른다. 체크한 기록은 그대로 두고 플랜만 새로 짠다. */
  const createPlan = () => {
    const now = currentTime()
    const { settings, checks } = data
    const subjects = activeSubjects(data.subjects, todayOf(now)).filter(isReadySubject)
    setToday(todayOf(now))
    if (!isReadySettings(settings) || !subjects.some((subject) => isPlannable(subject, now))) return false
    setData((prev) => ({ ...prev, plan: makePlan({ subjects, settings, checks, now }) }))
    goTo('plan')
    return true
  }

  const toggleTask = (id: string) =>
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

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
            onMakePlan={createPlan}
          />
        )}
        {tab !== 'subjects' && !data.plan && (
          <EmptyState
            message={messages.plan.none}
            actionLabel="과목 넣으러 가기"
            onAction={() => goTo('subjects')}
          />
        )}
        {tab === 'plan' && data.plan && <PlanScreen isSplit={isSplit} onSplit={() => setIsSplit(true)} />}
        {tab === 'today' && data.plan && (
          <TodayScreen today={today} checkedIds={checkedIds} onToggle={toggleTask} onReplan={() => goTo('plan')} />
        )}
      </main>
      <BottomTabs active={tab} onChange={goTo} />
      <ConfirmDialog
        open={deletingId !== null}
        {...messages.confirm.deleteSubject}
        confirmLabel="삭제"
        onConfirm={deleteSubject}
        onCancel={() => setDeletingId(null)}
      />
    </>
  )
}
