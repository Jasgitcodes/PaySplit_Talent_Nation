import { cn } from '../../../lib/utils';

export type KycStepId = 'profile' | 'identity' | 'liveness';

interface KycStepperSidebarProps {
  activeStep: KycStepId;
  completedSteps: Record<KycStepId, boolean>;
  onSelectStep?: (step: KycStepId) => void;
}

const STEPS: Array<{ id: KycStepId; label: string }> = [
  { id: 'profile', label: 'Profile Basics' },
  { id: 'identity', label: 'Identity Verification' },
  { id: 'liveness', label: 'Biometrics Liveness' },
];

export function KycStepperSidebar({
  activeStep,
  completedSteps,
  onSelectStep,
}: KycStepperSidebarProps) {
  return (
    <aside className="flex flex-col justify-between rounded-2xl bg-gradient-to-b from-[#EAF5FF] via-[#F2F9FF] to-[#F8FBFF] p-6 sm:p-8 lg:min-h-[540px]">
      <div className="flex flex-col items-center text-center pt-4">
        {/* Document Stack Icon */}
        <div className="mb-8 flex h-16 w-14 flex-col items-center justify-center rounded-xl border border-[#D0D5DD]/70 bg-gradient-to-b from-[#F9FAFB] to-[#E4E7EC] shadow-sm">
          <div className="h-4 w-4 rounded-full bg-[#98A2B3]" />
          <div className="mt-1.5 h-1.5 w-8 rounded-full bg-[#98A2B3]" />
          <div className="mt-1 h-1.5 w-6 rounded-full bg-[#98A2B3]/70" />
        </div>

        {/* Vertical Stepper */}
        <ol className="space-y-6 w-full max-w-[220px]">
          {STEPS.map((step) => {
            const isActive = activeStep === step.id;
            const isDone = completedSteps[step.id];

            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => onSelectStep?.(step.id)}
                  className="flex w-full flex-col items-center gap-1.5 text-center group"
                >
                  <span
                    className={cn(
                      'flex h-6 w-6 items-center justify-center rounded-full transition-colors',
                      isActive && 'bg-[#26A4FF] text-white',
                      !isActive && isDone && 'bg-[#101828] text-white',
                      !isActive && !isDone && 'border border-[#98A2B3] text-[#98A2B3] bg-white/70',
                    )}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <span
                    className={cn(
                      'text-sm font-medium transition-colors',
                      isActive
                        ? 'text-[#26A4FF]'
                        : isDone
                          ? 'text-[#475467]'
                          : 'text-[#667085]',
                    )}
                  >
                    {step.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="mt-8 text-center text-xs leading-relaxed text-[#344054]">
        We&apos;ll use this number for verification and messages about your account.
      </p>
    </aside>
  );
}
