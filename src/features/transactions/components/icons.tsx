import { Upload } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { MoveMoneyIcon } from '../../destinations/components/icons';
import type { TransactionView } from '../types/transaction.types';
import { KIND_TONE } from './transaction-display';

/** Share/upload glyph used by "Export", "Export Statement CSV" and the receipt button. */
export const ExportIcon = ({ size = 16 }: { size?: number }) => (
  <Upload size={size} strokeWidth={1.8} aria-hidden="true" />
);

export function TransactionKindIcon({ tx, className }: { tx: TransactionView; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-md', KIND_TONE[tx.kind].chip, className)}
    >
      <MoveMoneyIcon size={14} />
    </span>
  );
}
