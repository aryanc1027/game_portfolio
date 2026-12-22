import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import {
  BallCollider,
  CuboidCollider,
  CylinderCollider,
  RigidBody,
  vec3,
} from '@react-three/rapier';
import { usePageStore } from '../store';
import { BALL_BODY_NAME, PLAYER_BODY_NAME } from './bodyNames';
import { GROUND_Y } from './HubTerrain';

const isPlayer = ({ other }) => other.rigidBodyObject?.name === PLAYER_BODY_NAME;
const isBall = ({ other }) => other.rigidBodyObject?.name === BALL_BODY_NAME;

export const HIDDEN_LANTERNS = [
  { id: 'west-field', position: [-12, 2] },
  { id: 'front-left', position: [-6.5, 9] },
  { id: 'front', position: [0, 11] },
  { id: 'front-right', position: [7, 9.5] },
  { id: 'east', position: [12, 2.5] },
  { id: 'behind-van', position: [11.5, -9] },
  { id: 'west', position: [-13, -4] },
  { id: 'by-the-gate', position: [-4.5, -13.5] },
];

const LanternHunt = () => {
  const { foundLanternIds, findLantern, showHubMessage } = usePageStore((state) => ({
    foundLanternIds: state.foundLanternIds,
    findLantern: state.findLantern,
    showHubMessage: state.showHubMessage,
  }));
  const lanterns = useRef();

  useFrame(({ clock }) => {
    lanterns.current?.children.forEach((lantern, index) => {
      lantern.position.y = GROUND_Y + 0.9 + Math.sin(clock.elapsedTime * 2 + index) * 0.1;
      lantern.rotation.y = clock.elapsedTime * 0.8 + index;
    });
  });

  const collect = (id) => (payload) => {
    if (!isPlayer(payload) || foundLanternIds.includes(id)) return;
    const foundCount = foundLanternIds.length + 1;
    findLantern(id);
    showHubMessage(
      foundCount === HIDDEN_LANTERNS.length
        ? 'You found every lantern.'
        : `Lantern found: ${foundCount} of ${HIDDEN_LANTERNS.length}`
    );
  };

  const hiddenLanterns = HIDDEN_LANTERNS.filter(({ id }) => !foundLanternIds.includes(id));

  return (
    <>
      <group ref={lanterns}>
        {hiddenLanterns.map(({ id, position: [x, z] }) => (
          <mesh key={id} position={[x, GROUND_Y + 0.9, z]}>
            <boxGeometry args={[0.32, 0.4, 0.32]} />
            <meshStandardMaterial
              color="#ffe0a8"
              emissive="#ffb347"
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
      {hiddenLanterns.map(({ id, position: [x, z] }) => (
        <RigidBody key={id} type="fixed" colliders={false} onIntersectionEnter={collect(id)}>
          <CuboidCollider args={[0.5, 0.8, 0.5]} position={[x, GROUND_Y + 0.8, z]} sensor />
        </RigidBody>
      ))}
    </>
  );
};

const BALL_START = [-10.5, GROUND_Y + 0.6, 4];
const BALL_RADIUS = 0.4;
const KICK_SPEED = 7;
const KICK_LIFT = 1.2;
const MAX_ROLL_DISTANCE = 12;
const GOAL_X = -15;
const GOAL_Z = 4;
const GOAL_HALF_WIDTH = 2;
const GOAL_HEIGHT = 1.4;
const GOAL_DEPTH = 0.9;
const RESET_AFTER_GOAL_MS = 1200;

const BallGame = () => {
  const { scoreGoal, showHubMessage } = usePageStore((state) => ({
    scoreGoal: state.scoreGoal,
    showHubMessage: state.showHubMessage,
  }));
  const ball = useRef();
  const isResetting = useRef(false);

  const resetBall = () => {
    ball.current.setTranslation(vec3({ x: BALL_START[0], y: BALL_START[1], z: BALL_START[2] }), true);
    ball.current.setLinvel(vec3({ x: 0, y: 0, z: 0 }), true);
    ball.current.setAngvel(vec3({ x: 0, y: 0, z: 0 }), true);
    isResetting.current = false;
  };

  useFrame(() => {
    if (!ball.current || isResetting.current) return;
    const { x, y, z } = ball.current.translation();
    const rollDistance = Math.hypot(x - BALL_START[0], z - BALL_START[2]);
    if (y < GROUND_Y - 5 || rollDistance > MAX_ROLL_DISTANCE) resetBall();
  });

  // A scripted kick away from the player; raw physics pushes from the capsule send the light ball in random directions.
  const kickBall = (payload) => {
    if (!isPlayer(payload) || isResetting.current) return;
    const ballPosition = ball.current.translation();
    const playerPosition = payload.other.rigidBody.translation();
    const dx = ballPosition.x - playerPosition.x;
    const dz = ballPosition.z - playerPosition.z;
    const distance = Math.hypot(dx, dz) || 1;
    ball.current.setLinvel(
      vec3({ x: (dx / distance) * KICK_SPEED, y: KICK_LIFT, z: (dz / distance) * KICK_SPEED }),
      true
    );
  };

  const handleGoal = (payload) => {
    if (!isBall(payload) || isResetting.current) return;
    isResetting.current = true;
    scoreGoal();
    showHubMessage('Goal!');
    setTimeout(resetBall, RESET_AFTER_GOAL_MS);
  };

  const goalBackX = GOAL_X - GOAL_DEPTH;

  return (
    <>
      <RigidBody
        ref={ball}
        name={BALL_BODY_NAME}
        colliders={false}
        position={BALL_START}
        linearDamping={0.9}
        angularDamping={0.6}
        onCollisionEnter={kickBall}
      >
        <BallCollider args={[BALL_RADIUS]} density={0.25} restitution={0.6} friction={0.8} />
        <mesh>
          <sphereGeometry args={[BALL_RADIUS, 24, 24]} />
          <meshStandardMaterial color="#f5f3ff" roughness={0.5} />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[BALL_RADIUS, 0.04, 8, 32]} />
          <meshStandardMaterial color="#9e69da" />
        </mesh>
      </RigidBody>

      <RigidBody type="fixed" colliders={false}>
        {[-1, 1].map((side) => (
          <CylinderCollider
            key={side}
            args={[GOAL_HEIGHT / 2, 0.08]}
            position={[GOAL_X, GROUND_Y + GOAL_HEIGHT / 2, GOAL_Z + side * GOAL_HALF_WIDTH]}
          />
        ))}
        <CuboidCollider
          args={[0.05, GOAL_HEIGHT / 2, GOAL_HALF_WIDTH]}
          position={[goalBackX, GROUND_Y + GOAL_HEIGHT / 2, GOAL_Z]}
        />
        {[-1, 1].map((side) => (
          <CuboidCollider
            key={side}
            args={[GOAL_DEPTH / 2, GOAL_HEIGHT / 2, 0.05]}
            position={[GOAL_X - GOAL_DEPTH / 2, GROUND_Y + GOAL_HEIGHT / 2, GOAL_Z + side * GOAL_HALF_WIDTH]}
          />
        ))}
      </RigidBody>
      <RigidBody type="fixed" colliders={false} onIntersectionEnter={handleGoal}>
        <CuboidCollider
          args={[GOAL_DEPTH / 2 - 0.1, GOAL_HEIGHT / 2, GOAL_HALF_WIDTH - 0.1]}
          position={[GOAL_X - GOAL_DEPTH / 2, GROUND_Y + GOAL_HEIGHT / 2, GOAL_Z]}
          sensor
        />
      </RigidBody>

      <group position={[GOAL_X, GROUND_Y, GOAL_Z]}>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[0, GOAL_HEIGHT / 2, side * GOAL_HALF_WIDTH]}>
            <cylinderGeometry args={[0.08, 0.08, GOAL_HEIGHT, 12]} />
            <meshStandardMaterial color="#f5f3ff" />
          </mesh>
        ))}
        <mesh position-y={GOAL_HEIGHT} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.08, 0.08, GOAL_HALF_WIDTH * 2 + 0.16, 12]} />
          <meshStandardMaterial color="#f5f3ff" />
        </mesh>
        <mesh position={[-GOAL_DEPTH, GOAL_HEIGHT / 2, 0]}>
          <boxGeometry args={[0.04, GOAL_HEIGHT, GOAL_HALF_WIDTH * 2]} />
          <meshStandardMaterial color="#c4b5fd" transparent opacity={0.35} />
        </mesh>
      </group>
    </>
  );
};

const CAMPERS = [
  {
    position: [8.15, -3.29],
    line: `There are ${HIDDEN_LANTERNS.length} lanterns hidden around camp. Can you find them all?`,
  },
  {
    position: [-10.21, -7.06],
    line: 'There is a ball and goal past the steps on this side. The gate behind the stage leads to Lantern Run.',
  },
];

const Camper = ({ position: [x, z], line }) => {
  const [isTalking, setIsTalking] = useState(false);

  return (
    <>
      <RigidBody
        type="fixed"
        colliders={false}
        onIntersectionEnter={(payload) => isPlayer(payload) && setIsTalking(true)}
        onIntersectionExit={(payload) => isPlayer(payload) && setIsTalking(false)}
      >
        <CylinderCollider args={[1, 2.2]} position={[x, GROUND_Y + 1, z]} sensor />
      </RigidBody>
      {isTalking && (
        <Html position={[x, GROUND_Y + 2.6, z]} center zIndexRange={[40, 0]}>
          <p className="speech-bubble">{line}</p>
        </Html>
      )}
    </>
  );
};

export const CampActivities = () => (
  <>
    <LanternHunt />
    <BallGame />
    {CAMPERS.map((camper) => (
      <Camper key={camper.position.join()} {...camper} />
    ))}
  </>
);
