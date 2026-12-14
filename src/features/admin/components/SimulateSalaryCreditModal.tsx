import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { FormAlert } from '../../../components/ui/FormAlert';
import { FormInput } from '../../../components/ui/FormInput';
import { MoneyInput } from '../../../components/ui/MoneyInput';
import {
  formatKoboShort,
  formatNairaInput,
  koboToNaira,
  nairaToKobo,
  parseNaira,
} from '../../../lib/money';
import { useDialog } from '../../../lib/use-dialog';
import { useSimulateCreditMutation } from '../../salary-account/api/salary-account.queries';
import type { AdminUserRow } from '../types/admin.types';

interface SimulateSalaryCreditModalProps {
  user: AdminUserRow | null;
  onClose: () => void;
}

/**
 * Dev/QA admin modal: fakes an incoming salary payment for a selected employee
 * through the backend's real credit flow (notification + automatic split).
 */
export function SimulateSalaryCreditModal({ user, onClose }: SimulateSalaryCreditModalProps) {
  if (!user) return null;
  return <SimulateSalaryCreditDialog key={user.id} user={user} onClose={onClose} />;
}

function SimulateSalaryCreditDialog({
  user,
  onClose,
}: {
  user: AdminUserRow;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const mutation = useSimulateCreditMutation();
  useDialog(panelRef, { onClose, isBusy: mutation.isPending });

  const initialAmount =
    user.salaryAmountKobo && user.salaryAmountKobo > 0
      ? formatNairaInput(String(koboToNaira(user.salaryAmountKobo)))
      : '';

  const [amount, setAmount] = useState(initialAmount);
  const [senderName, setSenderName] = useState('Acme Ltd');
  const [narration, setNarration] = useState('');
  const [amountError, setAmountError] = useState<string>();
  const [sentKobo, setSentKobo] = useState<number | null>(null);

  useEffect(() => {
    mutation.reset();
    // Only reset mutation state on mount for this user instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const naira = parseNaira(amount);
    if (!naira || naira <= 0) {
      setAmountError('Enter an amount greater than ₦0');
      return;
    }
    setAmountError(undefined);
    setSentKobo(null);
    const kobo = nairaToKobo(naira);
    mutation.mutate(
      {
        userId: user.id,
        amount: kobo,
        senderName: senderName.trim() || undefined,
        narration: narration.trim() || undefined,
      },
      { onSuccess: () => setSentKobo(kobo) },
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/50 p-4 animate-overlay-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !mutation.isPending) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="simulate-credit-title"
        className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 shadow-2xl animate-dialog-in outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="simulate-credit-title" className="text-lg font-semibold text-ink">
              Simulate salary credit
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Test only. No real money moves.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-subtle hover:text-ink disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-border-subtle bg-surface-subtle px-3.5 py-2.5">
          <p className="text-sm font-medium text-ink">{user.fullName}</p>
          <p className="text-xs text-ink-muted">{user.email}</p>
          {user.salaryAccountNumber && (
            <p className="mt-1 font-mono text-xs text-ink-secondary">
              {user.salaryAccountBank ? `${user.salaryAccountBank} · ` : ''}
              {user.salaryAccountNumber}
            </p>
          )}
        </div>

        <form onSubmit={submit} noValidate className="mt-4 space-y-3.5">
          <MoneyInput
            label="Amount"
            placeholder="e.g ₦850,000"
            value={amount}
            onChange={setAmount}
            error={amountError}
            data-autofocus
          />
          <FormInput
            label="Sender name"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
          />
          <FormInput
            label="Narration"
            placeholder="e.g November salary"
            value={narration}
            onChange={(e) => setNarration(e.target.value)}
          />

          <FormAlert
            error={mutation.error}
            fallback="Couldn't simulate the credit. The server may not have PAYMENTS_SIMULATION turned on."
          />

          {sentKobo !== null && (
            <p
              role="status"
              className="rounded-xl border border-[#ABEFC6] bg-success-soft px-3.5 py-2.5 text-sm text-[#067647] dark:border-success/40 dark:text-[#6CE9A6]"
            >
              {formatKoboShort(sentKobo)} credited to {user.firstName || user.fullName}. If it's at
              least half their expected salary, their split runs automatically.
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="h-11 text-sm"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              {sentKobo !== null ? 'Done' : 'Cancel'}
            </Button>
            <Button
              type="submit"
              className="h-11 text-sm"
              isLoading={mutation.isPending}
            >
              {mutation.isPending ? 'Crediting…' : 'Credit salary'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
