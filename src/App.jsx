import React, { lazy, useState, useMemo, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { KeyboardControls, useFont } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Suspense } from 'react';
import { Experience } from './components/Experience';
import { CAMERA_DISTANCE, CAMERA_HEIGHT } from './components/hubCamera';
import { LoadingIntro } from './components/LoadingIntro';
import { HubHud } from './components/HubHud';
import { VerticalNavbar } from './components/VerticalNavbar';
import { HorizontalNavbar } from './components/HorizonalNavbar.jsx';
import { CampBackdrop } from './scenes/CampBackdrop';
import { sectionIndexOf } from './navigation';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

const About = lazy(() => import('./pages/About'));
const Projects = lazy(() => import('./pages/Projects'));
const Technologies = lazy(() => import('./pages/Technologies'));
const Contact = lazy(() => import('./pages/Contact'));
const LanternRun = lazy(() => import('./game/LanternRun'));

const Navbar = ({ pathname }) => {
  if (pathname === '/') return <VerticalNavbar />;
  if (pathname === '/play') return null;
  return <HorizontalNavbar />;
};

export const Controls = {
  forward: 'forward',
  back: 'back',
  left: 'left',
  right: 'right',
  jump: 'jump',
};

function AppContent() {
  const location = useLocation();
  // Start at the follow camera's resting framing so the hub opens centered on the player.
  const [cameraSettings, setCameraSettings] = useState({
    position: [0, CAMERA_HEIGHT, CAMERA_DISTANCE],
    fov: window.innerWidth < 768 ? 50 : 42
  });

  useEffect(() => {
    const handleResize = () => {
      setCameraSettings({
        position: [0, CAMERA_HEIGHT, CAMERA_DISTANCE],
        fov: window.innerWidth < 768 ? 50 : 42
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useFont.preload('./fonts/font.json');
  const map = useMemo(
    () => [
      { name: Controls.forward, keys: ['ArrowUp', 'KeyW'] },
      { name: Controls.back, keys: ['ArrowDown', 'KeyS'] },
      { name: Controls.left, keys: ['ArrowLeft', 'KeyA'] },
      { name: Controls.right, keys: ['ArrowRight', 'KeyD'] },
      { name: Controls.jump, keys: ['Space'] },
    ],
    []
  );

  const sectionStop = sectionIndexOf(location.pathname);

  return (
    <>
      <Navbar pathname={location.pathname} />
      {sectionStop >= 0 && <CampBackdrop stop={sectionStop} />}
      <Suspense fallback={<div className="min-h-[100dvh]" />}>
        <Routes>
          <Route
            path="/"
            element={
              <KeyboardControls map={map}>
                <Canvas camera={cameraSettings} dpr={[1, 1.5]} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
                  <color attach="background" args={['#2a2f45']} />
                  <Suspense fallback={null}>
                    <Physics>
                      <Experience />
                    </Physics>
                  </Suspense>
                </Canvas>
                <LoadingIntro />
                <HubHud />
              </KeyboardControls>
            }
          />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/technologies" element={<Technologies />} />
          <Route path="/experience" element={<Navigate to="/technologies" replace />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/play" element={<LanternRun />} />
        </Routes>
      </Suspense>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
      <Analytics />
      <SpeedInsights />
    </Router>
  );
}

export default App;
