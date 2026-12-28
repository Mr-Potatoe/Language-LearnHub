'use client'

import { Volume2 } from 'lucide-react'
import { toast } from 'sonner'
import type { Course } from '@/content'
import { TileButton } from '@/components/brand/tile-button'
import { cn } from '@/lib/utils'

/** Text in the language being learned, with the right language tag, direction and font. */
export function TargetText({
  course,
  className,
  children,
}: {
  course: Pick<Course, 'code' | 'dir'>
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      lang={course.code}
      dir={course.dir}
      // Lets a script position single letters differently from words. Joined shapes add invisible joiners.
      data-letter={typeof children === 'string' && children.replace(/\u200D/g, '').length <= 2 ? '' : undefined}
      className={cn('font-target', className)}
    >
      {children}
    </span>
  )
}

export function SpeakButton({
  course,
  text,
  speak,
  size = 'icon',
  className,
  children,
}: {
  course: Course
  text: string
  speak: (text: string) => boolean | Promise<boolean>
  size?: 'icon' | 'lg'
  className?: string
  children?: React.ReactNode
}) {
  return (
    <TileButton
      variant="outline"
      size={size}
      className={className}
      aria-label={children ? undefined : 'Listen'}
      onClick={() => {
        void Promise.resolve(speak(text)).then((played) => {
          if (!played) {
            toast('Could not play that sound', {
              id: 'no-voice',
              description: 'Check your connection and try again.',
            })
          }
        })
      }}
    >
      <Volume2 className="size-5" />
      {children}
    </TileButton>
  )
}
