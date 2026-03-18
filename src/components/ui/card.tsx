'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type CardVariant = 'default' | 'elevated' | 'outlined' | 'glass';

interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'> {
  variant?: CardVariant;
  hoverable?: boolean;
  pressable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children?: ReactNode;
}

const variantStyles: Record<CardVariant, string> = {
  default:
    'bg-surface-light dark:bg-surface-dark shadow-card dark:shadow-none dark:border dark:border-border-dark',
  elevated:
    'bg-surface-light dark:bg-surface-dark shadow-lg dark:shadow-none dark:border dark:border-border-dark',
  outlined:
    'bg-surface-light dark:bg-surface-dark border border-border-default dark:border-border-dark',
  glass:
    'glass border border-white/10',
};

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      hoverable = false,
      pressable = false,
      padding = 'md',
      children,
      className,
      ...props
    },
    ref
  ) => {
    return (
      <motion.div
        ref={ref}
        whileHover={
          hoverable
            ? { y: -2 }
            : undefined
        }
        whileTap={pressable ? { scale: 0.96 } : undefined}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className={cn(
          'rounded-lg transition-all duration-200',
          variantStyles[variant],
          paddingStyles[padding],
          hoverable && 'cursor-pointer',
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function CardHeader({ title, subtitle, action, className, ...props }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4 pb-3 border-b border-border-default dark:border-border-dark', className)} {...props}>
      <div className="flex-1">
        <h3 className="text-base font-semibold text-text-primary dark:text-text-dark-primary">
          {title}
        </h3>
        {subtitle && (
          <p className="text-sm text-text-secondary dark:text-text-dark-secondary mt-1">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
