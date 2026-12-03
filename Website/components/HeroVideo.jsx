'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { withBasePath } from '../lib/hosting';

export default function HeroVideo() {
  const video = useRef(null);
  const wantsPlayback = useRef(false);
  const inView = useRef(true);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const poster = withBasePath('/website/hero-poster.jpg');

  function syncPlayback() {
    const element = video.current;
    if (!element) return;
    if (wantsPlayback.current && inView.current && !document.hidden) {
      element.play().catch(() => {}); // Safari may require the visitor to press play.
    } else element.pause();
  }

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    function preferences() {
      wantsPlayback.current = !motion.matches && !connection?.saveData;
      if (wantsPlayback.current) setEnabled(true);
      syncPlayback();
    }
    preferences();
    motion.addEventListener('change', preferences);
    connection?.addEventListener('change', preferences);
    document.addEventListener('visibilitychange', syncPlayback);
    const observer = window.IntersectionObserver ? new IntersectionObserver(([entry]) => {
      inView.current = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0.05 }) : null;
    if (video.current) observer?.observe(video.current);
    return () => {
      observer?.disconnect();
      motion.removeEventListener('change', preferences);
      connection?.removeEventListener('change', preferences);
      document.removeEventListener('visibilitychange', syncPlayback);
      video.current?.pause();
    };
  }, []);

  useEffect(() => { if (enabled) syncPlayback(); }, [enabled]);

  function togglePlayback() {
    wantsPlayback.current = video.current?.paused ?? true;
    if (wantsPlayback.current) setEnabled(true);
    syncPlayback();
  }

  return <>
    <div className="dc-hero-media" aria-hidden="true">
      <img className="dc-hero-poster" src={poster} alt="" fetchPriority="high" width="1280" height="720" />
      <video ref={video} className="dc-hero-video" hidden={failed} src={enabled ? withBasePath('/website/hero.mp4') : undefined} poster={poster} width="1280" height="720" autoPlay={enabled} muted loop playsInline preload={enabled ? 'metadata' : 'none'} tabIndex={-1} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); }} />
    </div>
    {!failed && <button type="button" className="dc-video-toggle" onClick={togglePlayback} aria-label={playing ? 'Pause background video' : 'Play background video'}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}<span>{playing ? 'Pause video' : 'Play video'}</span></button>}
  </>;
}
