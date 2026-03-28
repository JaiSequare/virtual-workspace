'use client'

import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import Desk from './Desk';
import { useBookingStore } from '@/store/useBookingStore';

type SceneProps = {
  onResetCamera: () => void
};

function OfficeRoom() {
  return (
    <>
      {/* for Floor (plain surface) */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]}>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#f3f4f6" roughness={0.8} />
      </mesh>

      {/* for Back wall (for co-work separation space) */}
      <mesh position={[0, 3, -8]} receiveShadow>
        <boxGeometry args={[30, 8, 0.2]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.9} />
      </mesh>

      {/* for Left wall (for co-work separation space) */}
      <mesh position={[-8, 3, 0]} receiveShadow>
        <boxGeometry args={[0.2, 8, 30]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.9} />
      </mesh>

      {/* for Grid lines on floor */}
      <Grid
        position={[0, -0.89, 0]}
        args={[30, 30]}
        cellSize={1}
        cellThickness={0.3}
        cellColor="#d1d5db"
        sectionSize={3}
        sectionThickness={0.6}
        sectionColor="#9ca3af"
        fadeDistance={25}
        fadeStrength={1}
      />
    </>
  )
};

function Lights() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        castShadow
        position={[5, 10, 5]}
        intensity={1.2}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />
      <pointLight position={[-5, 8, -5]} intensity={0.4} color="#ffffff" />
      <pointLight position={[5, 8, 5]} intensity={0.4} color="#fffbeb" />
    </>
  )
};

// Main Scene component
const Scene = ({ onResetCamera }: SceneProps) => {
  const controlsRef = useRef<any>(null)
  const seats = useBookingStore((s) => s.seats)
  const filter = useBookingStore((s) => s.filter)
  const selectSeat = useBookingStore((s) => s.selectSeat)


  const isSeatVisible = (status: string) => {
    if (filter === 'all') return true
    if (filter === 'available') return status === 'available'
    if (filter === 'booked') return status === 'booked'
    return true
  };

  const handleReset = () => {
    if (controlsRef.current) {
      controlsRef.current.reset()
    }
  };

  // Expose reset to parent via ref trick
  if (onResetCamera) {
    (onResetCamera as any)._ref = handleReset
  };

  return (
    // for using 3D object rendering
    <Canvas
      shadows
      camera={{ position: [8, 10, 12], fov: 50 }}
      gl={{ antialias: true }}
      onPointerMissed={() => selectSeat(null)}
      style={{ background: 'linear-gradient(180deg, #dbeafe 0%, #f0f9ff 100%)' }}
    >
      <Lights />
      <Suspense fallback={null}>
        <Environment preset="city" />
        <OfficeRoom />
        {seats.map((seat) => (
          <Desk
            key={seat.id}
            seat={seat}
            visible={isSeatVisible(seat.status)}
          />
        ))}
      </Suspense>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        minDistance={5}
        maxDistance={30}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 0, 0]}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  )
};

export default Scene;