import { useState, type FormEvent } from 'react';
import { Combobox } from '../../../components/ui/Combobox';
import { FormAlert } from '../../../components/ui/FormAlert';
import { FormInput } from '../../../components/ui/FormInput';
import { isApiError } from '../../../lib/api-error';
import type { KycCountry } from '../../kyc/types/kyc.types';
import { useUpdateMeMutation } from '../api/profile.queries';
import { PrefixedField, SaveBar, SettingsSection, bareInputClass } from './profile-ui';
import { fieldMessageId } from './profile-format';

const FALLBACK_DIAL_CODE = '+234';

/** "+2348031234567" → { dialCode: "+234", local: "8031234567" }, matching the longest known dial code. */
function splitPhone(phone: string | undefined, countries: KycCountry[], defaultDialCode: string) {
  const value = (phone ?? '').replace(/\s/g, '');
  if (value.startsWith('+')) {
    const match = [...countries]
      .sort((a, b) => b.dialCode.length - a.dialCode.length)
      .find((c) => value.startsWith(c.dialCode));
    if (match) return { dialCode: match.dialCode, local: value.slice(match.dialCode.length) };
  }
  return { dialCode: defaultDialCode, local: value };
}

/** Local digits with any trunk "0" dropped, joined to the dial code: "+234" + "0803…" → "+234803…". */
const joinPhone = (dialCode: string, local: string) => {
  const digits = local.replace(/\D/g, '').replace(/^0+/, '');
  return digits ? `${dialCode}${digits}` : '';
};

interface PersonalDetailsFormProps {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  countryCode?: string;
  namesLocked: boolean;
  countries: KycCountry[];
}

export function PersonalDetailsForm(props: PersonalDetailsFormProps) {
  const { email, namesLocked, countries } = props;
  const defaultDialCode = countries.find((c) => c.code === props.countryCode)?.dialCode ?? countries[0]?.dialCode ?? FALLBACK_DIAL_CODE;
  const initialPhone = splitPhone(props.phoneNumber, countries, defaultDialCode);
  const initial = { firstName: props.firstName, lastName: props.lastName, ...initialPhone };

  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<'firstName' | 'lastName' | 'phone', string>>>({});
  const update = useUpdateMeMutation();

  const set = (field: keyof typeof values) => (value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    update.reset();
  };

  const namesChanged = values.firstName.trim() !== initial.firstName || values.lastName.trim() !== initial.lastName;
  const newPhone = joinPhone(values.dialCode, values.local);
  const phoneChanged = newPhone !== joinPhone(initial.dialCode, initial.local);
  const isDirty = (!namesLocked && namesChanged) || phoneChanged;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!namesLocked) {
      if (!values.firstName.trim()) next.firstName = 'First name is required';
      if (!values.lastName.trim()) next.lastName = 'Last name is required';
    }
    if (phoneChanged && newPhone.replace(/\D/g, '').length < 8) next.phone = 'Enter a valid phone number';
    setErrors(next);
    if (Object.keys(next).length) return;

    update.mutate({
      ...(!namesLocked && namesChanged ? { firstName: values.firstName.trim(), lastName: values.lastName.trim() } : {}),
      ...(phoneChanged ? { phoneNumber: newPhone } : {}),
    });
  };

  const serverError = update.error;
  const nameLockedError = isApiError(serverError, 409);
  const phoneError = errors.phone ?? (isApiError(serverError, 422) ? 'Enter a valid phone number' : undefined);

  return (
    <SettingsSection title="Personal details">
      <form onSubmit={submit} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            label="First name"
            value={values.firstName}
            onChange={(e) => set('firstName')(e.target.value)}
            disabled={namesLocked}
            error={errors.firstName}
            autoComplete="given-name"
          />
          <FormInput
            label="Last name"
            value={values.lastName}
            onChange={(e) => set('lastName')(e.target.value)}
            disabled={namesLocked}
            error={errors.lastName}
            autoComplete="family-name"
          />
          <FormInput label="Email address" type="email" value={email} disabled readOnly />
          <PrefixedField
            label="Phone Number"
            htmlFor="profile-phone"
            error={phoneError}
            prefix={
              <Combobox
                variant="bare"
                aria-label="Country dialling code"
                className="w-[92px]"
                menuMinWidth={280}
                value={values.dialCode}
                onValueChange={set('dialCode')}
                options={(countries.length ? countries : [{ code: 'NG', name: 'Nigeria', dialCode: FALLBACK_DIAL_CODE }]).map(
                  (c) => ({ value: c.dialCode, label: `${c.name} (${c.dialCode})`, display: c.dialCode, keywords: c.code }),
                )}
              />
            }
          >
            <input
              id="profile-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="803 456 7890"
              value={values.local}
              onChange={(e) => set('local')(e.target.value)}
              aria-invalid={Boolean(phoneError)}
              aria-describedby={fieldMessageId('profile-phone')}
              className={bareInputClass}
            />
          </PrefixedField>
        </div>
        {namesLocked && (
          <p className="mt-3 text-sm text-ink-muted">Your name matches your verified ID, so it can't be changed here.</p>
        )}
        {!phoneError && (
          <FormAlert
            error={nameLockedError ? new Error('Your name is locked because your identity is verified.') : serverError}
            fallback="Couldn't save your details."
            className="mt-4"
          />
        )}
        <SaveBar
          isDirty={isDirty}
          isSaving={update.isPending}
          saved={update.isSuccess}
          onReset={() => {
            setValues(initial);
            setErrors({});
            update.reset();
          }}
        />
      </form>
    </SettingsSection>
  );
}
