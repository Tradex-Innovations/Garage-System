'use client';

import { useState } from 'react';
import { Copy, Mail, MessageCircle, Pencil } from 'lucide-react';
import { site } from '../lib/site';

export default function EmailDraft({ draft, edit }) {
  const [copied, setCopied] = useState(false);
  return <div className="dc-email-draft"><span className="dc-success-icon"><Mail size={34} /></span><h2>Finish sending your email.</h2><p>Your enquiry is ready. Open your email app, review the message and send it to the workshop. You can attach photos there.</p><div className="dc-form-actions"><a className="dc-btn dc-primary" href={draft.href}><Mail size={18} />Open email app</a><button type="button" className="dc-btn dc-outline" onClick={async () => { try { await navigator.clipboard.writeText(`${draft.subject}\n\n${draft.body}`); setCopied(true); } catch { setCopied(false); } }}><Copy size={18} />{copied ? 'Copied' : 'Copy details'}</button></div><details className="dc-draft-details"><summary>View your enquiry</summary><pre>{draft.body}</pre></details><p>Email: <a href={`mailto:${site.email}`}>{site.email}</a></p><div className="dc-email-alternatives"><button type="button" className="dc-text-link" onClick={edit}><Pencil size={17} />Edit details</button><a className="dc-text-link" href={`${site.whatsapp}?text=${encodeURIComponent(draft.body)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} />Contact on WhatsApp</a></div><p className="dc-form-footnote">Your enquiry has not been sent from this page. Complete sending in your email app or WhatsApp.</p></div>;
}
