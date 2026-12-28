'use client';

import * as React from 'react';
import Chip, { type ChipProps } from '@mui/material/Chip';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-semibold w-fit whitespace-nowrap shrink-0 transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        destructive: 'border-transparent bg-destructive text-white',
        outline: 'text-foreground border-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function Badge({ className, variant = 'default', children, asChild, ...props }: BadgeProps) {
  let muiColor: 'default' | 'primary' | 'secondary' | 'error' = 'default';
  let muiVariant: 'filled' | 'outlined' = 'filled';

  if (variant === 'default') {
    muiColor = 'primary';
  } else if (variant === 'secondary') {
    muiColor = 'secondary';
  } else if (variant === 'destructive') {
    muiColor = 'error';
  } else if (variant === 'outline') {
    muiVariant = 'outlined';
  }

  return (
    <Chip
      size="small"
      variant={muiVariant}
      color={muiColor}
      label={children}
      className={cn(badgeVariants({ variant }), className)}
      sx={{
        borderRadius: 1.5,
        height: 24,
        fontSize: '0.75rem',
        fontWeight: 600,
      }}
      {...(props as Omit<ChipProps, 'color' | 'variant' | 'label'>)}
    />
  );
}

export { Badge, badgeVariants };
