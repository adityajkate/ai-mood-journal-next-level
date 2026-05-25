const longFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric'
});

const compactFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric'
});

const weekdayFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'short'
});

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit'
});

export function dateKey(dateInput = new Date()) {
  const date = new Date(dateInput);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDate(dateInput) {
  return longFormatter.format(new Date(dateInput));
}

export function formatCompactDate(dateInput) {
  return compactFormatter.format(new Date(dateInput));
}

export function formatWeekday(dateInput) {
  return weekdayFormatter.format(new Date(dateInput));
}

export function formatTime(dateInput) {
  return timeFormatter.format(new Date(dateInput));
}

export function todayKey() {
  return dateKey(new Date());
}

export function addDays(dateInput, amount) {
  const date = new Date(dateInput);
  date.setDate(date.getDate() + amount);
  return date;
}

export function daysBetween(startInput, endInput) {
  const start = new Date(dateKey(startInput));
  const end = new Date(dateKey(endInput));
  return Math.round((end - start) / 86400000);
}

export function getRelativeDay(dateInput) {
  const key = dateKey(dateInput);
  const today = todayKey();
  const yesterday = dateKey(addDays(new Date(), -1));
  if (key === today) return 'Today';
  if (key === yesterday) return 'Yesterday';
  return formatDate(dateInput);
}
