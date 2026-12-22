import { useEffect, useState } from 'react';
import { usePageStore } from '../store';
import { HIDDEN_LANTERNS } from './CampActivities';

const MESSAGE_VISIBLE_MS = 2500;

const ControlsHint = () => (
  <div className="hud-panel">
    <p className="text-xs sm:text-sm text-white/85">
      <span className="hidden md:inline">
        <kbd>WASD</kbd> or arrows to move · <kbd>Space</kbd> to jump
      </span>
      <span className="md:hidden">Hold and drag to move</span>
    </p>
    <p className="text-xs text-white/60 mt-1">
      Walk into a bubble to open a page, or through the gate to play.
    </p>
  </div>
);

const useHubMessage = () => {
  const hubMessage = usePageStore((state) => state.hubMessage);
  const [visibleText, setVisibleText] = useState(null);

  useEffect(() => {
    if (!hubMessage) return;
    setVisibleText(hubMessage.text);
    const timer = setTimeout(() => setVisibleText(null), MESSAGE_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [hubMessage]);

  return visibleText;
};

export const HubHud = () => {
  const { isIntroComplete, hasMoved, lanternsFound, goalsScored } = usePageStore((state) => ({
    isIntroComplete: state.isIntroComplete,
    hasMoved: state.hasMoved,
    lanternsFound: state.foundLanternIds.length,
    goalsScored: state.goalsScored,
  }));
  const message = useHubMessage();

  if (!isIntroComplete) return null;

  const hasActivity = lanternsFound > 0 || goalsScored > 0;

  return (
    <>
      {message && (
        <div className="hub-toast fixed top-6 left-1/2 -translate-x-1/2 z-[60] pointer-events-none" role="status">
          {message}
        </div>
      )}
      <div className="fixed bottom-4 left-4 z-[50] pointer-events-none text-left max-w-[calc(100vw-2rem)] space-y-2">
        {!hasMoved && <ControlsHint />}
        {hasActivity && (
          <div className="hud-panel text-xs sm:text-sm text-white/85">
            Lanterns {lanternsFound}/{HIDDEN_LANTERNS.length}
            {goalsScored > 0 && <span className="text-white/60"> · Goals {goalsScored}</span>}
          </div>
        )}
      </div>
    </>
  );
};
