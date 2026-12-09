import { useEffect, useState, type BaseSyntheticEvent } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { FormAlert } from '../../../components/ui/FormAlert';
import { FormInput } from '../../../components/ui/FormInput';
import { FormSelect } from '../../../components/ui/FormSelect';
import { getErrorMessage, isApiError } from '../../../lib/api-error';
import { cn } from '../../../lib/utils';
import { useBanksQuery, useCategoriesQuery } from '../../reference/api/reference.queries';
import { Modal } from '../../destinations/components/Modal';
import {
  isValidNuban,
  useCreateBeneficiaryMutation,
  useResolveAccountQuery,
  useUpdateBeneficiaryMutation,
} from '../api/beneficiaries.queries';
import type { BeneficiaryView } from '../api/beneficiaries.normalize';
import type { Beneficiary } from '../types/beneficiary.types';

const schema = z.object({
  bankCode: z.string(),
  accountNumber: z.string(),
  categoryId: z.string().min(1, 'Choose a category'),
  narration: z.string().trim().max(100, 'Keep it under 100 characters'),
  status: z.enum(['active', 'paused']),
});

type FormValues = z.infer<typeof schema>;

interface BeneficiaryFormModalProps {
  /** Present = edit (category, narration, pause/resume); absent = "Add Recipient/Beneficiary". */
  beneficiary?: BeneficiaryView;
  onClose: () => void;
  /** After create. `createRule` = the user pressed "Create Rule" rather than "Save". */
  onCreated?: (beneficiary: Beneficiary, options: { createRule: boolean }) => void;
}

export function BeneficiaryFormModal({ beneficiary, onClose, onCreated }: BeneficiaryFormModalProps) {
  const isEdit = Boolean(beneficiary);
  const banksQuery = useBanksQuery();
  const categoriesQuery = useCategoriesQuery();
  const createBeneficiary = useCreateBeneficiaryMutation();
  const updateBeneficiary = useUpdateBeneficiaryMutation();
  const mutation = isEdit ? updateBeneficiary : createBeneficiary;
  const categories = categoriesQuery.data ?? [];
  const [submitIntent, setSubmitIntent] = useState<'save' | 'rule'>('save');

  const {
    register,
    control,
    handleSubmit,
    setError,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      bankCode: beneficiary?.bankCode ?? '',
      accountNumber: '',
      categoryId: beneficiary?.categoryId ?? '',
      narration: beneficiary?.narration ?? '',
      status: beneficiary?.status === 'paused' ? 'paused' : 'active',
    },
  });

  const [bankCode, accountNumber, status] = useWatch({ control, name: ['bankCode', 'accountNumber', 'status'] });
  const resolveQuery = useResolveAccountQuery(isEdit ? '' : bankCode, isEdit ? '' : accountNumber);
  const isLookupReady = !isEdit && Boolean(bankCode) && isValidNuban(accountNumber);

  const firstCategoryId = categories[0]?.id;
  useEffect(() => {
    if (firstCategoryId && !getValues('categoryId')) setValue('categoryId', firstCategoryId);
  }, [firstCategoryId, getValues, setValue]);

  const onSubmit = (values: FormValues, event?: BaseSyntheticEvent) => {
    // Which footer button submitted: "Create Rule" continues to the split-rule form.
    const submitter = (event?.nativeEvent as SubmitEvent | undefined)?.submitter;
    const createRule = submitter?.getAttribute('data-intent') === 'rule';
    if (beneficiary) {
      updateBeneficiary.mutate(
        {
          id: beneficiary.id,
          categoryId: values.categoryId,
          narration: values.narration || null,
          status: values.status,
        },
        { onSuccess: onClose },
      );
      return;
    }

    let invalid = false;
    if (!values.bankCode) {
      setError('bankCode', { message: 'Choose a bank' });
      invalid = true;
    }
    if (!isValidNuban(values.accountNumber)) {
      setError('accountNumber', { message: 'Enter the 10-digit account number' });
      invalid = true;
    } else if (!resolveQuery.isSuccess) {
      setError('accountNumber', { message: 'Wait for the account name to be confirmed' });
      invalid = true;
    }
    if (invalid) return;

    createBeneficiary.mutate(
      {
        bankCode: values.bankCode,
        accountNumber: values.accountNumber,
        categoryId: values.categoryId,
        narration: values.narration || undefined,
      },
      { onSuccess: (created) => onCreated?.(created, { createRule }) },
    );
  };


  const alreadySaved = isApiError(createBeneficiary.error) && createBeneficiary.error.code === 'BENEFICIARY_EXISTS';

  return (
    <Modal
      title={isEdit ? 'Edit Beneficiary' : 'Add Recipient/Beneficiary'}
      onClose={onClose}
      isBusy={mutation.isPending}
      footer={
        isEdit ? (
          <>
            <Button type="button" variant="secondary" fullWidth onClick={onClose} disabled={mutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" form="beneficiary-form" fullWidth isLoading={mutation.isPending}>
              Save Changes
            </Button>
          </>
        ) : (
          <>
            <Button
              type="submit"
              form="beneficiary-form"
              variant="secondary"
              fullWidth
              data-intent="save"
              onClick={() => setSubmitIntent('save')}
              isLoading={mutation.isPending && submitIntent === 'save'}
              disabled={mutation.isPending}
            >
              Save
            </Button>
            <Button
              type="submit"
              form="beneficiary-form"
              fullWidth
              data-intent="rule"
              onClick={() => setSubmitIntent('rule')}
              isLoading={mutation.isPending && submitIntent === 'rule'}
              disabled={mutation.isPending}
            >
              Create Rule
            </Button>
          </>
        )
      }
    >
      <form id="beneficiary-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <FormAlert
          error={mutation.error ?? banksQuery.error}
          fallback={
            alreadySaved
              ? 'This account is already one of your beneficiaries.'
              : isEdit
                ? 'Unable to update the beneficiary.'
                : 'Unable to add the beneficiary.'
          }
        />

        {beneficiary ? (
          <div className="rounded-xl border border-border-subtle bg-surface-subtle px-4 py-3">
            <p className="text-[15px] font-medium text-ink">{beneficiary.accountName}</p>
            <p className="mt-0.5 text-sm text-ink-muted">
              {[beneficiary.bankName, beneficiary.maskedAccountNumber].filter(Boolean).join(' · ')}
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              Bank details can't be changed. To pay a different account, add a new beneficiary.
            </p>
          </div>
        ) : (
          <FormSelect
            label="Bank Name *"
            placeholder={banksQuery.isPending ? 'Loading banks…' : 'e.g Access bank'}
            options={(banksQuery.data ?? []).map((bank) => ({ value: bank.code, label: bank.name }))}
            error={errors.bankCode?.message}
            {...register('bankCode')}
          />
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {!isEdit && (
            <div className="space-y-2">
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
          )}
          <FormSelect
            label="Select Category"
            placeholder={categoriesQuery.isPending ? 'Loading…' : 'Select category'}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            error={errors.categoryId?.message}
            {...register('categoryId')}
          />
          {isEdit && (
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-ink-label">Status</p>
              <div role="radiogroup" aria-label="Status" className="flex h-11 rounded-xl bg-surface-muted p-1">
                {(['active', 'paused'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={status === value}
                    onClick={() => setValue('status', value)}
                    className={cn(
                      'flex-1 rounded-lg text-sm font-medium capitalize transition-colors',
                      status === value ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted hover:text-ink-label',
                    )}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <p className="text-xs text-ink-muted">Paused beneficiaries are skipped when salary is split.</p>
            </div>
          )}
        </div>

        <FormInput
          label="Payment Narration / Reference Note (optional)"
          placeholder="e.g., payment for rent"
          maxLength={100}
          error={errors.narration?.message}
          {...register('narration')}
        />
      </form>
    </Modal>
  );
}

function AccountLookupStatus({ isLoading, accountName, error }: { isLoading: boolean; accountName?: string; error: unknown }) {
  if (isLoading) return <p className="text-sm text-ink-muted">Verifying account…</p>;
  if (error) {
    return <p className="text-sm font-medium text-danger">{getErrorMessage(error, 'We could not find this account.')}</p>;
  }
  if (!accountName) return null;
  return (
    <p className="inline-flex items-center gap-1.5 text-[15px] font-medium text-success">
      {accountName}
      <svg width="20" height="20" viewBox="0 0 24 24" aria-label="Verified">
        <circle cx="12" cy="12" r="10" fill="#039855" />
        <polyline points="7.5 12.5 10.5 15.5 16.5 9" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </p>
  );
}
