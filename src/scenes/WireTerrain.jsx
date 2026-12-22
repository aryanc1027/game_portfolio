import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { createNoise2D } from 'simplex-noise';
import { PlaneGeometry } from 'three';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const SIZE = 80;
const SEGMENTS = 70;
const FLIGHT_SPEED = 2.5;
const BACKGROUND = '#060816';

const terrainHeight = (noise, x, z) => {
  // Keep a calm valley down the middle so the view reads as a flyover.
  const valley = Math.min(1, Math.abs(x) / 14);
  return (noise(x * 0.06, z * 0.06) * 2.2 + noise(x * 0.18, z * 0.18) * 0.5) * (0.25 + valley * 1.6);
};

const Terrain = ({ isAnimated }) => {
  const noise = useMemo(() => createNoise2D(), []);
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS);
    plane.rotateX(-Math.PI / 2);
    return plane;
  }, []);
  const travelled = useRef(0);

  useFrame((_, delta) => {
    if (isAnimated) travelled.current += delta * FLIGHT_SPEED;
    const positions = geometry.attributes.position;
    for (let index = 0; index < positions.count; index += 1) {
      const x = positions.getX(index);
      const z = positions.getZ(index);
      positions.setY(index, terrainHeight(noise, x, z - travelled.current));
    }
    positions.needsUpdate = true;
  });

  return (
    <group position={[0, -2.2, -SIZE / 2 + 6]}>
      <mesh geometry={geometry}>
        <meshBasicMaterial color={BACKGROUND} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
      </mesh>
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#5eead4" wireframe transparent opacity={0.35} />
      </mesh>
    </group>
  );
};

const Horizon = () => (
  <mesh position={[0, 3, -45]}>
    <circleGeometry args={[9, 48]} />
    <meshBasicMaterial color="#1e3a5f" transparent opacity={0.55} />
  </mesh>
);

export const WireTerrain = () => {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <Canvas
      camera={{ position: [0, 1.6, 6], fov: 60 }}
      dpr={[1, 1.5]}
      frameloop={prefersReducedMotion ? 'demand' : 'always'}
    >
      <color attach="background" args={[BACKGROUND]} />
      <fog attach="fog" args={[BACKGROUND, 12, 55]} />
      <Horizon />
      <Terrain isAnimated={!prefersReducedMotion} />
    </Canvas>
  );
};
