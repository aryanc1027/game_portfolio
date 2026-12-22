import { Center, Cylinder, Sphere, Text3D } from '@react-three/drei';
import { CylinderCollider, RigidBody } from '@react-three/rapier';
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

const SECTION_SYMBOLS = {
  projects: '⚙',
  about: '✨',
  technologies: '⚡',
  contact: '☕',
};
const SECTIONS = Object.keys(SECTION_SYMBOLS);

export const Bubble = () => {
  const navigate = useNavigate();

  return (
    <group>
      {SECTIONS.map((id, index) => (
        <group
          key={id}
          rotation-y={(index / SECTIONS.length) * Math.PI * 2}
        >
          <group position-x={3.5} position-z={-3.5}>
            <Center position-y={2.5} position-x={0.1}>
              <Text3D
                font={'./fonts/font.json'}
                size={id === 'technologies' ? 0.32 : 0.4}
                rotation-y={
                  -(index / SECTIONS.length) * Math.PI * 2 +
                  (id === 'technologies' || id === 'about'
                    ? 0.4
                    : id === 'projects' || id === 'contact'
                      ? -0.4
                      : 0)
                }
                position-x={
                  id === 'projects'
                    ? 0
                    : id === 'about'
                      ? -1.4
                      : id === 'technologies'
                        ? -0.2
                        : id === 'contact'
                          ? -0.4
                          : 0
                }
                position-z={
                  id === 'about'
                    ? 0.06
                    : id === 'technologies'
                      ? -1.3
                      : id === 'contact'
                        ? -0.2
                        : id === 'projects'
                          ? -0.4
                          : 0
                }
              >
                {id.toUpperCase()}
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
              onCollisionEnter={() => navigate(`/${id}`)}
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
