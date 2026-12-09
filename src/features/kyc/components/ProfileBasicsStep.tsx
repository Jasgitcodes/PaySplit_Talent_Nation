import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { FormSelect } from '../../../components/ui/FormSelect';
import { getErrorMessage } from '../../../lib/api-error';
import type { KycCountry } from '../types/kyc.types';

interface ProfileBasicsStepProps {
  countries: KycCountry[];
  initialCountryCode?: string;
  initialPhoneNumber?: string;
  onSubmit: (values: { countryCode: string; phoneNumber: string }) => void;
  isSubmitting: boolean;
  submitError: unknown;
}

export function ProfileBasicsStep({
  countries,
  initialCountryCode = 'NG',
  initialPhoneNumber = '',
  onSubmit,
  isSubmitting,
  submitError,
}: ProfileBasicsStepProps) {
  const [countryCode, setCountryCode] = useState(initialCountryCode);
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber);
  const [validationError, setValidationError] = useState<string | null>(null);
  const error =
    validationError ?? (submitError ? getErrorMessage(submitError, 'Unable to save profile basics.') : null);

  const selectedCountry =
    countries.find((c) => c.code === countryCode) ??
    countries[0] ?? { code: 'NG', name: 'Nigeria', dialCode: '+234' };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = phoneNumber.trim();
    if (!cleaned || cleaned.replace(/\D/g, '').length < 7) {
      setValidationError('Please enter a valid mobile phone number.');
      return;
    }
    setValidationError(null);
    onSubmit({ countryCode, phoneNumber: cleaned });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink">
          Profile Basics
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Select your operating region and default currency for salary processing.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm text-danger-strong"
        >
          {error}
        </div>
      )}

      <div className="space-y-4">
        <FormSelect
          id="kyc-country"
          label="Country"
          placeholder="Select your country"
          value={countryCode}
          onChange={(e) => setCountryCode(e.target.value)}
          options={countries.map((country) => ({
            value: country.code,
            label: `${country.name}${country.currency ? ` (${country.currency})` : ''}`,
            keywords: country.code,
          }))}
        />

        <div className="space-y-1.5">
          <label htmlFor="kyc-phone" className="block text-sm font-medium text-ink-label">
            Mobile Phone Number
          </label>
          <div className="flex h-11 w-full overflow-hidden rounded-xl border border-border bg-surface focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/15">
            <div className="flex items-center gap-1 border-r border-border-subtle bg-surface-subtle px-3.5 text-sm font-medium text-ink-secondary select-none">
              <span>{selectedCountry.dialCode}</span>
            </div>
            <input
              id="kyc-phone"
              type="tel"
              placeholder="803 456 7890"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="flex-1 bg-transparent px-3.5 text-[15px] text-ink placeholder:text-ink-muted outline-none"
            />
          </div>
        </div>
      </div>

      <div className="pt-4">
        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Continue
        </Button>
      </div>
    </form>
  );
}
