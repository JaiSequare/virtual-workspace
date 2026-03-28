'use client'

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useSpring, animated } from '@react-spring/three';
import * as THREE from 'three';
import { Seat, useBookingStore } from '@/store/useBookingStore';

type DeskProps = {
  seat: Seat
  visible: boolean
};

// Static colore for desk selection (booked/pending/cancelled)
const COLOR_AVAILABLE = new THREE.Color('#22c55e');
const COLOR_BOOKED = new THREE.Color('#ef4444');
const COLOR_HOVER = new THREE.Color('#f59e0b');

const Desk = ({ seat, visible }: DeskProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const selectSeat = useBookingStore((s) => s.selectSeat);
  const selectedSeat = useBookingStore((s) => s.selectedSeat);

  const isSelected = selectedSeat?.id === seat.id;
  const isBooked = seat.status === 'booked';

  const targetColor = hovered
    ? COLOR_HOVER
    : isBooked
    ? COLOR_BOOKED
    : COLOR_AVAILABLE;

  // for Animation scale on selection
  const { scale } = useSpring({
    scale: isSelected ? 1.15 : hovered ? 1.05 : 1,
    config: { tension: 300, friction: 20 },
  });

  // for Subtle float animation for selected seat
  useFrame((_, delta) => {
    if (!meshRef.current) return
    if (isSelected) {
      meshRef.current.position.y =
        seat.position[1] + Math.sin(Date.now() * 0.003) * 0.08
    } else {
      meshRef.current.position.y = seat.position[1]
    }
  });

  if (!visible) return null;

  return (
    <animated.group
      position={seat.position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation()
        selectSeat(seat)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
    >
      {/* for Desk surface */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.08, 1]} />
        <meshStandardMaterial
          color={targetColor}
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>

      {/* for Desk leg front-left */}
      <mesh position={[-0.75, -0.45, 0.35]} castShadow>
        <boxGeometry args={[0.08, 0.82, 0.08]} />
        <meshStandardMaterial color="#6b7280" roughness={0.6} />
      </mesh>

      {/* for Desk leg front-right */}
      <mesh position={[0.75, -0.45, 0.35]} castShadow>
        <boxGeometry args={[0.08, 0.82, 0.08]} />
        <meshStandardMaterial color="#6b7280" roughness={0.6} />
      </mesh>

      {/* for Desk leg back-left */}
      <mesh position={[-0.75, -0.45, -0.35]} castShadow>
        <boxGeometry args={[0.08, 0.82, 0.08]} />
        <meshStandardMaterial color="#6b7280" roughness={0.6} />
      </mesh>

      {/* for Desk leg back-right */}
      <mesh position={[0.75, -0.45, -0.35]} castShadow>
        <boxGeometry args={[0.08, 0.82, 0.08]} />
        <meshStandardMaterial color="#6b7280" roughness={0.6} />
      </mesh>

      {/* for Monitor (desktop) */}
      <mesh position={[0, 0.45, -0.3]} castShadow>
        <boxGeometry args={[0.9, 0.6, 0.04]} />
        <meshStandardMaterial color="#1f2937" roughness={0.2} metalness={0.5} />
      </mesh>

      {/* for Monitor (desktop) stand */}
      <mesh position={[0, 0.18, -0.3]} castShadow>
        <boxGeometry args={[0.08, 0.2, 0.08]} />
        <meshStandardMaterial color="#374151" roughness={0.5} />
      </mesh>

      {/* for Chair */}
      <mesh position={[0, -0.3, 0.65]} castShadow>
        <boxGeometry args={[1, 0.08, 0.9]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.7} />
      </mesh>

      {/* for Chair back side */}
      <mesh position={[0, 0.1, 1.05]} castShadow>
        <boxGeometry args={[1, 0.8, 0.08]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.7} />
      </mesh>

      {/* for seat selection (choose a seat) */}
      {isSelected && (
        <mesh position={[0, -0.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.0, 1.2, 32]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.4} />
        </mesh>
      )}

      {/* for Seat number and status (hover event) */}
      {hovered && !isSelected && (
        <Html distanceFactor={10} position={[0, 1.2, 0]} center>
          <div className="bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap pointer-events-none">
            <span className="font-semibold">{seat.id}</span>
            <span
              className={`ml-2 ${isBooked ? 'text-red-400' : 'text-green-400'}`}
            >
              {isBooked ? '● Booked' : '● Available'}
            </span>
          </div>
        </Html>
      )}
    </animated.group>
  )
};

export default Desk;