'use client';

import { useId, useRef, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, CarFront, Check, ExternalLink, LoaderCircle, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { formatDate } from '../lib/dates.mjs';
import { staticHosting, withBasePath } from '../lib/hosting';
import WebsiteDialog from './WebsiteDialog';

const statuses = { failed: 'Latest test failed', expired: 'Recorded MOT has expired', 'pass-recorded': 'MOT pass recorded', 'first-test-due': 'First MOT due', 'first-test-overdue': 'First MOT due date has passed', unknown: 'MOT status unavailable' };

export default function MotSearch({ onBook }) {
  const [registration, setRegistration] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lookupCount, setLookupCount] = useState(0);
  const formId = useId();
  const resultTitleId = useId();
  const active = useRef(null);
  const searchButton = useRef(null);
  async function search(event) {
    event.preventDefault(); active.current?.abort();
    const controller = new AbortController(); active.current = controller;
    setLookupCount(count => count + 1);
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
  return <><section id="mot" className="dc-container" data-reveal><div className="dc-mot">
    <div className="dc-mot-feature">
      <div className="dc-mot-copy">
        <h2>Check your MOT.</h2>
        <p>{staticHosting
          ? 'See when your MOT expires and view your test history on GOV.UK.'
          : 'Type into the yellow plate to see your MOT expiry date and test history.'}</p>
      </div>
      <div className="dc-mot-controls">
        <div className="dc-mot-car">
          <img src={withBasePath('/website/mot-bentley.webp')} width={1050} height={700} alt="" loading="lazy" decoding="async" />
          {lookupCount > 0 && <div key={lookupCount} className="dc-mot-taillights" aria-hidden="true" />}
          <div className="dc-mot-plate">
            <svg className="dc-mot-plate-flag" viewBox="0 0 60 30" aria-hidden="true" focusable="false">
              <path fill="#012169" d="M0 0h60v30H0z" />
              <path stroke="#fff" strokeWidth="6" d="M0 0l60 30M60 0 0 30" />
              <path fill="#c8102e" d="M0 0l30 15h-5L0 3zm60 0L30 15v-3L54 0zm0 30L30 15h5l25 12zM0 30l30-15v3L6 30z" />
              <path stroke="#fff" strokeWidth="10" d="M30 0v30M0 15h60" />
              <path stroke="#c8102e" strokeWidth="6" d="M30 0v30M0 15h60" />
            </svg>
            {!staticHosting && <form id={formId} onSubmit={search} aria-label="MOT registration search" aria-busy={busy}>
              <input
                aria-label="Vehicle registration for MOT"
                required
                pattern="[A-Za-z0-9 ]{2,10}"
                maxLength={10}
                autoCapitalize="characters"
                spellCheck={false}
                autoComplete="off"
                placeholder="AB12 CDE"
                value={registration}
                onChange={event => {
                  active.current?.abort();
                  setBusy(false);
                  setRegistration(event.target.value.toUpperCase());
                  setResult(null);
                  setError('');
                }}
              />
            </form>}
          </div>
        </div>
        {staticHosting
          ? <a className="dc-btn dc-primary dc-mot-submit" href="https://www.gov.uk/check-mot-history" target="_blank" rel="noreferrer"><ExternalLink />Check on GOV.UK</a>
          : <button ref={searchButton} className="dc-btn dc-primary dc-mot-submit" form={formId} type="submit" disabled={busy}>{busy ? <LoaderCircle className="dc-spin" /> : <Search />}<span>{busy ? 'Searching…' : 'Check MOT'}</span></button>}
      </div>
    </div>
    {error && <div className="dc-mot-feedback" role="alert"><p>{error}</p><a href="https://www.gov.uk/check-mot-history" target="_blank" rel="noreferrer">Use the official GOV.UK checker<ExternalLink size={16} /></a></div>}
  </div></section>
    {result && <WebsiteDialog
      className="dc-mot-dialog"
      titleId={resultTitleId}
      closeLabel="Close MOT result"
      close={() => setResult(null)}
      returnFocusRef={searchButton}
    >
      <h2 id={resultTitleId}>MOT result</h2>
      <div className="dc-mot-record" role="region" aria-label="Vehicle MOT record">
      <div className="dc-mot-record-head"><div><span className="dc-reg-plate">{result.registration}</span><h3><CarFront size={22} />{[result.make, result.model].filter(Boolean).join(' ') || 'Vehicle found'}</h3><p>{[result.colour, result.fuel].filter(Boolean).join(' · ')}</p></div><span className={`dc-mot-status ${danger ? 'dc-mot-warning' : ''}`}>{danger ? <ShieldAlert /> : <ShieldCheck />}{statuses[result.status] || statuses.unknown}</span></div>
      <div className="dc-mot-summary"><div><span>{result.firstTestDue && !result.tests.length ? 'First MOT due' : 'Recorded certificate expiry'}</span><strong>{formatDate(result.firstTestDue || result.expiryDate)}</strong></div><div><span>Latest test</span><strong>{formatDate(result.tests[0]?.date)}</strong></div><div><span>Latest recorded mileage</span><strong>{result.tests[0]?.mileage ? `${Number(result.tests[0].mileage).toLocaleString('en-GB')} ${result.tests[0].mileageUnit || ''}` : 'Not recorded'}</strong></div></div>
      {result.recall === 'Yes' && <p className="dc-recall"><ShieldAlert size={20} />An outstanding safety recall is recorded. Contact the vehicle manufacturer.</p>}
      <div className="dc-mot-next"><p>{result.status === 'failed' ? 'The latest test failed. Review the defects below and contact us about repairs.' : 'Need an MOT test?'}</p>{onBook ? <button className="dc-btn dc-primary" onClick={() => { setResult(null); onBook(result.registration); }}><CalendarDays />Request an MOT</button> : <Link href={`/book/?service=mot&registration=${encodeURIComponent(result.registration)}`} onClick={() => setResult(null)} className="dc-btn dc-primary"><CalendarDays />Request an MOT</Link>}</div>
      <details className="dc-mot-history"><summary>View test history ({result.tests.length})</summary>{result.tests.length ? result.tests.map((test, i) => <article key={`${test.testNumber}-${i}`} className="dc-test"><div><h4>{formatDate(test.date)}</h4><span className={test.result === 'FAILED' ? 'dc-failed' : 'dc-passed'}>{test.result === 'PASSED' && <Check size={15} />}{test.result}</span></div><p>{test.mileage ? `${Number(test.mileage).toLocaleString('en-GB')} ${test.mileageUnit || ''}` : 'Mileage not recorded'}{test.expiryDate ? ` · Expiry ${formatDate(test.expiryDate)}` : ''}</p>{test.testNumber && <p>Test number: {test.testNumber}</p>}{test.defects.length > 0 && <ul>{test.defects.map((defect, n) => <li key={n}><b className={defect.dangerous ? 'dc-failed' : ''}>{defect.dangerous ? 'DANGEROUS' : defect.type}</b> {defect.text}</li>)}</ul>}</article>) : <p>No completed MOT tests are recorded for this vehicle.</p>}</details>
      <p className="dc-data-source">Source: DVSA, under the Open Government Licence. Checked {formatDate(result.checkedAt)}. Records alone do not establish that a vehicle is safe to drive. <a href="https://www.gov.uk/check-mot-history" target="_blank" rel="noreferrer">View GOV.UK<ExternalLink size={14} /></a></p>
      </div>
    </WebsiteDialog>}
  </>;
}
