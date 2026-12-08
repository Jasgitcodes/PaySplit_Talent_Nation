import { useEffect, useState, type BaseSyntheticEvent } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { FormAlert } from '../../../components/ui/FormAlert';
import { FormInput } from '../../../components/ui/FormInput';
import { FormSelect } from '../../../components/ui/FormSelect';
import { MoneyInput } from '../../../components/ui/MoneyInput';
import { isApiError } from '../../../lib/api-error';
import { formatNairaInput, koboToNaira, nairaToKobo, parseNaira } from '../../../lib/money';
import { useCategoriesQuery } from '../../reference/api/reference.queries';
import { Modal } from '../../destinations/components/Modal';
import { useCreateWalletMutation, useUpdateWalletMutation } from '../api/wallets.queries';
import type { WalletView } from '../api/wallets.normalize';
import { ACCENT_COLORS, ACCENT_COLOR_HEX, type AccentColor, type Wallet } from '../types/wallet.types';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ACCENT_OPTIONS = ACCENT_COLORS.map((color) => ({ value: color, label: capitalize(color) }));

const walletSchema = z
  .object({
    name: z.string().trim().min(1, 'Wallet name is required').max(60, 'Keep it under 60 characters'),
    categoryId: z.string().min(1, 'Choose a category'),
    accentColor: z.enum(ACCENT_COLORS),
    targetAmount: z.string(),
    noTarget: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (!v.noTarget && !((parseNaira(v.targetAmount) ?? 0) > 0)) {
      ctx.addIssue({ code: 'custom', path: ['targetAmount'], message: 'Enter a target or tick "No Targeted Amount"' });
    }
  });

type WalletFormValues = z.infer<typeof walletSchema>;

interface WalletFormModalProps {
  /** Present = "Edit Wallet"; absent = "Create New Wallet". */
  wallet?: WalletView;
  onClose: () => void;
  /** After create. `createRule` = the user pressed "Create Rule" rather than "Save". */
  onCreated?: (wallet: Wallet, options: { createRule: boolean }) => void;
  /** Edit mode only: shows "Delete wallet" in the footer. */
  onRequestDelete?: () => void;
}

export function WalletFormModal({ wallet, onClose, onCreated, onRequestDelete }: WalletFormModalProps) {
  const isEdit = Boolean(wallet);
  const categoriesQuery = useCategoriesQuery();
  const createWallet = useCreateWalletMutation();
  const updateWallet = useUpdateWalletMutation();
  const mutation = isEdit ? updateWallet : createWallet;
  const categories = categoriesQuery.data ?? [];
  const [submitIntent, setSubmitIntent] = useState<'save' | 'rule'>('save');

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<WalletFormValues>({
    resolver: zodResolver(walletSchema),
    defaultValues: {
      name: wallet?.name ?? '',
      categoryId: wallet?.categoryId ?? '',
      accentColor: wallet?.accentColor ?? 'green',
      targetAmount: wallet?.targetAmount ? formatNairaInput(String(koboToNaira(wallet.targetAmount))) : '',
      noTarget: wallet ? wallet.targetAmount === null : false,
    },
  });

  const [accentColor, noTarget] = useWatch({ control, name: ['accentColor', 'noTarget'] });

  // New wallets default to the first category (Emergency) once categories load.
  const firstCategoryId = categories[0]?.id;
  useEffect(() => {
    if (firstCategoryId && !getValues('categoryId')) setValue('categoryId', firstCategoryId);
  }, [firstCategoryId, getValues, setValue]);

  useEffect(() => {
    if (noTarget) clearErrors('targetAmount');
  }, [noTarget, clearErrors]);

  const onSubmit = (values: WalletFormValues, event?: BaseSyntheticEvent) => {
    // Which footer button submitted: "Create Rule" continues to the split-rule form.
    const submitter = (event?.nativeEvent as SubmitEvent | undefined)?.submitter;
    const createRule = submitter?.getAttribute('data-intent') === 'rule';
    const dto = {
      name: values.name,
      categoryId: values.categoryId,
      accentColor: values.accentColor as AccentColor,
      targetAmount: values.noTarget ? null : nairaToKobo(parseNaira(values.targetAmount) ?? 0),
    };
    const onError = (error: unknown) => {
      if (isApiError(error) && error.code === 'WALLET_NAME_TAKEN') {
        setError('name', { message: 'You already have a wallet with this name' });
      }
    };

    if (wallet) {
      updateWallet.mutate({ id: wallet.id, ...dto }, { onSuccess: onClose, onError });
      return;
    }
    createWallet.mutate(dto, {
      onSuccess: (created) => onCreated?.(created, { createRule }),
      onError,
    });
  };


  const nameTaken = isApiError(mutation.error) && mutation.error.code === 'WALLET_NAME_TAKEN';

  return (
    <Modal
      title={isEdit ? 'Edit Wallet' : 'Create New Wallet'}
      onClose={onClose}
      isBusy={mutation.isPending}
      footer={
        isEdit ? (
          <>
            {onRequestDelete && (
              <Button
                type="button"
                variant="secondary"
                fullWidth
                onClick={onRequestDelete}
                disabled={mutation.isPending}
                className="text-danger hover:bg-danger-soft"
              >
                Delete Wallet
              </Button>
            )}
            <Button type="submit" form="wallet-form" fullWidth isLoading={mutation.isPending}>
              Save Changes
            </Button>
          </>
        ) : (
          <>
            <Button
              type="submit"
              form="wallet-form"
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
              form="wallet-form"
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
      <form id="wallet-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {!nameTaken && (
          <FormAlert
            error={mutation.error ?? categoriesQuery.error}
            fallback={isEdit ? 'Unable to update the wallet.' : 'Unable to create the wallet.'}
          />
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormInput
            label="Wallet Name *"
            placeholder="e.g Children school fees"
            maxLength={60}
            autoFocus
            error={errors.name?.message}
            {...register('name')}
          />
          <FormSelect
            label="Select Category"
            placeholder={categoriesQuery.isPending ? 'Loading…' : 'Select category'}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            error={errors.categoryId?.message}
            {...register('categoryId')}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-2.5">
            <Controller
              control={control}
              name="targetAmount"
              render={({ field }) => (
                <MoneyInput
                  label="Budget Target Amount (₦)"
                  placeholder="e.g ₦1,500,000"
                  disabled={noTarget}
                  error={errors.targetAmount?.message}
                  {...field}
                />
              )}
            />
            <label className="inline-flex cursor-pointer select-none items-center gap-2.5 text-[15px] text-ink-label">
              <input
                type="checkbox"
                className="h-4.5 w-4.5 rounded border-border accent-brand"
                {...register('noTarget')}
              />
              No Targeted Amount
            </label>
          </div>
          <FormSelect
            label="Accent Color"
            options={ACCENT_OPTIONS}
            leading={
              <span
                className="block h-7 w-7 rounded-full"
                style={{ backgroundColor: ACCENT_COLOR_HEX[accentColor as AccentColor] }}
              />
            }
            {...register('accentColor')}
          />
        </div>
      </form>
    </Modal>
  );
}
