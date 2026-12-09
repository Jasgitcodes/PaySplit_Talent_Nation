import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { cn } from '../../../lib/utils';
import { getErrorMessage } from '../../../lib/api-error';

interface IdentityVerificationStepProps {
  countryCode: string;
  onSubmitNigeria: (values: { method: 'bvn' | 'nin'; idNumber: string }) => void;
  onSubmitInternational: (values: {
    documentType: 'passport' | 'drivers_license';
    front: File;
    back?: File;
  }) => void;
  isSubmitting: boolean;
  submitError: unknown;
}

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg'];

export function IdentityVerificationStep({
  countryCode,
  onSubmitNigeria,
  onSubmitInternational,
  isSubmitting,
  submitError,
}: IdentityVerificationStepProps) {
  const [region, setRegion] = useState<'nigeria' | 'international'>(
    countryCode === 'NG' ? 'nigeria' : 'international',
  );
  const [nigeriaMethod, setNigeriaMethod] = useState<'bvn' | 'nin'>('bvn');
  const [idNumber, setIdNumber] = useState('');

  const [docType, setDocType] = useState<'passport' | 'drivers_license'>('passport');
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);

  const [validationError, setError] = useState<string | null>(null);
  const error =
    validationError ?? (submitError ? getErrorMessage(submitError, 'Unable to verify identity.') : null);
  const frontInputRef = useRef<HTMLInputElement | null>(null);
  const backInputRef = useRef<HTMLInputElement | null>(null);

  const validateAndSetFile = (file: File | undefined, target: 'front' | 'back') => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please upload a PNG or JPG image.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('File size must be 2MB or smaller.');
      return;
    }
    setError(null);
    if (target === 'front') setFrontFile(file);
    else setBackFile(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, target: 'front' | 'back') => {
    validateAndSetFile(e.target.files?.[0], target);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, target: 'front' | 'back') => {
    e.preventDefault();
    validateAndSetFile(e.dataTransfer.files?.[0], target);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (region === 'nigeria') {
      const digits = idNumber.replace(/\D/g, '');
      if (digits.length !== 11) {
        setError(`Please enter a valid 11-digit ${nigeriaMethod.toUpperCase()}.`);
        return;
      }
      onSubmitNigeria({ method: nigeriaMethod, idNumber: digits });
      return;
    }

    if (!frontFile) {
      setError('Please upload the front of your identification document.');
      return;
    }

    onSubmitInternational({
      documentType: docType,
      front: frontFile,
      back: docType === 'drivers_license' ? backFile ?? undefined : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink">
          Select Verification Region
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Provide government identification credentials corresponding to your country.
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

      {/* Region Radio Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setRegion('nigeria');
            setError(null);
          }}
          className={cn(
            'flex items-start justify-between rounded-xl border p-3.5 text-left transition-colors',
            region === 'nigeria'
              ? 'border-ink bg-surface ring-1 ring-ink'
              : 'border-border-subtle bg-surface hover:border-border',
          )}
        >
          <div>
            <p className="text-sm font-medium text-ink">Nigeria Identity</p>
            <p className="mt-0.5 text-xs text-ink-muted">BVN + NIN</p>
          </div>
          <span
            className={cn(
              'mt-0.5 flex h-4 w-4 items-center justify-center rounded-full border',
              region === 'nigeria' ? 'border-ink' : 'border-border',
            )}
          >
            {region === 'nigeria' && <span className="h-2 w-2 rounded-full bg-ink" />}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setRegion('international');
            setError(null);
          }}
          className={cn(
            'flex items-start justify-between rounded-xl border p-3.5 text-left transition-colors',
            region === 'international'
              ? 'border-ink bg-surface ring-1 ring-ink'
              : 'border-border-subtle bg-surface hover:border-border',
          )}
        >
          <div>
            <p className="text-sm font-medium text-ink">International ID</p>
            <p className="mt-0.5 text-xs text-ink-muted">Passport / Driver&apos;s License</p>
          </div>
          <span
            className={cn(
              'mt-0.5 flex h-4 w-4 items-center justify-center rounded-full border',
              region === 'international' ? 'border-ink' : 'border-border',
            )}
          >
            {region === 'international' && <span className="h-2 w-2 rounded-full bg-ink" />}
          </span>
        </button>
      </div>

      {/* Nigeria Path */}
      {region === 'nigeria' ? (
        <div className="space-y-3.5">
          <p className="text-sm font-medium text-ink-label">
            Select Identity Verification Method <span className="text-danger">*</span>
          </p>

          <div className="inline-flex rounded-xl bg-surface-muted p-1">
            <button
              type="button"
              onClick={() => {
                setNigeriaMethod('bvn');
                setError(null);
              }}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs font-semibold transition-all',
                nigeriaMethod === 'bvn'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              Bank Verification Number (BVN)
            </button>
            <button
              type="button"
              onClick={() => {
                setNigeriaMethod('nin');
                setError(null);
              }}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs font-semibold transition-all',
                nigeriaMethod === 'nin'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              National ID (NIN)
            </button>
          </div>

          <input
            type="text"
            inputMode="numeric"
            maxLength={11}
            placeholder={nigeriaMethod === 'bvn' ? 'e.g., 22234918239' : 'Enter 11-digit NIN'}
            value={idNumber}
            onChange={(e) => setIdNumber(e.target.value.replace(/\D/g, '').slice(0, 11))}
            className="h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-[15px] text-ink placeholder:text-ink-muted outline-none focus:border-brand focus:ring-3 focus:ring-brand/15"
          />

          <p className="text-xs leading-relaxed text-ink-muted">
            {nigeriaMethod === 'bvn'
              ? 'Dial *565*0# on your registered mobile number to check BVN. '
              : 'Dial *346# on your registered mobile number to check NIN. '}
            Your identifier is strictly encrypted and transmitted via secure TLS to the approved
            verification provider. It is never logged in plaintext.
          </p>

          <div className="pt-2">
            <Button type="submit" fullWidth isLoading={isSubmitting}>
              {nigeriaMethod === 'bvn' ? 'Verify BVN' : 'Verify NIN'}
            </Button>
          </div>
        </div>
      ) : (
        /* International Path */
        <div className="space-y-4">
          <p className="text-sm font-medium text-ink-label">
            Select Identity Verification Method <span className="text-danger">*</span>
          </p>

          <div className="inline-flex rounded-xl bg-surface-muted p-1">
            <button
              type="button"
              onClick={() => {
                setDocType('passport');
                setBackFile(null);
                setError(null);
              }}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs font-semibold transition-all',
                docType === 'passport'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              Passport
            </button>
            <button
              type="button"
              onClick={() => {
                setDocType('drivers_license');
                setError(null);
              }}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs font-semibold transition-all',
                docType === 'drivers_license'
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              Driver&apos;s License
            </button>
          </div>

          {/* Front Upload Dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, 'front')}
            onClick={() => frontInputRef.current?.click()}
            className="cursor-pointer rounded-xl border border-dashed border-border bg-surface p-6 text-center hover:border-brand hover:bg-brand-tint transition-colors"
          >
            <input
              ref={frontInputRef}
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              onChange={(e) => handleFileChange(e, 'front')}
            />
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            {frontFile ? (
              <p className="mt-2.5 text-sm font-medium text-ink">
                {frontFile.name}{' '}
                <span className="text-xs text-success">
                  ({(frontFile.size / 1024).toFixed(0)} KB)
                </span>
              </p>
            ) : (
              <>
                <p className="mt-2.5 text-sm text-ink-secondary">
                  <span className="font-semibold text-ink">Click to upload</span> or drag and drop
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {docType === 'drivers_license' ? 'Front of license — ' : ''}PNG, JPG (up to 2MB)
                </p>
              </>
            )}
          </div>

          {/* Optional Back Upload for Driver's License */}
          {docType === 'drivers_license' && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, 'back')}
              onClick={() => backInputRef.current?.click()}
              className="cursor-pointer rounded-xl border border-dashed border-border bg-surface p-4 text-center hover:border-brand hover:bg-brand-tint transition-colors"
            >
              <input
                ref={backInputRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => handleFileChange(e, 'back')}
              />
              {backFile ? (
                <p className="text-sm font-medium text-ink">
                  Back: {backFile.name}{' '}
                  <span className="text-xs text-success">
                    ({(backFile.size / 1024).toFixed(0)} KB)
                  </span>
                </p>
              ) : (
                <p className="text-xs text-ink-muted">
                  <span className="font-semibold text-ink-label">Optional:</span> Upload back of
                  Driver&apos;s License (PNG, JPG up to 2MB)
                </p>
              )}
            </div>
          )}

          <div className="pt-2">
            <Button type="submit" fullWidth isLoading={isSubmitting}>
              Submit for verification
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
