import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { pageStates, usePageStore } from '../store';

// Keeps the intro readable on fast connections instead of flashing for a frame.
const MINIMUM_INTRO_MS = 1200;
const FADE_OUT_MS = 600;

const ToriiRunner = ({ progress }) => (
  <div className="loading-track" aria-hidden="true">
    <svg className="loading-torii" viewBox="0 0 64 56">
      <rect x="2" y="4" width="60" height="6" rx="2" />
      <rect x="8" y="14" width="48" height="4" />
      <rect x="14" y="10" width="6" height="46" />
      <rect x="44" y="10" width="6" height="46" />
    </svg>
    <div className="loading-runner" style={{ left: `${progress}%` }}>
      <span className="loading-runner__body" />
    </div>
    <div className="loading-bar">
      <div className="loading-bar__fill" style={{ width: `${progress}%` }} />
    </div>
  </div>
);

export const Menu = () => {
  const { progress, active } = useProgress();
  const { currentPage, navigateTo, setWelcomeAccepted } = usePageStore((state) => ({
    currentPage: state.currentPage,
    navigateTo: state.navigateTo,
    setWelcomeAccepted: state.setWelcomeAccepted,
  }));
  const [minimumTimeElapsed, setMinimumTimeElapsed] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const isLoaded = !active && progress === 100;
  const isIntroVisible = currentPage === pageStates.MENU;

  useEffect(() => {
    const timer = setTimeout(() => setMinimumTimeElapsed(true), MINIMUM_INTRO_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isIntroVisible || !isLoaded || !minimumTimeElapsed) return;
    setIsLeaving(true);
    const timer = setTimeout(() => {
      navigateTo('portfolio');
      setWelcomeAccepted(true);
    }, FADE_OUT_MS);
    return () => clearTimeout(timer);
  }, [isIntroVisible, isLoaded, minimumTimeElapsed, navigateTo, setWelcomeAccepted]);

  if (!isIntroVisible) return null;

  return (
    <div
      className={`menu loading-screen ${isLeaving ? 'menu--hidden' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="text-center p-4">
        <h1 className="text-2xl md:text-4xl font-bold mb-2">Aryan Choudhary</h1>
        <p className="text-base md:text-xl font-semibold text-white/80">
          Computer Science and Applied Mathematics at UNC Chapel Hill
        </p>
      </div>
      <ToriiRunner progress={progress} />
      <p className="font-pixel text-[10px] tracking-widest text-[#c4b5fd]">
        {isLoaded ? 'ENTERING WORLD' : `LOADING WORLD ${Math.round(progress)}%`}
      </p>
    </div>
  );
};
