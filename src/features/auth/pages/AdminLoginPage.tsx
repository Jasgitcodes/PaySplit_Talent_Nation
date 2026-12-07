import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { FormInput } from '../../../components/ui/FormInput';
import { Button } from '../../../components/ui/Button';
import { authApi } from '../api/auth.api';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../../../lib/api-client';

const adminLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email'),
  password: z.string().min(1, 'Password is required'),
});

type AdminLoginValues = z.infer<typeof adminLoginSchema>;

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: AdminLoginValues) => {
    setServerError(null);
    try {
      const session = await authApi.adminLogin(values);
      setSession({ ...session, user: { ...session.user, role: session.user?.role ?? 'admin' } }, true);
      navigate('/admin', { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Invalid administrator credentials.'));
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center text-center">
        <PaySplitLogo variant="dark" />
        <span className="mt-3 inline-flex items-center rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-xs font-medium text-[#344054]">
          Admin Portal
        </span>
        <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-[#101828]">
          Administrator Sign in
        </h1>
        <p className="mt-1.5 text-sm text-[#667085]">
          Sign in with your authorized PaySplit admin credentials
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        {serverError && (
          <div role="alert" className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]">
            {serverError}
          </div>
        )}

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

        <div className="border-t border-[#EAECF0] pt-4">
          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Sign in to Admin
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
