import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Logo, Star } from '@/components/brand/star'
import { getCurrentUser } from '@/lib/auth'

const TILES = ['teal', 'saffron', 'lapis', 'pomegranate']

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getCurrentUser()) redirect('/learn')

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-5 py-5 sm:px-8">
        <Link href="/" className="self-start rounded-lg">
          <Logo />
        </Link>
        <main className="mx-auto w-full max-w-sm flex-1 content-center py-10">{children}</main>
      </div>
      <div aria-hidden className="relative hidden overflow-hidden bg-secondary lg:block">
        <div className="absolute inset-0 grid grid-cols-[repeat(auto-fill,7rem)] content-center justify-center">
          {Array.from({ length: 80 }, (_, i) => (
            <span key={i} data-tile={TILES[(i * 7 + Math.floor(i / 5)) % 4]}>
              <Star className="size-28 text-tile" />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
