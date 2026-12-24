export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** "2 days ago", "yesterday", "5 minutes ago". */
export function timeAgo(iso: string, now = Date.now()): string {
  const seconds = Math.min(0, (new Date(iso).getTime() - now) / 1000);
  if (seconds > -60) return 'just now';
  if (seconds > -3600)
    return relative.format(Math.round(seconds / 60), 'minute');
  if (seconds > -86_400)
    return relative.format(Math.round(seconds / 3600), 'hour');
  if (seconds > -30 * 86_400)
    return relative.format(Math.round(seconds / 86_400), 'day');
  return formatDate(iso);
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} sec`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

export const greeting = (hour = new Date().getHours()) =>
  hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;
