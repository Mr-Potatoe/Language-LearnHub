'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Languages, Map, RotateCcw, Trophy, UserRound } from 'lucide-react'
import { Logo } from '@/components/brand/star'
import { useLearner } from '@/hooks/use-learner'
import { cn } from '@/lib/utils'

/** A sidebar on large screens and a tab bar on small ones. */
export function AppNav({ guideLabel }: { guideLabel?: string }) {
  const pathname = usePathname()
  const due = useLearner().data?.stats.dueCount ?? 0

  const items = [
    { href: '/learn', label: 'Learn', icon: Map },
    ...(guideLabel ? [{ href: '/script', label: guideLabel, icon: Languages }] : []),
    { href: '/practice', label: 'Practice', icon: RotateCcw, badge: due },
    { href: '/leaderboard', label: 'Ranking', icon: Trophy },
    { href: '/profile', label: 'Profile', icon: UserRound },
  ]

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:w-60 lg:border-t-0 lg:border-r lg:px-3 lg:py-6"
    >
      <Link href="/learn" className="mb-8 hidden rounded-lg px-3 lg:block">
        <Logo />
      </Link>
      <ul className="mx-auto flex max-w-lg lg:flex-col lg:gap-1">
        {items.map(({ href, label, icon: Icon, badge }) => {
          const active = pathname === href
          return (
            <li key={href} className="min-w-0 flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground lg:h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-base lg:hover:bg-muted',
                  active && 'text-primary hover:text-primary lg:bg-muted lg:font-semibold'
                )}
              >
                <span className="relative">
                  <Icon className="size-6 lg:size-5" strokeWidth={active ? 2.5 : 2} />
                  {badge ? (
                    <span
                      data-tile="pomegranate"
                      className="absolute -top-1.5 -right-3 min-w-5 rounded-full bg-tile px-1 text-center text-xs leading-5 font-semibold text-tile-ink lg:hidden"
                    >
                      {badge > 99 ? '99+' : badge}
                    </span>
                  ) : null}
                </span>
                {label}
                {badge ? (
                  <span
                    data-tile="pomegranate"
                    className="ml-auto hidden min-w-6 rounded-full bg-tile px-1.5 text-center text-sm leading-6 font-semibold text-tile-ink lg:block"
                  >
                    {badge > 99 ? '99+' : badge}
                    <span className="sr-only"> to review</span>
                  </span>
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
