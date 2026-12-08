import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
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
    <AuthLayout>
      <div className="flex flex-col items-center text-center">
        <PaySplitLogo variant="dark" />
        <span className="mt-3 inline-flex items-center rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-ink-label">
          Admin Portal
        </span>
        <h1 id="auth-dialog-title" className="mt-2.5 text-2xl font-semibold tracking-tight text-ink">
          Administrator Sign in
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Sign in with your authorized PaySplit admin credentials
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <FormAlert error={adminLogin.error} fallback="Invalid administrator credentials." />

        <FormInput
          label="Admin Email"
          type="email"
          autoComplete="email"
          placeholder="admin@paysplit.com"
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

        <div className="border-t border-border-subtle pt-4">
          <Button type="submit" fullWidth isLoading={adminLogin.isPending}>
            Sign in to Admin
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
