import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  isLoading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  isLoading = false,
  fullWidth = false,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl px-5 h-12 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#26A4FF] disabled:opacity-60 disabled:cursor-not-allowed',
        variant === 'primary' &&
          'bg-[#26A4FF] text-white hover:bg-[#1693EE] active:bg-[#0D84DB] shadow-xs',
        variant === 'secondary' &&
          'bg-white text-[#344054] border border-[#D0D5DD] hover:bg-[#F9FAFB] active:bg-[#F2F4F7]',
        variant === 'ghost' &&
          'bg-transparent text-[#475467] hover:bg-[#F2F4F7]',
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {isLoading && (
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3.5"
          />
          <path
            className="opacity-90"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v3.5a4.5 4.5 0 00-4.5 4.5H4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
}
