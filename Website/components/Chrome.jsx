'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, ChevronDown, Clock3, MapPin, Menu, MessageCircle, Phone, Receipt, X } from 'lucide-react';
import { site } from '../lib/site';
import { withBasePath } from '../lib/hosting';
import { ChristmasHours } from './ChristmasHours';

export function Header({ overlay = false, faqActive = false }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!overlay) return;
    const update = () => setScrolled(window.scrollY > 32);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [overlay]);
  return <div className={overlay ? `dc-home-chrome ${scrolled || open ? 'dc-home-chrome-solid' : ''}` : 'dc-chrome'}>
    <a className="dc-skip" href="#main">Skip to content</a>
    <div className="dc-utility"><div className="dc-container"><span><MapPin size={15} />Cheltenham</span><div><span className="dc-hours"><Clock3 size={15} />Mon–Fri 9:00–18:00 · Sat 9:30–15:00</span><a href={`tel:${site.telephone}`}><Phone size={15} />{site.phone}</a><a href="https://billing.dcmotorsltd.co.uk/" target="_blank" rel="noreferrer"><Receipt size={15} />View & pay invoice</a></div></div></div>
    <header className="dc-header"><div className="dc-container dc-nav">
      <Link className="dc-logo" href="/" aria-label="DC Motors home"><img src={withBasePath('/dc-motors-logo.png')} width="205" height="46" alt="DC Motors UK" /></Link>
      <nav aria-label="Main navigation" id="main-navigation" className={`dc-nav-links ${open ? 'dc-nav-open' : ''}`} onClick={() => setOpen(false)}>
        <Link href="/#services">Our services<ChevronDown size={15} /></Link>
        <Link href="/#about">Our workshop</Link>
        <Link href="/#mot">Check MOT</Link>
        <Link href="/faq/" aria-current={faqActive ? 'page' : undefined}>FAQ</Link>
        <Link href="/contact/">Contact</Link>
      </nav>
      <Link className="dc-btn dc-primary dc-nav-book" href="/book/"><CalendarDays size={18} />Book a visit</Link>
      <button className="dc-menu" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div></header>
  </div>;
}

export function Footer({ onBook }) {
  return <>
    <footer id="contact" className="dc-footer">
      <div className="dc-footer-art">
        <div className="dc-footer-car">
          <img
            src={withBasePath('/website/footer/technician-suv-illustration.png')}
            width="1712"
            height="659"
            alt="Technician working under the open bonnet of a coral-orange SUV"
            loading="lazy"
            decoding="async"
          />
          <div className="dc-footer-car-effects" aria-hidden="true">
            <span className="dc-footer-indicator dc-footer-indicator-mirror" />
            <span className="dc-footer-indicator dc-footer-indicator-rear" />
            <span className="dc-footer-smoke">
              <i /><i /><i /><i />
            </span>
          </div>
        </div>
      </div>
      <div className="dc-container">
        <div className="dc-footer-columns">
          <section>
            <h2>Opening hours</h2>
            <dl className="dc-footer-hours">
              <div><dt>Mon–Fri</dt><dd>9:00am–6pm</dd></div>
              <div><dt>Saturday</dt><dd>9:30am–3pm</dd></div>
              <div><dt>Sunday</dt><dd>Closed</dd></div>
            </dl>
            <ChristmasHours />
            <Link
              href="/book/"
              className="dc-btn dc-white dc-footer-book"
              aria-haspopup={onBook ? 'dialog' : undefined}
              onNavigate={onBook && (event => {
                event.preventDefault();
                onBook();
              })}
            >
              Book a visit
            </Link>
          </section>

          <div className="dc-footer-contact">
            <section>
              <h2>Email</h2>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </section>
            <section>
              <h2>Location</h2>
              <address>
                <a href={site.maps} target="_blank" rel="noreferrer" aria-label={`Get directions to ${site.address}`}>
                  {site.address}
                </a>
              </address>
            </section>
            <section className="dc-footer-contact-links">
              <h2>Phone</h2>
              <a href={`tel:${site.telephone}`}>{site.phone}</a>
              <a href={`tel:${site.mobileTelephone}`}>{site.mobile}</a>
            </section>
            <div className="dc-footer-contact-links">
              <a href={site.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
              <a href={site.facebook} target="_blank" rel="noreferrer">Facebook</a>
              <a href="https://billing.dcmotorsltd.co.uk/" target="_blank" rel="noreferrer">View &amp; pay invoice</a>
              <Link href="/privacy/">Privacy &amp; cookies</Link>
            </div>
            <small className="dc-footer-copyright">© {new Date().getFullYear()} {site.name}</small>
          </div>
        </div>

        <Link href="/" className="dc-footer-logo" aria-label="DC Motors home">
          <img
            src={withBasePath('/dc-motors-logo.png')}
            width={1329}
            height={297}
            alt="DC Motors UK"
            loading="lazy"
            decoding="async"
          />
        </Link>
      </div>
    </footer>
    <div className="dc-mobile-actions"><a href={`tel:${site.telephone}`}><Phone size={19} />Call</a><a href={site.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={19} />WhatsApp</a><Link href="/book/" className="dc-mobile-book"><CalendarDays size={19} />Book a visit</Link></div>
  </>;
}
