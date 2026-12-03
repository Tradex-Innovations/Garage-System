'use client';

import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock3 } from 'lucide-react';
import { preferredTimes, ukToday, formatDate } from '../lib/dates.mjs';

export default function PreferredVisit({ value, onChange }) {
  const today = ukToday();
  const [month, setMonth] = useState((value.date || today).slice(0, 7));
  const [year, number] = month.split('-').map(Number);
  const first = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const slots = value.date ? preferredTimes(value.date) : [];
  const move = delta => { const d = new Date(Date.UTC(year, number - 1 + delta, 1)); setMonth(d.toISOString().slice(0, 7)); };
  return <fieldset className="dc-visit-picker"><legend><CalendarDays size={19} />Preferred visit</legend><div className="dc-visit-month"><button type="button" aria-label="Previous month" disabled={month <= today.slice(0, 7)} onClick={() => move(-1)}><ChevronLeft /></button><strong>{new Date(`${month}-01T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</strong><button type="button" aria-label="Next month" disabled={month >= new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 7)} onClick={() => move(1)}><ChevronRight /></button></div>
    <div className="dc-visit-grid" role="group" aria-label="Preferred visit date">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => <span key={day}>{day}</span>)}{Array.from({ length: first }, (_, i) => <span key={`blank-${i}`} />)}{Array.from({ length: count }, (_, i) => { const date = `${month}-${String(i + 1).padStart(2, '0')}`; return <button key={date} type="button" aria-label={formatDate(date)} aria-pressed={value.date === date} disabled={!preferredTimes(date).length} onClick={() => onChange({ date, time: '' })}>{i + 1}</button>; })}</div>
    {value.date && <label className="dc-visit-time"><span><Clock3 size={17} />Preferred time · {formatDate(value.date)}</span><select aria-label="Preferred time" required value={value.time} onChange={e => onChange({ ...value, time: e.target.value })}><option value="">Choose a time</option>{slots.map(time => <option key={time}>{time}</option>)}</select></label>}
    <p>Times are preferences, subject to workshop confirmation. All times are UK local time.</p>
  </fieldset>;
}
