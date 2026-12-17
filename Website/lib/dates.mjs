export const christmasHours = {
  '2026-12-25': null,
  '2026-12-26': null,
  '2026-12-27': null,
  '2026-12-31': { opens: '09:00', closes: '16:00' },
  '2027-01-01': { opens: '09:00', closes: '16:00' },
};

export const christmasNoticeKey = 'dc-christmas-hours-2026-seen';

export function ukToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = type => parts.find(p => p.type === type).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function isChristmasSeason(now = new Date()) {
  const today = ukToday(now);
  return today >= '2026-12-09' && today <= '2027-01-01';
}

export function isOpenDate(date, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || christmasHours[date] === null) return false;
  const d = new Date(`${date}T12:00:00Z`);
  const today = ukToday(now);
  const horizon = new Date(`${today}T12:00:00Z`);
  horizon.setUTCDate(horizon.getUTCDate() + 180);
  return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === date && date >= today && d <= horizon && d.getUTCDay() !== 0;
}

function clockMinutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

export function preferredTimes(date, now = new Date()) {
  if (!isOpenDate(date, now)) return [];
  const holiday = christmasHours[date];
  const saturday = new Date(`${date}T12:00:00Z`).getUTCDay() === 6;
  const first = holiday ? clockMinutes(holiday.opens) : saturday ? 9 * 60 + 30 : 9 * 60;
  const close = holiday ? clockMinutes(holiday.closes) : saturday ? 15 * 60 : 18 * 60;
  let cutoff = -1;
  if (date === ukToday(now)) {
    const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);
    cutoff = clockMinutes(clock) + 60;
  }
  const result = [];
  for (let minute = first; minute < close; minute += 30) {
    if (minute <= cutoff) continue;
    result.push(`${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`);
  }
  return result;
}

export function formatDate(value) {
  if (!value) return 'Not recorded';
  const d = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return Number.isNaN(d.valueOf()) ? 'Not recorded' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });
}
