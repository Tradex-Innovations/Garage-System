'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function WebsiteDialog({ titleId, closeLabel, close, className = '', returnFocusRef, children }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    const focusBefore = returnFocusRef?.current || document.activeElement;
    const previousOverflow = document.body.style.overflow;

    element.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      if (element.open) element.close();
      document.body.style.overflow = previousOverflow;
      focusBefore?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      className={`dc-dialog ${className}`}
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        close();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="dc-dialog-inner">
        <button className="dc-dialog-close" type="button" aria-label={closeLabel} onClick={close}>
          <X size={22} aria-hidden="true" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
