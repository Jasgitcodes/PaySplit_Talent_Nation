import { useNavigate } from 'react-router-dom';
import { PlusIcon } from '../../destinations/components/icons';
import { useMarkNotificationReadMutation, useNotificationsQuery } from '../../notifications/api/notifications.queries';
import { notificationTarget } from '../../notifications/components/notification-links';
import { ExportStatementButton } from '../../transactions/components/ExportStatementButton';
import { greeting, heroDate } from './dashboard-format';
import { NotificationStack, type NotificationSlide } from './NotificationStack';

const MAX_SLIDES = 3;

interface DashboardHeroProps {
  firstName: string;
  /** Shown when there are no notifications yet. */
  fallbackMessage: string;
  onCreateWallet: () => void;
  onOpenAccount: () => void;
}

export function DashboardHero({ firstName, fallbackMessage, onCreateWallet, onOpenAccount }: DashboardHeroProps) {
  const navigate = useNavigate();
  const notificationsQuery = useNotificationsQuery();
  const markRead = useMarkNotificationReadMutation();
  const [weekday, date] = heroDate();

  // Unread first, newest first within each group.
  const notifications = [...(notificationsQuery.data?.items ?? [])]
    .sort((a, b) => Number(a.read) - Number(b.read))
    .slice(0, MAX_SLIDES);

  const slides: NotificationSlide[] =
    notifications.length > 0
      ? notifications.map((n) => ({
          id: n.id,
          text: n.body || n.title,
          onView: () => {
            if (!n.read) markRead.mutate(n.id);
            const target = notificationTarget(n);
            if (target?.kind === 'route') navigate(target.to);
            if (target?.kind === 'account') onOpenAccount();
          },
        }))
      : [{ id: 'welcome', text: fallbackMessage }];

  return (
    <section className="relative overflow-hidden bg-surface-dark text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(60%_90%_at_10%_100%,#0B2440_0%,transparent_70%),radial-gradient(50%_80%_at_55%_40%,#0A1C33_0%,transparent_70%),linear-gradient(180deg,#000_0%,#071322_100%)]"
      />
      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 pb-8 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1.25fr)_auto_minmax(0,1fr)] lg:items-end lg:px-8 lg:pb-7 lg:pt-24">
        <div className="order-2 lg:order-1">
          <h1 className="text-3xl font-normal tracking-tight sm:text-[40px] sm:leading-tight lg:text-[32px] xl:text-[36px]">
            {greeting()}, {firstName}!
          </h1>
          <p className="mt-1 text-[15px] text-white/70">
            <span className="font-semibold text-white">{weekday},</span> {date}
          </p>
        </div>

        {/*
          Notification carousel. The cards behind peek out ~30% to the right and ~55% below the
          front card; the margins keep that space clear (the hero's overflow-hidden crops the bottom).
        */}
        <div className="order-1 mb-24 w-full max-w-[260px] sm:mb-28 sm:mr-24 sm:max-w-[340px] lg:order-2 lg:mb-0 lg:w-[340px]">
          <NotificationStack slides={slides} />
        </div>

        <div className="order-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-end">
          <ExportStatementButton variant="hero" />
          <button
            type="button"
            onClick={onCreateWallet}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-light px-6 text-[15px] font-medium text-white hover:bg-brand-light-hover"
          >
            <PlusIcon size={18} /> Create Wallet
          </button>
        </div>
      </div>
    </section>
  );
}
