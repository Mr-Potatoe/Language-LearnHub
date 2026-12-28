import type { Metadata } from 'next'
import { LessonSession } from '@/components/lesson/session'

export const metadata: Metadata = { title: 'Lesson' }

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  return <LessonSession lessonId={(await params).id} />
}
