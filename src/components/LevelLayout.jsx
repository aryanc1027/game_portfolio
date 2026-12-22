import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { levels, levelByPath, formatLevelNumber } from '../levels';

const LevelProgress = ({ currentNumber }) => (
  <div className="flex gap-1.5" aria-label={`Level ${currentNumber} of ${levels.length}`}>
    {levels.map((level) => (
      <Link
        key={level.path}
        to={level.path}
        title={`Level ${level.number}: ${level.section}`}
        className={`level-pip ${level.number <= currentNumber ? 'level-pip--cleared' : ''}`}
      />
    ))}
  </div>
);

const LevelExit = ({ previousLevel, nextLevel }) => (
  <nav className="relative z-10 max-w-4xl mx-auto mt-20 mb-10 px-4 flex flex-col sm:flex-row gap-3 justify-center items-stretch">
    {previousLevel && (
      <Link to={previousLevel.path} className="level-button">
        ◂ LV {formatLevelNumber(previousLevel.number)} {previousLevel.section}
      </Link>
    )}
    <Link to="/" className="level-button">
      ⛩ Hub World
    </Link>
    {nextLevel ? (
      <Link to={nextLevel.path} className="level-button level-button--primary">
        LV {formatLevelNumber(nextLevel.number)} {nextLevel.section} ▸
      </Link>
    ) : (
      <Link to="/" className="level-button level-button--primary">
        All levels cleared ★
      </Link>
    )}
  </nav>
);

export const LevelLayout = ({ path, backdrop, children }) => {
  const level = levelByPath(path);
  const previousLevel = levels[level.number - 2];
  const nextLevel = levels[level.number];

  useEffect(() => {
    // #root is fixed at 100vh, so the body (not the window) is the scroll container.
    window.scrollTo(0, 0);
    document.body.scrollTo(0, 0);
  }, [path]);

  return (
    <div className="level relative min-h-[100dvh]" style={{ '--accent': level.accent }}>
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        {backdrop}
      </div>

      <div key={path} className="level-title-card" aria-hidden="true">
        <p className="font-pixel text-xs sm:text-sm tracking-[0.3em] text-[var(--accent)]">
          LEVEL {formatLevelNumber(level.number)}
        </p>
        <p className="text-4xl sm:text-6xl font-extrabold mt-3">{level.name}</p>
        <p className="text-white/70 mt-2">{level.section}</p>
      </div>

      <header className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 flex items-center justify-between gap-4">
        <p className="font-pixel text-[10px] sm:text-xs tracking-widest text-left text-[var(--accent)]">
          LV {formatLevelNumber(level.number)} · {level.name.toUpperCase()}
        </p>
        <LevelProgress currentNumber={level.number} />
      </header>

      <main className="relative z-10 px-4 sm:px-6 pt-8 sm:pt-12">{children}</main>

      <LevelExit previousLevel={previousLevel} nextLevel={nextLevel} />
    </div>
  );
};

export const LevelHeading = ({ eyebrow, title, subtitle, as: Heading = 'h1' }) => (
  <div className="level-heading text-center mb-10 sm:mb-16">
    {eyebrow && (
      <p className="font-pixel text-[10px] sm:text-xs tracking-[0.3em] text-[var(--accent)] mb-4">
        {eyebrow}
      </p>
    )}
    <Heading className="text-4xl sm:text-6xl font-extrabold level-glow-text">{title}</Heading>
    {subtitle && (
      <p className="text-white/75 text-lg sm:text-xl max-w-3xl mx-auto mt-4">{subtitle}</p>
    )}
  </div>
);
