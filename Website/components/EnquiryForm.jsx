'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Check, CheckCheck, ChevronLeft, LoaderCircle, Mail, Phone, Send, ShieldCheck, Upload } from 'lucide-react';
import { jobsForService, pricingForService, publicServices, services } from '../lib/services';
import PreferredVisit from './PreferredVisit';
import { staticHosting, withBasePath } from '../lib/hosting';
import { emailDraft } from '../lib/email-draft.mjs';
import EmailDraft from './EmailDraft';
import ServicePrice from './ServicePrice';

export default function EnquiryForm({ initialService = 'full-service', initialJob = '', initialRegistration = '', initialDetails = '', readBookingQuery = false }) {
  const initialOption = services.find(service => service.slug === initialService);
  const [step, setStep] = useState(1);
  const [slug, setSlug] = useState(initialOption?.parentSlug || initialService);
  const [form, setForm] = useState({ job: initialOption?.parentSlug ? initialOption.title : initialJob, registration: initialRegistration, vehicle: '', details: initialDetails, name: '', email: '', phone: '', privacy: false, website: '' });
  const [visit, setVisit] = useState(false);
  const [preferred, setPreferred] = useState({ date: '', time: '' });
  const [photos, setPhotos] = useState([]);
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [draft, setDraft] = useState(null);
  const submitting = useRef(false);
  const service = publicServices.find(s => s.slug === slug) || publicServices[1];
  const jobs = jobsForService(service.slug);
  const quote = Boolean(service.requiresDetails);
  const update = (key, value) => setForm(old => ({ ...old, [key]: value }));

  async function refreshToken() {
    const response = await fetch(withBasePath('/api/enquiries'));
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'The enquiry form is temporarily unavailable.');
    setToken(data.token); return data.token;
  }
  useEffect(() => {
    if (!staticHosting) refreshToken().catch(() => {});
    if (readBookingQuery) {
      const params = new URLSearchParams(window.location.search);
      const requestedService = services.find(service => service.slug === params.get('service'));
      if (requestedService) {
        setSlug(requestedService.parentSlug || requestedService.slug);
        update('job', requestedService.parentSlug ? requestedService.title : '');
      }
      const registration = (params.get('registration') || '').replace(/[^A-Za-z0-9 ]/g, '').slice(0, 10);
      if (registration) update('registration', registration);
    }
  }, []);

  async function submit(event) {
    event.preventDefault(); setError('');
    if (step === 1) { if (visit && (!preferred.date || !preferred.time)) { setError('Choose your preferred date and time, or untick the visit preference.'); return; } setStep(2); return; }
    if (staticHosting) {
      if (!/^(?:\+44\d{9,10}|0\d{9,10})$/.test(form.phone.replace(/[\s()-]/g, ''))) { setError('Enter a UK phone number starting with 0 or +44.'); return; }
      if (!form.privacy || form.website) { setError('Please check your details and acknowledge the privacy notice.'); return; }
      setDraft(emailDraft({ form, service, visit, preferred }));
      return;
    }
    if (submitting.current) return;
    submitting.current = true; setBusy(true);
    try {
      const payload = new FormData();
      payload.set('token', token || await refreshToken()); payload.set('service', slug);
      for (const [key, value] of Object.entries(form)) payload.set(key, String(value));
      payload.set('date', visit ? preferred.date : ''); payload.set('time', visit ? preferred.time : '');
      photos.forEach(photo => payload.append('photos', photo));
      const response = await fetch(withBasePath('/api/enquiries'), { method: 'POST', body: payload });
      const data = await response.json();
      if (!response.ok) {
        if (data.code === 'EXPIRED_FORM_TOKEN' || data.code === 'INVALID_FORM_TOKEN') await refreshToken().catch(() => {});
        throw new Error(data.error || 'Your enquiry could not be sent. Please try again.');
      }
      setReceipt(data.reference);
    } catch (error) { setError(error.message || 'Unable to connect. Please email or call the workshop.'); }
    finally { submitting.current = false; setBusy(false); }
  }

  if (draft) return <EmailDraft draft={draft} edit={() => setDraft(null)} />;
  if (receipt) return <div className="dc-success" role="status"><span className="dc-success-icon"><CheckCheck size={34} /></span><h2>Enquiry sent.</h2><p>Your reference is <strong>{receipt}</strong>.</p><div className="dc-receipt"><Mail size={27} /><div><strong>{service.title}</strong>{form.job && <span>{form.job}</span>}<span>{form.registration.toUpperCase()} · {form.vehicle}</span>{visit && <span>Preferred: {preferred.date} at {preferred.time}</span>}</div></div><p>The team will contact you using the details you provided. Your visit is confirmed only when the workshop agrees a time with you.</p><Link href="/" className="dc-btn dc-primary"><Check />Back to home</Link></div>;

  return <><div className="dc-form-steps" aria-label={`Step ${step} of 2`}><span className={step === 1 ? 'dc-current-step' : ''}><b>{step > 1 ? <Check size={13} /> : '1'}</b>Vehicle & enquiry</span><i /><span className={step === 2 ? 'dc-current-step' : ''}><b>2</b>Your details</span></div><form className="dc-form" onSubmit={submit} aria-label="Workshop enquiry" aria-busy={busy}>
    {step === 1 ? <>
      <label>How can we help?<select name="service" value={slug} onChange={event => {
        setSlug(event.target.value);
        update('job', '');
      }}>{publicServices.map(s => <option key={s.slug} value={s.slug}>{s.title}</option>)}</select></label>
      {jobs.length > 0 && <label>Specific job (optional)
        <select name="job" value={form.job} onChange={event => update('job', event.target.value)}>
          <option value="">Not sure or another job</option>
          {jobs.map(job => <option key={job} value={job}>{job}</option>)}
        </select>
      </label>}
      <ServicePrice service={pricingForService(service, form.job)} />
      <div className="dc-form-grid"><label>Vehicle registration<input name="registration" required pattern="[A-Za-z0-9 ]{2,10}" maxLength={10} autoCapitalize="characters" spellCheck={false} placeholder="AB12 CDE" value={form.registration} onChange={e => update('registration', e.target.value.toUpperCase())} /></label><label>Make & model<input name="vehicle" required maxLength={100} placeholder="e.g. Volkswagen Golf" value={form.vehicle} onChange={e => update('vehicle', e.target.value)} /></label></div>
      <label className="dc-checkbox"><input type="checkbox" checked={visit} onChange={e => setVisit(e.target.checked)} /><span>I have a preferred date and time.</span></label>
      {visit && <PreferredVisit value={preferred} onChange={setPreferred} />}
      <label>{quote ? 'Tell us what needs attention' : 'Anything we should know?'}<textarea name="details" rows={3} maxLength={3000} required={quote} placeholder={quote ? 'Describe the fault, warning lights or symptoms…' : 'Tell us what your vehicle needs…'} value={form.details} onChange={e => update('details', e.target.value)} /></label>
      {staticHosting ? <p className="dc-form-footnote"><Upload size={18} />You can attach photos when you send your email.</p> : <label className="dc-upload"><Upload size={20} /><span>Attach photos <small>Up to 3 JPG, PNG or WebP images. 5 MB each, 10 MB in total.</small></span><input aria-label="Attach photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e => { const files = Array.from(e.target.files || []); if (files.length > 3 || files.some(f => f.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) || files.reduce((sum, f) => sum + f.size, 0) > 10 * 1024 * 1024) { setError('Choose up to 3 JPG, PNG or WebP images, under 5 MB each and 10 MB in total.'); e.target.value = ''; setPhotos([]); return; } setError(''); setPhotos(files); }} />{photos.length > 0 && <small>{photos.map(f => f.name).join(', ')}</small>}</label>}
      <button type="submit" className="dc-btn dc-primary"><CalendarDays />Continue</button>
    </> : <>
      <label>Your name<input name="name" autoFocus autoComplete="name" required maxLength={100} placeholder="Alex Taylor" value={form.name} onChange={e => update('name', e.target.value)} /></label>
      <div className="dc-form-grid"><label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={25} placeholder="07700 900123" value={form.phone} onChange={e => update('phone', e.target.value)} /></label><label>Email address<input name="email" type="email" autoComplete="email" required maxLength={150} placeholder="alex@example.com" value={form.email} onChange={e => update('email', e.target.value)} /></label></div>
      <label className="dc-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={e => update('website', e.target.value)} /></label>
      <label className="dc-checkbox"><input type="checkbox" required checked={form.privacy} onChange={e => update('privacy', e.target.checked)} /><span>I have read the <Link href="/privacy/" target="_blank">privacy notice</Link> and understand DC Motors will use these details to respond to my enquiry.</span></label>
      <div className="dc-form-actions"><button type="button" className="dc-btn dc-outline" disabled={busy} onClick={() => { setStep(1); setError(''); }}><ChevronLeft />Back</button><button type="submit" className="dc-btn dc-primary" disabled={busy}>{busy ? <LoaderCircle className="dc-spin" /> : staticHosting ? <Mail /> : <Send />}{busy ? 'Sending…' : staticHosting ? 'Prepare email' : 'Send enquiry'}</button></div>
    </>}
  </form><p className="dc-form-footnote"><ShieldCheck size={17} />{staticHosting ? 'Review your details, then send them using your email app.' : 'Your enquiry goes directly to the workshop by email.'}</p>{error && <div className="dc-error" role="alert"><p>{error}</p><div className="dc-error-contact"><a href="mailto:info@dcmotorsltd.co.uk"><Mail size={16} />Email us</a><a href="tel:+441242783053"><Phone size={16} />01242 783053</a></div></div>}</>;
}
