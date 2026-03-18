'use client';

import { forwardRef, type InputHTMLAttributes, type ReactNode, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  inputSize?: 'sm' | 'md' | 'lg';
}

const sizeStyles = {
  sm: 'h-8 text-sm px-3',
  md: 'h-10 text-sm px-3.5',
  lg: 'h-12 text-base px-4',
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      inputSize = 'md',
      className,
      type,
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputId = id || label?.toLowerCase().replace(/\s/g, '-');

    return (
      <div className="flex flex-col gap-2">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-text-primary dark:text-text-dark-primary"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 flex-shrink-0 text-text-tertiary dark:text-text-dark-secondary">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={isPassword && showPassword ? 'text' : type}
            className={cn(
              'w-full rounded-lg border bg-surface-light dark:bg-surface-dark',
              'border-border-default dark:border-border-dark',
              'text-text-primary dark:text-text-dark-primary',
              'placeholder:text-text-tertiary dark:placeholder:text-text-dark-secondary',
              'transition-all duration-200 ease-smooth',
              'focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none',
              'dark:focus:ring-primary/30',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'min-h-11 min-w-11',
              error && 'border-danger focus:border-danger focus:ring-danger/20 dark:focus:ring-danger/30',
              leftIcon && 'pl-10',
              (rightIcon || isPassword) && 'pr-10',
              sizeStyles[inputSize],
              className
            )}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex-shrink-0 text-text-tertiary dark:text-text-dark-secondary hover:text-text-secondary dark:hover:text-text-dark-primary transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? 'Sifreyi gizle' : 'Sifreyi goster'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
          {rightIcon && !isPassword && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 flex-shrink-0 text-text-tertiary dark:text-text-dark-secondary">
              {rightIcon}
            </span>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} className="text-xs font-medium text-danger" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={`${inputId}-hint`} className="text-xs text-text-tertiary dark:text-text-dark-secondary">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
