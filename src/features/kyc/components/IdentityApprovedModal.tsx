import { Button } from '../../../components/ui/Button';

interface IdentityApprovedModalProps {
  isOpen: boolean;
  isPendingReview?: boolean;
  methodLabel?: string;
  onContinue: () => void;
}

export function IdentityApprovedModal({
  isOpen,
  isPendingReview = false,
  methodLabel = 'BVN',
  onContinue,
}: IdentityApprovedModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-[400px] rounded-2xl border border-[#EAECF0] bg-white p-6 sm:p-7 text-center shadow-2xl">
        {/* Radial checkmark badge matching Modal.png */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[repeating-conic-gradient(from_0deg,rgba(16,24,40,0.05)_0deg_15deg,transparent_15deg_30deg)] scale-125"
          />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-b from-[#041421] to-[#1D9BF0] shadow-lg">
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </div>

        <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#101828]">
          {isPendingReview ? 'Submitted for Review' : 'Identity Approved'}
        </h2>
        <p className="mt-2 text-sm text-[#475467]">
          {isPendingReview
            ? `Your ${methodLabel} and liveness check have been received and are pending review.`
            : `Your ${methodLabel} and liveness check have been authenticated by the provider.`}
        </p>

        <div className="mt-6 border-t border-[#EAECF0] pt-5">
          <Button type="button" fullWidth onClick={onContinue}>
            Continue to Setup Checklist
          </Button>
        </div>
      </div>
    </div>
  );
}
