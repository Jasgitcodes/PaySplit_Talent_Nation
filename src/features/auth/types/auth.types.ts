export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role?: 'user' | 'admin' | string;
  emailVerified?: boolean;
  kycStatus?: string;
  profileImageUrl?: string | null;
}

export interface OnboardingStatus {
  emailVerified?: boolean;
  passwordSet?: boolean;
  profileCompleted?: boolean;
  kycStatus?: string;
  salaryAccountProvisioned?: boolean;
  incomeConfigured?: boolean;
  [key: string]: unknown;
}

/** GET /auth/me */
export interface MeResponse {
  user: AuthUser;
  onboarding?: OnboardingStatus;
}

/** POST /auth/login, /auth/password/set, /admin/auth/login */
export interface AuthSessionResponse extends MeResponse {
  accessToken: string;
}

export interface MessageResponse {
  message?: string;
}

/** POST /auth/email/verify */
export interface VerifyEmailResponse extends MessageResponse {
  setupToken: string;
}

/** POST /auth/email/resend — `resendAvailableInSeconds` drives the countdown. */
export interface ResendCodeResponse extends MessageResponse {
  resendAvailableInSeconds?: number;
}

export interface SignupDto {
  firstName: string;
  lastName: string;
  email: string;
}

export interface VerifyCodeDto {
  email: string;
  code: string;
}

export interface ResendCodeDto {
  email: string;
}

export interface SetPasswordDto {
  password: string;
  confirmPassword: string;
}

export interface LoginDto {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  email: string;
  newPassword: string;
}

/** Backend error codes the UI reacts to. */
export const AUTH_ERROR_CODES = {
  ACCOUNT_SETUP_INCOMPLETE: 'ACCOUNT_SETUP_INCOMPLETE',
} as const;
