'use client';

import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';

const listing = 'https://bookmygarage.com/garage-detail/dc-motors-limitedgl519fb/';
const reviews = [
  { name: 'Iker', service: 'MOT', score: 5, excerpt: 'Very kind and polite customer service.' },
  { name: 'Nick', service: 'MOT and full service', score: 5, excerpt: 'Great service and Good Price for repairs' },
  { name: 'Kamrul', service: 'Full service', score: 5, excerpt: 'The staff were extremely friendly, welcoming and professional.' },
];

export default function CustomerReviews() {
  const track = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  function move(direction) {
    const row = track.current;
    const [first, second] = row.children;
    const cardWidth = second.offsetLeft - first.offsetLeft;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollBy({ left: direction * cardWidth, behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  function updateEdges(event) {
    const { scrollLeft, scrollWidth, clientWidth } = event.currentTarget;
    const start = scrollLeft <= 1;
    const end = scrollLeft + clientWidth >= scrollWidth - 1;
    setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
  }

  return (
    <section id="reviews" className="dc-container dc-section dc-customer-reviews" aria-labelledby="customer-reviews-title" data-reveal>
      <div className="dc-review-heading">
        <h2 id="customer-reviews-title">What drivers say.</h2>
        <a href={listing} target="_blank" rel="noreferrer" className="dc-text-link">
          Read all reviews on BookMyGarage <ArrowRight size={18} aria-hidden="true" />
        </a>
      </div>
      <ul id="customer-review-cards" className="dc-review-track" role="list" ref={track} onScroll={updateEdges}>
        {reviews.map(review => (
          <li className="dc-review-card" key={review.name}>
            <div className="dc-review-stars" role="img" aria-label={`${review.score} out of 5 stars`}>
              {Array.from({ length: review.score }, (_, index) => <Star size={17} key={index} aria-hidden="true" />)}
            </div>
            <blockquote>“{review.excerpt}”</blockquote>
            <p><strong>{review.name}</strong><span>{review.service}</span></p>
          </li>
        ))}
      </ul>
      <div className="dc-review-controls">
        <button type="button" className="dc-btn dc-outline" aria-label="Previous review" aria-controls="customer-review-cards" disabled={edges.start} onClick={() => move(-1)}><ArrowLeft aria-hidden="true" /></button>
        <button type="button" className="dc-btn dc-outline" aria-label="Next review" aria-controls="customer-review-cards" disabled={edges.end} onClick={() => move(1)}><ArrowRight aria-hidden="true" /></button>
      </div>
    </section>
  );
}
