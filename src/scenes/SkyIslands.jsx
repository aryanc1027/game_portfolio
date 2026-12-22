import { Canvas } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const islands = [
  { position: [-7.5, 2.5, -4], scale: 1.1 },
  { position: [7.8, -1.5, -5], scale: 1.3 },
  { position: [-6, -4, -3], scale: 0.7 },
  { position: [5.5, 4.2, -6], scale: 0.8 },
];

const clouds = [
  { position: [-3, 4.5, -8], scale: 1.4 },
  { position: [9, 1.5, -9], scale: 1.1 },
  { position: [-10, -1, -7], scale: 1.2 },
  { position: [2, -5, -8], scale: 1 },
];

const Island = ({ position, scale }) => (
  <Float speed={1.2} rotationIntensity={0.2} floatIntensity={1.2}>
    <group position={position} scale={scale}>
      <mesh position-y={0.2}>
        <cylinderGeometry args={[1.4, 1.3, 0.35, 7]} />
        <meshStandardMaterial color="#86efac" flatShading />
      </mesh>
      <mesh position-y={-0.9} rotation-x={Math.PI}>
        <coneGeometry args={[1.3, 1.9, 7]} />
        <meshStandardMaterial color="#a16207" flatShading />
      </mesh>
      <mesh position={[0.4, 0.75, 0.1]}>
        <coneGeometry args={[0.35, 0.9, 6]} />
        <meshStandardMaterial color="#15803d" flatShading />
      </mesh>
      <mesh position={[-0.5, 0.6, -0.2]}>
        <coneGeometry args={[0.25, 0.6, 6]} />
        <meshStandardMaterial color="#16a34a" flatShading />
      </mesh>
    </group>
  </Float>
);

const Cloud = ({ position, scale }) => (
  <Float speed={0.6} rotationIntensity={0} floatIntensity={0.6}>
    <group position={position} scale={scale}>
      {[
        [0, 0, 0, 0.9],
        [0.9, -0.15, 0, 0.7],
        [-0.9, -0.15, 0, 0.7],
        [0.3, 0.45, 0, 0.6],
      ].map(([x, y, z, radius]) => (
        <mesh key={`${x}-${y}`} position={[x, y, z]}>
          <sphereGeometry args={[radius, 12, 12]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.85} flatShading />
        </mesh>
      ))}
    </group>
  </Float>
);

export const SkyIslands = () => {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <Canvas
      camera={{ position: [0, 0, 10], fov: 55 }}
      dpr={[1, 1.5]}
      frameloop={prefersReducedMotion ? 'demand' : 'always'}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} color="#fff7d6" />
      {clouds.map((cloud) => (
        <Cloud key={cloud.position.join()} {...cloud} />
      ))}
      {islands.map((island) => (
        <Island key={island.position.join()} {...island} />
      ))}
    </Canvas>
  );
};
