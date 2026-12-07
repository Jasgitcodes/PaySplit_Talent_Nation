import { cn } from '../../lib/utils';

interface PaySplitLogoProps {
  variant?: 'dark' | 'brand';
  showWordmark?: boolean;
  className?: string;
}

export function PaySplitLogo({
  variant = 'dark',
  showWordmark = false,
  className,
}: PaySplitLogoProps) {
  const fill = variant === 'brand' ? '#26A4FF' : '#000000';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12.5 5H23.5L31 12.5V23.5L23.5 31H12.5L5 23.5V12.5L12.5 5Z"
          fill={fill}
        />
        <path
          d="M7 29L29 7"
          stroke={variant === 'brand' ? '#041421' : '#FFFFFF'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            'text-lg font-semibold tracking-tight',
            variant === 'brand' ? 'text-white' : 'text-[#101828]',
          )}
        >
          PaySplit
        </span>
      )}
    </div>
  );
}
