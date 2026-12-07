import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PaySplitLogo } from '../../../components/ui/PaySplitLogo';
import { OtpInput } from '../../../components/ui/OtpInput';
import { Button } from '../../../components/ui/Button';
import { authApi } from '../api/auth.api';
import { getApiErrorMessage, tokenStorage } from '../../../lib/api-client';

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
  const [error, setError] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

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
          <h1 className="text-xl font-semibold text-[#101828]">
            No pending email verification
          </h1>
          <p className="text-sm text-[#667085]">
            Please create an account first to receive your 6-digit verification code.
          </p>
          <Link to="/signup" className="w-full">
            <Button fullWidth>Go to Sign up</Button>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }

    setError(null);
    setResendMessage(null);
    setIsSubmitting(true);

    try {
      const res = await authApi.verifyEmail({ email, code });
      if (res.setupToken) {
        tokenStorage.setSetupToken(res.setupToken);
      }
      navigate('/set-password', {
        state: {
          email,
          firstName,
          setupToken: res.setupToken,
        },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid or expired verification code.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return;
    setError(null);
    setResendMessage(null);
    setIsResending(true);

    try {
      await authApi.resendEmailCode({ email });
      setResendMessage('A new verification code has been sent to your email.');
      setCooldown(60);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to resend verification code right now.'));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthLayout onClose={() => navigate('/signup')}>
      <div className="flex flex-col items-center text-center">
        <PaySplitLogo variant="dark" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#101828]">
          Please check your email
        </h1>
        <p className="mt-1.5 text-sm text-[#667085]">
          We&apos;ve sent a code to <span className="font-medium text-[#344054]">{email}</span>
        </p>
      </div>

      <form onSubmit={handleVerify} className="mt-6 space-y-5">
        <OtpInput
          value={code}
          onChange={(val) => {
            setCode(val);
            if (error) setError(null);
          }}
          disabled={isSubmitting}
          error={error ?? undefined}
        />

        {resendMessage && (
          <p className="text-center text-xs font-medium text-[#039855]">{resendMessage}</p>
        )}

        <p className="text-center text-sm text-[#667085]">
          Didn&apos;t get a code?{' '}
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || isResending}
            className="font-medium text-[#344054] underline underline-offset-4 hover:text-[#101828] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Click to resend.'}
          </button>
        </p>

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Verify email
        </Button>
      </form>
    </AuthLayout>
  );
}
