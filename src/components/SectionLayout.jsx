import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { sections, sectionIndexByPath } from '../navigation';

const SectionExit = ({ previousSection, nextSection }) => (
  <nav className="relative z-10 max-w-4xl mx-auto mt-20 mb-12 px-4 flex flex-col sm:flex-row gap-3 justify-between items-stretch">
    {previousSection ? (
      <Link to={previousSection.path} className="section-exit-link">
        <span className="eyebrow">Previous</span>
        <span>← {previousSection.label}</span>
      </Link>
    ) : (
      <Link to="/" className="section-exit-link">
        <span className="eyebrow">Back to</span>
        <span>← Home</span>
      </Link>
    )}
    {nextSection ? (
      <Link to={nextSection.path} className="section-exit-link sm:text-right">
        <span className="eyebrow">Next</span>
        <span>{nextSection.label} →</span>
      </Link>
    ) : (
      <Link to="/" className="section-exit-link sm:text-right">
        <span className="eyebrow">Back to</span>
        <span>Home →</span>
      </Link>
    )}
  </nav>
);

export const SectionLayout = ({ path, backdrop, children }) => {
  const index = sectionIndexByPath(path);
  const section = sections[index];

  useEffect(() => {
    // #root is fixed at 100vh, so the body (not the window) is the scroll container.
    window.scrollTo(0, 0);
    document.body.scrollTo(0, 0);
  }, [path]);

  return (
    <div className="section-page relative min-h-[100dvh]" style={{ '--accent': section.accent }}>
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        {backdrop}
      </div>

      <main key={path} className="section-enter relative z-10 px-4 sm:px-6 pt-12 sm:pt-20">
        {children}
      </main>

      <SectionExit previousSection={sections[index - 1]} nextSection={sections[index + 1]} />
    </div>
  );
};

export const SectionHeading = ({ eyebrow, title, subtitle, as: Heading = 'h1' }) => (
  <div className="section-heading text-center mb-10 sm:mb-16">
    {eyebrow && <p className="eyebrow text-[var(--accent)] mb-4">{eyebrow}</p>}
    <Heading className="text-4xl sm:text-6xl font-extrabold text-white">{title}</Heading>
    {subtitle && (
      <p className="text-white/75 text-lg sm:text-xl max-w-3xl mx-auto mt-4">{subtitle}</p>
    )}
  </div>
);
