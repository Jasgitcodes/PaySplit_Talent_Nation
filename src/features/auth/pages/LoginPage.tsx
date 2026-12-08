import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { FormInput } from '../../../components/ui/FormInput';
import { FormAlert } from '../../../components/ui/FormAlert';
import { Button } from '../../../components/ui/Button';
import { useLoginMutation } from '../api/auth.queries';
import { AUTH_ERROR_CODES } from '../types/auth.types';
import { isApiError } from '../../../lib/api-error';
import { tokenStorage } from '../../../lib/token-storage';
import type { LoginLocationState } from '../components/RouteGuards';

/** Only same-app paths, so a crafted `from` can't redirect off-site. */
const safeRedirect = (from?: string) => (from?.startsWith('/app') ? from : '/app');

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = safeRedirect((location.state as LoginLocationState | null)?.from);
  const login = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const onSubmit = (values: LoginFormValues) => {
    login.mutate(values, {
      onSuccess: () => navigate(redirectTo, { replace: true }),
      onError: (error) => {
        // Signup was never finished: the backend has just emailed a fresh code.
        if (isApiError(error) && error.code === AUTH_ERROR_CODES.ACCOUNT_SETUP_INCOMPLETE) {
          tokenStorage.setPendingSignup({ email: values.email });
          navigate('/verify-email', { state: { email: values.email } });
        }
      },
    });
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center text-center">
        <PaySplitLogo variant="dark" />
        <h1 id="auth-dialog-title" className="mt-4 text-2xl font-semibold tracking-tight text-ink">
          Welcome back!
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Please enter your details, to log in to your account
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <FormAlert error={login.error} fallback="Invalid email or password." />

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
          <label className="inline-flex items-center gap-2 text-sm text-ink-label cursor-pointer select-none">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
              {...register('rememberMe')}
            />
            <span>Remember for 30 days</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-sm font-medium text-brand hover:text-brand-hover"
          >
            Forgot password
          </Link>
        </div>

        <div className="border-t border-border-subtle pt-4 space-y-4">
          <Button type="submit" fullWidth isLoading={login.isPending}>
            Confirm
          </Button>

          <p className="text-center text-sm text-ink-muted">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-brand underline underline-offset-4 hover:text-brand-hover"
            >
              Create One
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
