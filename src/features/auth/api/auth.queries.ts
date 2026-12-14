import { useMutation, useQuery } from '@tanstack/react-query';
import { authApi } from './auth.api';
import { useAuth } from '../hooks/useAuth';
import { isAdminRole } from '../utils/role';
import type { LoginDto, SetPasswordDto } from '../types/auth.types';

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

export function useMeQuery(enabled: boolean) {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: authApi.getMe,
    enabled,
    staleTime: 60 * 1000,
  });
}

/** Logs in and stores the session; the caller only decides where to navigate. */
export function useLoginMutation() {
  const { setSession } = useAuth();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (session, dto) => setSession(session, Boolean(dto.rememberMe)),
  });
}

export function useAdminLoginMutation() {
  const { setSession } = useAuth();
  return useMutation({
    mutationFn: (dto: LoginDto) => authApi.adminLogin(dto),
    // The admin endpoint only issues admin sessions, so ensure the role is admin for the route guards.
    onSuccess: (session) =>
      setSession(
        {
          ...session,
          user: { ...session.user, role: isAdminRole(session.user?.role) ? session.user.role : 'admin' },
        },
        true,
      ),
  });
}

/** Revokes the token server-side; the local session is cleared even if that call fails. */
export function useSignOutMutation() {
  const { clearSession } = useAuth();
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: clearSession,
  });
}

export function useSignupMutation() {
  return useMutation({ mutationFn: authApi.signup });
}

export function useVerifyEmailMutation() {
  return useMutation({ mutationFn: authApi.verifyEmail });
}

export function useResendEmailCodeMutation() {
  return useMutation({ mutationFn: authApi.resendEmailCode });
}

/** Final signup step: the setup token is exchanged for a real session (kept for 30 days). */
export function useSetPasswordMutation() {
  const { setSession } = useAuth();
  return useMutation({
    mutationFn: ({ dto, setupToken }: { dto: SetPasswordDto; setupToken: string }) =>
      authApi.setPassword(dto, setupToken),
    onSuccess: (session) => setSession(session, true),
  });
}

export function useForgotPasswordMutation() {
  return useMutation({ mutationFn: authApi.forgotPassword });
}

export function useVerifyResetCodeMutation() {
  return useMutation({ mutationFn: authApi.verifyResetCode });
}

export function useResetPasswordMutation() {
  return useMutation({ mutationFn: authApi.resetPassword });
}
