import type { Metadata } from 'next'
import { PracticeSession } from '@/components/lesson/session'

export const metadata: Metadata = { title: 'Practice' }

export default function PracticeSessionPage() {
  return <PracticeSession />
}
