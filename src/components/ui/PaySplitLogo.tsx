import logoUrl from '../../assets/logo.svg';
import { cn } from '../../lib/utils';

interface PaySplitLogoProps {
  /** Only affects the wordmark: `brand` is white text for dark backgrounds, `dark` is dark text. */
  variant?: 'dark' | 'brand';
  showWordmark?: boolean;
  /** Icon size in px (default 36). */
  size?: number;
  className?: string;
  wordmarkClassName?: string;
}

/** The PaySplit logo (src/assets/logo.svg) with an optional wordmark. */
export function PaySplitLogo({ variant = 'dark', showWordmark = false, size = 36, className, wordmarkClassName }: PaySplitLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <img
        src={logoUrl}
        width={size}
        height={size}
        alt={showWordmark ? '' : 'Paysplit'}
        draggable={false}
        className="shrink-0"
      />
      {showWordmark && (
        <span
          className={cn(
            'text-lg font-semibold tracking-tight',
            variant === 'brand' ? 'text-white' : 'text-ink',
            wordmarkClassName,
          )}
        >
          Paysplit
        </span>
      )}
    </div>
  );
}
