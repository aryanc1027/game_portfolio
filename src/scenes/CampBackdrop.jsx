import { lazy, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { usePageStore } from '../store';
import { HIDDEN_LANTERNS } from '../components/campLanterns';
import { ToriiMark } from '../components/ToriiMark';

const Bird = lazy(() => import('../models/Bird'));
const Monster = lazy(() => import('../models/Monster'));

// One panorama behind every section page. Each page is a further stop along the ridge,
// so moving through the nav walks away from camp while the evening turns to night.
const FAR_HILLS = 'M0 150 Q 160 70 330 120 T 700 96 T 1060 128 T 1400 84 T 1600 110 L1600 300 L0 300 Z';
const MID_HILLS = 'M0 170 Q 220 110 430 160 T 860 140 T 1240 170 T 1600 130 L1600 300 L0 300 Z';
const NEAR_RIDGE = 'M0 70 Q 300 44 640 66 T 1240 58 T 1600 64 L1600 200 L0 200 Z';

const Hills = ({ path, viewBoxHeight }) => (
  <svg className="camp-hills" viewBox={`0 0 1600 ${viewBoxHeight}`} preserveAspectRatio="none">
    <path d={path} />
  </svg>
);

const Tent = () => (
  <svg className="camp-tent" viewBox="0 0 120 80">
    <path className="camp-tent__body" d="M60 4 L116 78 L4 78 Z" />
    <path className="camp-tent__door" d="M60 30 L78 78 L42 78 Z" />
  </svg>
);

// Puffy cloud built from overlapping circles, like the clouds around the hub stage.
const Cloud = ({ left, top, width }) => (
  <svg className="camp-cloud" viewBox="0 0 120 50" style={{ left, top, width }}>
    <circle cx="30" cy="34" r="16" />
    <circle cx="52" cy="24" r="22" />
    <circle cx="78" cy="30" r="18" />
    <circle cx="96" cy="36" r="12" />
    <rect x="14" y="34" width="92" height="16" rx="8" />
  </svg>
);

const Campfire = () => (
  <svg className="camp-fire" viewBox="0 0 40 40">
    <path className="camp-fire__log" d="M6 36 L34 30 L35 33 L7 39 Z" />
    <path className="camp-fire__log" d="M6 30 L34 36 L33 39 L5 33 Z" />
    <path className="camp-fire__flame" d="M20 4 C 27 14, 31 20, 27 28 C 25 33, 15 33, 13 28 C 10 20, 16 16, 20 4 Z" />
    <path className="camp-fire__core" d="M20 16 C 24 22, 25 25, 23 29 C 21 31, 19 31, 17 29 C 15 25, 17 22, 20 16 Z" />
  </svg>
);

// Spaced to end before the tent and campfire further along the ridge.
const POST_SPACING_VW = 17;

const LanternPosts = () => {
  const foundLanternIds = usePageStore((state) => state.foundLanternIds);

  return HIDDEN_LANTERNS.map(({ id }, index) => (
    <span
      key={id}
      className={`camp-post ${foundLanternIds.includes(id) ? 'camp-post--lit' : ''}`}
      style={{ left: `${4 + index * POST_SPACING_VW}vw` }}
    />
  ));
};

// inFront puts the model above the page content; clicks still pass through to the links.
const ModelLayer = ({ inFront = false, children }) => (
  <div className={inFront ? 'camp-foreground' : 'absolute inset-0'}>
    <Canvas
      dpr={[1, 1.5]}
      style={{ pointerEvents: 'none' }}
      orthographic camera={{ zoom: window.innerWidth < 768 ? 30 : 50, position: [0, 0, 100], near: 0.1, far: 1000 }}>
      <Suspense fallback={null}>
        <directionalLight position={[-1, 5, 2]} intensity={1.5} />
        <ambientLight intensity={0.5} />
        {children}
      </Suspense>
    </Canvas>
  </div>
);


export const CampBackdrop = ({ stop }) => (
  <>
    <div className="camp-backdrop" data-stop={stop} style={{ '--stop': stop }} aria-hidden="true">
      <div className="camp-sky" />
      <div className="camp-stars" />
      <div className="camp-sun" />
      <div className="camp-moon" />
      <div className="camp-layer camp-layer--clouds">
        <Cloud left="8vw" top="18vh" width="clamp(110px, 12vw, 190px)" />
        <Cloud left="46vw" top="10vh" width="clamp(80px, 8vw, 130px)" />
        <Cloud left="78vw" top="24vh" width="clamp(120px, 13vw, 210px)" />
        <Cloud left="104vw" top="14vh" width="clamp(90px, 10vw, 160px)" />
      </div>
      <div className="camp-layer camp-layer--far">
        <Hills path={FAR_HILLS} viewBoxHeight={300} />
      </div>
      <div className="camp-layer camp-layer--mid">
        <ToriiMark className="camp-torii" />
        <Hills path={MID_HILLS} viewBoxHeight={300} />
      </div>
      <div className="camp-layer camp-layer--near">
        <LanternPosts />
        <Hills path={NEAR_RIDGE} viewBoxHeight={200} />
        <div className="camp-site">
          <Campfire />
          <Tent />
        </div>
      </div>
      {stop === 3 && (
        <ModelLayer>
          <Bird />
        </ModelLayer>
      )}
    </div>
    {stop === 1 && (
      <ModelLayer inFront>
        <Monster />
      </ModelLayer>
    )}
  </>
);
