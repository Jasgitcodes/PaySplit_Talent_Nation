import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Globe } from 'lucide-react';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { ThemeToggleButton } from '../../../components/ui/ThemeToggle';
import { FormInput } from '../../../components/ui/FormInput';
import { FormAlert } from '../../../components/ui/FormAlert';
import { Button } from '../../../components/ui/Button';
import { useAdminLoginMutation } from '../api/auth.queries';

const adminLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email'),
  password: z.string().min(1, 'Password is required'),
});

type AdminLoginValues = z.infer<typeof adminLoginSchema>;

export function AdminLoginPage() {
  const navigate = useNavigate();
  const adminLogin = useAdminLoginMutation();
  const [rememberMe, setRememberMe] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = (values: AdminLoginValues) => {
    adminLogin.mutate(values, {
      onSuccess: () => navigate('/admin', { replace: true }),
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <header className="border-b border-border-subtle bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-8">
          <Link to="/admin/login" aria-label="PaySplit Admin" className="flex items-center gap-2.5 rounded-lg">
            <PaySplitLogo showWordmark />
          </Link>
          <ThemeToggleButton />
        </div>
      </header>

      <main id="main-content" className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-[440px]">
          <div className="text-center">
            <h1 id="auth-dialog-title" className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
              Welcome back!
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              Please enter your details, to log in to your account
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
            <FormAlert error={adminLogin.error} fallback="Invalid administrator credentials." />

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
              placeholder="•••••••"
              error={errors.password?.message}
              {...register('password')}
            />

            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2 text-ink">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
                />
                <span>Remember for 30 days</span>
              </label>
              <Link to="/forgot-password" className="font-medium text-brand hover:underline">
                Forgot password
              </Link>
            </div>

            <div className="border-t border-border-subtle pt-5">
              <Button type="submit" fullWidth isLoading={adminLogin.isPending}>
                Confirm
              </Button>
            </div>
          </form>
        </div>
      </main>

      <footer className="border-t border-border-subtle bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-ink-muted sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-medium text-ink">Paysplit 2026</span>
            <Link to="/terms" className="underline hover:text-ink">
              Terms of Use
            </Link>
            <Link to="/privacy" className="underline hover:text-ink">
              Privacy Policy
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-ink">English</span>
            <span className="underline">United States</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
