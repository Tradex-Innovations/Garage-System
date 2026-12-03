'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import EnquiryForm from './EnquiryForm';

export default function EnquiryDialog({ modal, close }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    const focusBefore = document.activeElement;
    element.showModal();
    const previous = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { if (element.open) element.close(); document.body.style.overflow = previous; focusBefore?.focus(); };
  }, []);
  return <dialog className="dc-dialog" ref={dialog} aria-labelledby="enquiry-title" onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) close(); }}><div className="dc-dialog-inner"><button className="dc-dialog-close" type="button" aria-label="Close enquiry" onClick={close}><X size={22} /></button><h2 id="enquiry-title">How can we help?</h2><EnquiryForm initialService={modal.slug} initialRegistration={modal.reg} initialDetails={modal.details} /></div></dialog>;
}
