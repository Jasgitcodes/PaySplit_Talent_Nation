import type { ReactNode } from 'react';

/** Full-bleed footer with a top divider, matching the setup modal design. */
export function StepFooter({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-5 sm:-mx-7 mt-6 flex gap-3 border-t border-border-subtle px-5 sm:px-7 pt-6">
      {children}
    </div>
  );
}

export function StepHeading({ children }: { children: ReactNode }) {
  return <h3 className="mb-4 text-lg font-medium text-ink">{children}</h3>;
}
