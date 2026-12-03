'use client';
import { RefreshCw, Phone } from 'lucide-react';
export default function ErrorPage({ reset }) { return <div className="dc-site"><main className="dc-container dc-simple-page"><h1>Something went wrong.</h1><p>Please try again or contact the workshop.</p><div className="dc-hero-actions"><button className="dc-btn dc-primary" onClick={reset}><RefreshCw />Try again</button><a className="dc-btn dc-outline" href="tel:+441242783053"><Phone />01242 783053</a></div></main></div>; }
