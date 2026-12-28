import { AppNav } from '@/components/learn/app-nav'
import { loadCourse } from '@/content'
import { getCurrentUser } from '@/lib/auth'

export default async function TabsLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  const course = user && (await loadCourse(user.activeLanguage))

  return (
    <div className="lg:pl-60">
      <AppNav guideLabel={course?.scriptGuide?.navLabel} />
      <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-8 lg:py-10">
        {children}
      </main>
    </div>
  )
}
