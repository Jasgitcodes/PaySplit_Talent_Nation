import { getErrorMessage, toApiError } from '../../lib/api-error';
import { cn } from '../../lib/utils';

interface FormAlertProps {
  /** Any thrown value (usually a mutation's `error`); renders nothing when empty. */
  error: unknown;
  /** Shown when the server gives no usable message. */
  fallback?: string;
  className?: string;
}

/** Validation errors can carry several messages; show them all, not just the first. */
function errorMessages(error: unknown, fallback?: string): string[] {
  const messages = [...new Set(toApiError(error).messages)];
  return messages.length > 1 ? messages : [getErrorMessage(error, fallback)];
}

export function FormAlert({ error, fallback, className }: FormAlertProps) {
  if (!error) return null;
  const messages = errorMessages(error, fallback);
  return (
    <div
      role="alert"
      className={cn(
        'animate-fade-in rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm text-danger-strong',
        className,
      )}
    >
      {messages.length === 1 ? (
        messages[0]
      ) : (
        <ul className="list-disc space-y-0.5 pl-4">
          {messages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
