import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { sections } from '../navigation';
import { ToriiMark } from './ToriiMark';

// Scrolling down past this point tucks the bar away; scrolling up brings it back.
const HIDE_AFTER_PX = 80;

const SectionLink = ({ section, isActive, className = '' }) => (
  <Link
    to={section.path}
    aria-current={isActive ? 'page' : undefined}
    className={`nav-link ${isActive ? 'nav-link--active' : ''} ${className}`}
  >
    {section.label}
  </Link>
);

export const HorizontalNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolledAway, setIsScrolledAway] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    document.body.classList.add('has-fixed-nav');
    return () => document.body.classList.remove('has-fixed-nav');
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsScrolledAway(false);
  }, [pathname]);

  useEffect(() => {
    // #root is fixed at 100vh, so the body (not the window) scrolls.
    let lastScrollTop = document.body.scrollTop;
    const handleScroll = () => {
      const scrollTop = document.body.scrollTop;
      setIsScrolledAway(scrollTop > lastScrollTop && scrollTop > HIDE_AFTER_PX);
      lastScrollTop = scrollTop;
    };
    document.body.addEventListener('scroll', handleScroll, { passive: true });
    return () => document.body.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`site-nav ${isScrolledAway && !isMenuOpen ? 'site-nav--hidden' : ''} fixed top-0 inset-x-0 z-[1000] px-4 flex items-center bg-[var(--camp-night)]/90 border-b border-[var(--stone)]/10`}>
      <div className="flex justify-between items-center w-full relative z-[102]">
        <Link to="/" className="nav-brand text-base sm:text-lg" title="Back to camp">
          <ToriiMark />
          Aryan Choudhary
        </Link>
        <div className="hidden md:flex gap-1 lg:gap-2">
          {sections.map((section) => (
            <SectionLink key={section.path} section={section} isActive={pathname === section.path} />
          ))}
        </div>
        <button
          className="nav-toggle md:hidden text-white flex flex-col gap-1.5 border-none p-0 z-[102]"
          onClick={() => setIsMenuOpen((open) => !open)}
          style={{ background: 'none' }}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? (
            <div className="relative w-6 h-6">
              <div className="absolute w-6 h-0.5 bg-white top-1/2 left-0 rotate-45"></div>
              <div className="absolute w-6 h-0.5 bg-white top-1/2 left-0 -rotate-45"></div>
            </div>
          ) : (
            <>
              <div className="w-6 h-0.5 bg-white"></div>
              <div className="w-6 h-0.5 bg-white"></div>
              <div className="w-6 h-0.5 bg-white"></div>
            </>
          )}
        </button>
      </div>
      <div className={`${isMenuOpen ? 'flex' : 'hidden'} site-nav__drawer md:hidden`}>
        <Link to="/" className="nav-link text-2xl">
          Camp
        </Link>
        {sections.map((section) => (
          <SectionLink
            key={section.path}
            section={section}
            isActive={pathname === section.path}
            className="text-2xl"
          />
        ))}
      </div>
    </nav>
  );
};

export default HorizontalNavbar;
