import { usePageStore } from '../store';

export const HubHud = () => {
  const isIntroComplete = usePageStore((state) => state.isIntroComplete);

  if (!isIntroComplete) return null;

  return (
    <div className="hud-panel fixed bottom-4 left-4 z-[50] pointer-events-none text-left max-w-[calc(100vw-2rem)]">
      <p className="text-xs sm:text-sm text-white/80">
        <span className="hidden md:inline">
          <kbd>WASD</kbd> or arrows to move · <kbd>Space</kbd> to jump
        </span>
        <span className="md:hidden">Hold and drag to move</span>
      </p>
      <p className="text-xs text-white/60 mt-1">Walk into a bubble to open a page, or through the gate to play.</p>
    </div>
  );
};
