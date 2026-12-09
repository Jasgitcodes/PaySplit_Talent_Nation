import { Link } from 'react-router-dom';
import { formatKoboShort } from '../../../lib/money';
import { ChevronRightIcon } from '../../destinations/components/icons';
import { useWalletViewsQuery } from '../../wallets/api/wallets.queries';
import { CategoryIcon } from '../../wallets/components/WalletCard';
import { ACCENT_COLOR_HEX } from '../../wallets/types/wallet.types';

export function DashboardWalletsCard({ onCreateWallet }: { onCreateWallet: () => void }) {
  const query = useWalletViewsQuery();
  const wallets = query.data ?? [];

  return (
    <section className="rounded-3xl border border-border-subtle bg-surface-subtle p-2">
      <Link to="/app/destinations" className="group flex items-center justify-between px-4 py-3">
        <h2 className="text-lg text-ink sm:text-xl">Wallets</h2>
        <ChevronRightIcon size={20} className="text-ink transition-transform group-hover:translate-x-0.5" />
      </Link>

      <div className="rounded-2xl border border-border-subtle bg-surface p-2">
        {query.isLoading ? (
          <div className="space-y-2" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[72px] animate-pulse rounded-xl bg-surface-muted" />
            ))}
          </div>
        ) : query.isError ? (
          <div className="px-4 py-10 text-center text-sm text-ink-muted">
            We couldn't load your wallets.
            <button type="button" onClick={() => query.refetch()} className="mt-2 block w-full font-medium text-brand hover:underline">
              Try again
            </button>
          </div>
        ) : wallets.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <p className="text-base font-semibold text-ink">No wallet yet</p>
            <p className="mt-1 text-sm text-ink-secondary">
              You have no wallet to display yet.
              <br />
              Create a wallet
            </p>
            <button
              type="button"
              onClick={onCreateWallet}
              className="mt-3 rounded-lg bg-brand-light px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-light-hover"
            >
              Create Wallet
            </button>
          </div>
        ) : (
          <ul className="max-h-[420px] space-y-2 overflow-y-auto">
            {wallets.map((wallet) => {
              const accent = ACCENT_COLOR_HEX[wallet.accentColor];
              return (
                <li key={wallet.id}>
                  <Link
                    to={`/app/destinations/wallets/${wallet.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-[filter] hover:brightness-[0.98]"
                    style={{ background: `linear-gradient(90deg, ${accent}24 0%, ${accent}12 100%)` }}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      {/* CategoryIcon is 60px on the wallet cards; shrink it for this list. */}
                      <span className="shrink-0 [&>span]:h-11 [&>span]:w-11 [&>span]:rounded-lg">
                        <CategoryIcon wallet={wallet} size={24} />
                      </span>
                      <span className="block min-w-0">
                        <span className="block truncate text-[15px] font-medium text-ink">{wallet.name}</span>
                        <span className="block truncate text-sm text-ink-secondary">{wallet.categoryName ?? 'Wallet'}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-lg font-medium text-ink sm:text-xl">{formatKoboShort(wallet.balance)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
