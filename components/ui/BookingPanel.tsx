'use client'

import { useState } from 'react';
import { useBookingStore } from '@/store/useBookingStore';

const BookingPanel = () => {
  const selectedSeat = useBookingStore((s) => s.selectedSeat);
  const selectSeat = useBookingStore((s) => s.selectSeat);
  const bookSeat = useBookingStore((s) => s.bookSeat);
  const cancelBooking = useBookingStore((s) => s.cancelBooking);
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(false);

  if (!selectedSeat) return null;

  const isBooked = selectedSeat.status === 'booked';

  // for Seat Booking 
  const handleBook = async () => {
    if (!userName.trim()) return
    setLoading(true);
    await bookSeat(selectedSeat.id, userName.trim());
    setLoading(false);
    setUserName('');
  };

   // for Seat canceled
  const handleCancel = async () => {
    setLoading(true);
    await cancelBooking(selectedSeat.id);
    setLoading(false);
  };

  return (
    <div className="absolute right-4 top-1/2 -translate-y-1/2 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-10 animate-slide-in">
      {/* for Header */}
      <div
        className={`p-4 ${
          isBooked
            ? 'bg-gradient-to-r from-red-500 to-red-600'
            : 'bg-gradient-to-r from-green-500 to-emerald-600'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/80 text-xs font-medium uppercase tracking-wider">
              Seat Details
            </p>
            <h2 className="text-white text-2xl font-bold mt-0.5">
              {selectedSeat.id}
            </h2>
          </div>
          <button
            onClick={() => selectSeat(null)}
            className="text-white/70 hover:text-white transition-colors text-xl w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10"
          >
            ✕
          </button>
        </div>
        <div className="mt-3">
          <span
            className={`inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1 rounded-full ${
              isBooked
                ? 'bg-red-400/30 text-white'
                : 'bg-green-400/30 text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-white inline-block" />
            {isBooked ? 'Currently Booked' : 'Available'}
          </span>
        </div>
      </div>

      {/* for Body */}
      <div className="p-4 space-y-4">
        {isBooked ? (
          <>
            <div className="bg-gray-50 rounded-xl p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Booked by</span>
                <span className="font-semibold text-gray-800">
                  {selectedSeat.bookedBy || 'Unknown'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Seat ID</span>
                <span className="font-mono text-gray-800">{selectedSeat.id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Status</span>
                <span className="text-red-500 font-medium">Occupied</span>
              </div>
            </div>

            <button
              onClick={handleCancel}
              disabled={loading}
              className="w-full py-3 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? 'Cancelling…' : 'Cancel Booking'}
            </button>
          </>
        ) : (
          <>
            <div className="bg-gray-50 rounded-xl p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Seat ID</span>
                <span className="font-mono text-gray-800">{selectedSeat.id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Status</span>
                <span className="text-green-500 font-medium">Free</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                Your Name
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleBook()}
                placeholder="Enter your name…"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition"
                autoFocus
              />
            </div>

            <button
              onClick={handleBook}
              disabled={!userName.trim() || loading}
              className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl transition-all shadow-md shadow-green-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none text-sm"
            >
              {loading ? 'Booking…' : 'Book This Seat'}
            </button>
          </>
        )}
      </div>
    </div>
  )
};

export default BookingPanel;