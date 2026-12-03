import Link from 'next/link';
import { Home, Phone } from 'lucide-react';
import { Header, Footer } from '../components/Chrome';
export default function NotFound() { return <div className="dc-site"><Header /><main id="main" className="dc-container dc-simple-page"><h1>We couldn’t find that page.</h1><p>Explore our services or contact the workshop.</p><div className="dc-hero-actions"><Link href="/" className="dc-btn dc-primary"><Home />Back to home</Link><a href="tel:+441242783053" className="dc-btn dc-outline"><Phone />Call the workshop</a></div></main><Footer /></div>; }
