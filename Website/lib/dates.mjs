export function ukToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = type => parts.find(p => p.type === type).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function isOpenDate(date, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const d = new Date(`${date}T12:00:00Z`);
  const horizon = new Date(`${ukToday(now)}T12:00:00Z`);
  horizon.setUTCDate(horizon.getUTCDate() + 180);
  return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === date && date >= ukToday(now) && d <= horizon && d.getUTCDay() !== 0;
}

export function preferredTimes(date, now = new Date()) {
  if (!isOpenDate(date, now)) return [];
  const saturday = new Date(`${date}T12:00:00Z`).getUTCDay() === 6;
  const first = saturday ? 9 * 60 + 30 : 9 * 60;
  const last = saturday ? 14 * 60 + 30 : 17 * 60 + 30;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const minuteNow = +parts.find(p => p.type === 'hour').value * 60 + +parts.find(p => p.type === 'minute').value;
  const result = [];
  for (let minute = first; minute <= last; minute += 30) {
    if (date === ukToday(now) && minute <= minuteNow + 60) continue;
    result.push(`${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`);
  }
  return result;
}

export function formatDate(value) {
  if (!value) return 'Not recorded';
  const d = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return Number.isNaN(d.valueOf()) ? 'Not recorded' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });
}
