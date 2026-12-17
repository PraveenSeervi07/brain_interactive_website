const dateOptions = { weekday: 'short', month: 'short', day: 'numeric' };
const timeOptions = { hour: '2-digit', minute: '2-digit' };
const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', { ...dateOptions, ...timeOptions });
const shortFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'short', day: 'numeric', ...timeOptions,
});
const dateFormatter = new Intl.DateTimeFormat('en-IN', dateOptions);
const timeFormatter = new Intl.DateTimeFormat('en-IN', timeOptions);
const validTimestamp = (timestamp) => Number.isFinite(timestamp) && Math.abs(timestamp) <= 8.64e15;

export function formatDateTime(timestamp) {
  return validTimestamp(timestamp) ? dateTimeFormatter.format(timestamp) : 'Invalid date';
}

export function formatShortDate(timestamp) {
  return validTimestamp(timestamp) ? shortFormatter.format(timestamp) : 'Invalid date';
}

export function formatTimeRange(startTime, endTime) {
  if (!validTimestamp(startTime) || !validTimestamp(endTime)) return '';
  return `${dateFormatter.format(startTime)} · ${timeFormatter.format(startTime)} – ${timeFormatter.format(endTime)}`;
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
