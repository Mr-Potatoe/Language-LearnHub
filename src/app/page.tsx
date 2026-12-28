import Link from 'next/link'
import { cookies } from 'next/headers'
import { FloatingCredits } from '@/components/credits/FloatingCredits'
import { Logo, Star } from '@/components/brand/star'
import { TileButton } from '@/components/brand/tile-button'
import { WordJoiner } from '@/components/landing/word-joiner'
import { availableLanguages, catalog, isAvailable, loadCourse } from '@/content'
import { SESSION_COOKIE } from '@/lib/auth'

export default async function LandingPage() {
  const signedIn = (await cookies()).has(SESSION_COOKIE)
  const courses = await Promise.all(availableLanguages.map(loadCourse))
  const planned = catalog.filter((l) => !isAvailable(l.code))
  const names = courses.map((c) => c.name)

  const start = (
    <TileButton asChild size="lg">
      <Link href={signedIn ? '/learn' : '/register'}>{signedIn ? 'Continue learning' : 'Start learning free'}</Link>
    </TileButton>
  )

  return (
    <div className="relative mx-auto max-w-6xl px-5 pb-24 sm:px-8">
      <header className="flex items-center justify-between py-5">
        <Logo />
        {!signedIn && (
          <TileButton asChild variant="quiet">
            <Link href="/login">Sign in</Link>
          </TileButton>
        )}
      </header>

      <main>
        <section className="grid items-center gap-10 pt-8 pb-20 lg:grid-cols-2 lg:gap-16 lg:pt-16">
          <div>
            <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl sm:leading-tight">
              Learn {new Intl.ListFormat('en', { type: 'disjunction' }).format(names)} from the very first letter
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
              Trace the letters, build words and hold a first conversation, in lessons that take a few minutes each.
            </p>
            <div className="mt-8">{start}</div>
          </div>
          <WordJoiner />
        </section>

        <section className="border-t py-16">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">What you will learn</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Already read the script? Start at any unit. You can switch languages whenever you like, and your progress in
            each one is kept.
          </p>
          <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <article key={course.code}>
                <h3 className="flex items-center justify-between gap-4">
                  <span>
                    <span className="block text-xl font-semibold">{course.name}</span>
                    <span className="block text-sm font-normal text-muted-foreground">
                      {course.units.flatMap((u) => u.lessons).length} lessons
                    </span>
                  </span>
                  <span lang={course.code} dir={course.dir} className="font-target text-3xl font-normal">
                    {course.nativeName}
                  </span>
                </h3>
                <ol className="mt-3 border-t">
                  {course.units.map((unit) => (
                    <li key={unit.id} data-tile={unit.tile} className="flex min-h-14 items-center gap-3 border-b py-1">
                      <Star className="size-6 text-tile" />
                      <span className="min-w-0 flex-1">{unit.title}</span>
                      <span lang={course.code} dir={course.dir} className="font-target text-lg text-muted-foreground">
                        {unit.nativeTitle}
                      </span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>

        {planned.length > 0 && (
          <section className="border-t py-16">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">More languages are on the way</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Your account, XP and streak will carry over to these as they are added.
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-xl">
              {planned.map((language) => (
                <li key={language.code}>
                  <span lang={language.code} dir={language.dir} className="font-target">
                    {language.nativeName}
                  </span>{' '}
                  <span className="text-sm text-muted-foreground">
                    {language.name !== language.nativeName && language.name}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-10">{start}</div>
          </section>
        )}
      </main>
      <FloatingCredits />
    </div>
  )
}
