import { usePageStore } from '../store';
import { levels } from '../levels';

export const HubHud = () => {
  const isWelcomeAccepted = usePageStore((state) => state.isWelcomeAccepted);

  if (!isWelcomeAccepted) return null;

  return (
    <div className="hud-panel fixed bottom-4 left-4 z-[50] pointer-events-none text-left max-w-[calc(100vw-2rem)]">
      <p className="font-pixel text-[9px] sm:text-[10px] tracking-widest text-[#c4b5fd] mb-2">
        HUB WORLD
      </p>
      <p className="text-xs sm:text-sm text-white/80 mb-2">
        <span className="hidden md:inline">
          <kbd>WASD</kbd> move · <kbd>Space</kbd> jump
        </span>
        <span className="md:hidden">Hold &amp; drag to move</span>
      </p>
      <ul className="hidden sm:flex flex-wrap gap-x-3 gap-y-1 text-xs text-white/70 list-none p-0 m-0">
        <li>⛩ Gate = Level 1</li>
        {levels.map((level) => (
          <li key={level.path}>
            {level.icon} {level.section}
          </li>
        ))}
      </ul>
    </div>
  );
};
