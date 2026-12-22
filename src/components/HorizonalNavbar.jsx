import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { levels } from '../levels';

const LevelLink = ({ level, isActive, className = '', onClick }) => (
  <Link
    to={level.path}
    onClick={onClick}
    aria-current={isActive ? 'page' : undefined}
    className={`level-nav-link ${isActive ? 'level-nav-link--active' : ''} ${className}`}
    style={{ '--accent': level.accent }}
  >
    <span className="font-pixel text-[9px] tracking-widest opacity-80 mr-2">LV{level.number}</span>
    {level.section} {level.icon}
  </Link>
);

export const HorizontalNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    document.body.style.paddingTop = '52px';
    return () => {
      document.body.style.paddingTop = '0px';
    };
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  return (
    <nav className="fixed top-0 inset-x-0 z-[1000] px-4 py-3 bg-[#0f1222]/80 backdrop-blur-md border-b border-white/10">
      <div className="flex justify-between items-center w-full relative z-[102]">
        <Link to="/" className="text-white text-base sm:text-lg font-bold hover:text-[#c4b5fd] no-underline">
          ⛩ Hub World
        </Link>
        <div className="hidden md:flex gap-1 lg:gap-2">
          {levels.map((level) => (
            <LevelLink key={level.path} level={level} isActive={pathname === level.path} />
          ))}
        </div>
        <button
          className="md:hidden text-white focus:outline-none flex flex-col gap-1.5 border-none p-0 z-[102]"
          onClick={() => setIsMenuOpen((open) => !open)}
          style={{ background: 'none' }}
          aria-label={isMenuOpen ? 'Close level select' : 'Open level select'}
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
      <div
        className={`${
          isMenuOpen ? 'flex' : 'hidden'
        } md:hidden fixed left-0 top-[52px] w-screen h-[calc(100dvh-52px)] bg-[#0f1222] z-[1100] flex-col items-center justify-center gap-4`}
      >
        <p className="font-pixel text-[10px] tracking-[0.3em] text-white/60 mb-2">LEVEL SELECT</p>
        {levels.map((level) => (
          <LevelLink
            key={level.path}
            level={level}
            isActive={pathname === level.path}
            className="text-2xl"
            onClick={() => setIsMenuOpen(false)}
          />
        ))}
      </div>
    </nav>
  );
};

export default HorizontalNavbar;
