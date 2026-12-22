import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import { DoubleSide, LoopOnce, MeshStandardMaterial, Vector3 } from 'three';

const birdScene = '/models/bird/bird.min.glb';

const FLIGHT_SPEED = 3;
const LANDING_RATE = 2.5;
const LANDED_DISTANCE = 0.05;
const PERCHED_YAW = -0.5;
const perchTarget = new Vector3();

// Flat pastel shading so the bird matches the toy-like hub models instead of its photoreal textures.
const campMaterial = (color) =>
  new MeshStandardMaterial({ color, flatShading: true, roughness: 0.9, side: DoubleSide });

// Converts a point on the page to world space for a full-viewport orthographic canvas.
const pagePointToWorld = (pageX, pageY, size, zoom, target) =>
  target.set((pageX - size.width / 2) / zoom, (size.height / 2 - pageY) / zoom, 0);

/**
 * Flies in from the left and lands on the element marked with `data-perch`.
 * `perchOffset` is where the feet touch, in pixels from that element's top-left corner.
 */
export function Bird({ size = 0.0038, color = '#c9b8e8', perchOffset = { x: 110, y: 0 }, footHeight = 0.05 }) {
  const birdRef = useRef();
  const flight = useRef('entering');
  const { scene, animations } = useGLTF(birdScene);
  const { actions } = useAnimations(animations, birdRef);
  const prefersReducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useEffect(() => {
    const wings = actions['Take 001'];
    wings.play();
    if (prefersReducedMotion) wings.timeScale = 0;
  }, [actions, prefersReducedMotion]);

  useEffect(() => {
    const material = campMaterial(color);
    scene.traverse((object) => {
      if (object.isMesh) object.material = material;
    });
  }, [scene, color]);

  useFrame(({ size: viewport, camera, clock }, delta) => {
    const bird = birdRef.current;
    const perch = document.querySelector('[data-perch]');
    if (!bird || !perch) return;

    const rect = perch.getBoundingClientRect();
    pagePointToWorld(rect.left + perchOffset.x, rect.top + perchOffset.y, viewport, camera.zoom, perchTarget);
    perchTarget.y += footHeight;

    if (prefersReducedMotion || flight.current === 'perched') {
      bird.position.copy(perchTarget);
      bird.rotation.y = PERCHED_YAW;
      return;
    }

    if (flight.current === 'entering') {
      bird.position.set(-viewport.width / camera.zoom / 2 - 4, perchTarget.y + 3, 0);
      flight.current = 'flying';
    }

    if (flight.current === 'flying') {
      bird.position.x += FLIGHT_SPEED * delta;
      bird.position.y += Math.sin(clock.elapsedTime * 2) * 0.01;
      if (perchTarget.x - bird.position.x < 4) flight.current = 'landing';
      return;
    }

    bird.position.lerp(perchTarget, Math.min(1, LANDING_RATE * delta));
    bird.rotation.y += (PERCHED_YAW - bird.rotation.y) * Math.min(1, LANDING_RATE * delta);
    if (bird.position.distanceTo(perchTarget) < LANDED_DISTANCE) {
      flight.current = 'perched';
      // Finish the current wingbeat, then hold the clip's first pose (wings raised) as the perched pose.
      const wings = actions['Take 001'];
      wings.setLoop(LoopOnce, 1);
      wings.clampWhenFinished = true;
    }
  });

  return (
    <group ref={birdRef} scale={size}>
      <primitive object={scene} />
    </group>
  );
}

export default Bird;
