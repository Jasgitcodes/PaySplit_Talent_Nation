import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { OtpInput } from '../../../components/ui/OtpInput';
import { Button } from '../../../components/ui/Button';
import { useResendEmailCodeMutation, useVerifyEmailMutation } from '../api/auth.queries';
import { getErrorMessage } from '../../../lib/api-error';
import { tokenStorage } from '../../../lib/token-storage';

const DEFAULT_RESEND_COOLDOWN_SECONDS = 60;

interface LocationState {
  email?: string;
  firstName?: string;
}

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? {};
  const pending = tokenStorage.getPendingSignup();

  const email = state.email ?? pending?.email ?? '';
  const firstName = state.firstName ?? pending?.firstName ?? '';

  const [code, setCode] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const verify = useVerifyEmailMutation();
  const resend = useResendEmailCodeMutation();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (!email) {
    return (
      <AuthLayout>
        <div className="flex flex-col items-center text-center space-y-4">
          <PaySplitLogo variant="dark" />
          <h1 id="auth-dialog-title" className="text-xl font-semibold text-ink">
            No pending email verification
          </h1>
          <p className="text-sm text-ink-muted">
            Please create an account first to receive your 6-digit verification code.
          </p>
          <Link to="/signup" className="w-full">
            <Button fullWidth>Go to Sign up</Button>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  const handleVerify = (e: FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setValidationError('Please enter all 6 digits of your verification code.');
      return;
    }
    setValidationError(null);
    resend.reset();
    verify.mutate(
      { email, code },
      {
        onSuccess: ({ setupToken }) => {
          tokenStorage.setSetupToken(setupToken);
          navigate('/set-password', { state: { email, firstName, setupToken } });
        },
      },
    );
  };

  const handleResend = () => {
    if (cooldown > 0 || resend.isPending) return;
    setValidationError(null);
    verify.reset();
    resend.mutate(
      { email },
      {
        onSuccess: (res) =>
          setCooldown(res.resendAvailableInSeconds ?? DEFAULT_RESEND_COOLDOWN_SECONDS),
      },
    );
  };

  const error =
    validationError ??
    (verify.error ? getErrorMessage(verify.error, 'Invalid or expired verification code.') : null) ??
    (resend.error ? getErrorMessage(resend.error, 'Unable to resend verification code right now.') : null);
  const resendMessage = resend.isSuccess ? 'A new verification code has been sent to your email.' : null;

  return (
    <AuthLayout onClose={() => navigate('/signup')}>
      <div className="flex flex-col items-center text-center">
        <PaySplitLogo variant="dark" />
        <h1 id="auth-dialog-title" className="mt-4 text-2xl font-semibold tracking-tight text-ink">
          Please check your email
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          We&apos;ve sent a code to <span className="font-medium text-ink-label">{email}</span>
        </p>
      </div>

      <form onSubmit={handleVerify} className="mt-6 space-y-5">
        <OtpInput
          value={code}
          onChange={(val) => {
            setCode(val);
            setValidationError(null);
            verify.reset();
          }}
          disabled={verify.isPending}
          error={error ?? undefined}
        />

        {resendMessage && (
          <p className="text-center text-xs font-medium text-success">{resendMessage}</p>
        )}

        <p className="text-center text-sm text-ink-muted">
          Didn&apos;t get a code?{' '}
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || resend.isPending}
            className="font-medium text-ink-label underline underline-offset-4 hover:text-ink disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Click to resend.'}
          </button>
        </p>

        <Button type="submit" fullWidth isLoading={verify.isPending}>
          Verify email
        </Button>
      </form>
    </AuthLayout>
  );
}
