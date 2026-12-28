'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Logo } from '@/components/brand/star'
import { TileButton } from '@/components/brand/tile-button'
import { GoalPicker, LanguagePicker } from '@/components/learn/pickers'
import { useLearner, useUpdateLearner } from '@/hooks/use-learner'

export default function WelcomePage() {
  const router = useRouter()
  const learner = useLearner().data
  const update = useUpdateLearner()
  const [activeLanguage, setLanguage] = useState(learner?.user.activeLanguage ?? 'ar')
  const [dailyGoal, setGoal] = useState(learner?.user.dailyGoal ?? 20)

  return (
    <main className="mx-auto max-w-xl px-5 py-6">
      <Logo />
      <h1 className="mt-10 text-3xl font-semibold tracking-tight">Set up your course</h1>
      <p className="mt-2 text-muted-foreground">You can change both of these later in your profile.</p>
      <form
        className="mt-8 space-y-8"
        onSubmit={(event) => {
          event.preventDefault()
          update.mutate({ activeLanguage, dailyGoal }, { onSuccess: () => router.replace('/learn') })
        }}
      >
        <LanguagePicker value={activeLanguage} onChange={setLanguage} />
        <GoalPicker value={dailyGoal} onChange={setGoal} />
        {update.error && (
          <p role="alert" className="font-medium text-destructive">
            {update.error.message}
          </p>
        )}
        <TileButton type="submit" size="lg" className="w-full" disabled={update.isPending || update.isSuccess}>
          Start learning
        </TileButton>
      </form>
    </main>
  )
}
