import { useEffect } from 'react';
import { gooeyToast } from 'goey-toast';
import { authApi } from '../api/auth.api';
import { useAuth } from './useAuth';

const LAST_ACTIVITY_KEY = 'paysplit_last_activity';
const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
const CHECK_EVERY_MS = 30 * 1000;
const WRITE_THROTTLE_MS = 5 * 1000;

const configuredMinutes = Number(import.meta.env.VITE_IDLE_TIMEOUT_MINUTES);
/** Signed-in sessions end after this long without input. Shared across tabs via localStorage. */
export const IDLE_TIMEOUT_MS = (Number.isFinite(configuredMinutes) && configuredMinutes > 0 ? configuredMinutes : 15) * 60 * 1000;

const readLastActivity = () => Number(localStorage.getItem(LAST_ACTIVITY_KEY)) || Date.now();

/** Signs the user out after IDLE_TIMEOUT_MS of inactivity in every open tab. */
export function useIdleLogout() {
  const { clearSession } = useAuth();

  useEffect(() => {
    let lastWrite = 0;
    const markActive = () => {
      const now = Date.now();
      if (now - lastWrite < WRITE_THROTTLE_MS) return;
      lastWrite = now;
      localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
    };

    const checkIdle = () => {
      if (Date.now() - readLastActivity() < IDLE_TIMEOUT_MS) return;
      localStorage.removeItem(LAST_ACTIVITY_KEY);
      // Revoke server-side first (the request interceptor reads the token asynchronously);
      // the local session ends whether or not that call succeeds.
      authApi.logout().catch(() => undefined).finally(clearSession);
      gooeyToast.info('You were signed out after a period of inactivity.', { id: 'idle-logout' });
    };

    // A tab reopened long after the last activity is signed out straight away.
    checkIdle();
    markActive();
    ACTIVITY_EVENTS.forEach((event) => window.addEventListener(event, markActive, { passive: true }));
    document.addEventListener('visibilitychange', checkIdle);
    const timer = window.setInterval(checkIdle, CHECK_EVERY_MS);

    return () => {
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, markActive));
      document.removeEventListener('visibilitychange', checkIdle);
      window.clearInterval(timer);
    };
  }, [clearSession]);
}
