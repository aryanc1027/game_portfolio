import { Center, Cylinder, Sphere, Text3D } from '@react-three/drei';
import { CylinderCollider, RigidBody } from '@react-three/rapier';
import { useNavigate } from 'react-router-dom';
import { CampLabel } from './CampLabel';
import { PLAYER_BODY_NAME } from './bodyNames';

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

const SECTION_SYMBOLS = {
  projects: '⚙',
  about: '✨',
  technologies: '⚡',
  contact: '☕',
};
const SECTIONS = Object.keys(SECTION_SYMBOLS);
const BUBBLE_OFFSET = 3.5;
const LABEL_HEIGHT = 2.45;
const LABEL_TURN_IN = 0.35;
const SECTION_LABELS = {
  projects: 'Projects',
  about: 'About',
  technologies: 'Technologies',
  contact: 'Contact',
};

export const Bubble = () => {
  const navigate = useNavigate();

  return (
    <group>
      {SECTIONS.map((id, index) => {
        const angle = (index / SECTIONS.length) * Math.PI * 2;
        const x = BUBBLE_OFFSET * Math.cos(angle) - BUBBLE_OFFSET * Math.sin(angle);
        const z = -BUBBLE_OFFSET * Math.sin(angle) - BUBBLE_OFFSET * Math.cos(angle);
        return (
          <CampLabel key={id} position={[x, LABEL_HEIGHT, z]} rotation-y={-Math.sign(x) * LABEL_TURN_IN}>
            {SECTION_LABELS[id]}
          </CampLabel>
        );
      })}
      {SECTIONS.map((id, index) => (
        <group
          key={id}
          rotation-y={(index / SECTIONS.length) * Math.PI * 2}
        >
          <group position-x={BUBBLE_OFFSET} position-z={-BUBBLE_OFFSET}>
            <RigidBody
              colliders={false}
              type="fixed"
              onCollisionEnter={({ other }) =>
                other.rigidBodyObject?.name === PLAYER_BODY_NAME && navigate(`/${id}`)
              }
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
                rotation-y={-(index / SECTIONS.length) * Math.PI * 2}
              >
                {SECTION_SYMBOLS[id]}
                <meshStandardMaterial color="#ebbe89" toneMapped={false} />
              </Text3D>
            </Center>
          </group>
        </group>
      ))}
    </group>
  );
};
