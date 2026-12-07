import type { ReactNode } from 'react';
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

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    navigate(closeTo);
  };

  return (
    <div className="relative min-h-screen w-full">
      {/* Landing Page rendered underneath */}
      <div aria-hidden="true" className="pointer-events-none select-none">
        <LandingPage />
      </div>

      {/* Modal Overlay with Backdrop Blur */}
      <div
        role="dialog"
        aria-modal="true"
        onClick={showCloseButton ? handleClose : undefined}
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#02060B]/55 backdrop-blur-md p-4 sm:p-6"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'relative my-auto w-full rounded-2xl bg-white p-6 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.45)] border border-[#EAECF0]',
            maxWidth === 'sm' && 'max-w-[420px]',
            maxWidth === 'md' && 'max-w-[460px]',
            maxWidth === 'lg' && 'max-w-[600px]',
          )}
        >
          {showCloseButton && (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="absolute right-5 top-5 rounded-lg p-1.5 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828] transition-colors"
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
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
