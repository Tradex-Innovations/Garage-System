'use client';

import EnquiryForm from './EnquiryForm';
import WebsiteDialog from './WebsiteDialog';

export default function EnquiryDialog({ modal, close }) {
  return (
    <WebsiteDialog titleId="enquiry-title" closeLabel="Close enquiry" close={close}>
      <h2 id="enquiry-title">How can we help?</h2>
      <EnquiryForm initialService={modal.slug} initialJob={modal.job} initialRegistration={modal.reg} initialDetails={modal.details} />
    </WebsiteDialog>
  );
}
