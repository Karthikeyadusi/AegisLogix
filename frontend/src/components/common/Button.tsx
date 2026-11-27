import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center rounded-lg border font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50';

  const sizeStyles = {
    sm: 'h-8 gap-1.5 px-3 text-xs',
    md: 'h-10 gap-2 px-4 text-sm',
    lg: 'h-11 gap-2 px-5 text-sm',
  };

  const variantStyles = {
    primary:
      'border-accent bg-accent text-accent-contrast hover:border-accent-strong hover:bg-accent-strong',
    secondary:
      'border-line bg-surface-raised text-ink hover:border-line-strong hover:bg-surface-sunken',
    outline:
      'border-line bg-transparent text-ink-muted hover:border-line-strong hover:bg-surface-sunken hover:text-ink',
    ghost:
      'border-transparent bg-transparent text-ink-muted hover:bg-surface-sunken hover:text-ink',
    danger:
      'border-danger-border bg-danger-soft text-danger hover:border-danger hover:bg-danger-soft',
  };

  return (
    <button
      className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
