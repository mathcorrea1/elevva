export function validOptionalDate(value: string) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T12:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Calendar validation is shared; API keeps ISO while the interface uses Brazilian dates. */
export function parseDisplayDate(value: string): string | null {
  if (!value) return '';
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  const iso = match ? `${match[3]}-${match[2]}-${match[1]}` : value;
  return validOptionalDate(iso) ? iso : null;
}
export function displayDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value.slice(8) + '/' + value.slice(5, 7) + '/' + value.slice(0, 4)
    : value;
}
export function dateInput(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return displayDate(value);
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return (
    digits.slice(0, 2) +
    (digits.length > 2 ? '/' + digits.slice(2, 4) : '') +
    (digits.length > 4 ? '/' + digits.slice(4) : '')
  );
}
export function recentRange(days: number, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  const end = `${part('year')}-${part('month')}-${part('day')}`;
  const from = new Date(end + 'T12:00:00Z');
  from.setUTCDate(from.getUTCDate() - days + 1);
  return { start: from.toISOString().slice(0, 10), end };
}
