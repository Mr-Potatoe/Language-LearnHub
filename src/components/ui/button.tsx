'use client';

import * as React from 'react';
import MuiButton, { ButtonProps as MuiButtonProps } from '@mui/material/Button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 outline-none cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-white hover:bg-destructive/90',
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-6',
        icon: 'size-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  ({ className, variant = 'default', size = 'default', asChild, children, ...props }, ref) => {
    // Map shadcn variant to MUI variant
    let muiVariant: MuiButtonProps['variant'] = 'contained';
    let muiColor: MuiButtonProps['color'] = 'primary';

    if (variant === 'outline') {
      muiVariant = 'outlined';
    } else if (variant === 'ghost' || variant === 'link') {
      muiVariant = 'text';
    } else if (variant === 'destructive') {
      muiVariant = 'contained';
      muiColor = 'error';
    } else if (variant === 'secondary') {
      muiVariant = 'contained';
      muiColor = 'secondary';
    }

    return (
      <MuiButton
        ref={ref}
        variant={muiVariant}
        color={muiColor}
        className={cn(buttonVariants({ variant, size }), className)}
        sx={{
          textTransform: 'none',
          minWidth: size === 'icon' ? 36 : undefined,
          width: size === 'icon' ? 36 : undefined,
          height: size === 'icon' ? 36 : undefined,
          p: size === 'icon' ? 0 : undefined,
        }}
        {...(props as Omit<MuiButtonProps, 'color' | 'variant' | 'size'>)}
      >
        {children}
      </MuiButton>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
