'use client'

import { useBookingStore } from '@/store/useBookingStore';

const ToastContainer = () => {
  const toasts = useBookingStore((s) => s.toasts)
  const removeToast = useBookingStore((s) => s.removeToast)

  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
  };

  const colors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  };

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col gap-2 z-50 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium min-w-64 pointer-events-auto animate-slide-up ${colors[toast.type]}`}
          onClick={() => removeToast(toast.id)}
        >
          <span className="text-base">{icons[toast.type]}</span>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  )
};

export default ToastContainer;