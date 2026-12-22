import { Center, Text3D } from '@react-three/drei';

// Upright extruded lettering shared by the bubble labels and the Lantern Run sign.
export const CampLabel = ({ children, size = 0.36, ...groupProps }) => (
  <group {...groupProps}>
    <Center>
      <Text3D
        font="./fonts/font.json"
        size={size}
        height={0.12}
        bevelEnabled
        bevelSize={0.01}
        bevelThickness={0.02}
      >
        {children}
        <meshStandardMaterial color="#d9cdf2" roughness={0.6} />
      </Text3D>
    </Center>
  </group>
);
