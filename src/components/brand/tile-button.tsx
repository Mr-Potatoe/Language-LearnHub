import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const styles = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold disabled:cursor-not-allowed [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        solid:
          'glaze bg-tile text-tile-ink hover:brightness-110 disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none disabled:hover:brightness-100',
        outline: 'border-2 border-input bg-card text-foreground transition-colors hover:bg-muted disabled:opacity-60',
        quiet: 'text-foreground transition-colors hover:bg-muted disabled:opacity-60',
      },
      size: {
        md: 'min-h-11 px-5 py-2 text-[0.95rem]',
        lg: 'min-h-13 px-7 py-3 text-base',
        icon: 'size-11',
      },
    },
    defaultVariants: { variant: 'solid', size: 'md' },
  }
)

interface TileButtonProps extends React.ComponentProps<'button'>, VariantProps<typeof styles> {
  asChild?: boolean
}

/** The app's button. It takes the colour of the nearest `data-tile`. */
export function TileButton({ asChild, variant, size, className, type, ...props }: TileButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return <Comp type={asChild ? type : (type ?? 'button')} className={cn(styles({ variant, size }), className)} {...props} />
}
