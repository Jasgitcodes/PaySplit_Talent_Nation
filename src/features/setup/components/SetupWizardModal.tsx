import { useRef, useState } from 'react';
import { useDialog } from '../../../lib/use-dialog';
import { useCategoriesQuery } from '../../reference/api/reference.queries';
import { getCompletedSetupSteps, useSetupProgressQuery } from '../api/setup.queries';
import type { SetupProgress } from '../types/setup.types';
import { SetupStepper } from './SetupStepper';
import { SETUP_STEPS } from './setup-steps';
import { IncomeStep } from './IncomeStep';
import { WalletStep } from './WalletStep';
import { RecipientStep } from './RecipientStep';
import { RuleStep } from './RuleStep';

/** Render only while open: mounting it loads the setup progress and resets the wizard. */
interface SetupWizardModalProps {
  onClose: () => void;
  /** Called after the first split rule is created. */
  onComplete: () => void;
}

export function SetupWizardModal({ onClose, onComplete }: SetupWizardModalProps) {
  const progressQuery = useSetupProgressQuery();
  useCategoriesQuery(); // warm the cache: the wallet and recipient steps both need it

  const panelRef = useRef<HTMLDivElement>(null);
  useDialog(panelRef, { onClose });

  return (
    <div className="fixed inset-0 z-50 flex animate-overlay-in items-start justify-center overflow-y-auto bg-overlay/60 p-4 py-8 backdrop-blur-sm">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="setup-wizard-title"
        className="relative my-auto w-full max-w-[680px] animate-dialog-in overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-2xl outline-none"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-28 bg-[radial-gradient(120%_80%_at_20%_0%,#E4E7EC_0%,transparent_60%),radial-gradient(90%_70%_at_85%_0%,#F2F4F7_0%,transparent_65%)] dark:bg-[radial-gradient(120%_80%_at_20%_0%,rgba(38,164,255,0.12)_0%,transparent_60%),radial-gradient(90%_70%_at_85%_0%,rgba(255,255,255,0.05)_0%,transparent_65%)]"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close setup"
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink-label"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="relative px-5 pb-6 pt-8 sm:px-7">
          <div className="text-center">
            <h2 id="setup-wizard-title" className="text-2xl font-semibold tracking-tight text-ink">
              Configure your Salary Partitions
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Complete {SETUP_STEPS.length} steps to activate automated payroll distribution.
            </p>
          </div>

          {progressQuery.isPending ? (
            <div className="flex h-72 items-center justify-center">
              <div className="h-7 w-7 animate-spin rounded-full border-3 border-brand border-t-transparent" />
            </div>
          ) : (
            // A failed progress load just starts at step 1; each step reports its own errors.
            <WizardSteps progress={progressQuery.data} onComplete={onComplete} />
          )}
        </div>
      </div>
    </div>
  );
}

function WizardSteps({ progress, onComplete }: { progress?: SetupProgress; onComplete: () => void }) {
  const [completed] = useState(() => getCompletedSetupSteps(progress));
  const [activeIndex, setActiveIndex] = useState(() => {
    const firstOpen = SETUP_STEPS.findIndex((step) => !completed.has(step.id));
    return firstOpen === -1 ? 0 : firstOpen;
  });
  const [createdWalletId, setCreatedWalletId] = useState<string>();
  const [createdBeneficiaryId, setCreatedBeneficiaryId] = useState<string>();

  const next = () => setActiveIndex((i) => Math.min(i + 1, SETUP_STEPS.length - 1));
  const back = () => setActiveIndex((i) => Math.max(i - 1, 0));

  return (
    <>
      <div className="mt-6 mb-6">
        <SetupStepper
          activeIndex={activeIndex}
          canSelect={(index) => index < activeIndex || completed.has(SETUP_STEPS[index].id)}
          onSelect={setActiveIndex}
        />
      </div>

      {activeIndex === 0 && <IncomeStep onNext={next} onSkip={next} />}
      {activeIndex === 1 && (
        <WalletStep
          onBack={back}
          onNext={(wallet) => {
            if (wallet) setCreatedWalletId(wallet.id);
            next();
          }}
        />
      )}
      {activeIndex === 2 && (
        <RecipientStep
          onBack={back}
          onNext={(beneficiary) => {
            if (beneficiary) setCreatedBeneficiaryId(beneficiary.id);
            next();
          }}
        />
      )}
      {activeIndex === 3 && (
        <RuleStep
          preferredWalletId={createdWalletId}
          preferredBeneficiaryId={createdBeneficiaryId}
          onComplete={onComplete}
        />
      )}
    </>
  );
}
