import { useEffect, useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { FormInput } from '../../../components/ui/FormInput';
import { OtpInput } from '../../../components/ui/OtpInput';
import { Button } from '../../../components/ui/Button';
import { PasswordRules } from '../components/PasswordRules';
import { authApi } from '../api/auth.api';
import { getApiErrorMessage } from '../../../lib/api-client';

type Step = 'email' | 'code' | 'reset' | 'done';

const emailSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const resetSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        passwordRegex,
        'Password must include uppercase, lowercase, number, and special character',
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const emailForm = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  });

  const resetForm = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const newPasswordValue = resetForm.watch('newPassword');

  const handleSendCode = async (values: z.infer<typeof emailSchema>) => {
    setServerError(null);
    try {
      await authApi.forgotPassword({ email: values.email });
      setEmail(values.email);
      setCooldown(60);
      setStep('code');
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to send reset code.'));
    }
  };

  const handleVerifyCode = async (e: FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setCodeError('Please enter all 6 digits of your reset code.');
      return;
    }
    setCodeError(null);
    setIsVerifyingCode(true);
    try {
      await authApi.verifyResetCode({ email, code });
      setStep('reset');
    } catch (err) {
      setCodeError(getApiErrorMessage(err, 'Invalid or expired reset code.'));
    } finally {
      setIsVerifyingCode(false);
    }
  };

  const handleResendCode = async () => {
    if (cooldown > 0) return;
    setCodeError(null);
    try {
      await authApi.forgotPassword({ email });
      setCooldown(60);
    } catch (err) {
      setCodeError(getApiErrorMessage(err, 'Unable to resend reset code.'));
    }
  };

  const handleResetPassword = async (values: z.infer<typeof resetSchema>) => {
    setServerError(null);
    try {
      await authApi.resetPassword({
        email,
        newPassword: values.newPassword,
      });
      setStep('done');
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to reset password.'));
    }
  };

  return (
    <AuthLayout onClose={() => navigate('/login')}>
      {step === 'email' && (
        <>
          <div className="flex flex-col items-center text-center">
            <PaySplitLogo variant="dark" />
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#101828]">
              Forgot password?
            </h1>
            <p className="mt-1.5 text-sm text-[#667085]">
              Enter your email address and we&apos;ll send you a 6-digit reset code.
            </p>
          </div>

          <form onSubmit={emailForm.handleSubmit(handleSendCode)} className="mt-6 space-y-4" noValidate>
            {serverError && (
              <div role="alert" className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]">
                {serverError}
              </div>
            )}

            <FormInput
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              error={emailForm.formState.errors.email?.message}
              {...emailForm.register('email')}
            />

            <div className="border-t border-[#EAECF0] pt-4 space-y-3">
              <Button type="submit" fullWidth isLoading={emailForm.formState.isSubmitting}>
                Send reset code
              </Button>
              <p className="text-center text-sm text-[#667085]">
                Remember your password?{' '}
                <Link to="/login" className="font-semibold text-[#26A4FF] hover:text-[#1693EE]">
                  Back to Sign in
                </Link>
              </p>
            </div>
          </form>
        </>
      )}

      {step === 'code' && (
        <>
          <div className="flex flex-col items-center text-center">
            <PaySplitLogo variant="dark" />
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#101828]">
              Check your email
            </h1>
            <p className="mt-1.5 text-sm text-[#667085]">
              We sent a 6-digit reset code to <span className="font-medium text-[#344054]">{email}</span>
            </p>
          </div>

          <form onSubmit={handleVerifyCode} className="mt-6 space-y-5">
            <OtpInput
              value={code}
              onChange={(val) => {
                setCode(val);
                if (codeError) setCodeError(null);
              }}
              disabled={isVerifyingCode}
              error={codeError ?? undefined}
            />

            <p className="text-center text-sm text-[#667085]">
              Didn&apos;t get a code?{' '}
              <button
                type="button"
                onClick={handleResendCode}
                disabled={cooldown > 0}
                className="font-medium text-[#344054] underline underline-offset-4 hover:text-[#101828] disabled:opacity-50"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Click to resend.'}
              </button>
            </p>

            <Button type="submit" fullWidth isLoading={isVerifyingCode}>
              Verify code
            </Button>
          </form>
        </>
      )}

      {step === 'reset' && (
        <>
          <div className="flex flex-col items-center text-center">
            <PaySplitLogo variant="dark" />
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#101828]">
              Set new password
            </h1>
            <p className="mt-1.5 text-sm text-[#667085]">
              Choose a new strong password for your account.
            </p>
          </div>

          <form onSubmit={resetForm.handleSubmit(handleResetPassword)} className="mt-6 space-y-4" noValidate>
            {serverError && (
              <div role="alert" className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]">
                {serverError}
              </div>
            )}

            <FormInput
              label="New Password"
              type="password"
              autoComplete="new-password"
              placeholder="Enter new password"
              error={resetForm.formState.errors.newPassword?.message}
              {...resetForm.register('newPassword')}
            />

            <PasswordRules password={newPasswordValue} />

            <FormInput
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              error={resetForm.formState.errors.confirmPassword?.message}
              {...resetForm.register('confirmPassword')}
            />

            <div className="border-t border-[#EAECF0] pt-4">
              <Button type="submit" fullWidth isLoading={resetForm.formState.isSubmitting}>
                Reset password
              </Button>
            </div>
          </form>
        </>
      )}

      {step === 'done' && (
        <div className="flex flex-col items-center text-center space-y-4 py-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF3] text-[#039855]">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#101828]">
            Password updated
          </h1>
          <p className="text-sm text-[#667085]">
            Your password has been reset successfully. You can now sign in with your new password.
          </p>
          <Button fullWidth onClick={() => navigate('/login')}>
            Back to Sign in
          </Button>
        </div>
      )}
    </AuthLayout>
  );
}
