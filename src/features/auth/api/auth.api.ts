import { apiClient } from '../../../lib/api-client';
import type {
  AuthSessionResponse,
  AuthUser,
  ForgotPasswordDto,
  LoginDto,
  OnboardingStatus,
  ResendCodeDto,
  ResetPasswordDto,
  SetPasswordDto,
  SignupDto,
  VerifyCodeDto,
  VerifyEmailResponse,
} from '../types/auth.types';

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const authApi = {
  async signup(dto: SignupDto): Promise<{ message?: string }> {
    const res = await apiClient.post('/api/v1/auth/signup', dto);
    return unwrap(res.data);
  },

  async verifyEmail(dto: VerifyCodeDto): Promise<VerifyEmailResponse> {
    const res = await apiClient.post('/api/v1/auth/email/verify', dto);
    return unwrap(res.data);
  },

  async resendEmailCode(dto: ResendCodeDto): Promise<{ message?: string }> {
    const res = await apiClient.post('/api/v1/auth/email/resend', dto);
    return unwrap(res.data);
  },

  async setPassword(dto: SetPasswordDto, setupToken: string): Promise<AuthSessionResponse> {
    const res = await apiClient.post('/api/v1/auth/password/set', dto, {
      headers: {
        Authorization: `Bearer ${setupToken}`,
      },
    });
    return unwrap(res.data);
  },

  async login(dto: LoginDto): Promise<AuthSessionResponse> {
    const res = await apiClient.post('/api/v1/auth/login', dto);
    return unwrap(res.data);
  },

  async adminLogin(dto: { email: string; password: string }): Promise<AuthSessionResponse> {
    const res = await apiClient.post('/api/v1/admin/auth/login', dto);
    return unwrap(res.data);
  },

  async getMe(): Promise<{ user: AuthUser; onboarding?: OnboardingStatus }> {
    const res = await apiClient.get('/api/v1/auth/me');
    const data = unwrap<{ user?: AuthUser; onboarding?: OnboardingStatus } & AuthUser>(res.data);
    if (data && 'user' in data && data.user) {
      return { user: data.user, onboarding: data.onboarding };
    }
    return { user: data as AuthUser, onboarding: data.onboarding };
  },

  async logout(): Promise<void> {
    await apiClient.post('/api/v1/auth/logout');
  },

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message?: string }> {
    const res = await apiClient.post('/api/v1/auth/password/forgot', dto);
    return unwrap(res.data);
  },

  async verifyResetCode(dto: VerifyCodeDto): Promise<{ message?: string }> {
    const res = await apiClient.post('/api/v1/auth/password/verify-code', dto);
    return unwrap(res.data);
  },

  async resetPassword(dto: ResetPasswordDto): Promise<{ message?: string }> {
    const res = await apiClient.post('/api/v1/auth/password/reset', dto);
    return unwrap(res.data);
  },
};
