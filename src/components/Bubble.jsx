import React, { useRef } from 'react';
import { Center, Cylinder, Sphere, Text3D } from '@react-three/drei';
import { CylinderCollider, RigidBody } from '@react-three/rapier';
import { usePageStore } from '../store';
import { Vector3 } from 'three';
import { useNavigate } from 'react-router-dom';

const BUBBLE_GLASS = {
  transmission: 1,
  roughness: 0,
  thickness: 0,
  ior: 1,
  clearcoat: 1,
  attenuationDistance: 1,
  attenuationColor: '#ffffff',
  color: '#b8d8fb',
  envMapIntensity: 0.1,
};

export const Bubble = () => {
  const navigate = useNavigate();
  const { navigateTo } = usePageStore();

  const handleCollision = (section) => {
    navigateTo(section);
    navigate(`/${section}`);
  };

  const { level, currentStage } = usePageStore((state) => ({
    level: [
      [
        { id: 'projects', label: '⚙' },
        { id: 'about', label: '✨' },
        { id: 'technologies', label: '⚡' },
        { id: 'contact', label: '☕' },
      ],
    ],
    currentStage: 0,
    navigateTo: state.navigateTo,
  }));

  const navigationSymbols = {
    projects: '⚙',
    about: '✨',
    technologies: '⚡',
    contact: '☕',
  };


  return (
    <group>
      {level[currentStage].map((item, index) => (
        <group
          key={`${currentStage}-${item.id}`}
          rotation-y={(index / level[currentStage].length) * Math.PI * 2}
        >
          <group position-x={3.5} position-z={-3.5}>
            {/* Add text label above the sphere */}
            <Center position-y={2.5} position-x={0.1}>
              <Text3D
                font={'./fonts/font.json'}
                size={item.id === 'technologies' ? 0.32 : 0.4}
                rotation-y={
                  -(index / level[currentStage].length) * Math.PI * 2 +
                  (item.id === 'technologies' || item.id === 'about'
                    ? 0.4
                    : item.id === 'projects' || item.id === 'contact'
                      ? -0.4
                      : 0)
                }
                position-x={
                  item.id === 'projects'
                    ? 0
                    : item.id === 'about'
                      ? -1.4
                      : item.id === 'technologies'
                        ? -0.2
                        : item.id === 'contact'
                          ? -0.4
                          : 0
                }
                position-z={
                  item.id === 'about'
                    ? 0.06
                    : item.id === 'technologies'
                      ? -1.3
                      : item.id === 'contact'
                        ? -0.2
                        : item.id === 'projects'
                          ? -0.4
                          : 0
                }
              >
                {item.id.toUpperCase()}
                <meshStandardMaterial
                  color="#ebbe89"
                  metalness={0.5}
                  roughness={0.2}
                />
              </Text3D>
            </Center>

            <RigidBody
              colliders={false}
              type="fixed"
              onCollisionEnter={() => handleCollision(item.id)}
            >
              <CylinderCollider args={[0.25 / 2, 1]} />
              <Cylinder scale={[1, 0.25, 1]}>
                <meshStandardMaterial color="white" />
              </Cylinder>
            </RigidBody>
            <Sphere scale={[1.22, 1.22, 1.22]} position={[0, 0.8, 0]}>
              <meshPhysicalMaterial {...BUBBLE_GLASS} transparent />
            </Sphere>
            <Center position-y={0.8}>
              <Text3D
                font={'./fonts/font_main.json'}
                size={0.8}
                rotation-y={-(index / level[currentStage].length) * Math.PI * 2}
              >
                {navigationSymbols[item.id]}
                <meshStandardMaterial color="#ebbe89" toneMapped={false} />
              </Text3D>
            </Center>
          </group>
        </group>
      ))}
    </group>
  );
};
