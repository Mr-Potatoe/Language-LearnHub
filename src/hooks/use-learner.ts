'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { loadCourse } from '@/content'
import { api } from '@/lib/client-api'
import { learnerKey, type Snapshot } from '@/lib/progress'

/** The signed-in learner. The app layout fills this on the server, so data is there on first render. */
export function useLearner() {
  return useQuery({ queryKey: learnerKey, queryFn: () => api<Snapshot>('/api/me') })
}

export function useCourse(code: string | undefined) {
  return useQuery({
    queryKey: ['course', code],
    queryFn: () => loadCourse(code!),
    enabled: Boolean(code),
    staleTime: Infinity,
    // Course packs contain functions, so keep the original object.
    structuralSharing: false,
  })
}

/** The learner together with the course they are studying. */
export function useLearning() {
  const learner = useLearner()
  const course = useCourse(learner.data?.user.activeLanguage)
  return {
    learner: learner.data,
    course: course.data,
    error: learner.error ?? course.error,
    retry: () => {
      if (learner.error) learner.refetch()
      if (course.error) course.refetch()
    },
  }
}

export function useUpdateLearner() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (changes: { name?: string; dailyGoal?: number; activeLanguage?: string }) =>
      api<Snapshot>('/api/me', { method: 'PATCH', body: changes }),
    onSuccess: (snapshot) => queryClient.setQueryData(learnerKey, snapshot),
  })
}
