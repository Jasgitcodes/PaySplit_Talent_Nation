import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { FormInput } from '../../../components/ui/FormInput';
import { Button } from '../../../components/ui/Button';
import { PasswordRules } from '../components/PasswordRules';
import { authApi } from '../api/auth.api';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage, tokenStorage } from '../../../lib/api-client';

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
  const { setSession, refreshMe } = useAuth();
  const state = (location.state as LocationState | null) ?? {};

  const setupToken = state.setupToken ?? tokenStorage.getSetupToken() ?? '';
  const pending = tokenStorage.getPendingSignup();
  const firstName = state.firstName ?? pending?.firstName ?? '';

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SetPasswordValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const passwordValue = watch('password');

  if (!setupToken) {
    return (
      <AuthLayout>
        <div className="flex flex-col items-center text-center space-y-4">
          <PaySplitLogo variant="dark" />
          <h1 className="text-xl font-semibold text-[#101828]">
            Setup session expired
          </h1>
          <p className="text-sm text-[#667085]">
            Please verify your email again to set your account password.
          </p>
          <Link to="/signup" className="w-full">
            <Button fullWidth>Start over</Button>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  const onSubmit = async (values: SetPasswordValues) => {
    setServerError(null);
    try {
      const session = await authApi.setPassword(values, setupToken);
      tokenStorage.clearSetupToken();
      tokenStorage.clearPendingSignup();
      if (session.accessToken) {
        tokenStorage.setAccessToken(session.accessToken, true);
      }
      if (session.user) {
        setSession(session, true);
      } else {
        await refreshMe();
      }
      navigate('/welcome', {
        replace: true,
        state: { firstName: session.user?.firstName ?? firstName },
      });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to set password. Please try again.'));
    }
  };

  return (
    <AuthLayout onClose={() => navigate('/verify-email')}>
      <div className="flex flex-col items-center text-center">
        <PaySplitLogo variant="dark" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#101828]">
          Set your password
        </h1>
        <p className="mt-1.5 text-sm text-[#667085]">
          Create a strong password to secure your PaySplit account
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]"
          >
            {serverError}
          </div>
        )}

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

        <div className="border-t border-[#EAECF0] pt-4">
          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Confirm
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
