import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { getSnapshot } from '@/lib/learning'
import { learnerKey } from '@/lib/progress'

/** Everything in this group needs an account. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const queryClient = new QueryClient()
  queryClient.setQueryData(learnerKey, await getSnapshot(user))
  return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>
}
