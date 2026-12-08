import { useState } from 'react';
import { FormAlert } from '../../../components/ui/FormAlert';
import { Switch } from '../../../components/ui/Switch';
import { SegmentedControl } from '../../destinations/components/controls';
import {
  useNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} from '../api/profile.queries';
import {
  NOTIFICATION_TOPICS,
  type NotificationChannel,
  type NotificationPreferences,
  type NotificationTopic,
} from '../types/profile.types';
import { SettingsSection } from './profile-ui';

const CHANNEL_OPTIONS: ReadonlyArray<{ value: NotificationChannel; label: string }> = [
  { value: 'push', label: 'Push Notifications' },
  { value: 'sms', label: 'SMS Alerts' },
  { value: 'email', label: 'Email Notifications' },
];

const TOPIC_COPY: Record<NotificationTopic, { title: string; description: string }> = {
  salaryReceived: { title: 'Salary received', description: 'When money lands in your salary account' },
  splitCompleted: { title: 'Split completed', description: 'A summary each time your salary is split' },
  transferUpdates: { title: 'Transfer updates', description: 'Beneficiary payouts that succeed or fail' },
  accountUpdates: { title: 'Account updates', description: 'Verification results and changes to your account' },
};

/** Used before the preferences load (or if they fail to), so the layout doesn't jump. */
const EMPTY: NotificationPreferences['push'] = {
  salaryReceived: false,
  splitCompleted: false,
  transferUpdates: false,
  accountUpdates: false,
};

export function NotificationSettings({ initial }: { initial?: NotificationPreferences }) {
  const [channel, setChannel] = useState<NotificationChannel>('push');
  const query = useNotificationPreferencesQuery();
  const update = useUpdateNotificationPreferencesMutation();
  const prefs = query.data ?? initial;
  const current = prefs?.[channel] ?? EMPTY;
  const ready = Boolean(prefs);

  return (
    <SettingsSection title="Notifications">
      <SegmentedControl value={channel} onChange={setChannel} options={CHANNEL_OPTIONS} ariaLabel="Notification channel" className="max-w-full overflow-x-auto" />
      {channel !== 'email' && (
        <p className="mt-3 text-sm text-ink-muted">
          {channel === 'push' ? 'Push notifications' : 'SMS alerts'} aren't sent yet. We'll save your choices for when they are.
        </p>
      )}

      <ul className="mt-4 divide-y divide-surface-muted">
        {NOTIFICATION_TOPICS.map((topic) => (
          <li key={topic} className="flex items-center justify-between gap-4 py-3.5">
            <div className="min-w-0">
              <p className="text-base text-ink">{TOPIC_COPY[topic].title}</p>
              <p className="text-sm text-ink-muted">{TOPIC_COPY[topic].description}</p>
            </div>
            <Switch
              label={`${CHANNEL_OPTIONS.find((o) => o.value === channel)?.label}: ${TOPIC_COPY[topic].title}`}
              checked={current[topic]}
              disabled={!ready}
              onChange={(checked) => update.mutate({ [channel]: { [topic]: checked } })}
            />
          </li>
        ))}
      </ul>

      <p className="mt-2 text-sm text-ink-muted">
        Security, legal and service notices are always sent and can't be turned off.
      </p>
      {query.isError && !prefs && (
        <p className="mt-3 text-sm text-danger-strong">
          We couldn't load your preferences.{' '}
          <button type="button" onClick={() => query.refetch()} className="font-medium underline">
            Try again
          </button>
        </p>
      )}
      <FormAlert error={update.error} fallback="Couldn't save that change." className="mt-3" />
    </SettingsSection>
  );
}
