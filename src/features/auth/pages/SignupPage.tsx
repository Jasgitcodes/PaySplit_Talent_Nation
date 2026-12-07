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
import { getApiErrorMessage, tokenStorage } from '../../../lib/api-client';

const signupSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string().trim().min(1, 'Last name is required'),
  email: z.string().trim().email('Please enter a valid email address'),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export function SignupPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
    },
  });

  const onSubmit = async (values: SignupFormValues) => {
    setServerError(null);
    try {
      await authApi.signup(values);
      tokenStorage.setPendingSignup({ email: values.email, firstName: values.firstName });
      navigate('/verify-email', {
        state: { email: values.email, firstName: values.firstName },
      });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to create account.'));
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center text-center">
        <PaySplitLogo variant="dark" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#101828]">
          Create an account
        </h1>
        <p className="mt-1.5 text-sm text-[#667085]">
          Enter your email to create account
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormInput
            label="First Name"
            autoComplete="given-name"
            placeholder="Enter first name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />

          <FormInput
            label="Last Name"
            autoComplete="family-name"
            placeholder="Enter last name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <FormInput
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email address"
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="border-t border-[#EAECF0] pt-4 space-y-4">
          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Confirm
          </Button>

          <p className="text-center text-sm text-[#667085]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#26A4FF] underline underline-offset-4 hover:text-[#1693EE]"
            >
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
