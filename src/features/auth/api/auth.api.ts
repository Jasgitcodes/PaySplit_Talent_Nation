import { apiClient } from '../../../lib/api-client';
import type {
  AuthSessionResponse,
  ForgotPasswordDto,
  LoginDto,
  MeResponse,
  MessageResponse,
  ResendCodeDto,
  ResendCodeResponse,
  ResetPasswordDto,
  SetPasswordDto,
  SignupDto,
  VerifyCodeDto,
  VerifyEmailResponse,
} from '../types/auth.types';

/** Raw endpoint calls. Components should use the hooks in auth.queries.ts instead. */
export const authApi = {
  signup: (dto: SignupDto) =>
    apiClient.post<MessageResponse>('/api/v1/auth/signup', dto).then((r) => r.data),

  verifyEmail: (dto: VerifyCodeDto) =>
    apiClient.post<VerifyEmailResponse>('/api/v1/auth/email/verify', dto).then((r) => r.data),

  resendEmailCode: (dto: ResendCodeDto) =>
    apiClient.post<ResendCodeResponse>('/api/v1/auth/email/resend', dto).then((r) => r.data),

  setPassword: (dto: SetPasswordDto, setupToken: string) =>
    apiClient
      .post<AuthSessionResponse>('/api/v1/auth/password/set', dto, {
        headers: { Authorization: `Bearer ${setupToken}` },
      })
      .then((r) => r.data),

  login: (dto: LoginDto) =>
    apiClient.post<AuthSessionResponse>('/api/v1/auth/login', dto).then((r) => r.data),

  adminLogin: (dto: LoginDto) =>
    apiClient.post<AuthSessionResponse>('/api/v1/admin/auth/login', dto).then((r) => r.data),

  getMe: () => apiClient.get<MeResponse>('/api/v1/auth/me').then((r) => r.data),

  logout: () => apiClient.post<void>('/api/v1/auth/logout').then(() => undefined),

  forgotPassword: (dto: ForgotPasswordDto) =>
    apiClient.post<MessageResponse>('/api/v1/auth/password/forgot', dto).then((r) => r.data),

  verifyResetCode: (dto: VerifyCodeDto) =>
    apiClient.post<MessageResponse>('/api/v1/auth/password/verify-code', dto).then((r) => r.data),

  resetPassword: (dto: ResetPasswordDto) =>
    apiClient.post<MessageResponse>('/api/v1/auth/password/reset', dto).then((r) => r.data),
};
