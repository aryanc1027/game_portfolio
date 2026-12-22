import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { DoubleSide, Object3D } from 'three';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const PETAL_COUNT = 140;
const FALL_TOP = 8;
const FALL_BOTTOM = -8;

const createPetals = () =>
  Array.from({ length: PETAL_COUNT }, () => ({
    x: (Math.random() - 0.5) * 24,
    y: FALL_BOTTOM + Math.random() * (FALL_TOP - FALL_BOTTOM),
    z: -6 + Math.random() * 8,
    fallSpeed: 0.4 + Math.random() * 0.8,
    swayPhase: Math.random() * Math.PI * 2,
    spin: 0.5 + Math.random() * 1.5,
  }));

const Petals = () => {
  const mesh = useRef();
  const petals = useMemo(createPetals, []);
  const dummy = useMemo(() => new Object3D(), []);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    petals.forEach((petal, index) => {
      petal.y -= petal.fallSpeed * delta;
      if (petal.y < FALL_BOTTOM) petal.y = FALL_TOP;
      dummy.position.set(
        petal.x + Math.sin(time * 0.8 + petal.swayPhase) * 0.6,
        petal.y,
        petal.z
      );
      dummy.rotation.set(time * petal.spin, time * petal.spin * 0.7, petal.swayPhase);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(index, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, PETAL_COUNT]}>
      <circleGeometry args={[0.1, 5]} />
      <meshStandardMaterial color="#fbcfe8" emissive="#f9a8d4" emissiveIntensity={0.4} side={DoubleSide} />
    </instancedMesh>
  );
};

export const SakuraPetals = () => {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <Canvas
      camera={{ position: [0, 0, 10], fov: 50 }}
      dpr={[1, 1.5]}
      frameloop={prefersReducedMotion ? 'demand' : 'always'}
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 5, 4]} intensity={0.8} color="#ffe4f1" />
      <Petals />
    </Canvas>
  );
};
