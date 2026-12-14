export function getGreeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function formatLongDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatIsoDate(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value.slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export function formatDateTime(value?: string): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const datePart = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} | ${timePart}`;
}

export function formatOrdinalDay(day?: number): string {
  if (!day || day < 1 || day > 31) return '—';
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export type BadgeTone = 'success' | 'warning' | 'danger' | 'neutral' | 'brand';

export function statusToTone(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (['success', 'completed', 'verified', 'approved', 'passed', 'active', 'paid'].includes(s)) {
    return 'success';
  }
  if (['pending', 'paused', 'unverified', 'processing', 'not_started'].includes(s)) return 'warning';
  if (['failed', 'reversed', 'rejected', 'suspended', 'inactive'].includes(s)) return 'danger';
  return 'neutral';
}
