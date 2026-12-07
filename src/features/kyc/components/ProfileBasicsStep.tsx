import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import type { KycCountry } from '../types/kyc.types';

interface ProfileBasicsStepProps {
  countries: KycCountry[];
  initialCountryCode?: string;
  initialPhoneNumber?: string;
  onSubmit: (values: { countryCode: string; phoneNumber: string }) => Promise<void>;
}

export function ProfileBasicsStep({
  countries,
  initialCountryCode = 'NG',
  initialPhoneNumber = '',
  onSubmit,
}: ProfileBasicsStepProps) {
  const [countryCode, setCountryCode] = useState(initialCountryCode);
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedCountry =
    countries.find((c) => c.code === countryCode) ??
    countries[0] ?? { code: 'NG', name: 'Nigeria', dialCode: '+234' };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = phoneNumber.trim();
    if (!cleaned || cleaned.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid mobile phone number.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({ countryCode, phoneNumber: cleaned });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile basics.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#101828]">
          Profile Basics
        </h2>
        <p className="mt-1 text-sm text-[#475467]">
          Select your operating region and default currency for salary processing.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]"
        >
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="kyc-country" className="block text-sm font-medium text-[#344054]">
            Country
          </label>
          <div className="relative">
            <select
              id="kyc-country"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="h-11 w-full appearance-none rounded-xl border border-[#D0D5DD] bg-white px-3.5 pr-10 text-[15px] text-[#101828] outline-none focus:border-[#26A4FF] focus:ring-3 focus:ring-[#26A4FF]/15"
            >
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                  {country.currency ? ` (${country.currency})` : ''}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="kyc-phone" className="block text-sm font-medium text-[#344054]">
            Mobile Phone Number
          </label>
          <div className="flex h-11 w-full overflow-hidden rounded-xl border border-[#D0D5DD] bg-white focus-within:border-[#26A4FF] focus-within:ring-3 focus-within:ring-[#26A4FF]/15">
            <div className="flex items-center gap-1 border-r border-[#EAECF0] bg-[#F9FAFB] px-3.5 text-sm font-medium text-[#475467] select-none">
              <span>{selectedCountry.dialCode}</span>
            </div>
            <input
              id="kyc-phone"
              type="tel"
              placeholder="803 456 7890"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="flex-1 bg-transparent px-3.5 text-[15px] text-[#101828] placeholder:text-[#667085] outline-none"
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
