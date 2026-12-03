'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, CarFront, Check, ClipboardCheck, ExternalLink, LoaderCircle, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { formatDate } from '../lib/dates.mjs';
import { staticHosting, withBasePath } from '../lib/hosting';

const statuses = { failed: 'Latest test failed', expired: 'Recorded MOT has expired', 'pass-recorded': 'MOT pass recorded', 'first-test-due': 'First MOT due', 'first-test-overdue': 'First MOT due date has passed', unknown: 'MOT status unavailable' };

export default function MotSearch({ onBook }) {
  const [registration, setRegistration] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const active = useRef(null);
  async function search(event) {
    event.preventDefault(); active.current?.abort();
    const controller = new AbortController(); active.current = controller;
    setBusy(true); setError(''); setResult(null);
    try {
      const response = await fetch(`${withBasePath('/api/mot')}?registration=${encodeURIComponent(registration)}`, { signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The MOT lookup could not be completed.');
      if (!controller.signal.aborted) setResult(data);
    } catch (error) { if (error.name !== 'AbortError') setError(error.message || 'Unable to connect. Please try again.'); }
    finally { if (active.current === controller) setBusy(false); }
  }
  const danger = result && ['failed', 'expired', 'first-test-overdue'].includes(result.status);
  return <section id="mot" className="dc-container" data-reveal><div className="dc-mot">
    <div className="dc-mot-icon"><ClipboardCheck size={34} /></div><div className="dc-mot-copy"><h2>Check your MOT.</h2><p>Vehicle details, expiry and test history from DVSA.</p></div>
    {staticHosting ? <a className="dc-btn dc-dark" href="https://www.gov.uk/check-mot-history" target="_blank" rel="noreferrer"><ExternalLink />Check on GOV.UK</a> : <form onSubmit={search} className="dc-mot-form" aria-label="MOT registration search">
      <label className="dc-registration"><span>UK</span><input aria-label="Vehicle registration for MOT" required pattern="[A-Za-z0-9 ]{2,10}" maxLength={10} autoCapitalize="characters" spellCheck={false} autoComplete="off" placeholder="YOUR REG" value={registration} onChange={e => { active.current?.abort(); setBusy(false); setRegistration(e.target.value.toUpperCase()); setResult(null); setError(''); }} /></label>
      <button className="dc-btn dc-dark" type="submit" disabled={busy}>{busy ? <LoaderCircle className="dc-spin" /> : <Search />}<span>{busy ? 'Searching…' : 'Check MOT'}</span></button>
    </form>}
    {error && <div className="dc-mot-feedback" role="alert"><p>{error}</p><a href="https://www.gov.uk/check-mot-history" target="_blank" rel="noreferrer">Use the official GOV.UK checker<ExternalLink size={16} /></a></div>}
    {result && <div className="dc-mot-record" role="region" aria-label="MOT result" aria-live="polite">
      <div className="dc-mot-record-head"><div><span className="dc-reg-plate">{result.registration}</span><h3><CarFront size={22} />{[result.make, result.model].filter(Boolean).join(' ') || 'Vehicle found'}</h3><p>{[result.colour, result.fuel].filter(Boolean).join(' · ')}</p></div><span className={`dc-mot-status ${danger ? 'dc-mot-warning' : ''}`}>{danger ? <ShieldAlert /> : <ShieldCheck />}{statuses[result.status] || statuses.unknown}</span></div>
      <div className="dc-mot-summary"><div><span>{result.firstTestDue && !result.tests.length ? 'First MOT due' : 'Recorded certificate expiry'}</span><strong>{formatDate(result.firstTestDue || result.expiryDate)}</strong></div><div><span>Latest test</span><strong>{formatDate(result.tests[0]?.date)}</strong></div><div><span>Latest recorded mileage</span><strong>{result.tests[0]?.mileage ? `${Number(result.tests[0].mileage).toLocaleString('en-GB')} ${result.tests[0].mileageUnit || ''}` : 'Not recorded'}</strong></div></div>
      {result.recall === 'Yes' && <p className="dc-recall"><ShieldAlert size={20} />An outstanding safety recall is recorded. Contact the vehicle manufacturer.</p>}
      <div className="dc-mot-next"><p>{result.status === 'failed' ? 'The latest test failed. Review the defects below and contact us about repairs.' : 'Need an MOT or preparation check?'}</p>{onBook ? <button className="dc-btn dc-primary" onClick={() => onBook(result.registration)}><CalendarDays />Request an MOT</button> : <Link href={`/book/?service=mot&registration=${encodeURIComponent(result.registration)}`} className="dc-btn dc-primary"><CalendarDays />Request an MOT</Link>}</div>
      <details className="dc-mot-history"><summary>View test history ({result.tests.length})</summary>{result.tests.length ? result.tests.map((test, i) => <article key={`${test.testNumber}-${i}`} className="dc-test"><div><h4>{formatDate(test.date)}</h4><span className={test.result === 'FAILED' ? 'dc-failed' : 'dc-passed'}>{test.result === 'PASSED' && <Check size={15} />}{test.result}</span></div><p>{test.mileage ? `${Number(test.mileage).toLocaleString('en-GB')} ${test.mileageUnit || ''}` : 'Mileage not recorded'}{test.expiryDate ? ` · Expiry ${formatDate(test.expiryDate)}` : ''}</p>{test.testNumber && <p>Test number: {test.testNumber}</p>}{test.defects.length > 0 && <ul>{test.defects.map((defect, n) => <li key={n}><b className={defect.dangerous ? 'dc-failed' : ''}>{defect.dangerous ? 'DANGEROUS' : defect.type}</b> {defect.text}</li>)}</ul>}</article>) : <p>No completed MOT tests are recorded for this vehicle.</p>}</details>
      <p className="dc-data-source">Source: DVSA, under the Open Government Licence. Checked {formatDate(result.checkedAt)}. Records alone do not establish that a vehicle is safe to drive. <a href="https://www.gov.uk/check-mot-history" target="_blank" rel="noreferrer">View GOV.UK<ExternalLink size={14} /></a></p>
    </div>}
  </div></section>;
}
