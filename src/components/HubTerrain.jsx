import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CampLabel } from './CampLabel';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import { PLAYER_BODY_NAME } from './bodyNames';

const PLATFORM_RADIUS = 4.9;
const PATH_HALF_WIDTH = 1.2;
const PATH_START_Z = -4.6;
const PATH_END_Z = -13.2;
const GATE_Z = -11.6;
// Top of the ground plane the stage props stand on, in the hub group's local space.
export const GROUND_Y = -0.9;
const GROUND_HALF_SIZE = 24;
const STEP_RUN = 3.2;
const STEP_COUNT = 4;
const STEP_HALF_WIDTH = 1.1;
const stairYaws = [0, Math.PI / 2, -Math.PI / 2];

// Rough footprints of the stage model's props, so the campsite is solid to walk around.
const propColliders = [
  { shape: 'cylinder', position: [-8.57, -8.86], radius: 1.4, height: 2 },
  { shape: 'cylinder', position: [-7.8, -6.55], radius: 0.8, height: 1 },
  { shape: 'cylinder', position: [-10.5, -2.8], radius: 0.35, height: 3 },
  { shape: 'cylinder', position: [-8, 7], radius: 0.25, height: 2 },
  { shape: 'cylinder', position: [-10.21, -7.06], radius: 0.45, height: 2 },
  { shape: 'cylinder', position: [8.15, -3.29], radius: 0.45, height: 2 },
  { shape: 'cylinder', position: [1.9, 7.05], radius: 0.4, height: 0.8 },
  { shape: 'box', position: [7.87, -5.59], halfExtents: [1.9, 1, 0.95], yaw: -0.52 },
  { shape: 'box', position: [0.5, -18.5], halfExtents: [7, 2.5, 2], yaw: 0 },
  // Torii posts: the Lantern Run gate, then the two small gates.
  { shape: 'cylinder', position: [1.84, -11.43], radius: 0.38, height: 4 },
  { shape: 'cylinder', position: [-1.71, -11.56], radius: 0.38, height: 4 },
  { shape: 'cylinder', position: [-6.4, -12.87], radius: 0.25, height: 3 },
  { shape: 'cylinder', position: [-8.11, -12.26], radius: 0.25, height: 3 },
  { shape: 'cylinder', position: [8.15, -12.19], radius: 0.25, height: 3 },
  { shape: 'cylinder', position: [6.47, -12.89], radius: 0.25, height: 3 },
];

const Ground = () => (
  <RigidBody type="fixed" colliders={false} friction={2}>
    <CuboidCollider args={[GROUND_HALF_SIZE, 0.1, GROUND_HALF_SIZE]} position-y={GROUND_Y - 0.1} />
    {propColliders.map(({ shape, position: [x, z], radius, height, halfExtents, yaw }) =>
      shape === 'cylinder' ? (
        <CylinderCollider
          key={`${x},${z}`}
          args={[height / 2, radius]}
          position={[x, GROUND_Y + height / 2, z]}
        />
      ) : (
        <CuboidCollider
          key={`${x},${z}`}
          args={halfExtents}
          position={[x, GROUND_Y + halfExtents[1], z]}
          rotation={[0, yaw, 0]}
        />
      )
    )}
  </RigidBody>
);

const stepSlope = Math.atan2(-GROUND_Y, STEP_RUN);
const stepRampHalfLength = Math.hypot(STEP_RUN, GROUND_Y) / 2;
const stepDepth = STEP_RUN / STEP_COUNT;

// A smooth ramp collider under visible stone steps, since the character cannot climb ledges.
const StoneSteps = ({ yaw }) => (
  <group rotation-y={yaw}>
    <RigidBody type="fixed" colliders={false} friction={2}>
      <CuboidCollider
        args={[STEP_HALF_WIDTH, 0.1, stepRampHalfLength]}
        position={[0, GROUND_Y / 2 - 0.1, PLATFORM_RADIUS + STEP_RUN / 2]}
        rotation={[stepSlope, 0, 0]}
      />
    </RigidBody>
    {Array.from({ length: STEP_COUNT }, (_, index) => {
      const top = (GROUND_Y * (index + 1)) / (STEP_COUNT + 1);
      return (
        <mesh
          key={index}
          position={[0, (top + GROUND_Y) / 2, PLATFORM_RADIUS + stepDepth * (index + 0.5)]}
        >
          <boxGeometry args={[STEP_HALF_WIDTH * 2, top - GROUND_Y, stepDepth - 0.06]} />
          <meshStandardMaterial color="#d9c7ae" roughness={0.9} />
        </mesh>
      );
    })}
  </group>
);

const pathLength = PATH_START_Z - PATH_END_Z;
const SLAB_DEPTH = 0.9;
const SLAB_GAP = 0.12;
const slabCount = Math.floor(pathLength / (SLAB_DEPTH + SLAB_GAP));
const LANTERN_SPACING = 2.5;
const lanternZs = [0, 1, 2].map((index) => PATH_START_Z - 1.4 - index * LANTERN_SPACING);

const StonePath = () => (
  <>
    <RigidBody type="fixed" colliders={false} friction={2}>
      <CuboidCollider
        args={[PATH_HALF_WIDTH, 0.25, pathLength / 2]}
        position={[0, -0.25, (PATH_START_Z + PATH_END_Z) / 2]}
      />
    </RigidBody>

    {Array.from({ length: slabCount }, (_, index) => (
      <mesh
        key={index}
        position={[0, -0.15, PATH_START_Z - SLAB_DEPTH / 2 - index * (SLAB_DEPTH + SLAB_GAP)]}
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

const GatePortal = ({ onEnter }) => {
  const portalMaterial = useRef();
  const hasEntered = useRef(false);

  useFrame(({ clock }) => {
    if (portalMaterial.current) {
      portalMaterial.current.opacity = 0.45 + Math.sin(clock.elapsedTime * 2) * 0.15;
    }
  });

  const enterGate = ({ other }) => {
    if (hasEntered.current || other.rigidBodyObject?.name !== PLAYER_BODY_NAME) return;
    hasEntered.current = true;
    onEnter();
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
      <CampLabel position={[0, 2.2, 0.1]} size={0.32}>
        Lantern Run
      </CampLabel>
      <RigidBody type="fixed" colliders={false} onIntersectionEnter={enterGate}>
        <CuboidCollider args={[PATH_HALF_WIDTH, 1.5, 0.25]} position-y={1.5} sensor />
      </RigidBody>
    </group>
  );
};

export const HubTerrain = ({ onEnterGate }) => (
  <>
    <Ground />
    {stairYaws.map((yaw) => (
      <StoneSteps key={yaw} yaw={yaw} />
    ))}
    <StonePath />
    <GatePortal onEnter={onEnterGate} />
  </>
);
