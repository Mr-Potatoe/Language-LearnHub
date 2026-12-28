'use client'

import { PageHeading, PageState } from '@/components/learn/page-state'
import { TodayPanel } from '@/components/learn/today-panel'
import { UnitPath } from '@/components/learn/unit-path'
import { useLearning } from '@/hooks/use-learner'
import { nextLesson } from '@/lib/progress'

export default function LearnPage() {
  const { learner, course, error, retry } = useLearning()
  if (!learner || !course) return <PageState error={error} retry={retry} />

  const next = nextLesson(course, learner.lessons)

  return (
    <>
      <PageHeading title={`Learn ${course.name}`}>Know some already? You can start at the first lesson of any unit.</PageHeading>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <aside className="lg:order-2">
          <div className="lg:sticky lg:top-10">
            <TodayPanel learner={learner} course={course} />
          </div>
        </aside>
        <div className="space-y-6">
          {course.units.map((unit) => (
            <UnitPath key={unit.id} course={course} unit={unit} done={learner.lessons} nextId={next?.id} />
          ))}
        </div>
      </div>
    </>
  )
}
