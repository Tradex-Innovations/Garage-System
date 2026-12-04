'use client';

import { useEffect, useRef, useState } from 'react';
import { withBasePath } from '../lib/hosting';

export default function HeroVideo() {
  const video = useRef(null);
  const inView = useRef(true);
  const [failed, setFailed] = useState(false);
  const poster = withBasePath('/website/hero-poster.jpg');

  function syncPlayback() {
    const element = video.current;
    if (!element) return;
    if (inView.current && !document.hidden) {
      // Set the DOM properties before play as well as the HTML attributes.
      // Safari checks these when deciding whether inline autoplay is allowed.
      element.muted = true;
      element.defaultMuted = true;
      element.playsInline = true;
      element.play().catch(() => {});
    } else element.pause();
  }

  useEffect(() => {
    syncPlayback();
    window.addEventListener('pageshow', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
    const observer = window.IntersectionObserver ? new IntersectionObserver(([entry]) => {
      inView.current = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0.05 }) : null;
    if (video.current) observer?.observe(video.current);
    return () => {
      observer?.disconnect();
      window.removeEventListener('pageshow', syncPlayback);
      document.removeEventListener('visibilitychange', syncPlayback);
      video.current?.pause();
    };
  }, []);

  return <div className="dc-hero-media" aria-hidden="true">
    <img className="dc-hero-poster" src={poster} alt="" fetchPriority="high" width="1280" height="720" />
    <video ref={video} className="dc-hero-video" hidden={failed} src={withBasePath('/website/hero.mp4')} poster={poster} width="1280" height="720" autoPlay muted loop playsInline preload="auto" tabIndex={-1} onLoadedData={syncPlayback} onCanPlay={syncPlayback} onError={() => setFailed(true)} />
  </div>;
}
