import { useEffect, useState, type FormEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { FormInput } from '../../../components/ui/FormInput';
import { OtpInput } from '../../../components/ui/OtpInput';
import { FormAlert } from '../../../components/ui/FormAlert';
import { Button } from '../../../components/ui/Button';
import { PasswordRules } from '../components/PasswordRules';
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useVerifyResetCodeMutation,
} from '../api/auth.queries';
import { getErrorMessage } from '../../../lib/api-error';

const RESEND_COOLDOWN_SECONDS = 60;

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
  const [codeValidationError, setCodeValidationError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const sendCode = useForgotPasswordMutation();
  const verifyCode = useVerifyResetCodeMutation();
  const resetPassword = useResetPasswordMutation();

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

  const newPasswordValue = useWatch({ control: resetForm.control, name: 'newPassword' });

  const handleSendCode = (values: z.infer<typeof emailSchema>) => {
    sendCode.mutate(values, {
      onSuccess: () => {
        setEmail(values.email);
        setCooldown(RESEND_COOLDOWN_SECONDS);
        setStep('code');
      },
    });
  };

  const handleVerifyCode = (e: FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setCodeValidationError('Please enter all 6 digits of your reset code.');
      return;
    }
    setCodeValidationError(null);
    sendCode.reset();
    verifyCode.mutate({ email, code }, { onSuccess: () => setStep('reset') });
  };

  const handleResendCode = () => {
    if (cooldown > 0 || sendCode.isPending) return;
    setCodeValidationError(null);
    verifyCode.reset();
    sendCode.mutate({ email }, { onSuccess: () => setCooldown(RESEND_COOLDOWN_SECONDS) });
  };

  const handleResetPassword = (values: z.infer<typeof resetSchema>) => {
    resetPassword.mutate(
      { email, newPassword: values.newPassword },
      { onSuccess: () => setStep('done') },
    );
  };

  const codeError =
    codeValidationError ??
    (verifyCode.error ? getErrorMessage(verifyCode.error, 'Invalid or expired reset code.') : null) ??
    (sendCode.error ? getErrorMessage(sendCode.error, 'Unable to resend reset code.') : null);

  return (
    <AuthLayout onClose={() => navigate('/login')}>
      {step === 'email' && (
        <>
          <div className="flex flex-col items-center text-center">
            <PaySplitLogo variant="dark" />
            <h1 id="auth-dialog-title" className="mt-4 text-2xl font-semibold tracking-tight text-ink">
              Forgot password?
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              Enter your email address and we&apos;ll send you a 6-digit reset code.
            </p>
          </div>

          <form onSubmit={emailForm.handleSubmit(handleSendCode)} className="mt-6 space-y-4" noValidate>
            <FormAlert error={sendCode.error} fallback="Unable to send reset code." />

            <FormInput
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              error={emailForm.formState.errors.email?.message}
              {...emailForm.register('email')}
            />

            <div className="border-t border-border-subtle pt-4 space-y-3">
              <Button type="submit" fullWidth isLoading={sendCode.isPending}>
                Send reset code
              </Button>
              <p className="text-center text-sm text-ink-muted">
                Remember your password?{' '}
                <Link to="/login" className="font-semibold text-brand hover:text-brand-hover">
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
            <h1 id="auth-dialog-title" className="mt-4 text-2xl font-semibold tracking-tight text-ink">
              Check your email
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              We sent a 6-digit reset code to <span className="font-medium text-ink-label">{email}</span>
            </p>
          </div>

          <form onSubmit={handleVerifyCode} className="mt-6 space-y-5">
            <OtpInput
              value={code}
              onChange={(val) => {
                setCode(val);
                setCodeValidationError(null);
                verifyCode.reset();
              }}
              disabled={verifyCode.isPending}
              error={codeError ?? undefined}
            />

            <p className="text-center text-sm text-ink-muted">
              Didn&apos;t get a code?{' '}
              <button
                type="button"
                onClick={handleResendCode}
                disabled={cooldown > 0 || sendCode.isPending}
                className="font-medium text-ink-label underline underline-offset-4 hover:text-ink disabled:opacity-50"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Click to resend.'}
              </button>
            </p>

            <Button type="submit" fullWidth isLoading={verifyCode.isPending}>
              Verify code
            </Button>
          </form>
        </>
      )}

      {step === 'reset' && (
        <>
          <div className="flex flex-col items-center text-center">
            <PaySplitLogo variant="dark" />
            <h1 id="auth-dialog-title" className="mt-4 text-2xl font-semibold tracking-tight text-ink">
              Set new password
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              Choose a new strong password for your account.
            </p>
          </div>

          <form onSubmit={resetForm.handleSubmit(handleResetPassword)} className="mt-6 space-y-4" noValidate>
            <FormAlert error={resetPassword.error} fallback="Unable to reset password." />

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

            <div className="border-t border-border-subtle pt-4">
              <Button type="submit" fullWidth isLoading={resetPassword.isPending}>
                Reset password
              </Button>
            </div>
          </form>
        </>
      )}

      {step === 'done' && (
        <div className="flex flex-col items-center text-center space-y-4 py-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 id="auth-dialog-title" className="text-2xl font-semibold tracking-tight text-ink">
            Password updated
          </h1>
          <p className="text-sm text-ink-muted">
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
