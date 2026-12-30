'use client'

import { BookOpen, CalendarDays, ListChecks, type LucideIcon, MessageSquareText } from 'lucide-react'
import { cn } from '@/lib/utils'

export type TabKey = 'subjects' | 'plan' | 'today' | 'guestbook'

const TABS: { key: TabKey; label: string; icon: LucideIcon }[] = [
  { key: 'subjects', label: '과목', icon: BookOpen },
  { key: 'plan', label: '플랜', icon: CalendarDays },
  { key: 'today', label: '오늘', icon: ListChecks },
  { key: 'guestbook', label: '방명록', icon: MessageSquareText },
]

type BottomTabsProps = {
  active: TabKey
  onChange: (tab: TabKey) => void
}

export function BottomTabs({ active, onChange }: BottomTabsProps) {
  return (
    <nav
      aria-label="화면 이동"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-[480px] grid-cols-4">
        {TABS.map(({ key, label, icon: Icon }) => {
          const isActive = active === key
          return (
            <li key={key}>
              <button
                type="button"
                onClick={() => onChange(key)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative flex h-16 w-full flex-col items-center justify-center gap-1 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-foreground',
                  isActive ? 'font-bold text-foreground' : 'font-medium text-muted-foreground',
                )}
              >
                {isActive && <span aria-hidden="true" className="absolute inset-x-6 top-0 h-0.5 bg-foreground" />}
                <Icon className="size-6" strokeWidth={isActive ? 2.5 : 1.75} aria-hidden="true" />
                {label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
