import { useKeyboardControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, vec3 } from '@react-three/rapier';
import { useRef, useState, useEffect } from 'react';
import { Controls } from '../App';
import { usePageStore } from '../store';
import Character from './Character';
import { PLAYER_BODY_NAME } from './bodyNames';
import { CAMERA_DISTANCE, CAMERA_HEIGHT } from './hubCamera';
import * as THREE from 'three';

const JUMP_FORCE = 0.5;
const MOVEMENT_SPEED = 0.15;
const MOBILE_MOVEMENT_SPEED = 0.02;
const MOBILE_MAX_SPEED = 0.04;
const MAX_VEL = 3;
const RUN_VEL = 0.25;
const JOYSTICK_RADIUS = 50;
const FLOOR_NORMAL_MIN_Y = 0.5;

// Reused every frame so the render loop does not allocate.
const characterPosition = new THREE.Vector3();
const targetCameraPosition = new THREE.Vector3();
const targetLookAt = new THREE.Vector3();
const cameraDirection = new THREE.Vector3();
const cameraPosition = new THREE.Vector3();
const lookAt = new THREE.Vector3();

export const CharacterController = ({ bodyRef }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [touchStart, setTouchStart] = useState({ x: 0, z: 0 });
  const [touchMove, setTouchMove] = useState({ x: 0, z: 0 });
  const [touchDirection, setTouchDirection] = useState({ x: 0, z: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const { characterState, setCharacterState, hasMoved, markMoved } = usePageStore(
    (state) => ({
      characterState: state.characterState,
      setCharacterState: state.setCharacterState,
      hasMoved: state.hasMoved,
      markMoved: state.markMoved,
    })
  );

  // Check if device is mobile
  useEffect(() => {
    setIsMobile('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  // Keyboard controls
  const jumpPressed = useKeyboardControls((state) => state[Controls.jump]);
  const leftPressed = useKeyboardControls((state) => state[Controls.left]);
  const rightPressed = useKeyboardControls((state) => state[Controls.right]);
  const backPressed = useKeyboardControls((state) => state[Controls.back]);
  const forwardPressed = useKeyboardControls(
    (state) => state[Controls.forward]
  );

  const rigidbody = useRef();
  const isOnFloor = useRef(true);
  const character = useRef();

  // Touch event handlers
  const handleTouchStart = (event) => {
    if (event.target.tagName === 'BUTTON' || 
        event.target.closest('button') || 
        event.target instanceof HTMLButtonElement) {
      return;
    }
    
    event.preventDefault();
    const touch = event.touches[0];
    setTouchStart({ x: touch.clientX, z: touch.clientY });
    setTouchMove({ x: touch.clientX, z: touch.clientY });
    setIsDragging(true);
  };

  const handleTouchMove = (event) => {
    if (!isDragging) return;
    
    event.preventDefault();
    const touch = event.touches[0];
    setTouchMove({ x: touch.clientX, z: touch.clientY });
    
    const deltaX = touch.clientX - touchStart.x;
    const deltaZ = touch.clientY - touchStart.z;
    
    const length = Math.sqrt(deltaX * deltaX + deltaZ * deltaZ);
    if (length > 0) {
      setTouchDirection({
        x: deltaX / length,
        z: deltaZ / length,
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    setTouchDirection({ x: 0, z: 0 });
  };

  // Update the useEffect to only prevent default on the canvas
  useEffect(() => {
    if (isMobile) {
      const canvas = document.querySelector('canvas');
      if (canvas) {
        canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
        canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
        canvas.addEventListener('touchend', handleTouchEnd);
      }

      return () => {
        if (canvas) {
          canvas.removeEventListener('touchstart', handleTouchStart);
          canvas.removeEventListener('touchmove', handleTouchMove);
          canvas.removeEventListener('touchend', handleTouchEnd);
        }
      };
    }
  }, [isMobile, isDragging]);

  useFrame((state, delta) => {
    // Rapier creates the body after the first render, so it can be missing for a frame.
    if (!rigidbody.current) return;
    if (bodyRef) bodyRef.current = rigidbody.current;
    const impulse = { x: 0, y: 0, z: 0 };
    let changeRotation = false;

    if (isMobile && isDragging) {
      // Calculate distance from touch start to current position
      const deltaX = touchMove.x - touchStart.x;
      const deltaZ = touchMove.z - touchStart.z;
      const distance = Math.sqrt(deltaX * deltaX + deltaZ * deltaZ);
      
      // Normalize the speed between MOBILE_MOVEMENT_SPEED and MOBILE_MAX_SPEED
      const speed = Math.min(
        MOBILE_MOVEMENT_SPEED + (distance / JOYSTICK_RADIUS) * 0.02, 
        MOBILE_MAX_SPEED
      );

      impulse.x = touchDirection.x * speed;
      impulse.z = touchDirection.z * speed;
      changeRotation = touchDirection.x !== 0 || touchDirection.z !== 0;
    } else {
      // Keyboard controls
      const linvel = rigidbody.current.linvel();

      if (jumpPressed && isOnFloor.current) {
        impulse.y += JUMP_FORCE;
        isOnFloor.current = false;
      }

      if (rightPressed && linvel.x < MAX_VEL) {
        impulse.x += MOVEMENT_SPEED;
        changeRotation = true;
      }
      if (leftPressed && linvel.x > -MAX_VEL) {
        impulse.x -= MOVEMENT_SPEED;
        changeRotation = true;
      }
      if (backPressed && linvel.z < MAX_VEL) {
        impulse.z += MOVEMENT_SPEED;
        changeRotation = true;
      }
      if (forwardPressed && linvel.z > -MAX_VEL) {
        impulse.z -= MOVEMENT_SPEED;
        changeRotation = true;
      }
    }

    if (changeRotation && !hasMoved) markMoved();

    // Apply movement
    rigidbody.current.applyImpulse(impulse, true);
    const linvel = rigidbody.current.linvel();

    // Update character state
    if (Math.abs(linvel.x) > RUN_VEL || Math.abs(linvel.z) > RUN_VEL) {
      if (characterState !== 'Run') {
        setCharacterState('Run');
      }
    } else {
      if (characterState !== 'Idle') {
        setCharacterState('Idle');
      }
    }

    // Update character rotation
    if (changeRotation) {
      const angle = Math.atan2(linvel.x, linvel.z);
      character.current.rotation.y = angle;
    }

    // Camera follow
    const characterWorldPosition = character.current.getWorldPosition(characterPosition);

    targetCameraPosition.set(
      characterWorldPosition.x,
      CAMERA_HEIGHT,
      characterWorldPosition.z + CAMERA_DISTANCE
    );
    state.camera.position.lerp(targetCameraPosition, delta * 2);

    targetLookAt.set(characterWorldPosition.x, 0, characterWorldPosition.z);
    state.camera.getWorldDirection(cameraDirection);
    state.camera.getWorldPosition(cameraPosition);
    const currentLookAt = cameraPosition.add(cameraDirection);
    lookAt.lerpVectors(currentLookAt, targetLookAt, delta * 2);
    state.camera.lookAt(lookAt);
  });

  const resetPosition = () => {
    rigidbody.current.setTranslation(vec3({ x: 0, y: 0, z: 0 }));
    rigidbody.current.setLinvel(vec3({ x: 0, y: 0, z: 0 }));
  };

  return (
    <group>
      <RigidBody
        ref={rigidbody}
        name={PLAYER_BODY_NAME}
        colliders={false}
        scale={[0.5, 0.5, 0.5]}
        enabledRotations={[false, false, false]}
        onCollisionEnter={({ manifold }) => {
          // Only floor contacts re-arm the jump, so touching a wall mid-air cannot climb it.
          if (Math.abs(manifold.normal().y) > FLOOR_NORMAL_MIN_Y) {
            isOnFloor.current = true;
          }
        }}
        onIntersectionEnter={({ other }) => {
          if (other.rigidBodyObject.name === 'void') {
            resetPosition();
          }
        }}
      >
        <CapsuleCollider args={[0.8, 0.4]} position={[0, 1.2, 0]} />
        <group ref={character}>
          <Character />
        </group>
      </RigidBody>
    </group>
  );
};
