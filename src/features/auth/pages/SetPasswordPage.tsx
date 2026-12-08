import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { FormInput } from '../../../components/ui/FormInput';
import { FormAlert } from '../../../components/ui/FormAlert';
import { Button } from '../../../components/ui/Button';
import { PasswordRules } from '../components/PasswordRules';
import { useSetPasswordMutation } from '../api/auth.queries';
import { tokenStorage } from '../../../lib/token-storage';

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const setPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        passwordRegex,
        'Password must include uppercase, lowercase, number, and special character',
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SetPasswordValues = z.infer<typeof setPasswordSchema>;

interface LocationState {
  email?: string;
  firstName?: string;
  setupToken?: string;
}

export function SetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setPassword = useSetPasswordMutation();
  const state = (location.state as LocationState | null) ?? {};

  const setupToken = state.setupToken ?? tokenStorage.getSetupToken() ?? '';
  const pending = tokenStorage.getPendingSignup();
  const firstName = state.firstName ?? pending?.firstName ?? '';

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SetPasswordValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const passwordValue = useWatch({ control, name: 'password' });

  if (!setupToken) {
    return (
      <AuthLayout>
        <div className="flex flex-col items-center text-center space-y-4">
          <PaySplitLogo variant="dark" />
          <h1 id="auth-dialog-title" className="text-xl font-semibold text-ink">
            Setup session expired
          </h1>
          <p className="text-sm text-ink-muted">
            Please verify your email again to set your account password.
          </p>
          <Link to="/signup" className="w-full">
            <Button fullWidth>Start over</Button>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  const onSubmit = (values: SetPasswordValues) => {
    setPassword.mutate(
      { dto: values, setupToken },
      {
        onSuccess: (session) =>
          navigate('/welcome', {
            replace: true,
            state: { firstName: session.user.firstName || firstName },
          }),
      },
    );
  };

  return (
    <AuthLayout onClose={() => navigate('/verify-email')}>
      <div className="flex flex-col items-center text-center">
        <PaySplitLogo variant="dark" />
        <h1 id="auth-dialog-title" className="mt-4 text-2xl font-semibold tracking-tight text-ink">
          Set your password
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Create a strong password to secure your PaySplit account
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <FormAlert error={setPassword.error} fallback="Unable to set password. Please try again." />

        <FormInput
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a password"
          error={errors.password?.message}
          {...register('password')}
        />

        <PasswordRules password={passwordValue} />

        <FormInput
          label="Confirm Password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <div className="border-t border-border-subtle pt-4">
          <Button type="submit" fullWidth isLoading={setPassword.isPending}>
            Confirm
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
