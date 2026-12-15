import { cn } from '../../../lib/utils';
import { SETUP_STEPS } from './setup-steps';

interface SetupStepperProps {
  activeIndex: number;
  /** Steps the user may jump back to. */
  canSelect: (index: number) => boolean;
  onSelect: (index: number) => void;
}

export function SetupStepper({ activeIndex, canSelect, onSelect }: SetupStepperProps) {
  return (
    <ol className="flex items-start justify-center overflow-x-auto pb-1">
      {SETUP_STEPS.map((step, index) => {
        const isReached = index <= activeIndex;
        // The connector into the next step is blue up to a dot, showing where the user is heading.
        const isConnectorActive = index <= activeIndex + 1;
        const selectable = index !== activeIndex && canSelect(index);
        return (
          <li key={step.id} className="flex shrink-0 items-start">
            {index > 0 && (
              <div aria-hidden="true" className="relative mt-[21px] h-0.5 w-4 sm:w-16">
                <div className={cn('absolute inset-0 rounded-full', isConnectorActive ? 'bg-brand' : 'bg-border-subtle')} />
                {index === activeIndex + 1 && (
                  <span className="absolute -right-1 -top-[3px] h-2 w-2 rounded-full bg-brand" />
                )}
              </div>
            )}
            <button
              type="button"
              disabled={!selectable}
              onClick={() => onSelect(index)}
              aria-current={index === activeIndex ? 'step' : undefined}
              className="flex w-16 flex-col items-center text-center disabled:cursor-default sm:w-24"
            >
              <span
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-xl border transition-colors',
                  isReached
                    ? 'border-transparent bg-[#D1ECFF] text-brand'
                    : 'border-border bg-surface text-ink-muted',
                )}
              >
                {step.icon}
              </span>
              <span className="mt-2 text-xs font-medium text-ink sm:text-[15px]">{step.title}</span>
              <span className={cn('text-[11px] sm:text-xs', index === activeIndex ? 'text-ink' : 'text-ink-secondary')}>
                {step.subtitle}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
