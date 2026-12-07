import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, hint, type = 'text', className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const isPassword = type === 'password';
    const [showPassword, setShowPassword] = useState(false);

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[#344054]"
        >
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={isPassword && showPassword ? 'text' : type}
            aria-invalid={Boolean(error)}
            className={cn(
              'w-full h-11 rounded-xl border bg-white px-3.5 text-[15px] text-[#101828] placeholder:text-[#667085] transition-colors outline-none',
              isPassword && 'pr-11',
              error
                ? 'border-[#D92D20] focus:border-[#D92D20] focus:ring-3 focus:ring-[#D92D20]/15'
                : 'border-[#D0D5DD] focus:border-[#26A4FF] focus:ring-3 focus:ring-[#26A4FF]/15',
              className,
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#667085] hover:text-[#344054] rounded-md"
            >
              {showPassword ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          )}
        </div>
        {error ? (
          <p className="text-xs font-medium text-[#D92D20]">{error}</p>
        ) : hint ? (
          <p className="text-xs text-[#667085]">{hint}</p>
        ) : null}
      </div>
    );
  },
);

FormInput.displayName = 'FormInput';
