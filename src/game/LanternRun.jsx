import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Link } from 'react-router-dom';
import { LANES, RunnerScene } from './RunnerScene';

const BEST_SCORE_KEY = 'lantern-run-best';
const SWIPE_THRESHOLD_PX = 30;

const readBestScore = () => Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;

const GamePanel = ({ title, children, actionLabel, onAction }) => (
  <div className="absolute inset-0 z-20 flex items-center justify-center p-4 pointer-events-none">
    <div className="game-panel pointer-events-auto">
      <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">{title}</h1>
      <div className="text-white/80 space-y-1 mb-6">{children}</div>
      <button type="button" className="game-button" onClick={onAction} autoFocus>
        {actionLabel}
      </button>
    </div>
  </div>
);

export const LanternRun = () => {
  const [status, setStatus] = useState('ready');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(readBestScore);
  const [bestBeforeRun, setBestBeforeRun] = useState(bestScore);
  const [runId, setRunId] = useState(0);
  const controls = useRef({ lane: 1, jumpQueued: false });
  const touchStart = useRef(null);

  const startRun = useCallback(() => {
    controls.current = { lane: 1, jumpQueued: false };
    setBestBeforeRun(bestScore);
    setScore(0);
    setRunId((id) => id + 1);
    setStatus('playing');
  }, [bestScore]);

  const handleCollect = useCallback(() => setScore((current) => current + 1), []);

  const handleCrash = useCallback(() => setStatus('over'), []);

  useEffect(() => {
    if (status !== 'over' || score <= bestScore) return;
    localStorage.setItem(BEST_SCORE_KEY, String(score));
    setBestScore(score);
  }, [status, score, bestScore]);

  const steer = useCallback((direction) => {
    const lane = controls.current.lane + direction;
    controls.current.lane = Math.max(0, Math.min(LANES.length - 1, lane));
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (status !== 'playing') return;
      if (['ArrowLeft', 'KeyA'].includes(event.code)) steer(-1);
      if (['ArrowRight', 'KeyD'].includes(event.code)) steer(1);
      if (['Space', 'ArrowUp', 'KeyW'].includes(event.code)) {
        event.preventDefault();
        controls.current.jumpQueued = true;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, steer]);

  const handlePointerDown = (event) => {
    touchStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event) => {
    if (status !== 'playing' || !touchStart.current) return;
    const deltaX = event.clientX - touchStart.current.x;
    const deltaY = event.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(deltaX) > SWIPE_THRESHOLD_PX && Math.abs(deltaX) > Math.abs(deltaY)) {
      steer(Math.sign(deltaX));
    } else {
      controls.current.jumpQueued = true;
    }
  };

  return (
    <div
      className="fixed inset-0 bg-[#2a2f45] select-none touch-none"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <Canvas camera={{ position: [0, 3.4, 7], fov: 55 }} dpr={[1, 1.5]}>
        <Suspense fallback={null}>
          <RunnerScene
            key={runId}
            isRunning={status === 'playing'}
            controls={controls}
            onCollect={handleCollect}
            onCrash={handleCrash}
          />
        </Suspense>
      </Canvas>

      <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between p-4 sm:p-6">
        <Link to="/" className="game-chip no-underline" onPointerDown={(event) => event.stopPropagation()}>
          ← Home
        </Link>
        <div className="game-chip" aria-live="polite">
          Lanterns {score} <span className="text-white/50">· Best {bestScore}</span>
        </div>
      </div>

      {status === 'ready' && (
        <GamePanel title="Lantern Run" actionLabel="Start" onAction={startRun}>
          <p>Collect lanterns and avoid the rolling stones.</p>
          <p className="hidden md:block">
            <kbd>A</kbd>/<kbd>D</kbd> or arrows to change lanes · <kbd>Space</kbd> to jump
          </p>
          <p className="md:hidden">Swipe to change lanes · tap to jump</p>
        </GamePanel>
      )}

      {status === 'over' && (
        <GamePanel title="Run over" actionLabel="Play again" onAction={startRun}>
          <p>
            You collected {score} {score === 1 ? 'lantern' : 'lanterns'}.
          </p>
          <p>{score > bestBeforeRun ? 'New best!' : `Best: ${bestScore}`}</p>
        </GamePanel>
      )}
    </div>
  );
};

export default LanternRun;
