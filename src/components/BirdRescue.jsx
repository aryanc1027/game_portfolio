import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import { RigidBodyType } from '@dimforge/rapier3d-compat';
import { DoubleSide, MeshStandardMaterial, QuadraticBezierCurve3, Vector3 } from 'three';
import { usePageStore } from '../store';
import { GROUND_Y } from './HubTerrain';

const birdScene = '/models/bird/bird.min.glb';

// The ground is a 48-unit square; the bird catches the player a few steps before its edge.
const EDGE_DISTANCE = 21;
const HANG_BELOW_BIRD = 1.5;
const BIRD_SIZE = 0.004;
const BIRD_COLOR = '#c9b8e8';
const SWOOP_FROM = new Vector3(0, 10, -22);
const DROP_POINT = new Vector3(0, 3, 0);
const FLY_AWAY_TO = new Vector3(6, 14, -26);
const PHASE_SECONDS = { swoop: 1.4, carry: 2.4, leave: 1.6 };

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

const arcBetween = (from, to, lift) =>
  new QuadraticBezierCurve3(
    from.clone(),
    new Vector3((from.x + to.x) / 2, Math.max(from.y, to.y) + lift, (from.z + to.z) / 2),
    to.clone()
  );

const headingYaw = (from, to) => Math.atan2(-(to.z - from.z), to.x - from.x);

/**
 * When the player nears the edge of camp, the bird from the Contact page swoops in, carries them
 * back over the stage, and drops them there. The player body is kinematic while it is carried.
 */
export const BirdRescue = ({ playerBody }) => {
  const birdRef = useRef();
  const phase = useRef('idle');
  const phaseStartedAt = useRef(0);
  const path = useRef(null);
  const hangPosition = useRef(new Vector3());
  const showHubMessage = usePageStore((state) => state.showHubMessage);
  const { scene, animations } = useGLTF(birdScene);
  const { actions } = useAnimations(animations, birdRef);
  const prefersReducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useEffect(() => {
    actions['Take 001']?.play();
  }, [actions]);

  useEffect(() => {
    const material = new MeshStandardMaterial({ color: BIRD_COLOR, flatShading: true, roughness: 0.9, side: DoubleSide });
    scene.traverse((object) => {
      if (object.isMesh) object.material = material;
    });
  }, [scene]);

  const startPhase = (nextPhase, now, nextPath) => {
    phase.current = nextPhase;
    phaseStartedAt.current = now;
    path.current = nextPath;
  };

  const dropPlayer = (body) => {
    body.setBodyType(RigidBodyType.Dynamic, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    showHubMessage('Back to camp.');
  };

  useFrame(({ clock }) => {
    const body = playerBody.current;
    const bird = birdRef.current;
    if (!body || !bird) return;

    const now = clock.elapsedTime;
    const player = body.translation();

    if (phase.current === 'idle') {
      bird.visible = false;
      const isNearEdge = Math.max(Math.abs(player.x), Math.abs(player.z)) > EDGE_DISTANCE;
      const isFallingOff = player.y < GROUND_Y - 1.5;
      if (!isNearEdge && !isFallingOff) return;

      if (prefersReducedMotion) {
        body.setTranslation({ x: DROP_POINT.x, y: DROP_POINT.y, z: DROP_POINT.z }, true);
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        showHubMessage('Back to camp.');
        return;
      }

      // Hold the player where they are until the bird arrives.
      body.setBodyType(RigidBodyType.KinematicPositionBased, true);
      hangPosition.current.set(player.x, player.y + HANG_BELOW_BIRD, player.z);
      bird.visible = true;
      startPhase('swoop', now, arcBetween(SWOOP_FROM, hangPosition.current, 3));
      return;
    }

    const progress = Math.min(1, (now - phaseStartedAt.current) / PHASE_SECONDS[phase.current]);
    const previous = bird.position.clone();
    path.current.getPoint(easeInOut(progress), bird.position);
    if (bird.position.distanceToSquared(previous) > 1e-6) bird.rotation.y = headingYaw(previous, bird.position);

    if (phase.current === 'carry') {
      body.setNextKinematicTranslation({
        x: bird.position.x,
        y: bird.position.y - HANG_BELOW_BIRD,
        z: bird.position.z,
      });
    }

    if (progress < 1) return;

    if (phase.current === 'swoop') {
      startPhase('carry', now, arcBetween(bird.position, DROP_POINT.clone().setY(DROP_POINT.y + HANG_BELOW_BIRD), 4));
    } else if (phase.current === 'carry') {
      dropPlayer(body);
      startPhase('leave', now, arcBetween(bird.position, FLY_AWAY_TO, 2));
    } else {
      startPhase('idle', now, null);
    }
  });

  return (
    <group ref={birdRef} scale={BIRD_SIZE} visible={false}>
      <primitive object={scene} />
    </group>
  );
};
