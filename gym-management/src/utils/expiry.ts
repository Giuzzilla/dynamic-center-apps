import dayjs from 'dayjs';

export type ExpiryStatus = 'expired' | 'expiring' | null;

export function getExpiryStatus(date: string | null): ExpiryStatus {
  if (!date) return null;

  const today = dayjs().startOf('day');

  if (dayjs(date).isBefore(today, 'day')) return 'expired';
  if (!dayjs(date).isAfter(today.add(1, 'month'), 'day')) return 'expiring';

  return null;
}

export const isExpired = (date: string | null) =>
  getExpiryStatus(date) === 'expired';

export const isLongExpired = (date: string | null) =>
  date !== null &&
  dayjs(date).isBefore(dayjs().startOf('day').subtract(6, 'month'), 'day');

export const expiryTextClassName = (date: string | null) => {
  const status = getExpiryStatus(date);

  if (status === 'expired') return 'text-red-700';
  if (status === 'expiring') return 'text-orange-600';
  return '';
};

export const isActiveSubscription = (subscription: { end: string | null }) =>
  subscription.end !== null && !isExpired(subscription.end);
