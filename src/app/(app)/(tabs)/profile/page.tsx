'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'
import { Star } from '@/components/brand/star'
import { TileButton } from '@/components/brand/tile-button'
import { PageHeading, PageState } from '@/components/learn/page-state'
import { GoalPicker, LanguagePicker } from '@/components/learn/pickers'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLearner, useUpdateLearner } from '@/hooks/use-learner'
import { api } from '@/lib/client-api'
import { achievements } from '@/lib/progress'
import { playSound, setSoundsOn, soundsOn } from '@/lib/sounds'
import { cn } from '@/lib/utils'

const THEMES = ['light', 'dark', 'system']

function Segmented({ label, options, value, onChange }: { label: string; options: string[]; value?: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="font-semibold">{label}</span>
      <div role="group" aria-label={label} className="flex rounded-xl bg-muted p-1">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn('min-h-10 rounded-lg px-4 text-sm font-medium capitalize', value === option && 'bg-tile text-tile-ink')}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const router = useRouter()
  const { data: learner, error, refetch } = useLearner()
  const update = useUpdateLearner()
  const { theme, setTheme } = useTheme()
  const [name, setName] = useState(learner?.user.name ?? '')
  // The theme and sound settings live in the browser, so read them after mount.
  const [mounted, setMounted] = useState(false)
  const [sounds, setSounds] = useState(true)
  useEffect(() => {
    setMounted(true)
    setSounds(soundsOn())
  }, [])

  const logout = useMutation({
    mutationFn: () => api('/api/auth/logout', { method: 'POST' }),
    onSuccess: () => window.location.assign('/'),
    onError: (e) => toast.error(e.message),
  })

  if (!learner) return <PageState error={error} retry={() => refetch()} />

  const { user, stats } = learner
  const save = (changes: Parameters<typeof update.mutate>[0], message: string) =>
    update.mutate(changes, {
      onSuccess: () => {
        toast.success(message)
        if (changes.activeLanguage) router.refresh()
      },
      onError: (e) => toast.error(e.message),
    })

  const figures = [
    { label: 'Total XP', value: stats.totalXp },
    { label: 'Current streak', value: `${stats.streak} ${stats.streak === 1 ? 'day' : 'days'}` },
    { label: 'Lessons finished', value: stats.lessonsDone },
    { label: 'Items learned', value: stats.itemsLearned },
  ]

  return (
    <>
      <PageHeading title={user.name}>{user.email}</PageHeading>

      <dl className="grid grid-cols-2 gap-x-6 border-y sm:grid-cols-4">
        {figures.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse py-5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 text-xl font-semibold">Achievements</h2>
          <ul className="space-y-1">
            {achievements(learner).map((a) => (
              <li key={a.id} data-tile="saffron" className="flex items-center gap-4 py-2">
                <Star outline={!a.earned} className={cn('size-10', a.earned ? 'text-tile' : 'text-input')} />
                <div className="flex-1">
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-sm text-muted-foreground">{a.detail}</p>
                </div>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {a.earned ? 'Earned' : `${a.value} / ${a.target}`}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-8">
          <h2 className="mb-4 text-xl font-semibold">Settings</h2>
          <form
            className="space-y-2"
            onSubmit={(event) => {
              event.preventDefault()
              save({ name }, 'Name saved')
            }}
          >
            <Label htmlFor="name" className="text-base font-semibold">
              Name
            </Label>
            <div className="flex gap-3">
              <Input
                id="name"
                value={name}
                required
                maxLength={60}
                onChange={(event) => setName(event.target.value)}
                className="h-11 rounded-xl bg-card text-base md:text-base"
              />
              <TileButton type="submit" variant="outline" disabled={name.trim() === user.name || update.isPending}>
                Save
              </TileButton>
            </div>
          </form>

          <GoalPicker value={user.dailyGoal} onChange={(dailyGoal) => save({ dailyGoal }, 'Daily goal saved')} />
          <LanguagePicker
            value={user.activeLanguage}
            onChange={(activeLanguage) => save({ activeLanguage }, 'Language changed')}
          />

          <Segmented label="Theme" options={THEMES} value={mounted ? theme : undefined} onChange={setTheme} />
          <Segmented
            label="Answer sounds"
            options={['on', 'off']}
            value={mounted ? (sounds ? 'on' : 'off') : undefined}
            onChange={(value) => {
              setSoundsOn(value === 'on')
              setSounds(value === 'on')
              playSound('correct')
            }}
          />

          <TileButton variant="outline" className="w-full" disabled={logout.isPending} onClick={() => logout.mutate()}>
            Sign out
          </TileButton>
        </section>
      </div>
    </>
  )
}
