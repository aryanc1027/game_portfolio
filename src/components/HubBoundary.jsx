import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { useNavigate } from 'react-router-dom';
import { usePageStore } from '../store';
import { levels } from '../levels';

const PLATFORM_RADIUS = 5.25;
const PATH_HALF_WIDTH = 1.2;
const PATH_START_Z = -4.6;
const PATH_END_Z = -13.2;
const GATE_Z = -11.6;
const WALL_SEGMENTS = 40;
const WALL_HALF_HEIGHT = 1.5;
// Angle (from the -z axis) left open in the edge wall so the path can connect.
const PATH_OPENING = Math.asin(PATH_HALF_WIDTH / PLATFORM_RADIUS) + Math.PI / WALL_SEGMENTS;

const firstLevel = levels[0];

const wallSegments = Array.from({ length: WALL_SEGMENTS }, (_, index) => {
  const angle = (index / WALL_SEGMENTS) * Math.PI * 2 - Math.PI;
  return {
    angle,
    position: [
      PLATFORM_RADIUS * Math.sin(angle),
      WALL_HALF_HEIGHT,
      -PLATFORM_RADIUS * Math.cos(angle),
    ],
  };
}).filter(({ angle }) => Math.abs(angle) > PATH_OPENING);

const PlatformEdge = () => {
  const segmentHalfLength = (Math.PI * PLATFORM_RADIUS) / WALL_SEGMENTS + 0.05;
  const rimGap = PATH_OPENING;

  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        {wallSegments.map(({ angle, position }) => (
          <CuboidCollider
            key={angle}
            args={[segmentHalfLength, WALL_HALF_HEIGHT, 0.1]}
            position={position}
            rotation={[0, -angle, 0]}
          />
        ))}
      </RigidBody>
      <mesh
        position-y={0.04}
        rotation={[-Math.PI / 2, 0, Math.PI / 2 + rimGap]}
      >
        <torusGeometry
          args={[PLATFORM_RADIUS - 0.2, 0.05, 8, 96, Math.PI * 2 - rimGap * 2]}
        />
        <meshStandardMaterial
          color="#c4b5fd"
          emissive="#9e69da"
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>
    </>
  );
};

const pathLength = PATH_START_Z - PATH_END_Z;
const SLAB_DEPTH = 0.9;
const SLAB_GAP = 0.12;
const slabCount = Math.floor(pathLength / (SLAB_DEPTH + SLAB_GAP));
const lanternZs = [-6, -8.5, -11];

const StonePath = () => (
  <>
    <RigidBody type="fixed" colliders={false} friction={2}>
      <CuboidCollider
        args={[PATH_HALF_WIDTH, 0.25, pathLength / 2]}
        position={[0, -0.25, (PATH_START_Z + PATH_END_Z) / 2]}
      />
      {[-1, 1].map((side) => (
        <CuboidCollider
          key={side}
          args={[0.1, WALL_HALF_HEIGHT, pathLength / 2]}
          position={[side * (PATH_HALF_WIDTH + 0.1), WALL_HALF_HEIGHT, (PATH_START_Z + PATH_END_Z) / 2]}
        />
      ))}
      <CuboidCollider
        args={[PATH_HALF_WIDTH, WALL_HALF_HEIGHT, 0.1]}
        position={[0, WALL_HALF_HEIGHT, PATH_END_Z - 0.1]}
      />
    </RigidBody>

    {Array.from({ length: slabCount }, (_, index) => (
      <mesh
        key={index}
        position={[0, -0.15, PATH_START_Z - SLAB_DEPTH / 2 - index * (SLAB_DEPTH + SLAB_GAP)]}
        receiveShadow
      >
        <boxGeometry args={[PATH_HALF_WIDTH * 2, 0.3, SLAB_DEPTH]} />
        <meshStandardMaterial color="#d9c7ae" roughness={0.9} />
      </mesh>
    ))}

    {lanternZs.flatMap((z) =>
      [-1, 1].map((side) => (
        <group key={`${z}-${side}`} position={[side * (PATH_HALF_WIDTH + 0.25), 0, z]}>
          <mesh position-y={0.3}>
            <cylinderGeometry args={[0.06, 0.08, 0.6, 8]} />
            <meshStandardMaterial color="#3b2f45" />
          </mesh>
          <mesh position-y={0.7}>
            <boxGeometry args={[0.24, 0.26, 0.24]} />
            <meshStandardMaterial
              color="#ffd59e"
              emissive="#ffb347"
              emissiveIntensity={2}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))
    )}
  </>
);

const GatePortal = () => {
  const navigate = useNavigate();
  const navigateTo = usePageStore((state) => state.navigateTo);
  const portalMaterial = useRef();
  const hasEntered = useRef(false);

  useFrame(({ clock }) => {
    if (portalMaterial.current) {
      portalMaterial.current.opacity = 0.45 + Math.sin(clock.elapsedTime * 2) * 0.15;
    }
  });

  const enterFirstLevel = () => {
    if (hasEntered.current) return;
    hasEntered.current = true;
    navigateTo(firstLevel.section.toLowerCase());
    navigate(firstLevel.path);
  };

  return (
    <group position-z={GATE_Z}>
      <mesh position-y={1.7}>
        <planeGeometry args={[PATH_HALF_WIDTH * 2 + 0.4, 3.4]} />
        <meshStandardMaterial
          ref={portalMaterial}
          color="#f9a8d4"
          emissive="#f472b6"
          emissiveIntensity={1.2}
          transparent
          opacity={0.5}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      <Text
        position={[0, 3.8, 0]}
        fontSize={0.38}
        font="./fonts/Poppins-ExtraBold.ttf"
        outlineWidth={0.02}
        outlineColor="#2a2f45"
      >
        WALK IN: LEVEL 1
        <meshStandardMaterial color="#ffffff" toneMapped={false} />
      </Text>
      <RigidBody type="fixed" colliders={false} onIntersectionEnter={enterFirstLevel}>
        <CuboidCollider args={[PATH_HALF_WIDTH, 1.5, 0.25]} position-y={1.5} sensor />
      </RigidBody>
    </group>
  );
};

export const HubBoundary = () => (
  <>
    <PlatformEdge />
    <StonePath />
    <GatePortal />
  </>
);
