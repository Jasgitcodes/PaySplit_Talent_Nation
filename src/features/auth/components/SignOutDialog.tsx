import { useNavigate } from 'react-router-dom';
import { CornerDialog } from '../../../components/ui/CornerDialog';
import { Button } from '../../../components/ui/Button';
import { useSignOutMutation } from '../api/auth.queries';

/** "Sign out of Paysplit?" — the session is cleared even if the logout call fails. */
export function SignOutDialog({ onClose }: { onClose: () => void }) {
  const signOut = useSignOutMutation();
  const navigate = useNavigate();

  const confirm = () =>
    signOut.mutate(undefined, {
      onSettled: () => navigate('/login', { replace: true }),
    });

  return (
    <CornerDialog label="Sign out of Paysplit?" onClose={onClose} isBusy={signOut.isPending}>
      <div className="px-5 pb-5 pt-5">
        <h2 className="text-base font-semibold text-ink">Sign out of Paysplit?</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          If you sign out you'll need to sign in again to access your account.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-border-subtle px-5 py-4">
        <Button variant="secondary" className="h-11 text-sm" onClick={onClose} disabled={signOut.isPending}>
          Cancel
        </Button>
        <Button className="h-11 text-sm" isLoading={signOut.isPending} onClick={confirm}>
          Sign out
        </Button>
      </div>
    </CornerDialog>
  );
}
