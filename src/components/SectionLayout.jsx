import { useEffect } from 'react';

// The camp panorama behind these pages lives in App so it persists (and pans) between sections.
export const SectionLayout = ({ path, children }) => {
  useEffect(() => {
    // #root is fixed at 100vh, so the body (not the window) is the scroll container.
    window.scrollTo(0, 0);
    document.body.scrollTo(0, 0);
  }, [path]);

  return (
    <main key={path} className="section-page section-enter relative z-10 min-h-[100dvh] px-4 sm:px-6 pt-12 sm:pt-20 pb-28">
      {children}
    </main>
  );
};

export const SectionHeading = ({ title, subtitle }) => (
  <div className="section-heading text-center mb-10 sm:mb-14">
    <h1 className="text-4xl sm:text-6xl font-extrabold text-white">{title}</h1>
    {subtitle && (
      <p className="text-[var(--stone)] text-lg sm:text-xl max-w-2xl mx-auto mt-4">{subtitle}</p>
    )}
  </div>
);
