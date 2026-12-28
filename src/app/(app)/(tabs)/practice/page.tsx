'use client'

import Link from 'next/link'
import { TileButton } from '@/components/brand/tile-button'
import { PageHeading, PageState } from '@/components/learn/page-state'
import { useLearning } from '@/hooks/use-learner'

export default function PracticePage() {
  const { learner, course, error, retry } = useLearning()
  if (!learner || !course) return <PageState error={error} retry={retry} />

  const { dueCount } = learner.stats
  const started = Object.keys(learner.lessons).length > 0

  return (
    <>
      <PageHeading title="Practice">
        Things you know well come back less often. Things you miss come back the same day.
      </PageHeading>
      <section data-tile="lapis" className="max-w-xl rounded-3xl bg-tile p-6 text-tile-ink sm:p-8">
        {!started ? (
          <>
            <h2 className="text-2xl font-semibold">Nothing to practise yet</h2>
            <p className="mt-2">Finish your first lesson and its letters or words will show up here.</p>
          </>
        ) : dueCount > 0 ? (
          <>
            <h2 className="text-2xl font-semibold">
              {dueCount} {dueCount === 1 ? 'item is' : 'items are'} ready to review
            </h2>
            <p className="mt-2">Each round covers up to ten and earns up to 10 XP.</p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold">You are all caught up</h2>
            <p className="mt-2">Nothing is due right now. You can still run through the ones you find hardest.</p>
          </>
        )}
        <TileButton asChild variant="outline" size="lg" className="mt-6 border-transparent">
          <Link href={started ? '/practice/session' : '/learn'}>
            {!started ? 'Go to lessons' : dueCount > 0 ? 'Start review' : 'Practise anyway'}
          </Link>
        </TileButton>
      </section>
    </>
  )
}
