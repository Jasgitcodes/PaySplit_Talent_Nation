import { useEffect, useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '../../../components/ui/Avatar';
import { Button } from '../../../components/ui/Button';
import { Combobox } from '../../../components/ui/Combobox';
import { CornerDialog } from '../../../components/ui/CornerDialog';
import { FormAlert } from '../../../components/ui/FormAlert';
import { FormInput } from '../../../components/ui/FormInput';
import { isApiError } from '../../../lib/api-error';
import { useSignOutMutation } from '../../auth/api/auth.queries';
import { useKycCountriesQuery } from '../../kyc/api/kyc.queries';
import type { KycCountry } from '../../kyc/types/kyc.types';
import { useChangePasswordMutation } from '../../profile/api/profile.queries';
import { PrefixedField, SaveBar, SettingsSection, bareInputClass } from '../../profile/components/profile-ui';
import { fieldMessageId, formatDottedDate } from '../../profile/components/profile-format';
import { useAdminMeQuery, useUpdateAdminMeMutation } from '../api/admin.queries';
import { AdminLayout } from '../components/AdminLayout';
import { AdminBreadcrumb } from '../components/AdminUi';
import { formatIsoDate } from '../utils/admin-format';

const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

type DialCountry = Pick<KycCountry, 'code' | 'name' | 'dialCode'>;

const FALLBACK_DIAL_CODE = '+234';
const FALLBACK_COUNTRIES: DialCountry[] = [{ code: 'NG', name: 'Nigeria', dialCode: FALLBACK_DIAL_CODE }];

function splitPhone(phone: string | undefined, countries: DialCountry[]) {
  const value = (phone ?? '').replace(/\s/g, '');
  if (value.startsWith('+')) {
    const match = [...countries]
      .sort((a, b) => b.dialCode.length - a.dialCode.length)
      .find((c) => value.startsWith(c.dialCode));
    if (match) return { dialCode: match.dialCode, local: value.slice(match.dialCode.length) };
  }
  return { dialCode: countries[0]?.dialCode ?? FALLBACK_DIAL_CODE, local: value };
}

function joinPhone(dialCode: string, local: string) {
  const digits = local.replace(/\D/g, '').replace(/^0+/, '');
  return digits ? `${dialCode}${digits}` : '';
}

const profileSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string().trim().min(1, 'Last name is required'),
  dialCode: z.string().min(1),
  localPhone: z.string().trim().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function AdminSettingsPage() {
  const navigate = useNavigate();
  const { data: admin, isLoading } = useAdminMeQuery();
  const { data: countriesData } = useKycCountriesQuery();
  const countries = countriesData?.length ? countriesData : FALLBACK_COUNTRIES;
  const updateMe = useUpdateAdminMeMutation();
  const signOut = useSignOutMutation();
  const changePassword = useChangePasswordMutation();
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [pwValues, setPwValues] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwErrors, setPwErrors] = useState<Partial<Record<'currentPassword' | 'newPassword' | 'confirmPassword', string>>>({});
  const [pwChanged, setPwChanged] = useState(false);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: '', lastName: '', dialCode: FALLBACK_DIAL_CODE, localPhone: '' },
  });

  useEffect(() => {
    if (!admin) return;
    const { dialCode, local } = splitPhone(admin.phoneNumber, countries);
    profileForm.reset({
      firstName: admin.firstName,
      lastName: admin.lastName,
      dialCode,
      localPhone: local,
    });
  }, [admin, countries, profileForm]);

  const onSaveProfile = (values: ProfileFormValues) => {
    const phoneNumber = joinPhone(values.dialCode, values.localPhone ?? '');
    updateMe.mutate(
      {
        firstName: values.firstName,
        lastName: values.lastName,
        phoneNumber: phoneNumber || undefined,
      },
      {
        onSuccess: (updated) => {
          const { dialCode, local } = splitPhone(updated.phoneNumber, countries);
          profileForm.reset({
            firstName: updated.firstName,
            lastName: updated.lastName,
            dialCode,
            localPhone: local,
          });
        },
      },
    );
  };

  const handleSignOut = () => {
    signOut.mutate(undefined, {
      onSettled: () => navigate('/admin/login', { replace: true }),
    });
  };

  const setPwField = (field: keyof typeof pwValues) => (e: { target: { value: string } }) => {
    setPwValues((v) => ({ ...v, [field]: e.target.value }));
    setPwErrors((prev) => ({ ...prev, [field]: undefined }));
    setPwChanged(false);
    changePassword.reset();
  };

  const onChangePasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof pwErrors = {};
    if (!pwValues.currentPassword) next.currentPassword = 'Enter your current password';
    if (!STRONG_PASSWORD.test(pwValues.newPassword)) {
      next.newPassword = 'Password must be 8+ chars with upper, lower, number, and symbol';
    } else if (pwValues.newPassword === pwValues.currentPassword) {
      next.newPassword = 'Choose a password different from your current one';
    }
    if (pwValues.confirmPassword !== pwValues.newPassword) {
      next.confirmPassword = 'Passwords do not match';
    }
    setPwErrors(next);
    if (Object.keys(next).length) return;

    changePassword.mutate(pwValues, {
      onSuccess: () => {
        setPwValues({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setPwChanged(true);
      },
    });
  };

  const currentPasswordError =
    pwErrors.currentPassword ??
    (isApiError(changePassword.error, 401) ? 'Your current password is incorrect' : undefined);
  const newPasswordError =
    pwErrors.newPassword ??
    (isApiError(changePassword.error, 409) ? 'Choose a password different from your current one' : undefined);
  const otherPwError =
    changePassword.error && !currentPasswordError && !newPasswordError ? changePassword.error : null;
  const passwordUpdatedLabel = formatDottedDate(admin?.createdAt);

  const initials =
    `${admin?.firstName?.[0] ?? ''}${admin?.lastName?.[0] ?? ''}`.toUpperCase() || 'PA';
  const dialCode = profileForm.watch('dialCode');
  const phoneError = profileForm.formState.errors.localPhone?.message;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Setting</h1>
          <div className="mt-1">
            <AdminBreadcrumb items={[{ label: 'Dashboard', to: '/admin' }, { label: 'Setting' }]} />
          </div>
        </div>

        <div className="rounded-[28px] border border-border-subtle bg-surface p-3 sm:p-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Profile Card */}
            <aside className="min-w-0 rounded-3xl bg-[linear-gradient(180deg,#EAF5FF_0%,#F5FAFF_55%,#FFFFFF00_100%)] p-5 dark:bg-[linear-gradient(180deg,rgba(38,164,255,0.16)_0%,rgba(38,164,255,0.06)_55%,transparent_100%)] sm:p-6 lg:col-span-4">
              {isLoading ? (
                <div className="space-y-4">
                  <div className="h-20 w-20 animate-pulse rounded-full bg-surface-muted" />
                  <div className="h-6 w-40 animate-pulse rounded bg-surface-muted" />
                  <div className="h-20 animate-pulse rounded bg-surface-muted" />
                </div>
              ) : (
                <div className="flex flex-col justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <Avatar
                      src={admin?.profileImageUrl}
                      initials={initials}
                      className="h-20 w-20 border-4 border-white text-2xl shadow-sm"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate text-2xl font-medium text-ink">
                        {admin?.fullName ?? 'PaySplit Admin'}
                      </h2>
                      <p className="mt-0.5 text-sm text-ink-muted capitalize">
                        {admin?.role ?? 'Super Admin'}
                      </p>
                    </div>
                  </div>

                  <dl className="space-y-3 border-t border-border-subtle pt-5 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-muted">Account ID:</dt>
                      <dd className="truncate font-medium text-ink">{admin?.email ?? '—'}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-muted">Created:</dt>
                      <dd className="font-medium text-ink">{formatIsoDate(admin?.createdAt)}</dd>
                    </div>
                  </dl>

                  <Button
                    type="button"
                    variant="secondary"
                    fullWidth
                    onClick={() => setConfirmSignOut(true)}
                    className="h-12 border-brand text-brand hover:bg-brand-soft"
                  >
                    Sign Out
                  </Button>
                </div>
              )}
            </aside>

            {/* Right Personal Details & Security */}
            <div className="min-w-0 space-y-5 rounded-3xl border border-border-subtle bg-surface-subtle p-2 lg:col-span-8">
              <SettingsSection title="Personal details">
                <form onSubmit={profileForm.handleSubmit(onSaveProfile)} noValidate>
                  <FormAlert error={updateMe.error} fallback="Failed to update profile." className="mb-4" />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormInput
                      label="First name"
                      error={profileForm.formState.errors.firstName?.message}
                      {...profileForm.register('firstName')}
                    />
                    <FormInput
                      label="Last name"
                      error={profileForm.formState.errors.lastName?.message}
                      {...profileForm.register('lastName')}
                    />
                    <FormInput
                      label="Email address"
                      type="email"
                      value={admin?.email ?? ''}
                      disabled
                      readOnly
                    />
                    <PrefixedField
                      label="Phone Number"
                      htmlFor="admin-phone"
                      error={phoneError}
                      prefix={
                        <Combobox
                          variant="bare"
                          aria-label="Country dialling code"
                          className="w-[92px]"
                          menuMinWidth={280}
                          value={dialCode}
                          onValueChange={(next) =>
                            profileForm.setValue('dialCode', next, { shouldDirty: true })
                          }
                          options={countries.map((c) => ({
                            value: c.dialCode,
                            label: `${c.name} (${c.dialCode})`,
                            display: c.dialCode,
                            keywords: c.code,
                          }))}
                        />
                      }
                    >
                      <input
                        id="admin-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel-national"
                        placeholder="8031234567"
                        aria-invalid={Boolean(phoneError)}
                        aria-describedby={fieldMessageId('admin-phone')}
                        className={bareInputClass}
                        {...profileForm.register('localPhone')}
                      />
                    </PrefixedField>
                  </div>

                  <SaveBar
                    isDirty={profileForm.formState.isDirty}
                    isSaving={updateMe.isPending}
                    saved={updateMe.isSuccess}
                    onReset={() => {
                      if (!admin) return;
                      const { dialCode: initialDial, local } = splitPhone(admin.phoneNumber, countries);
                      profileForm.reset({
                        firstName: admin.firstName,
                        lastName: admin.lastName,
                        dialCode: initialDial,
                        localPhone: local,
                      });
                      updateMe.reset();
                    }}
                  />
                </form>
              </SettingsSection>

              <SettingsSection title="Security">
                <form onSubmit={onChangePasswordSubmit} noValidate className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-ink">Password</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {pwChanged
                        ? 'Updated just now'
                        : passwordUpdatedLabel
                          ? `Last updated ${passwordUpdatedLabel}`
                          : 'Use a strong password you do not use elsewhere'}
                    </p>
                  </div>

                  <FormAlert error={otherPwError} fallback="Failed to change password." />

                  <FormInput
                    label="Current Password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter current password"
                    value={pwValues.currentPassword}
                    onChange={setPwField('currentPassword')}
                    error={currentPasswordError}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormInput
                      label="New Password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Enter new password"
                      value={pwValues.newPassword}
                      onChange={setPwField('newPassword')}
                      error={newPasswordError}
                    />
                    <FormInput
                      label="Confirm New Password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Re-enter new password"
                      value={pwValues.confirmPassword}
                      onChange={setPwField('confirmPassword')}
                      error={pwErrors.confirmPassword}
                    />
                  </div>

                  {pwChanged && (
                    <p role="status" className="text-xs font-medium text-success">
                      Password changed successfully.
                    </p>
                  )}

                  <div className="pt-1">
                    <Button
                      type="submit"
                      variant="secondary"
                      isLoading={changePassword.isPending}
                      className="h-10 border-brand px-5 text-sm text-brand hover:bg-brand-soft"
                    >
                      Change password
                    </Button>
                  </div>
                </form>
              </SettingsSection>
            </div>
          </div>
        </div>
      </div>

      {confirmSignOut && (
        <CornerDialog
          label="Sign out of PaySplit Admin?"
          onClose={() => setConfirmSignOut(false)}
          isBusy={signOut.isPending}
        >
          <div className="px-5 pb-5 pt-5">
            <h2 className="text-base font-semibold text-ink">Sign out of PaySplit Admin?</h2>
            <p className="mt-1 text-sm text-ink-secondary">
              You will need to sign in again to access the admin portal.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-border-subtle px-5 py-4">
            <Button
              variant="secondary"
              className="h-11 text-sm"
              onClick={() => setConfirmSignOut(false)}
              disabled={signOut.isPending}
            >
              Cancel
            </Button>
            <Button className="h-11 text-sm" isLoading={signOut.isPending} onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
        </CornerDialog>
      )}
    </AdminLayout>
  );
}
