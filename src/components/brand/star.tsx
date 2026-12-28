import { cn } from '@/lib/utils'

const STAR =
  'M50 5 63.2 18.2 81.8 18.2 81.8 36.8 95 50 81.8 63.2 81.8 81.8 63.2 81.8 50 95 36.8 81.8 18.2 81.8 18.2 63.2 5 50 18.2 36.8 18.2 18.2 36.8 18.2Z'

/** The eight-pointed star of Arabic tilework. Fills with the current text colour. */
export function Star({ className, outline = false }: { className?: string; outline?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={cn('size-6 shrink-0', className)}>
      <path
        d={STAR}
        fill={outline ? 'none' : 'currentColor'}
        stroke="currentColor"
        strokeWidth={outline ? 7 : 5}
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-xl font-semibold tracking-tight', className)}>
      <span className="relative grid place-items-center">
        <Star className="size-8 text-primary" />
        <span data-tile="saffron" className="absolute">
          <Star className="size-3.5 text-tile" />
        </span>
      </span>
      LearnHub
    </span>
  )
}
