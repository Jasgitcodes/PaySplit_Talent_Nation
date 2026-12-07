export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role?: 'user' | 'admin' | string;
  emailVerified?: boolean;
  kycStatus?: string;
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

export interface AuthSessionResponse {
  accessToken: string;
  user: AuthUser;
  onboarding?: OnboardingStatus;
}

export interface VerifyEmailResponse {
  setupToken?: string;
  message?: string;
}
