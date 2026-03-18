'use client';

import { type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'primary' | 'secondary' | 'danger' | 'amber' | 'outline';
type BadgeSize = 'sm' | 'md';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  children: ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:
    'bg-slate-100 text-slate-700 dark:bg-surface-elevated dark:text-text-dark-primary',
  primary:
    'bg-primary-light text-primary dark:bg-primary/20 dark:text-blue-300',
  secondary:
    'bg-secondary-light text-secondary dark:bg-secondary/20 dark:text-emerald-300',
  danger:
    'bg-danger-light text-danger dark:bg-danger/20 dark:text-red-300',
  amber:
    'bg-amber-light text-amber dark:bg-amber/20 dark:text-amber-300',
  outline:
    'border border-border-default text-text-secondary dark:border-border-dark dark:text-text-dark-secondary',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'text-xs px-2 py-1',
  md: 'text-sm px-2.5 py-1',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-slate-500',
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  danger: 'bg-danger',
  amber: 'bg-amber',
  outline: 'bg-text-secondary',
};

export function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  children,
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-full whitespace-nowrap',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', dotColors[variant])}
        />
      )}
      {children}
    </span>
  );
}
