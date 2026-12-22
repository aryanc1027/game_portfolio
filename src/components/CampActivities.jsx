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
import { HIDDEN_LANTERNS } from './campLanterns';

const isPlayer = ({ other }) => other.rigidBodyObject?.name === PLAYER_BODY_NAME;
const isBall = ({ other }) => other.rigidBodyObject?.name === BALL_BODY_NAME;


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
const GATE_X = -15;
const GATE_Z = 4;
const GATE_HALF_WIDTH = 1.8;
const GATE_HEIGHT = 2;
const POST_RADIUS = 0.1;
// Long enough for the ball to roll fully past the gate before it respawns.
const RESET_AFTER_GOAL_MS = 2400;
const BURST_SPARKS = 18;
const BURST_SECONDS = 1.2;
const SHADOW_FADE_HEIGHT = 2;

const TORII_RED = '#e0564f';
const TORII_BEAM = '#3b2f36';

// A temari: cream thread ball wrapped in colored bands.
const TemariBall = () => (
  <>
    <mesh>
      <sphereGeometry args={[BALL_RADIUS, 24, 24]} />
      <meshStandardMaterial color="#f1e6d0" roughness={0.8} />
    </mesh>
    <mesh rotation-x={Math.PI / 2}>
      <torusGeometry args={[BALL_RADIUS, 0.035, 8, 40]} />
      <meshStandardMaterial color={TORII_RED} roughness={0.7} />
    </mesh>
    {[0, Math.PI / 2].map((angle) => (
      <mesh key={angle} rotation-y={angle}>
        <torusGeometry args={[BALL_RADIUS, 0.03, 8, 40]} />
        <meshStandardMaterial color="#5f7d68" roughness={0.7} />
      </mesh>
    ))}
  </>
);

// A small torii to kick the ball through, echoing the gate behind the stage.
const KickGate = () => {
  const spanZ = GATE_HALF_WIDTH * 2;

  return (
    <group position={[GATE_X, GROUND_Y, GATE_Z]}>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, GATE_HEIGHT / 2, side * GATE_HALF_WIDTH]}>
          <cylinderGeometry args={[POST_RADIUS * 0.85, POST_RADIUS, GATE_HEIGHT, 12]} />
          <meshStandardMaterial color={TORII_RED} roughness={0.6} />
        </mesh>
      ))}
      <mesh position-y={GATE_HEIGHT * 0.72}>
        <boxGeometry args={[0.12, 0.12, spanZ + 0.3]} />
        <meshStandardMaterial color={TORII_RED} roughness={0.6} />
      </mesh>
      <mesh position-y={GATE_HEIGHT + 0.02}>
        <boxGeometry args={[0.2, 0.14, spanZ + 0.5]} />
        <meshStandardMaterial color={TORII_RED} roughness={0.6} />
      </mesh>
      <mesh position-y={GATE_HEIGHT + 0.15}>
        <boxGeometry args={[0.26, 0.12, spanZ + 0.9]} />
        <meshStandardMaterial color={TORII_BEAM} roughness={0.6} />
      </mesh>
    </group>
  );
};

// Lantern sparks that pop out of the gate's crossbar when a goal is scored.
const sparkDirections = Array.from({ length: BURST_SPARKS }, (_, index) => {
  const angle = (index / BURST_SPARKS) * Math.PI * 2;
  const speed = 1.6 + (index % 3) * 0.5;
  return [Math.cos(angle) * 0.6 - 1, 2.4 + (index % 4) * 0.5, Math.sin(angle) * speed];
});

const GoalBurst = ({ scoredAt }) => {
  const sparks = useRef();

  useFrame(() => {
    const group = sparks.current;
    const elapsed = scoredAt.current === null ? Infinity : (performance.now() - scoredAt.current) / 1000;
    group.visible = elapsed < BURST_SECONDS;
    if (!group.visible) return;
    const fade = 1 - elapsed / BURST_SECONDS;
    group.children.forEach((spark, index) => {
      const [vx, vy, vz] = sparkDirections[index];
      spark.position.set(vx * elapsed, vy * elapsed - 4 * elapsed * elapsed, vz * elapsed);
      spark.scale.setScalar(fade);
    });
  });

  return (
    <group ref={sparks} position={[GATE_X, GROUND_Y + GATE_HEIGHT, GATE_Z]} visible={false}>
      {sparkDirections.map((_, index) => (
        <mesh key={index}>
          <boxGeometry args={[0.14, 0.14, 0.14]} />
          <meshStandardMaterial color="#ffe0a8" emissive="#ffb347" emissiveIntensity={2.5} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

const BallGame = () => {
  const { scoreGoal, showHubMessage } = usePageStore((state) => ({
    scoreGoal: state.scoreGoal,
    showHubMessage: state.showHubMessage,
  }));
  const ball = useRef();
  const shadow = useRef();
  const isResetting = useRef(false);
  const goalScoredAt = useRef(null);

  const resetBall = () => {
    ball.current.setTranslation(vec3({ x: BALL_START[0], y: BALL_START[1], z: BALL_START[2] }), true);
    ball.current.setLinvel(vec3({ x: 0, y: 0, z: 0 }), true);
    ball.current.setAngvel(vec3({ x: 0, y: 0, z: 0 }), true);
    isResetting.current = false;
  };

  useFrame(() => {
    if (!ball.current) return;
    const { x, y, z } = ball.current.translation();
    const heightAboveGround = Math.max(0, y - BALL_RADIUS - GROUND_Y);
    shadow.current.position.set(x, GROUND_Y + 0.01, z);
    shadow.current.material.opacity = 0.35 * Math.max(0, 1 - heightAboveGround / SHADOW_FADE_HEIGHT);

    if (isResetting.current) return;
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
    const isGoingThroughFront = ball.current.linvel().x < 0;
    if (!isBall(payload) || isResetting.current || !isGoingThroughFront) return;
    isResetting.current = true;
    goalScoredAt.current = performance.now();
    scoreGoal();
    showHubMessage('Goal!');
    setTimeout(resetBall, RESET_AFTER_GOAL_MS);
  };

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
        <TemariBall />
      </RigidBody>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[BALL_RADIUS * 1.1, 24]} />
        <meshBasicMaterial color="#141830" transparent opacity={0.35} depthWrite={false} />
      </mesh>

      <RigidBody type="fixed" colliders={false}>
        {[-1, 1].map((side) => (
          <CylinderCollider
            key={side}
            args={[GATE_HEIGHT / 2, POST_RADIUS]}
            position={[GATE_X, GROUND_Y + GATE_HEIGHT / 2, GATE_Z + side * GATE_HALF_WIDTH]}
          />
        ))}
      </RigidBody>
      <RigidBody type="fixed" colliders={false} onIntersectionEnter={handleGoal}>
        <CuboidCollider
          args={[0.15, GATE_HEIGHT * 0.36, GATE_HALF_WIDTH - POST_RADIUS - 0.05]}
          position={[GATE_X - 0.3, GROUND_Y + GATE_HEIGHT * 0.36, GATE_Z]}
          sensor
        />
      </RigidBody>
      <KickGate />
      <GoalBurst scoredAt={goalScoredAt} />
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
    line: 'Kick the ball through the little gate past the steps on this side.',
  },
];

const BUBBLE_ABOVE_GROUND = 1.2;

const Camper = ({ position: [x, z], line }) => {
  const [isTalking, setIsTalking] = useState(false);
  const [hasTalked, setHasTalked] = useState(false);

  const startTalking = () => {
    setIsTalking(true);
    setHasTalked(true);
  };

  return (
    <>
      <RigidBody
        type="fixed"
        colliders={false}
        onIntersectionEnter={(payload) => isPlayer(payload) && startTalking()}
        onIntersectionExit={(payload) => isPlayer(payload) && setIsTalking(false)}
      >
        <CylinderCollider args={[1, 2.2]} position={[x, GROUND_Y + 1, z]} sensor />
      </RigidBody>
      {(isTalking || !hasTalked) && (
        <Html position={[x, GROUND_Y + BUBBLE_ABOVE_GROUND, z]} zIndexRange={[40, 0]}>
          {isTalking ? (
            <p className="speech-bubble">{line}</p>
          ) : (
            <p className="speech-bubble speech-bubble--waiting" aria-label="This camper has something to say">
              <span />
              <span />
              <span />
            </p>
          )}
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
