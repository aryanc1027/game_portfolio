import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import Character from '../components/Character';
import { Torii } from '../components/Torii';
import { usePageStore } from '../store';

export const LANES = [-1.6, 0, 1.6];

const SPAWN_Z = -70;
const DESPAWN_Z = 6;
const START_SPEED = 9;
const MAX_SPEED = 22;
const ACCELERATION = 0.35;
const GRAVITY = 30;
const JUMP_VELOCITY = 10;
const LANE_CHANGE_RATE = 14;
const STONE_RADIUS = 0.45;
const HIT_DEPTH = 0.7;
const HIT_HALF_WIDTH = 0.8;
// Feet must clear the top of a stone to jump over it.
const STONE_CLEARANCE = STONE_RADIUS * 2 - 0.15;

const SLAB_SPACING = 1.6;
const SLAB_COUNT = 48;
const POST_SPACING = 8;
const POST_COUNT = 10;
const GATE_SPACING = 32;
const GATE_COUNT = 3;
// Wide enough that both posts stand outside the outer lanes, so no lane runs through a post.
const GATE_SCALE = 24;
// The torii model's feet sit this far below its origin per unit of scale.
const GATE_FOOT_PER_SCALE = 0.22;
const STONE_POOL = 18;
const LANTERN_POOL = 14;

const wrapForward = (z, span) => (z > DESPAWN_Z ? z - span : z);

const createPool = (size) =>
  Array.from({ length: size }, () => ({ active: false, lane: 0, z: SPAWN_Z }));

const spawnRow = (stones, lanterns) => {
  const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
  const stoneCount = Math.random() < 0.35 ? 2 : 1;
  lanes.slice(0, stoneCount).forEach((lane) => {
    const stone = stones.find((item) => !item.active);
    if (stone) Object.assign(stone, { active: true, lane, z: SPAWN_Z });
  });
  if (Math.random() < 0.75) {
    const lantern = lanterns.find((item) => !item.active);
    if (lantern) Object.assign(lantern, { active: true, lane: lanes[2], z: SPAWN_Z });
  }
};

const Scenery = ({ distance }) => {
  const slabs = useRef([]);
  const posts = useRef([]);
  const gates = useRef([]);

  useFrame(() => {
    const travelled = distance.current;
    const place = (meshes, spacing, count, offset = 0) => {
      const span = spacing * count;
      meshes.forEach((mesh, index) => {
        if (!mesh) return;
        const baseZ = DESPAWN_Z - index * spacing - offset;
        mesh.position.z = wrapForward(baseZ + (travelled % span), span);
      });
    };
    place(slabs.current, SLAB_SPACING, SLAB_COUNT);
    place(posts.current, POST_SPACING, POST_COUNT);
    place(gates.current, GATE_SPACING, GATE_COUNT, 20);
  });

  return (
    <>
      {Array.from({ length: SLAB_COUNT }, (_, index) => (
        <mesh key={`slab-${index}`} ref={(mesh) => (slabs.current[index] = mesh)} position-y={-0.15}>
          <boxGeometry args={[4.8, 0.3, SLAB_SPACING - 0.12]} />
          <meshStandardMaterial color="#a89a8a" roughness={0.9} envMapIntensity={0.5} />
        </mesh>
      ))}
      {Array.from({ length: POST_COUNT }, (_, index) => (
        <group key={`post-${index}`} ref={(group) => (posts.current[index] = group)}>
          {[-1, 1].map((side) => (
            <group key={side} position-x={side * 3}>
              <mesh position-y={0.45}>
                <cylinderGeometry args={[0.07, 0.09, 0.9, 8]} />
                <meshStandardMaterial color="#3b2f45" />
              </mesh>
              <mesh position-y={1}>
                <boxGeometry args={[0.3, 0.32, 0.3]} />
                <meshStandardMaterial color="#ffd59e" emissive="#ffb347" emissiveIntensity={2} toneMapped={false} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      {Array.from({ length: GATE_COUNT }, (_, index) => (
        <group key={`gate-${index}`} ref={(group) => (gates.current[index] = group)}>
          <Torii position-y={GATE_SCALE * GATE_FOOT_PER_SCALE} rotation={[Math.PI, -0.82, Math.PI]} scale={GATE_SCALE} />
        </group>
      ))}
    </>
  );
};

export const RunnerScene = ({ isRunning, controls, onCollect, onCrash }) => {
  const setCharacterState = usePageStore((state) => state.setCharacterState);
  const player = useRef();
  const stoneMeshes = useRef([]);
  const lanternMeshes = useRef([]);
  const stones = useMemo(() => createPool(STONE_POOL), []);
  const lanterns = useMemo(() => createPool(LANTERN_POOL), []);
  const motion = useRef({ speed: START_SPEED, y: 0, velocityY: 0, x: 0, untilNextRow: 12 });
  const distance = useRef(0);
  const hasCrashed = useRef(false);

  useEffect(() => {
    setCharacterState(isRunning ? 'Run' : 'Idle');
  }, [isRunning, setCharacterState]);

  useEffect(() => () => setCharacterState('Idle'), [setCharacterState]);

  useFrame(({ camera }, rawDelta) => {
    // Clamp so a background tab returning does not teleport everything.
    const delta = Math.min(rawDelta, 1 / 20);
    const state = motion.current;

    if (isRunning && !hasCrashed.current) {
      state.speed = Math.min(MAX_SPEED, state.speed + ACCELERATION * delta);
      const step = state.speed * delta;
      distance.current += step;

      state.untilNextRow -= step;
      if (state.untilNextRow <= 0) {
        spawnRow(stones, lanterns);
        state.untilNextRow = 9 - (state.speed - START_SPEED) * 0.25 + Math.random() * 3;
      }

      if (controls.current.jumpQueued && state.y === 0) state.velocityY = JUMP_VELOCITY;
      controls.current.jumpQueued = false;
      state.velocityY -= GRAVITY * delta;
      state.y = Math.max(0, state.y + state.velocityY * delta);
      if (state.y === 0) state.velocityY = 0;

      const targetX = LANES[controls.current.lane];
      state.x += (targetX - state.x) * Math.min(1, LANE_CHANGE_RATE * delta);

      for (const stone of stones) {
        if (!stone.active) continue;
        stone.z += step;
        if (stone.z > DESPAWN_Z) stone.active = false;
        const isAligned = Math.abs(LANES[stone.lane] - state.x) < HIT_HALF_WIDTH;
        if (isAligned && Math.abs(stone.z) < HIT_DEPTH && state.y < STONE_CLEARANCE) {
          hasCrashed.current = true;
          onCrash();
          return;
        }
      }
      for (const lantern of lanterns) {
        if (!lantern.active) continue;
        lantern.z += step;
        if (lantern.z > DESPAWN_Z) lantern.active = false;
        const isAligned = Math.abs(LANES[lantern.lane] - state.x) < HIT_HALF_WIDTH;
        if (isAligned && Math.abs(lantern.z) < HIT_DEPTH) {
          lantern.active = false;
          onCollect();
        }
      }
    }

    player.current.position.set(state.x, state.y, 0);
    stones.forEach((stone, index) => {
      const mesh = stoneMeshes.current[index];
      mesh.visible = stone.active;
      if (!stone.active) return;
      mesh.position.set(LANES[stone.lane], STONE_RADIUS, stone.z);
      mesh.rotation.x -= (state.speed * delta) / STONE_RADIUS;
    });
    lanterns.forEach((lantern, index) => {
      const mesh = lanternMeshes.current[index];
      mesh.visible = lantern.active;
      if (!lantern.active) return;
      mesh.position.set(LANES[lantern.lane], 1 + Math.sin(lantern.z * 0.8) * 0.12, lantern.z);
      mesh.rotation.y += delta * 2;
    });

    camera.position.x += (state.x * 0.4 - camera.position.x) * Math.min(1, 4 * delta);
    camera.lookAt(state.x * 0.4, 0.8, -8);
  });

  return (
    <>
      <color attach="background" args={['#2a2f45']} />
      <fog attach="fog" args={['#2a2f45', 18, 62]} />
      <Environment preset="sunset" />
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 8, 4]} intensity={0.6} color="#ffd7b5" />

      <Scenery distance={distance} />

      <group ref={player}>
        <group rotation-y={Math.PI} scale={0.5}>
          <Character />
        </group>
      </group>

      {stones.map((_, index) => (
        <mesh key={`stone-${index}`} ref={(mesh) => (stoneMeshes.current[index] = mesh)} visible={false}>
          <dodecahedronGeometry args={[STONE_RADIUS, 0]} />
          <meshStandardMaterial color="#8b8aa0" flatShading />
        </mesh>
      ))}
      {lanterns.map((_, index) => (
        <mesh key={`lantern-${index}`} ref={(mesh) => (lanternMeshes.current[index] = mesh)} visible={false}>
          <boxGeometry args={[0.36, 0.44, 0.36]} />
          <meshStandardMaterial color="#ffe0a8" emissive="#ffb347" emissiveIntensity={2.5} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
};
