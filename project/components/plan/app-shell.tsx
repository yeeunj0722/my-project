'use client'

import { useState } from 'react'
import { initialCheckedTaskIds, initialDailyHours, initialSubjects, type Subject } from '@/lib/mock-data'
import { BottomTabs, type TabKey } from './bottom-tabs'
import { PlanScreen } from './plan-screen'
import { SubjectsScreen } from './subjects-screen'
import { TodayScreen } from './today-screen'

export function AppShell() {
  const [tab, setTab] = useState<TabKey>('subjects')
  const [dailyHours, setDailyHours] = useState(String(initialDailyHours))
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects)
  const [isSplit, setIsSplit] = useState(false)
  const [checkedIds, setCheckedIds] = useState<string[]>(initialCheckedTaskIds)

  const goTo = (next: TabKey) => {
    setTab(next)
    window.scrollTo({ top: 0 })
  }

  const updateSubject = (id: string, patch: Partial<Subject>) =>
    setSubjects((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))

  const deleteSubject = (id: string) => setSubjects((prev) => prev.filter((s) => s.id !== id))

  const addSubject = () =>
    setSubjects((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: '', importance: 3, weakness: 3, examDate: '', scope: '' },
    ])

  const toggleTask = (id: string) =>
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  return (
    <>
      <main className="mx-auto w-full max-w-[480px] px-4 pt-8 pb-32">
        {tab === 'subjects' && (
          <SubjectsScreen
            dailyHours={dailyHours}
            onDailyHoursChange={setDailyHours}
            subjects={subjects}
            onSubjectChange={updateSubject}
            onSubjectDelete={deleteSubject}
            onSubjectAdd={addSubject}
            onMakePlan={() => goTo('plan')}
          />
        )}
        {tab === 'plan' && <PlanScreen isSplit={isSplit} onSplit={() => setIsSplit(true)} />}
        {tab === 'today' && (
          <TodayScreen checkedIds={checkedIds} onToggle={toggleTask} onReplan={() => goTo('plan')} />
        )}
      </main>
      <BottomTabs active={tab} onChange={goTo} />
    </>
  )
}
