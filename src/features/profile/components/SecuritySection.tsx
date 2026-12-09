import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { FormAlert } from '../../../components/ui/FormAlert';
import { FormInput } from '../../../components/ui/FormInput';
import { isApiError } from '../../../lib/api-error';
import { PasswordRules } from '../../auth/components/PasswordRules';
import { Modal } from '../../destinations/components/Modal';
import { CheckIcon } from '../../destinations/components/icons';
import { useChangePasswordMutation } from '../api/profile.queries';
import { SettingsSection } from './profile-ui';
import { formatDottedDate } from './profile-format';

const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export function SecuritySection({ passwordUpdatedAt }: { passwordUpdatedAt?: string }) {
  const [open, setOpen] = useState(false);
  const [changed, setChanged] = useState(false);
  const updated = formatDottedDate(passwordUpdatedAt);

  return (
    <SettingsSection title="Security">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base text-ink">Password</p>
          <p className="mt-1 text-[15px] text-ink-muted">
            {changed ? 'Updated just now' : updated ? `Last updated ${updated}` : 'Use a strong password you don’t use elsewhere'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="h-11 shrink-0 rounded-xl border-2 border-brand-light bg-surface px-7 text-[15px] text-brand-light-hover hover:bg-brand-tint"
        >
          Change password
        </button>
      </div>
      {changed && (
        <p role="status" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#067647] dark:text-[#6CE9A6]">
          <CheckIcon size={16} /> Password changed. Other devices have been signed out.
        </p>
      )}
      {open && (
        <ChangePasswordModal
          onClose={() => setOpen(false)}
          onChanged={() => {
            setOpen(false);
            setChanged(true);
          }}
        />
      )}
    </SettingsSection>
  );
}

function ChangePasswordModal({ onClose, onChanged }: { onClose: () => void; onChanged: () => void }) {
  const [values, setValues] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof values, string>>>({});
  const change = useChangePasswordMutation();

  const set = (field: keyof typeof values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    change.reset();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!values.currentPassword) next.currentPassword = 'Enter your current password';
    if (!STRONG_PASSWORD.test(values.newPassword)) next.newPassword = 'Your new password doesn’t meet all the rules below';
    else if (values.newPassword === values.currentPassword) next.newPassword = 'Choose a password different from your current one';
    if (values.confirmPassword !== values.newPassword) next.confirmPassword = 'Passwords don’t match';
    setErrors(next);
    if (Object.keys(next).length) return;
    change.mutate(values, { onSuccess: onChanged });
  };

  // 401 here means a wrong current password, not an expired session.
  const currentPasswordError =
    errors.currentPassword ?? (isApiError(change.error, 401) ? 'Your current password is incorrect' : undefined);
  const newPasswordError =
    errors.newPassword ?? (isApiError(change.error, 409) ? 'Choose a password different from your current one' : undefined);
  const otherError = change.error && !currentPasswordError && !newPasswordError ? change.error : null;

  return (
    <Modal
      title="Change password"
      description="You'll stay signed in here. Other devices will be signed out."
      onClose={onClose}
      isBusy={change.isPending}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormInput
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={values.currentPassword}
          onChange={set('currentPassword')}
          error={currentPasswordError}
        />
        <div className="space-y-2">
          <FormInput
            label="New password"
            type="password"
            autoComplete="new-password"
            value={values.newPassword}
            onChange={set('newPassword')}
            error={newPasswordError}
          />
          <PasswordRules password={values.newPassword} />
        </div>
        <FormInput
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={set('confirmPassword')}
          error={errors.confirmPassword}
        />
        <FormAlert error={otherError} fallback="Couldn't change your password." />
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={change.isPending}>
            Cancel
          </Button>
          <Button type="submit" isLoading={change.isPending}>
            Update password
          </Button>
        </div>
      </form>
    </Modal>
  );
}
