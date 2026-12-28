'use client'

import { catalog, isAvailable } from '@/content'
import { DAILY_GOALS } from '@/lib/progress'
import { cn } from '@/lib/utils'

const card = (selected: boolean) =>
  cn(
    'flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 border-input bg-card p-4 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
    selected ? 'border-tile bg-tile-soft' : 'hover:bg-muted'
  )

const available = catalog.filter((l) => isAvailable(l.code))
const planned = catalog.filter((l) => !isAvailable(l.code))

export function LanguagePicker({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">Language</legend>
      <div className="grid gap-3">
        {available.map((language) => (
          <label key={language.code} className={card(value === language.code)}>
            <input
              type="radio"
              name="language"
              className="sr-only"
              value={language.code}
              checked={value === language.code}
              onChange={() => onChange(language.code)}
            />
            <span className="font-semibold">{language.name}</span>
            <span lang={language.code} dir={language.dir} className="font-target text-xl">
              {language.nativeName}
            </span>
          </label>
        ))}
      </div>
      {planned.length > 0 && (
        <p className="mt-3 text-sm text-muted-foreground">
          Coming later: {new Intl.ListFormat('en').format(planned.map((l) => l.name))}
        </p>
      )}
    </fieldset>
  )
}

export function GoalPicker({ value, onChange }: { value: number; onChange: (xp: number) => void }) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">Daily goal</legend>
      <div className="grid gap-3">
        {DAILY_GOALS.map((goal) => (
          <label key={goal.xp} className={card(value === goal.xp)}>
            <input
              type="radio"
              name="goal"
              className="sr-only"
              value={goal.xp}
              checked={value === goal.xp}
              onChange={() => onChange(goal.xp)}
            />
            <span>
              <span className="font-semibold">{goal.label}</span>
              <span className="block text-sm text-muted-foreground">{goal.detail}</span>
            </span>
            <span className="shrink-0 tabular-nums">{goal.xp} XP</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
