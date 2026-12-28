import Link from 'next/link'
import { cookies } from 'next/headers'
import { FloatingCredits } from '@/components/credits/FloatingCredits'
import { Logo, Star } from '@/components/brand/star'
import { TileButton } from '@/components/brand/tile-button'
import { WordJoiner } from '@/components/landing/word-joiner'
import { catalog, isAvailable, loadCourse } from '@/content'
import { SESSION_COOKIE } from '@/lib/auth'

export default async function LandingPage() {
  const signedIn = (await cookies()).has(SESSION_COOKIE)
  const course = await loadCourse('ar')
  const planned = catalog.filter((l) => !isAvailable(l.code))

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
              Learn Arabic from the very first letter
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
          <p className="mt-2 text-muted-foreground">
            {course.units.length} units and {course.units.flatMap((u) => u.lessons).length} lessons. Already read Arabic?
            Start at any unit.
          </p>
          <ol className="mt-8 grid gap-x-12 sm:grid-cols-2">
            {course.units.map((unit) => (
              <li key={unit.id} data-tile={unit.tile} className="flex items-center gap-4 border-b py-5">
                <Star className="size-10 text-tile" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{unit.title}</h3>
                  <p className="text-sm text-muted-foreground">{unit.description}</p>
                </div>
                <span lang="ar" dir="rtl" className="font-target hidden text-2xl md:block">
                  {unit.nativeTitle}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t py-16">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Arabic first, more languages next</h2>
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
      </main>
      <FloatingCredits />
    </div>
  )
}
