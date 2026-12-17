'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowRight, CalendarCheck, CalendarDays, CarFront, Check, CircleDot, ClipboardCheck, Cog, Droplets, Gauge, MapPin, MessageCircle, ScanLine, Settings2, ShieldCheck, Snowflake, Wrench } from 'lucide-react';
import { brakeJobs, jobsForService, publicServices, services } from '../lib/services';
import { site } from '../lib/site';
import { Header, Footer } from './Chrome';
import MotSearch from './MotSearch';
import CustomerReviews, { bookMyGarageListing, customerReviews, ServiceCustomerReview } from './CustomerReviews';
import HeroVideo from './HeroVideo';
import EnquiryDialog from './EnquiryDialog';
import WebsiteDialog from './WebsiteDialog';
import ServicePrice from './ServicePrice';
import { ChristmasHero } from './ChristmasHours';
import { withBasePath } from '../lib/hosting';

const icons = { ClipboardCheck, Gauge, Wrench, Settings2, CalendarCheck, ScanLine, Cog, Droplets, Snowflake, CircleDot };
const featuredServiceSlug = 'mot-service-package';
const homepageServiceLinks = new Set(['mot', 'full-service', featuredServiceSlug]);
const serviceCardOrder = new Map([
  featuredServiceSlug,
  'mot',
  'pre-mot',
  'full-service',
  'major-service',
  'diagnostic-check',
  'winter-health-check',
  'brake-repairs',
  'general-repairs',
  'clutch-replacement',
].map((slug, index) => [slug, index]));
const orderedServices = [...publicServices].sort((a, b) => (
  (serviceCardOrder.get(a.slug) ?? serviceCardOrder.size) - (serviceCardOrder.get(b.slug) ?? serviceCardOrder.size)
));
const partsSuppliers = [
  ['APD', 'apd.png'],
  ['GSF Car Parts', 'gsf.svg'],
  ['Euro Car Parts', 'euro-car-parts.svg', 'dc-supplier-logo-navy'],
  ['NAPA Auto Parts', 'napa.png'],
  ['Motor Parts Direct', 'motor-parts-direct.png'],
  ['Mercedes-Benz', 'mercedes-benz.webp', 'dc-supplier-logo-mercedes'],
  ['TSP', 'tsp.webp'],
];

function Icon({ name, ...props }) { const Component = icons[name] || CarFront; return <Component aria-hidden="true" {...props} />; }
function Eyebrow({ children }) { return <p className="dc-eyebrow"><span />{children}</p>; }

function PartsSuppliers() {
  return (
    <section className="dc-container dc-parts-suppliers" aria-labelledby="parts-suppliers-title" data-reveal>
      <h2 id="parts-suppliers-title">Parts suppliers</h2>
      <p>We source parts for servicing and repairs through a range of UK suppliers.</p>
      <div className="dc-supplier-window" role="group" aria-label="Supplier logos" tabIndex={0}>
        <div className="dc-supplier-track">
          {[false, true].map(duplicate => (
            <ul key={String(duplicate)} className="dc-supplier-logos" role="list" aria-hidden={duplicate || undefined}>
              {partsSuppliers.map(([name, logo, className]) => (
                <li key={name}>
                  <img
                    className={className}
                    src={withBasePath(`/website/suppliers/${logo}`)}
                    alt={duplicate ? '' : name}
                    loading="lazy"
                    decoding="async"
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceArtwork({ service, loading }) {
  return (
    <img
      className="dc-service-illustration"
      src={withBasePath(`/website/${service.image}`)}
      alt=""
      width={1080}
      height={720}
      loading={loading}
      decoding="async"
    />
  );
}

function BrakeJobList({ request }) {
  return <ul className="dc-brake-jobs" role="list" aria-label="Brake repair options">
    {brakeJobs.map(job => <li key={job.slug}>
      <button type="button" aria-haspopup="dialog" onClick={() => request(job.title)}>
        <span>{job.title}</span>
        <strong>{job.price}</strong>
      </button>
    </li>)}
  </ul>;
}

function ServiceDialog({ service, close, request }) {
  const jobs = jobsForService(service.slug);
  return (
    <WebsiteDialog className="dc-service-dialog" titleId="service-preview-title" closeLabel="Close service details" close={close}>
      <ServiceArtwork service={service} />
      <div className="dc-service-dialog-content">
        <h2 id="service-preview-title">{service.title}</h2>
        <ServicePrice service={service} />
        <p>{service.intro}</p>
        {jobs.length > 0 && (
          <div className="dc-service-jobs">
            <h3>Choose a job</h3>
            {service.slug === 'brake-repairs' ? <BrakeJobList request={request} /> : <ul role="list">
              {jobs.map(job => <li key={job}>
                <button type="button" className="dc-btn dc-outline" onClick={() => request(job)}>{job}</button>
              </li>)}
            </ul>}
          </div>
        )}
        <ul className="dc-service-dialog-inclusions">
          {service.includes.map(item => (
            <li key={item}><Check size={18} aria-hidden="true" />{item}</li>
          ))}
        </ul>
        <button type="button" className="dc-btn dc-primary" onClick={() => request()}>
          <Icon name={service.icon} size={18} />{service.action}
        </button>
      </div>
    </WebsiteDialog>
  );
}

function MotVisitDetails() {
  return (
    <section className="dc-container dc-service-details dc-mot-visit" aria-labelledby="mot-visit-title">
      <div>
        <h2 id="mot-visit-title">Plan your MOT visit</h2>
        <p>Find DC Motors at {site.address}.</p>
        <a href={site.maps} className="dc-text-link" target="_blank" rel="noreferrer">
          <MapPin size={18} aria-hidden="true" />Get directions to the garage
        </a>
      </div>
      <div className="dc-mot-visit-details">
        <div>
          <h3>Request an appointment</h3>
          <p>Send your vehicle registration and preferred date. The workshop will get back to you to confirm a time.</p>
        </div>
        <div>
          <h3>If the MOT finds a problem</h3>
          <p>We’ll explain the findings and discuss any repairs with you. You can <Link href="/services/general-repairs/" className="dc-inline-link">request a repair quote</Link> before agreeing to the work.</p>
        </div>
        <div>
          <h3>Book an MOT and service together</h3>
          <p>If your car is also due for a service, choose our <Link href="/services/mot-service-package/" className="dc-inline-link">MOT and car service package</Link> to arrange both in one visit.</p>
        </div>
      </div>
    </section>
  );
}

export default function CustomerWebsite({ serviceSlug }) {
  const selected = services.find(s => s.slug === serviceSlug);
  const serviceReview = customerReviews.find(review => review.serviceSlug === serviceSlug);
  const isMotPage = selected?.slug === 'mot';
  const [modal, setModal] = useState(null);
  const root = useRef(null);
  const home = '/';
  function openRequest(slug = 'full-service', { details, job } = {}) { setModal({ kind: 'request', slug, details, job }); }
  function closeModal() { setModal(null); }

  useEffect(() => {
    const nodes = root.current?.querySelectorAll('[data-reveal]') || [];
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('dc-in-view'); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    nodes.forEach(node => { node.classList.add('dc-will-reveal'); observer.observe(node); });
    return () => observer.disconnect();
  }, []);

  return <div className="dc-site" ref={root}>
    <Header overlay={!selected} />

    <main id="main">
      {selected ? <>
        <section className="dc-service-hero dc-container">
          <Link href={`${home}#services`} className="dc-back"><ArrowLeft size={16} />All services</Link>
          <div className="dc-service-hero-grid">
            <div>
              <Eyebrow>{selected.tag} / CHELTENHAM</Eyebrow>
              <h1>{isMotPage ? 'MOT testing in Cheltenham' : <>{selected.title}<span>With care, by DC.</span></>}</h1>
              <ServicePrice service={selected} />
              <p>{selected.intro}</p>
              <button className="dc-btn dc-primary" onClick={() => openRequest(selected.slug)}>
                <Icon name={selected.icon} size={18} />{selected.action}
              </button>
              {serviceReview && (
                <>
                  <a href={bookMyGarageListing} target="_blank" rel="noreferrer" className="dc-service-price-link dc-inline-link">
                    Check price and availability on BookMyGarage
                  </a>
                  <ServiceCustomerReview review={serviceReview} />
                </>
              )}
            </div>
            <ServiceArtwork service={selected} />
          </div>
          {selected.slug === 'brake-repairs' && <BrakeJobList request={job => openRequest(selected.slug, { job })} />}
        </section>
        {isMotPage ? <MotVisitDetails /> : (
          <section className="dc-container dc-service-details" data-reveal><div><Eyebrow>MADE STRAIGHTFORWARD</Eyebrow><h2>A clear next step.<br />A car in good hands.</h2></div><div>{selected.includes.map(item => <div className="dc-inclusion" key={item}><Check size={20} /><h3>{item}</h3><Check size={20} /></div>)}</div></section>
        )}
      </> : <>
        <section className="dc-hero dc-video-hero" aria-label="DC Motors workshop">
          <HeroVideo />
          <div className="dc-hero-content dc-container"><h1>Your car.<br /><span>Our craft.</span></h1><p>MOT, servicing & repairs.<br />Expert car care in Cheltenham.</p><div className="dc-hero-actions"><button className="dc-btn dc-primary" onClick={() => openRequest()}><CalendarDays size={18} />Book a service</button><button className="dc-btn dc-glass" onClick={() => openRequest('general-repairs')}><Wrench size={18} />Get a repair quote</button></div></div>
          <a className="dc-explore" href="#services" aria-label="Explore our services"><ArrowDown size={19} /></a>
          <ChristmasHero />
        </section>
        <div className="dc-trust-strip dc-container"><span><Wrench />Mechanical know-how</span><i /><span><ShieldCheck />Care with confidence</span><i /><span><ClipboardCheck />MOT, servicing & repairs</span><i /><span><MapPin />One Cheltenham workshop</span></div>
      </>}

      <section id="services" className="dc-section dc-container dc-services-section">
        <div className="dc-section-heading" data-reveal><div><h2>{selected ? 'More ways to care for your car.' : <>Whatever your car needs.<br /><span>We’re here for it.</span></>}</h2></div></div>
        <div className="dc-services">
          {orderedServices.filter(service => service.slug !== selected?.slug).map((service, index) => {
            const opensPreview = Boolean(selected) || !homepageServiceLinks.has(service.slug);
            return (
              <article
                className={`dc-service-card${!selected && service.slug === featuredServiceSlug ? ' dc-featured-service' : ''}`}
                key={service.slug}
                data-reveal
                style={{ '--delay': `${selected ? (index % 3) * 75 : index === 0 ? 0 : 130 + ((index - 1) % 3) * 75}ms` }}
              >
                <div className="dc-service-card-artwork">
                  <ServiceArtwork service={service} loading="lazy" />
                </div>
                <div className="dc-service-card-content">
                  <h3>
                    <Link
                      href={`${home}services/${service.slug}/`}
                      className="dc-service-card-title"
                      aria-haspopup={opensPreview ? 'dialog' : undefined}
                      prefetch={false}
                      onNavigate={opensPreview ? event => {
                        event.preventDefault();
                        setModal({ kind: 'service', service });
                      } : undefined}
                    >
                      {service.title}
                    </Link>
                  </h3>
                  <ServicePrice service={service} />
                  <p>{service.summary}</p>
                  {service.slug === 'brake-repairs' && <BrakeJobList request={job => openRequest(service.slug, { job })} />}
                  <button
                    type="button"
                    className="dc-btn dc-outline dc-service-card-action"
                    aria-haspopup="dialog"
                    onClick={() => openRequest(service.slug, { details: service.priceAction && 'Please let me know the price for this service.' })}
                  >
                    <Icon name={service.icon} size={18} />{service.priceAction || service.action}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <MotSearch onBook={registration => setModal({ kind: 'request', slug: 'mot', reg: registration })} />

      <section id="how-it-works" className="dc-section dc-process" aria-labelledby="process-title">
        <div className="dc-process-hero">
          <div className="dc-container dc-process-copy">
            <div data-reveal>
              <h2 id="process-title">Great car care.<br /><span>Three simple steps.</span></h2>
              <button className="dc-text-link" type="button" onClick={() => openRequest()}>
                <CalendarDays size={18} aria-hidden="true" />Start your request<ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="dc-process-landscape" data-reveal style={{ '--delay': '100ms' }}>
            <img
              className="dc-process-artwork"
              src={withBasePath('/website/cheltenham-fiesta-drone.webp')}
              alt="A blue Ford Fiesta on a winding hillside road overlooking Cheltenham"
              width={1536}
              height={1024}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <ol className="dc-container dc-steps" role="list" data-reveal>
          {[
            ['01', 'Tell us what you need', 'Choose a service, share your vehicle details and tell us your preferred visit date.'],
            ['02', 'We agree the details', 'Our team reviews your enquiry and confirms the work and appointment.'],
            ['03', 'Leave it in our hands', 'Bring your vehicle in and we’ll take care of the agreed work.'],
          ].map(([number, title, description], index) => (
            <li className="dc-step" key={number} data-reveal style={{ '--delay': `${index * 110}ms` }}>
              <span className="dc-step-number" aria-hidden="true">{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="about" className="dc-container dc-about">
        <div className="dc-about-gallery" role="group" aria-label="Photos of the DC Motors workshop">
          <img
            className="dc-about-gallery-lead"
            data-reveal
            src={withBasePath('/website/workshop-exterior.jpg')}
            alt="Aerial view of DC Motors at Unit 02, Neptune Business Park"
            width={1536}
            height={864}
            loading="lazy"
            decoding="async"
          />
          <img
            src={withBasePath('/website/workshop-entrance.webp')}
            data-reveal
            style={{ '--delay': '100ms' }}
            alt="The signed entrance to DC Motors"
            width={382}
            height={510}
            loading="lazy"
            decoding="async"
          />
          <img
            src={withBasePath('/website/workshop-interior.jpg')}
            data-reveal
            style={{ '--delay': '190ms' }}
            alt="Cars and lifts inside the DC Motors workshop"
            width={600}
            height={450}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="dc-about-copy" data-reveal style={{ '--delay': '130ms' }}>
          <h2>Proper care.<br />Personal service.</h2>
          <p>At DC Motors, we believe good car care starts with an honest conversation. From {selected ? 'your MOT' : <Link href="/services/mot/" className="dc-inline-link">MOT testing in Cheltenham</Link>} and regular servicing to diagnosing a fault, we take pride in doing the work properly.</p>
          <div className="dc-values">
            <div><Check />Clear advice, before the work begins</div>
            <div><Check />MOT testing, servicing and repairs together</div>
            <div><Check />Right here in Cheltenham</div>
          </div>
          <figure className="dc-about-map">
            <iframe
              title="Google Map of DC Motors in Cheltenham"
              src={site.mapEmbed}
              width={600}
              height={220}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <figcaption>{site.address}</figcaption>
          </figure>
          <a href={site.maps} target="_blank" rel="noreferrer" className="dc-text-link">
            <MessageCircle size={18} />Find us &amp; read customer reviews
          </a>
        </div>
      </section>

      <PartsSuppliers />

      {!serviceReview && <CustomerReviews />}

    </main>

    <Footer onBook={() => openRequest()} />
    {modal?.kind === 'service' && (
      <ServiceDialog service={modal.service} close={closeModal} request={job => openRequest(modal.service.slug, { job })} />
    )}
    {modal?.kind === 'request' && <EnquiryDialog modal={modal} close={closeModal} />}
  </div>;
}
