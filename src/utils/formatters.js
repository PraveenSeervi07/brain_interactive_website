export function formatDateTime(timestamp) {
  if (!Number.isFinite(timestamp)) return 'Invalid date';
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function formatShortDate(timestamp) {
  if (!Number.isFinite(timestamp)) return 'Invalid date';
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function formatTimeRange(startTime, endTime) {
  if (!Number.isFinite(startTime) || !Number.isFinite(endTime)) return '';
  const datePart = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(startTime));
  const timeFmt = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} · ${timeFmt.format(new Date(startTime))} – ${timeFmt.format(new Date(endTime))}`;
}

export function toDatetimeLocalValue(timestamp) {
  const date = new Date(timestamp);
  const pad = (n) => String(n).padStart(2, '0');
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}
