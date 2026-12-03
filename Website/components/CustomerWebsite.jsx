'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, CarFront, Check, CheckCheck, ChevronDown, ChevronsLeftRight, ClipboardCheck, Clock3, ExternalLink, Gauge, MapPin, Menu, MessageCircle, Paintbrush, Phone, Receipt, Search, Send, ShieldCheck, Sparkles, Truck, Upload, Wrench, X } from 'lucide-react';
import { services } from '../lib/services';
import { Header, Footer } from './Chrome';
import MotSearch from './MotSearch';
import EnquiryDialog from './EnquiryDialog';
import { withBasePath } from '../lib/hosting';

const icons = { ClipboardCheck, Gauge, Wrench, Paintbrush, Truck };
const maps = 'https://www.google.com/maps/search/?api=1&query=DC+Motors+Ltd+Neptune+Business+Park+Cheltenham+GL51+9FB';
const whatsapp = 'https://wa.me/447598041341';
const faq = [
  ['Is my appointment confirmed when I submit a request?', 'Send us your vehicle details and a preferred visit date. The workshop will contact you to agree the work and confirm a time. Sending an enquiry does not confirm an appointment.'],
  ['Can I get a quote before bringing my car in?', 'Yes. Choose a repair, wrapping or branding quote and describe what you need. Photos can help explain your enquiry. Some work may require an inspection before a final price can be agreed.'],
  ['Do you offer MOT preparation?', 'Yes. Select MOT & preparation and let us know that you would like a preparation check. The team can discuss what your vehicle needs before the test.'],
  ['Can I pay my invoice online?', 'The View & pay invoice link opens the existing DC Motors billing website. Payments are handled securely on the billing website.'],
  ['Where are you and when are you open?', 'Find us at Unit 02, Neptune Business Park, Cheltenham, GL51 9FB. Published opening hours are Monday to Friday, 9:30am–6pm and Saturday, 9:30am–3pm. Closed on Sunday.'],
];

function Icon({ name, ...props }) { const Component = icons[name] || CarFront; return <Component aria-hidden="true" {...props} />; }
function Eyebrow({ children, light = false }) { return <p className={`dc-eyebrow ${light ? 'dc-eyebrow-light' : ''}`}><span />{children}</p>; }

export default function CustomerWebsite({ serviceSlug }) {
  const selected = services.find(s => s.slug === serviceSlug);
  const [modal, setModal] = useState(null);
  const [finish, setFinish] = useState('Ocean blue');
  const [comparison, setComparison] = useState(55);
  const root = useRef(null);
  const home = '/';
  function openRequest(slug = 'servicing') { setModal({ kind: 'request', slug }); }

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
    <Header />

    <main id="main">
      {selected ? <>
        <section className="dc-service-hero dc-container">
          <Link href={`${home}#services`} className="dc-back"><ArrowLeft size={16} />All services</Link>
          <div className="dc-service-hero-grid"><div><Eyebrow>{selected.tag} / CHELTENHAM</Eyebrow><h1>{selected.title}<span>With care, by DC.</span></h1><p>{selected.intro}</p><button className="dc-btn dc-primary" onClick={() => openRequest(selected.slug)}><Icon name={selected.icon} size={18} />{selected.action}</button></div><img src={withBasePath(`/website/${selected.image}`)} alt={`${selected.short} automotive inspiration`} /></div>
        </section>
        <section className="dc-container dc-service-details" data-reveal><div><Eyebrow>MADE STRAIGHTFORWARD</Eyebrow><h2>A clear next step.<br />A car in good hands.</h2></div><div>{selected.includes.map((item, i) => <div className="dc-inclusion" key={item}><Check size={20} /><h3>{item}</h3><Check size={20} /></div>)}</div></section>
      </> : <>
        <section className="dc-hero">
          <img className="dc-hero-image" src={withBasePath('/website/hero.jpg')} alt="Black performance car on the open road" fetchPriority="high" />
          <div className="dc-hero-shade" />
          <div className="dc-hero-content"><Eyebrow light>PRECISION. PASSION. PEACE OF MIND.</Eyebrow><h1>Your car.<br /><span>Our craft.</span></h1><p>From the everyday essentials to a whole new look.<br className="dc-desktop-break" /> Expert car care, right here in Cheltenham.</p><div className="dc-hero-actions"><button className="dc-btn dc-primary" onClick={() => openRequest()}><CalendarDays size={18} />Book a service</button><button className="dc-btn dc-glass" onClick={() => openRequest('wrapping')}><Paintbrush size={18} />Get a custom quote</button></div></div>
          <div className="dc-hero-caption"><span>DRIVEN BY THE DETAILS</span><p>Maintained. Repaired. Personalised.</p></div>
          <a className="dc-explore" href="#services" aria-label="Explore our services"><ArrowDown size={19} /></a>

        </section>
        <div className="dc-trust-strip dc-container"><span><Wrench />Mechanical know-how</span><i /><span><ShieldCheck />Care with confidence</span><i /><span><Paintbrush />A finish that feels like you</span><i /><span><MapPin />One Cheltenham workshop</span></div>
      </>}

      <section id="services" className="dc-section dc-container">
        <div className="dc-section-heading" data-reveal><div><Eyebrow>ONE WORKSHOP. EVERY DETAIL.</Eyebrow><h2>{selected ? 'More ways to care for your car.' : <>Whatever your car needs.<br /><span>We’re here for it.</span></>}</h2></div></div>
        <div className="dc-services">{services.filter(s => s.slug !== selected?.slug).map((s, i) => <Link href={`${home}services/${s.slug}/`} className={`dc-service-card ${i === 3 ? 'dc-featured-service' : ''}`} key={s.slug} data-reveal style={{ '--delay': `${i % 3 * 70}ms` }}><div className="dc-card-top"><span className="dc-service-icon"><Icon name={s.icon} size={27} /></span></div><span className="dc-card-tag">{s.tag}</span><h3>{s.title}</h3><div className="dc-card-bottom"><span>Explore service</span><span className="dc-card-arrow"><Search size={19} /></span></div></Link>)}</div>
      </section>

      <MotSearch onBook={registration => setModal({ kind: 'request', slug: 'mot', reg: registration })} />

      <section id="customise" className="dc-customise"><div className="dc-container"><div className="dc-section-heading" data-reveal><div><Eyebrow light>YOUR VISION. OUR ATTENTION TO DETAIL.</Eyebrow><h2>Same car.<br /><span>Different feeling.</span></h2></div><button className="dc-text-link" onClick={() => openRequest('wrapping')}><Paintbrush size={18} />Let’s create your new look</button></div>
        <div className="dc-finish-layout" data-reveal><div className="dc-comparison" style={{ '--split': `${comparison}%`, '--finish-filter': finish === 'Ocean blue' ? 'sepia(.5) saturate(2) hue-rotate(155deg)' : finish === 'Warm bronze' ? 'sepia(.8) saturate(1.2)' : 'grayscale(1) brightness(.65)' }}><img className="dc-after" src={withBasePath('/website/finish.jpg')} alt={`Illustrative ${finish.toLowerCase()} vehicle finish`} loading="lazy" /><div className="dc-before"><img src={withBasePath('/website/finish.jpg')} alt="Original vehicle photograph" loading="lazy" /></div><span className="dc-compare-label dc-label-before">ORIGINAL</span><span className="dc-compare-label dc-label-after">FINISH CONCEPT</span><div className="dc-divider"><span><ChevronsLeftRight size={23} /></span></div><input type="range" min="0" max="100" value={comparison} onChange={e => setComparison(Number(e.target.value))} aria-label="Compare original and concept finish" aria-valuetext={`${comparison}% original image visible`} /><span className="dc-compare-hint">Drag to explore the difference</span></div>
          <div className="dc-finish-panel"><span className="dc-card-tag">THE FINISH EXPLORER</span><h3>A little inspiration<br /> for your next chapter.</h3><p>Explore a few colour moods, then tell us what you have in mind.</p><div className="dc-swatches" role="group" aria-label="Choose concept finish">{[['Ocean blue', '#2585ba'], ['Warm bronze', '#aa7f50'], ['Graphite', '#66717d']].map(([label, colour]) => <button key={label} aria-label={label} aria-pressed={finish === label} onClick={() => setFinish(label)} style={{ '--swatch': colour }}>{finish === label && <Check size={17} />}</button>)}</div><strong>{finish}</strong><button className="dc-btn dc-primary" onClick={() => setModal({ kind: 'request', slug: 'wrapping', details: `I’m interested in a ${finish.toLowerCase()} finish.` })}><Sparkles size={17} />Make it yours</button></div></div>
        <div className="dc-custom-options">{services.slice(3).map(s => <Link key={s.slug} href={`${home}services/${s.slug}/`}><Icon name={s.icon} size={22} /><span>{s.title}</span></Link>)}</div>
      </div></section>

      <section className="dc-section dc-container dc-process" data-reveal><div><Eyebrow>LESS HASSLE. MORE OPEN ROAD.</Eyebrow><h2>Great car care.<br /><span>Three simple steps.</span></h2><button className="dc-text-link" onClick={() => openRequest()}><CalendarDays size={18} />Start your request<ArrowRight size={18} /></button></div><div className="dc-steps">{[['01', 'Tell us what you need', 'Choose a service, share your vehicle details and tell us your preferred visit date.', CarFront], ['02', 'We agree the details', 'Our team reviews your enquiry and confirms the work and appointment.', MessageCircle], ['03', 'Leave it in our hands', 'Bring your vehicle in and we’ll take care of the agreed work.', CheckCheck]].map(([n, title, text, StepIcon]) => <div className="dc-step" key={n}><span className="dc-step-number">{n}</span><div><h3>{title}</h3><p>{text}</p></div><StepIcon size={23} /></div>)}</div></section>

      <section id="about" className="dc-container dc-about" data-reveal><div className="dc-about-photo"><img src={withBasePath('/website/workshop.jpg')} alt="Close-up of mechanical engine components" loading="lazy" /><span><Wrench size={19} />IT’S THE DETAILS THAT DRIVE US.</span></div><div className="dc-about-copy"><Eyebrow>MEET YOUR LOCAL WORKSHOP</Eyebrow><h2>Proper care.<br />Personal service.</h2><p>At DC Motors, we believe good car care starts with an honest conversation. From keeping your daily drive in shape to bringing a new look to life, we take pride in doing the work properly.</p><div className="dc-values"><div><Check />Clear advice, before the work begins</div><div><Check />Servicing, repairs and customisation together</div><div><Check />Right here in Cheltenham</div></div><a href={maps} target="_blank" rel="noreferrer" className="dc-text-link"><MessageCircle size={18} />Find us & read customer reviews</a></div></section>

      <section className="dc-container dc-sales" data-reveal><div><Eyebrow>YOUR NEXT CHAPTER</Eyebrow><h2>Looking for a<br />different set of keys?</h2><p>Explore the vehicles on our dedicated used-car website.</p><a href="https://carsales.dcmotorsltd.co.uk/" target="_blank" rel="noreferrer" className="dc-btn dc-dark"><CarFront size={18} />Explore used cars</a></div><img src={withBasePath('/website/car-sales.jpg')} loading="lazy" alt="Automotive inspiration for your next car, not a stock listing" /><span>INSPIRATION IMAGE · VIEW LIVE STOCK ON OUR SALES SITE</span></section>

      <section className="dc-container dc-section dc-faq" data-reveal><div><Eyebrow>A FEW HELPFUL ANSWERS</Eyebrow><h2>Before you<br /><span>hand over the keys.</span></h2><p>Something else on your mind?</p><a href={whatsapp} target="_blank" rel="noreferrer" className="dc-text-link"><MessageCircle size={18} />Chat with us on WhatsApp</a></div><div className="dc-questions">{faq.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}</div></section>

      <section id="contact" className="dc-contact"><div className="dc-container"><div className="dc-contact-heading"><Eyebrow light>GOOD TO MEET YOU. BETTER TO HELP YOU.</Eyebrow><h2>Let’s get you<br /><span>on your way.</span></h2><button className="dc-btn dc-white" onClick={() => openRequest()}><CalendarDays size={18} />Book your next visit</button></div><div className="dc-contact-details"><div><MapPin size={22} /><h3>Drop by the workshop</h3><p>Unit 02, Neptune Business Park<br />Cheltenham, GL51 9FB</p><a href={maps} target="_blank" rel="noreferrer">Get directions</a></div><div><Clock3 size={22} /><h3>When we’re here</h3><p>Monday–Friday <b>9:30am–6pm</b><br />Saturday <b>9:30am–3pm</b><br />Sunday <b>Closed</b></p></div><div><Phone size={22} /><h3>Let’s talk cars</h3><a href="tel:+441242783053">01242 783053</a><a href="tel:+447598041341">07598 041341</a><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp us<MessageCircle size={16} /></a></div></div></div></section>
    </main>

    <Footer />
    {modal && <EnquiryDialog modal={modal} close={() => setModal(null)} />}
  </div>;
}
