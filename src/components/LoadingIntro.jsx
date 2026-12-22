import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { usePageStore } from '../store';

// Keeps the intro readable on fast connections instead of flashing for a frame.
const MINIMUM_INTRO_MS = 1200;
// drei reports 100% between loader batches (e.g. models, then the HDR), so wait for it to hold.
const SETTLE_MS = 300;
const FADE_OUT_MS = 600;

const ToriiRunner = ({ progress }) => (
  <div className="loading-track">
    <svg className="loading-torii" viewBox="0 0 64 56" aria-hidden="true">
      <rect x="2" y="4" width="60" height="6" rx="2" />
      <rect x="8" y="14" width="48" height="4" />
      <rect x="14" y="10" width="6" height="46" />
      <rect x="44" y="10" width="6" height="46" />
    </svg>
    <div className="loading-runner" style={{ left: `${progress}%` }} aria-hidden="true">
      <span className="loading-runner__body" />
    </div>
    <div
      className="loading-bar"
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
    >
      <div className="loading-bar__fill" style={{ width: `${progress}%` }} />
    </div>
  </div>
);

export const LoadingIntro = () => {
  const { progress, active } = useProgress();
  const { isIntroComplete, completeIntro, navigateTo } = usePageStore((state) => ({
    isIntroComplete: state.isIntroComplete,
    completeIntro: state.completeIntro,
    navigateTo: state.navigateTo,
  }));
  const [minimumTimeElapsed, setMinimumTimeElapsed] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const isLoaded = !active && progress === 100;

  useEffect(() => {
    const timer = setTimeout(() => setMinimumTimeElapsed(true), MINIMUM_INTRO_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isIntroComplete || !isLoaded || !minimumTimeElapsed) return;
    const fadeTimer = setTimeout(() => setIsLeaving(true), SETTLE_MS);
    const enterTimer = setTimeout(() => {
      navigateTo('portfolio');
      completeIntro();
    }, SETTLE_MS + FADE_OUT_MS);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(enterTimer);
      setIsLeaving(false);
    };
  }, [isIntroComplete, isLoaded, minimumTimeElapsed, navigateTo, completeIntro]);

  if (isIntroComplete) return null;

  return (
    <div
      className={`loading-screen ${isLeaving ? 'loading-screen--leaving' : ''}`}
      style={{ '--fade-ms': `${FADE_OUT_MS}ms` }}
    >
      <div className="text-center p-4">
        <h1 className="text-2xl md:text-4xl font-bold mb-2">Aryan Choudhary</h1>
        <p className="text-base md:text-xl font-semibold text-white/80">
          Computer Science and Applied Mathematics at UNC Chapel Hill
        </p>
      </div>
      <ToriiRunner progress={progress} />
      <p className="eyebrow text-[#c4b5fd]" aria-hidden="true">
        {isLoaded ? 'Ready' : `Loading ${Math.round(progress)}%`}
      </p>
    </div>
  );
};
