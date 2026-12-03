'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowRight, CalendarCheck, CalendarDays, CarFront, Check, CheckCheck, ChevronDown, ClipboardCheck, Clock3, Cog, Gauge, MapPin, MessageCircle, Phone, ScanLine, Search, Settings2, ShieldCheck, Wrench } from 'lucide-react';
import { services } from '../lib/services';
import { Header, Footer } from './Chrome';
import MotSearch from './MotSearch';
import HeroVideo from './HeroVideo';
import EnquiryDialog from './EnquiryDialog';
import { withBasePath } from '../lib/hosting';

const icons = { ClipboardCheck, Gauge, Wrench, Settings2, CalendarCheck, ScanLine, Cog };
const maps = 'https://www.google.com/maps/search/?api=1&query=DC+Motors+Ltd+Neptune+Business+Park+Cheltenham+GL51+9FB';
const whatsapp = 'https://wa.me/447598041341';
const faq = [
  ['Is my appointment confirmed when I submit a request?', 'Send us your vehicle details and a preferred visit date. The workshop will contact you to agree the work and confirm a time. Sending an enquiry does not confirm an appointment.'],
  ['Can I get a quote before bringing my car in?', 'Yes. Choose the service you need and describe the work or symptoms. Photos can help explain your enquiry. Some work may require an inspection before a final price can be agreed.'],
  ['Can I arrange my MOT and service together?', 'Yes. Choose the MOT + service package and share your preferred date. Our team will confirm the service, price and appointment with you.'],
  ['Can I pay my invoice online?', 'The View & pay invoice link opens the existing DC Motors billing website. Payments are handled securely on the billing website.'],
  ['Where are you and when are you open?', 'Find us at Unit 02, Neptune Business Park, Cheltenham, GL51 9FB. Published opening hours are Monday to Friday, 9:30am–6pm and Saturday, 9:30am–3pm. Closed on Sunday.'],
];

function Icon({ name, ...props }) { const Component = icons[name] || CarFront; return <Component aria-hidden="true" {...props} />; }
function Eyebrow({ children, light = false }) { return <p className={`dc-eyebrow ${light ? 'dc-eyebrow-light' : ''}`}><span />{children}</p>; }

export default function CustomerWebsite({ serviceSlug }) {
  const selected = services.find(s => s.slug === serviceSlug);
  const [modal, setModal] = useState(null);
  const root = useRef(null);
  const home = '/';
  function openRequest(slug = 'full-service') { setModal({ kind: 'request', slug }); }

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
          <div className="dc-service-hero-grid"><div><Eyebrow>{selected.tag} / CHELTENHAM</Eyebrow><h1>{selected.title}<span>With care, by DC.</span></h1><p>{selected.intro}</p><button className="dc-btn dc-primary" onClick={() => openRequest(selected.slug)}><Icon name={selected.icon} size={18} />{selected.action}</button></div><img src={withBasePath(`/website/${selected.image}`)} alt={`${selected.short} automotive inspiration`} /></div>
        </section>
        <section className="dc-container dc-service-details" data-reveal><div><Eyebrow>MADE STRAIGHTFORWARD</Eyebrow><h2>A clear next step.<br />A car in good hands.</h2></div><div>{selected.includes.map((item, i) => <div className="dc-inclusion" key={item}><Check size={20} /><h3>{item}</h3><Check size={20} /></div>)}</div></section>
      </> : <>
        <section className="dc-hero dc-video-hero" aria-label="DC Motors workshop">
          <HeroVideo />
          <div className="dc-hero-shade" />
          <div className="dc-hero-content dc-container"><h1>Your car.<br /><span>Our craft.</span></h1><p>MOT, servicing & repairs.<br />Expert car care in Cheltenham.</p><div className="dc-hero-actions"><button className="dc-btn dc-primary" onClick={() => openRequest()}><CalendarDays size={18} />Book a service</button><button className="dc-btn dc-glass" onClick={() => openRequest('general-repairs')}><Wrench size={18} />Get a repair quote</button></div></div>
          <a className="dc-explore" href="#services" aria-label="Explore our services"><ArrowDown size={19} /></a>
        </section>
        <div className="dc-trust-strip dc-container"><span><Wrench />Mechanical know-how</span><i /><span><ShieldCheck />Care with confidence</span><i /><span><ClipboardCheck />MOT, servicing & repairs</span><i /><span><MapPin />One Cheltenham workshop</span></div>
      </>}

      <section id="services" className="dc-section dc-container">
        <div className="dc-section-heading" data-reveal><div><Eyebrow>ONE WORKSHOP. EVERY DETAIL.</Eyebrow><h2>{selected ? 'More ways to care for your car.' : <>Whatever your car needs.<br /><span>We’re here for it.</span></>}</h2></div></div>
        <div className="dc-services">{services.filter(s => s.slug !== selected?.slug).map((s, i) => <Link href={`${home}services/${s.slug}/`} className={`dc-service-card ${i === 3 ? 'dc-featured-service' : ''}`} key={s.slug} data-reveal style={{ '--delay': `${i % 3 * 70}ms` }}><div className="dc-card-top"><span className="dc-service-icon"><Icon name={s.icon} size={27} /></span></div><span className="dc-card-tag">{s.tag}</span><h3>{s.title}</h3><div className="dc-card-bottom"><span>Explore service</span><span className="dc-card-arrow"><Search size={19} /></span></div></Link>)}</div>
      </section>

      <MotSearch onBook={registration => setModal({ kind: 'request', slug: 'mot', reg: registration })} />

      <section className="dc-section dc-container dc-process" data-reveal><div><Eyebrow>LESS HASSLE. MORE OPEN ROAD.</Eyebrow><h2>Great car care.<br /><span>Three simple steps.</span></h2><button className="dc-text-link" onClick={() => openRequest()}><CalendarDays size={18} />Start your request<ArrowRight size={18} /></button></div><div className="dc-steps">{[['01', 'Tell us what you need', 'Choose a service, share your vehicle details and tell us your preferred visit date.', CarFront], ['02', 'We agree the details', 'Our team reviews your enquiry and confirms the work and appointment.', MessageCircle], ['03', 'Leave it in our hands', 'Bring your vehicle in and we’ll take care of the agreed work.', CheckCheck]].map(([n, title, text, StepIcon]) => <div className="dc-step" key={n}><span className="dc-step-number">{n}</span><div><h3>{title}</h3><p>{text}</p></div><StepIcon size={23} /></div>)}</div></section>

      <section id="about" className="dc-container dc-about" data-reveal><div className="dc-about-photo"><img src={withBasePath('/website/workshop.jpg')} alt="Close-up of mechanical engine components" loading="lazy" /><span><Wrench size={19} />IT’S THE DETAILS THAT DRIVE US.</span></div><div className="dc-about-copy"><Eyebrow>MEET YOUR LOCAL WORKSHOP</Eyebrow><h2>Proper care.<br />Personal service.</h2><p>At DC Motors, we believe good car care starts with an honest conversation. From your MOT and regular servicing to diagnosing a fault, we take pride in doing the work properly.</p><div className="dc-values"><div><Check />Clear advice, before the work begins</div><div><Check />MOT testing, servicing and repairs together</div><div><Check />Right here in Cheltenham</div></div><a href={maps} target="_blank" rel="noreferrer" className="dc-text-link"><MessageCircle size={18} />Find us & read customer reviews</a></div></section>

      <section className="dc-container dc-section dc-faq" data-reveal><div><Eyebrow>A FEW HELPFUL ANSWERS</Eyebrow><h2>Before you<br /><span>hand over the keys.</span></h2><p>Something else on your mind?</p><a href={whatsapp} target="_blank" rel="noreferrer" className="dc-text-link"><MessageCircle size={18} />Chat with us on WhatsApp</a></div><div className="dc-questions">{faq.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}</div></section>

      <section id="contact" className="dc-contact"><div className="dc-container"><div className="dc-contact-heading"><Eyebrow light>GOOD TO MEET YOU. BETTER TO HELP YOU.</Eyebrow><h2>Let’s get you<br /><span>on your way.</span></h2><button className="dc-btn dc-white" onClick={() => openRequest()}><CalendarDays size={18} />Book your next visit</button></div><div className="dc-contact-details"><div><MapPin size={22} /><h3>Drop by the workshop</h3><p>Unit 02, Neptune Business Park<br />Cheltenham, GL51 9FB</p><a href={maps} target="_blank" rel="noreferrer">Get directions</a></div><div><Clock3 size={22} /><h3>When we’re here</h3><p>Monday–Friday <b>9:30am–6pm</b><br />Saturday <b>9:30am–3pm</b><br />Sunday <b>Closed</b></p></div><div><Phone size={22} /><h3>Let’s talk cars</h3><a href="tel:+441242783053">01242 783053</a><a href="tel:+447598041341">07598 041341</a><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp us<MessageCircle size={16} /></a></div></div></div></section>
    </main>

    <Footer />
    {modal && <EnquiryDialog modal={modal} close={() => setModal(null)} />}
  </div>;
}
