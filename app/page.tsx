'use client'

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import Dashboard from '@/components/ui/Dashboard';
import BookingPanel from '@/components/ui/BookingPanel';
import ToastContainer from '@/components/ui/Toast';
import { useBookingStore } from '@/store/useBookingStore';

// Dynamically import Scene component to avoid SSR issues with Three.js
const Scene = dynamic(() => import('@/components/3d/Scene'), { ssr: false });

const Home = () => {
  const initSeats = useBookingStore((s) => s.initSeats);
  const subscribeToRealtime = useBookingStore((s) => s.subscribeToRealtime);

  useEffect(() => {
    initSeats();
    const unsubscribe = subscribeToRealtime();
    return () => unsubscribe();
  }, []);


  const onResetCamera = () => {
    if ((onResetCamera as any)._ref) {
      ;(onResetCamera as any)._ref()
    }
  };

  return (
    <main className="w-screen h-screen relative overflow-hidden">
      {/* for 3D-Canvas (entire screen) */}
      <div className="absolute inset-0">
        <Scene onResetCamera={onResetCamera} />
      </div>

      {/* for Dashboard overlay (top left) */}
      <Dashboard onResetCamera={onResetCamera} />

      {/* for Booking panel overlay (right side) */}
      <BookingPanel />

      {/* for Toast notifications — bottom center */}
      <ToastContainer />
    </main>
  )
};

export default Home;