import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { FormAlert } from '../../../components/ui/FormAlert';
import { FormInput } from '../../../components/ui/FormInput';
import { FormSelect } from '../../../components/ui/FormSelect';
import { getErrorMessage } from '../../../lib/api-error';
import { useBanksQuery, useCategoriesQuery } from '../../reference/api/reference.queries';
import {
  isValidNuban,
  useBeneficiariesQuery,
  useCreateBeneficiaryMutation,
  useResolveAccountQuery,
} from '../../beneficiaries/api/beneficiaries.queries';
import type { Beneficiary } from '../../beneficiaries/types/beneficiary.types';
import { StepFooter, StepHeading } from './StepFooter';

/** Empty bank + account is allowed here; onSubmit decides whether that means "skip" or "required". */
const recipientSchema = z
  .object({
    bankCode: z.string(),
    accountNumber: z.string(),
    categoryId: z.string(),
    narration: z.string().trim().max(100, 'Keep it under 100 characters'),
  })
  .superRefine((v, ctx) => {
    if (!v.bankCode && !v.accountNumber) return;
    if (!v.bankCode) ctx.addIssue({ code: 'custom', path: ['bankCode'], message: 'Choose a bank' });
    if (!isValidNuban(v.accountNumber)) {
      ctx.addIssue({ code: 'custom', path: ['accountNumber'], message: 'Enter the 10-digit account number' });
    }
    if (!v.categoryId) ctx.addIssue({ code: 'custom', path: ['categoryId'], message: 'Choose a category' });
  });

type RecipientFormValues = z.infer<typeof recipientSchema>;

interface RecipientStepProps {
  onBack: () => void;
  onNext: (createdBeneficiary?: Beneficiary) => void;
}

export function RecipientStep({ onBack, onNext }: RecipientStepProps) {
  const banksQuery = useBanksQuery();
  const categoriesQuery = useCategoriesQuery();
  const beneficiariesQuery = useBeneficiariesQuery();
  const createBeneficiary = useCreateBeneficiaryMutation();
  const existingBeneficiaries = beneficiariesQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  const {
    register,
    control,
    handleSubmit,
    setError,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<RecipientFormValues>({
    resolver: zodResolver(recipientSchema),
    defaultValues: { bankCode: '', accountNumber: '', categoryId: '', narration: '' },
  });

  const [bankCode, accountNumber] = useWatch({ control, name: ['bankCode', 'accountNumber'] });
  const resolveQuery = useResolveAccountQuery(bankCode, accountNumber);
  const isLookupReady = Boolean(bankCode) && isValidNuban(accountNumber);

  const firstCategoryId = categories[0]?.id;
  useEffect(() => {
    if (firstCategoryId && !getValues('categoryId')) setValue('categoryId', firstCategoryId);
  }, [firstCategoryId, getValues, setValue]);

  const onSubmit = (values: RecipientFormValues) => {
    // Already has a recipient and left the form empty: move on instead of creating a duplicate.
    if (!values.bankCode && !values.accountNumber) {
      if (existingBeneficiaries.length > 0) return onNext();
      return setError('bankCode', { message: 'Choose a bank' });
    }
    if (!resolveQuery.isSuccess) {
      return setError('accountNumber', { message: 'Wait for the account name to be confirmed' });
    }
    createBeneficiary.mutate(
      {
        bankCode: values.bankCode,
        accountNumber: values.accountNumber,
        categoryId: values.categoryId,
        narration: values.narration || undefined,
      },
      { onSuccess: (beneficiary) => onNext(beneficiary) },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <StepHeading>Create First Recipient/Beneficiary</StepHeading>
      <FormAlert
        className="mb-4"
        error={createBeneficiary.error ?? banksQuery.error}
        fallback="Unable to add the beneficiary."
      />
      {existingBeneficiaries.length > 0 && (
        <p className="mb-4 rounded-xl bg-brand-tint px-3.5 py-2.5 text-sm text-[#026AA2] dark:text-brand-light">
          You already have {existingBeneficiaries.length} recipient{existingBeneficiaries.length > 1 ? 's' : ''}. Add
          another, or leave the bank empty and continue.
        </p>
      )}

      <div className="space-y-4 rounded-2xl border border-border-subtle p-4 sm:p-5">
        <FormSelect
          label="Bank Name *"
          placeholder={banksQuery.isPending ? 'Loading banks…' : 'e.g Access bank'}
          options={(banksQuery.data ?? []).map((bank) => ({ value: bank.code, label: bank.name }))}
          error={errors.bankCode?.message}
          {...register('bankCode')}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Controller
              control={control}
              name="accountNumber"
              render={({ field }) => (
                <FormInput
                  label="Account Number (10 Digits)"
                  placeholder="e.g 1234567898"
                  inputMode="numeric"
                  autoComplete="off"
                  error={errors.accountNumber?.message}
                  {...field}
                  // Strip spaces/dashes before limiting to 10, so pasted "0123-456-789" keeps every digit.
                  onChange={(e) => field.onChange(e.target.value.replace(/\D/g, '').slice(0, 10))}
                />
              )}
            />
            {isLookupReady && !errors.accountNumber && (
              <AccountLookupStatus
                isLoading={resolveQuery.isFetching}
                accountName={resolveQuery.data?.accountName}
                error={resolveQuery.error}
              />
            )}
          </div>
          <FormSelect
            label="Select Category"
            placeholder={categoriesQuery.isPending ? 'Loading…' : 'Select category'}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            error={errors.categoryId?.message}
            {...register('categoryId')}
          />
        </div>

        <FormInput
          label="Payment Narration / Reference Note (optional)"
          placeholder="e.g., payment for rent"
          maxLength={100}
          error={errors.narration?.message}
          {...register('narration')}
        />
      </div>

      <StepFooter>
        <Button type="button" variant="secondary" fullWidth onClick={onBack} disabled={createBeneficiary.isPending}>
          Go Back
        </Button>
        <Button type="submit" fullWidth isLoading={createBeneficiary.isPending}>
          Create Split Rule
        </Button>
      </StepFooter>
    </form>
  );
}

function AccountLookupStatus({
  isLoading,
  accountName,
  error,
}: {
  isLoading: boolean;
  accountName?: string;
  error: unknown;
}) {
  if (isLoading) return <p className="text-sm text-ink-muted">Verifying account…</p>;
  if (error) {
    return (
      <p className="text-sm font-medium text-danger">
        {getErrorMessage(error, 'We could not find this account.')}
      </p>
    );
  }
  if (!accountName) return null;
  return (
    <p className="inline-flex items-center gap-1.5 text-sm font-medium text-success" data-testid="resolved-account-name">
      {accountName}
      <svg width="18" height="18" viewBox="0 0 24 24" aria-label="Verified">
        <circle cx="12" cy="12" r="10" fill="#039855" />
        <polyline points="7.5 12.5 10.5 15.5 16.5 9" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </p>
  );
}
