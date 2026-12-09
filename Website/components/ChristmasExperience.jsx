'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isChristmasSeason } from '../lib/dates.mjs';
import { withBasePath } from '../lib/hosting';

const ChristmasContext = createContext(null);
const musicPreferenceKey = 'dc-christmas-music-2026';
const flakes = [2, 4, 7, 10, 14, 18, 23, 31, 47, 63, 77, 82, 86, 90, 93, 96, 98];

export function useChristmasExperience() {
  return useContext(ChristmasContext);
}

function ChristmasMusicButton({ playing, toggleMusic, musicUnavailable }) {
  const label = musicUnavailable ? 'Christmas music unavailable' : playing ? 'Pause Christmas music' : 'Play Christmas music';
  const Icon = playing ? Volume2 : VolumeX;

  return (
    <button
      type="button"
      className="dc-christmas-music-float"
      aria-label={label}
      title={label}
      disabled={musicUnavailable}
      onClick={toggleMusic}
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}

export default function ChristmasExperience({ children }) {
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [musicUnavailable, setMusicUnavailable] = useState(false);
  const audio = useRef(null);

  useEffect(() => {
    const update = () => setActive(isChristmasSeason());
    update();
    window.addEventListener('focus', update);
    const interval = window.setInterval(update, 60_000);
    return () => {
      window.removeEventListener('focus', update);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const track = audio.current;
    if (!active || !track) return;
    let paused = false;
    try {
      paused = sessionStorage.getItem(musicPreferenceKey) === 'paused';
    } catch {
      // Playback is still available when browser storage is disabled.
    }
    if (!paused) track.play().catch(() => {});
    return () => track.pause();
  }, [active]);

  function toggleMusic() {
    const track = audio.current;
    if (!track) return;
    const shouldPlay = track.paused;
    try {
      sessionStorage.setItem(musicPreferenceKey, shouldPlay ? 'playing' : 'paused');
    } catch {
      // The button still controls playback for this visit.
    }
    if (shouldPlay) track.play().catch(() => {});
    else track.pause();
  }

  return (
    <ChristmasContext.Provider value={{ active }}>
      {children}
      {active && <>
        <div className="dc-christmas-frost" aria-hidden="true" />
        <div className="dc-christmas-snow" aria-hidden="true">
          {flakes.map((position, index) => (
            <span key={position} style={{
              '--flake-x': `${position}%`,
              '--flake-size': `${2 + (index % 4)}px`,
              '--flake-duration': `${10 + (index % 5) * 2}s`,
              '--flake-delay': `${-((index * 2.7) % 10)}s`,
              '--flake-drift': `${index % 2 ? 16 : -12}px`,
            }} />
          ))}
        </div>
        <audio
          ref={audio}
          src={withBasePath('/website/christmas-bells.mp3')}
          preload="none"
          loop
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => { setMusicUnavailable(true); setPlaying(false); }}
        />
        <ChristmasMusicButton playing={playing} toggleMusic={toggleMusic} musicUnavailable={musicUnavailable} />
      </>}
    </ChristmasContext.Provider>
  );
}
