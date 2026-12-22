import { ContactShadows, Environment, Text } from '@react-three/drei';
import {
  CuboidCollider,
  CylinderCollider,
  RigidBody,
} from '@react-three/rapier';
import { CharacterController } from './CharacterController';
import { Bubble } from './Bubble';
import { Stage } from './Stage';
import { HubTerrain } from './HubTerrain';
import { CampActivities } from './CampActivities';
import { Suspense, useEffect, useRef } from 'react';
import { usePageStore } from '../store';
import { BirdRescue } from './BirdRescue';
import { useNavigate } from 'react-router-dom';

export const Experience = () => {
  const navigate = useNavigate();
  const playerBody = useRef();
  const isIntroComplete = usePageStore((state) => state.isIntroComplete);

  useEffect(() => {
    const handleScroll = () => {
      document.body.style.overflow = 'hidden';
    };

    handleScroll();
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('resize', handleScroll);
      document.body.style.overflow = 'auto';
    };
  }, []);

  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
      return 'Good Morning!';
    } else if (hour >= 12 && hour < 17) {
      return 'Good Afternoon!';
    } else {
      return 'Good Evening!';
    }
  };

  return (
    <>
      <Environment preset="sunset" />
      <directionalLight
        position={[5, 5, 5]}
        intensity={0.3}
        color={'#9e69da'}
      />

      {/* Time-based Greeting */}
      <Text
        position={[0, -0.92, 0]}
        fontSize={0.7}
        rotation-x={-Math.PI / 2}
        font="./fonts/Poppins-ExtraBold.ttf"
      >
        {getTimeBasedGreeting()}
        <meshStandardMaterial color={'white'} opacity={0.6} transparent />
      </Text>
      {/* Outside the offset group: these mix physics bodies with plain meshes placed in physics coordinates. */}
      <CampActivities />
      {/* Loaded after the intro so the bird does not slow the first load. */}
      {isIntroComplete && (
        <Suspense fallback={null}>
          <BirdRescue playerBody={playerBody} />
        </Suspense>
      )}
      <group position-y={-1}>
        {/* FLOOR */}
        <RigidBody colliders={false} type="fixed" name="void">
          <mesh position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[50, 50]} />
            <meshBasicMaterial color="#2a2f45" toneMapped={false} />
          </mesh>
          <CuboidCollider position={[0, -3.5, 0]} args={[50, 0.1, 50]} sensor />
        </RigidBody>
        <ContactShadows
          frames={1}
          position={[0, -0.88, 0]}
          scale={80}
          opacity={0.42}
          far={50}
          blur={0.8}
          color={'#aa9acd'}
        />
        {/* STAGE */}
        <Stage position-y={-0.92} />
        <RigidBody
          colliders={false}
          type="fixed"
          position-y={-0.5}
          friction={2}
        >
          <CylinderCollider args={[1 / 2, 5]} />
        </RigidBody>

        <HubTerrain onEnterGate={() => navigate('/play')} />

        {/* CHARACTER */}
        <CharacterController bodyRef={playerBody} />

        {/* NAVIGATION */}
        <Bubble />
      </group>
    </>
  );
};
