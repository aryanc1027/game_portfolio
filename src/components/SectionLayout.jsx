import { useEffect } from 'react';
import { sections } from '../navigation';

export const SectionLayout = ({ path, backdrop, children }) => {
  const section = sections.find((candidate) => candidate.path === path);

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

      <main key={path} className="section-enter relative z-10 px-4 sm:px-6 pt-12 sm:pt-20 pb-20">
        {children}
      </main>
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
