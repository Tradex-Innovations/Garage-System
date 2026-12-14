'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, Snowflake, TreePine } from 'lucide-react';
import { christmasHours, christmasNoticeKey, formatDate } from '../lib/dates.mjs';
import { useChristmasExperience } from './ChristmasExperience';
import WebsiteDialog from './WebsiteDialog';

function HoursList() {
  return (
    <dl className="dc-christmas-hours">
      {Object.entries(christmasHours).map(([date, hours]) => (
        <div key={date}>
          <dt><time dateTime={date}>{formatDate(date)}</time></dt>
          <dd className={hours ? undefined : 'dc-christmas-closed'}>
            {hours ? `${hours.opens}–${hours.closes}` : 'Closed'}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ChristmasHours() {
  const { active } = useChristmasExperience();
  return active && (
    <div className="dc-christmas-inline">
      <h3><TreePine size={16} aria-hidden="true" /> Christmas opening hours</h3>
      <HoursList />
    </div>
  );
}

export function ChristmasHero() {
  const { active } = useChristmasExperience();
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!active || window.location.hash || document.querySelector('dialog[open]')) return;
    try {
      if (sessionStorage.getItem(christmasNoticeKey)) return;
      sessionStorage.setItem(christmasNoticeKey, '1');
    } catch {
      // The notice still works when browser storage is unavailable.
    }
    setOpen(true);
  }, [active]);

  if (!active) return null;

  return <>
    <button type="button" className="dc-christmas-trigger" aria-haspopup="dialog" ref={trigger} onClick={() => setOpen(true)}>
      <Snowflake size={17} aria-hidden="true" /> Christmas hours
    </button>
    {open && (
      <WebsiteDialog className="dc-christmas-dialog" titleId={titleId} closeLabel="Close Christmas hours" close={() => setOpen(false)} returnFocusRef={trigger}>
        <div className="dc-christmas-heading">
          <TreePine size={28} aria-hidden="true" />
          <h2 id={titleId}>Christmas opening hours</h2>
        </div>
        <div className="dc-christmas-dialog-content">
          <HoursList />
          <p>All times are UK local time.</p>
          <button type="button" className="dc-btn dc-primary" onClick={() => setOpen(false)}>
            <Check aria-hidden="true" /> Got it
          </button>
        </div>
      </WebsiteDialog>
    )}
  </>;
}
