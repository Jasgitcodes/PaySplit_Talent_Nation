import { useRef, type ReactNode } from 'react';
import { useDialog } from '../../../lib/use-dialog';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../../lib/utils';
import { LandingPage } from '../pages/LandingPage';

interface AuthLayoutProps {
  children: ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg';
  showCloseButton?: boolean;
  onClose?: () => void;
  closeTo?: string;
}

export function AuthLayout({
  children,
  maxWidth = 'md',
  showCloseButton = true,
  onClose,
  closeTo = '/',
}: AuthLayoutProps) {
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    navigate(closeTo);
  };
  useDialog(panelRef, { onClose: showCloseButton ? handleClose : undefined });

  return (
    <div className="relative min-h-screen w-full">
      {/* Landing Page rendered underneath */}
      <div aria-hidden="true" inert className="pointer-events-none select-none">
        <LandingPage />
      </div>

      {/* Modal Overlay with Backdrop Blur */}
      <div
        onClick={showCloseButton ? handleClose : undefined}
        className="fixed inset-0 z-50 flex animate-overlay-in items-center justify-center overflow-y-auto bg-[#02060B]/55 backdrop-blur-md p-4 sm:p-6"
      >
        <main
          ref={panelRef}
          id="main-content"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-dialog-title"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'relative my-auto w-full animate-dialog-in rounded-2xl outline-none bg-surface p-6 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.45)] border border-border-subtle',
            maxWidth === 'sm' && 'max-w-[420px]',
            maxWidth === 'md' && 'max-w-[460px]',
            maxWidth === 'lg' && 'max-w-[600px]',
          )}
        >
          {showCloseButton && (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
