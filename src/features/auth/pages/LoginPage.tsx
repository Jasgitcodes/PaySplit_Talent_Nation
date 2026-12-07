import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { FormInput } from '../../../components/ui/FormInput';
import { Button } from '../../../components/ui/Button';
import { authApi } from '../api/auth.api';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../../../lib/api-client';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const session = await authApi.login({
        email: values.email,
        password: values.password,
        rememberMe: Boolean(values.rememberMe),
      });
      setSession(session, Boolean(values.rememberMe));
      navigate('/app', { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Invalid email or password.'));
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center text-center">
        <PaySplitLogo variant="dark" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#101828]">
          Welcome back!
        </h1>
        <p className="mt-1.5 text-sm text-[#667085]">
          Please enter your details, to log in to your account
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
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          error={errors.email?.message}
          {...register('email')}
        />

        <FormInput
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex items-center justify-between pt-0.5">
          <label className="inline-flex items-center gap-2 text-sm text-[#344054] cursor-pointer select-none">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-[#D0D5DD] text-[#26A4FF] focus:ring-[#26A4FF]"
              {...register('rememberMe')}
            />
            <span>Remember for 30 days</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-sm font-medium text-[#26A4FF] hover:text-[#1693EE]"
          >
            Forgot password
          </Link>
        </div>

        <div className="border-t border-[#EAECF0] pt-4 space-y-4">
          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Confirm
          </Button>

          <p className="text-center text-sm text-[#667085]">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-[#26A4FF] underline underline-offset-4 hover:text-[#1693EE]"
            >
              Create One
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
