import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  /** Keeps the label for screen readers but hides it visually. */
  hideLabel?: boolean;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, hint, hideLabel = false, type = 'text', className, id, 'aria-describedby': describedBy, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;
    const hasMessage = Boolean(error || hint);
    const isPassword = type === 'password';
    const [showPassword, setShowPassword] = useState(false);

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className={cn('block text-sm font-medium text-ink-label', hideLabel && 'sr-only')}
        >
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={isPassword && showPassword ? 'text' : type}
            aria-invalid={Boolean(error)}
            aria-describedby={[describedBy, hasMessage ? messageId : undefined].filter(Boolean).join(' ') || undefined}
            className={cn(
              'w-full h-11 rounded-xl border bg-surface px-3.5 text-[15px] text-ink placeholder:text-ink-muted transition-colors outline-none',
              isPassword && 'pr-11',
              error
                ? 'border-danger focus:border-danger focus:ring-3 focus:ring-danger/15'
                : 'border-border focus:border-brand focus:ring-3 focus:ring-brand/15',
              className,
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              aria-controls={inputId}
              className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:text-ink-label"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
        {error ? (
          <p id={messageId} className="text-xs font-medium text-danger">{error}</p>
        ) : hint ? (
          <p id={messageId} className="text-xs text-ink-muted">{hint}</p>
        ) : null}
      </div>
    );
  },
);

FormInput.displayName = 'FormInput';
