import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';

const monsterScene = '/models/monster/monster.min.glb';

const WALK_SPEED = 2;
const OFFSCREEN_MARGIN = 3;
// Fraction of the viewport height, from the bottom, where its feet land.
const FOOT_LINE = 0;

// Paces back and forth along the bottom of the screen, turning around off-screen.
export function Monster({ size = 0.12 }) {
  const monsterRef = useRef();
  const direction = useRef(1);
  const { scene, animations } = useGLTF(monsterScene);
  const { actions } = useAnimations(animations, monsterRef);

  useEffect(() => {
    actions['Take 001']?.play();
  }, [actions]);

  useFrame(({ size: viewport, camera }, delta) => {
    const monster = monsterRef.current;
    if (!monster) return;

    const halfWidth = viewport.width / camera.zoom / 2;
    const halfHeight = viewport.height / camera.zoom / 2;
    monster.position.y = -halfHeight + FOOT_LINE * 2 * halfHeight;
    monster.position.x += WALK_SPEED * direction.current * delta;

    if (monster.position.x > halfWidth + OFFSCREEN_MARGIN) direction.current = -1;
    if (monster.position.x < -halfWidth - OFFSCREEN_MARGIN) direction.current = 1;
    monster.rotation.y = (direction.current * Math.PI) / 2;
  });

  return (
    <group ref={monsterRef} position={[-20, -8, 0]} scale={size}>
      <primitive object={scene} />
    </group>
  );
}

export default Monster;
