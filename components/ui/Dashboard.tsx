'use client'

import { useBookingStore, FilterType } from '@/store/useBookingStore';

type DashboardProps = {
  onResetCamera: () => void
};

function StatCard({ label, value, color }: {
  label: string
  value: number
  color: 'gray' | 'red' | 'green'
}) {
  const colors = {
    gray: 'bg-gray-50 text-gray-800',
    red: 'bg-red-50 text-red-600',
    green: 'bg-green-50 text-green-600',
  }

  return (
    <div className={`${colors[color]} rounded-xl p-2 text-center`}>
      <p className="text-xl font-bold">{value}</p>
      <p className="text-xs opacity-70 mt-0.5">{label}</p>
    </div>
  )
};

const Dashboard = ({ onResetCamera }: DashboardProps) => {
  const seats = useBookingStore((s) => s.seats);
  const filter = useBookingStore((s) => s.filter);
  const setFilter = useBookingStore((s) => s.setFilter);
  const isLoading = useBookingStore((s) => s.isLoading);

  const total = seats.length;
  const booked = seats.filter((s) => s.status === 'booked').length;
  const available = total - booked;
  const occupancyPct = Math.round((booked / total) * 100);

  const filters: { label: string; value: FilterType }[] = [
    { label: 'All', value: 'all' },
    { label: 'Available', value: 'available' },
    { label: 'Booked', value: 'booked' },
  ];

  return (
    <div className="absolute top-4 left-4 w-64 bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-10">
      {/* for Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-4 py-3">
        <h1 className="text-white font-bold text-base">Workspace Booker</h1>
        <p className="text-gray-400 text-xs mt-0.5">3D Office View</p>
      </div>

      {/* for Stats */}
      <div className="p-4 space-y-3">
        {isLoading ? (
          <div className="flex items-center gap-2 text-gray-400 text-sm py-2">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
            Loading bookings…
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              <StatCard label="Total" value={total} color="gray" />
              <StatCard label="Booked" value={booked} color="red" />
              <StatCard label="Free" value={available} color="green" />
            </div>

            {/* for Occupancy status bar */}
            <div>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Occupancy</span>
                <span className="font-semibold text-gray-700">{occupancyPct}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-400 to-red-400 rounded-full transition-all duration-500"
                  style={{ width: `${occupancyPct}%` }}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* for Divider */}
      <div className="border-t border-gray-100 mx-4" />

      {/* for Filter buttons (all/available/booked) */}
      <div className="p-4 space-y-2">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
          Filter seats
        </p>
        <div className="flex gap-1.5">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${filter === f.value
                  ? 'bg-gray-800 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* for Divider */}
      <div className="border-t border-gray-100 mx-4" />

      {/* for Controls (reset view) */}
      <div className="p-4 space-y-2">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
          Camera controls
        </p>
        <button
          onClick={onResetCamera}
          className="w-full py-2 text-xs font-medium bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl transition-colors"
        >
          ↺ Reset View
        </button>
        <p className="text-xs text-gray-400 leading-relaxed">
          🖱 Drag to orbit · Scroll to zoom · Right-click to pan
        </p>
      </div>

      {/* for booking status details (color code) */}
      <div className="border-t border-gray-100 mx-4" />
      <div className="p-4 flex gap-4">
        <span className="flex items-center gap-1.5 text-xs text-gray-500">
          <span className="w-3 h-3 rounded bg-green-500 inline-block" />
          Available
        </span>
        <span className="flex items-center gap-1.5 text-xs text-gray-500">
          <span className="w-3 h-3 rounded bg-red-500 inline-block" />
          Booked
        </span>
        <span className="flex items-center gap-1.5 text-xs text-gray-500">
          <span className="w-3 h-3 rounded bg-amber-400 inline-block" />
          Hovered
        </span>
      </div>
    </div>
  )
}

export default Dashboard;