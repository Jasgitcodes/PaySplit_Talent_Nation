import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { FormAlert } from '../../../components/ui/FormAlert';
import { FormInput } from '../../../components/ui/FormInput';
import { FormSelect } from '../../../components/ui/FormSelect';
import { MoneyInput } from '../../../components/ui/MoneyInput';
import { nairaToKobo, parseNaira } from '../../../lib/money';
import { useCategoriesQuery } from '../../reference/api/reference.queries';
import { useCreateWalletMutation, useWalletsQuery } from '../../wallets/api/wallets.queries';
import { ACCENT_COLORS, ACCENT_COLOR_HEX, type AccentColor, type Wallet } from '../../wallets/types/wallet.types';
import { StepFooter, StepHeading } from './StepFooter';

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ACCENT_OPTIONS = ACCENT_COLORS.map((color) => ({ value: color, label: capitalize(color) }));

/** An empty name is allowed here; onSubmit decides whether that means "skip" or "required". */
const walletSchema = z
  .object({
    name: z.string().trim().max(60, 'Keep it under 60 characters'),
    categoryId: z.string(),
    accentColor: z.enum(ACCENT_COLORS),
    targetAmount: z.string(),
    noTarget: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (!v.name) return;
    if (!v.categoryId) ctx.addIssue({ code: 'custom', path: ['categoryId'], message: 'Choose a category' });
    if (!v.noTarget && !((parseNaira(v.targetAmount) ?? 0) > 0)) {
      ctx.addIssue({ code: 'custom', path: ['targetAmount'], message: 'Enter a target or tick "No Targeted Amount"' });
    }
  });

type WalletFormValues = z.infer<typeof walletSchema>;

interface WalletStepProps {
  onBack: () => void;
  onNext: (createdWallet?: Wallet) => void;
}

export function WalletStep({ onBack, onNext }: WalletStepProps) {
  const categoriesQuery = useCategoriesQuery();
  const walletsQuery = useWalletsQuery();
  const createWallet = useCreateWalletMutation();
  const existingWallets = walletsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  const {
    register,
    control,
    handleSubmit,
    setError,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<WalletFormValues>({
    resolver: zodResolver(walletSchema),
    defaultValues: { name: '', categoryId: '', accentColor: 'green', targetAmount: '', noTarget: false },
  });

  const [accentColor, noTarget] = useWatch({ control, name: ['accentColor', 'noTarget'] });

  // Preselect the first category (Emergency) once categories arrive.
  const firstCategoryId = categories[0]?.id;
  useEffect(() => {
    if (firstCategoryId && !getValues('categoryId')) setValue('categoryId', firstCategoryId);
  }, [firstCategoryId, getValues, setValue]);

  const onSubmit = (values: WalletFormValues) => {
    // Already has a wallet and left the form empty: move on instead of creating a duplicate.
    if (!values.name) {
      if (existingWallets.length > 0) return onNext();
      return setError('name', { message: 'Wallet name is required' });
    }
    createWallet.mutate(
      {
        name: values.name,
        categoryId: values.categoryId,
        accentColor: values.accentColor as AccentColor,
        targetAmount: values.noTarget ? null : nairaToKobo(parseNaira(values.targetAmount) ?? 0),
      },
      { onSuccess: (wallet) => onNext(wallet) },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <StepHeading>Create First Wallet</StepHeading>
      <div className="space-y-4">
        <FormAlert error={createWallet.error ?? categoriesQuery.error} fallback="Unable to create the wallet." />
        {existingWallets.length > 0 && (
          <p className="rounded-xl bg-brand-tint px-3.5 py-2.5 text-sm text-[#026AA2] dark:text-brand-light">
            You already have {existingWallets.length} wallet{existingWallets.length > 1 ? 's' : ''}. Add another, or
            leave the name empty and press Next.
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            label="Wallet Name *"
            placeholder="e.g Children school fees"
            maxLength={60}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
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
            <label className="inline-flex cursor-pointer select-none items-center gap-2 text-sm text-ink-label">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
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
                className="block h-6 w-6 rounded-full"
                style={{ backgroundColor: ACCENT_COLOR_HEX[accentColor as AccentColor] }}
              />
            }
            {...register('accentColor')}
          />
        </div>
      </div>

      <StepFooter>
        <Button type="button" variant="secondary" fullWidth onClick={onBack} disabled={createWallet.isPending}>
          Go Back
        </Button>
        <Button type="submit" fullWidth isLoading={createWallet.isPending}>
          Next
        </Button>
      </StepFooter>
    </form>
  );
}
