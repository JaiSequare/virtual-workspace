import { create } from 'zustand';
import { supabase, Booking } from '@/lib/supabase';

export type SeatStatus = 'available' | 'booked';

export type Seat = {
  id: string
  position: [number, number, number]
  status: SeatStatus
  bookedBy?: string
};

export type FilterType = 'all' | 'available' | 'booked';

type Toast = {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
};

type BookingStore = {
  seats: Seat[]
  selectedSeat: Seat | null
  filter: FilterType
  toasts: Toast[]
  isLoading: boolean

  initSeats: () => void
  selectSeat: (seat: Seat | null) => void
  bookSeat: (seatId: string, userName: string) => Promise<void>
  cancelBooking: (seatId: string) => Promise<void>
  setFilter: (filter: FilterType) => void
  addToast: (message: string, type: Toast['type']) => void
  removeToast: (id: string) => void
  subscribeToRealtime: () => () => void
  applyBookingUpdate: (booking: Booking) => void
  applyCancelUpdate: (seatId: string) => void
};

// for Generate a 4x4 grid of seats (16 total)
const generateSeats = (): Seat[] => {
  const seats: Seat[] = []
  const cols = 4
  const rows = 4
  const spacingX = 3
  const spacingZ = 3
  const offsetX = ((cols - 1) * spacingX) / 2
  const offsetZ = ((rows - 1) * spacingZ) / 2

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const index = row * cols + col + 1
      seats.push({
        id: `SEAT-${String(index).padStart(2, '0')}`,
        position: [col * spacingX - offsetX, 0, row * spacingZ - offsetZ],
        status: 'available',
      })
    }
  }
  return seats
};

export const useBookingStore = create<BookingStore>((set, get) => ({
  seats: generateSeats(),
  selectedSeat: null,
  filter: 'all',
  toasts: [],
  isLoading: false,

  initSeats: async () => {
    set({ isLoading: true })
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('status', 'booked')

      if (error) throw error

      set((state) => ({
        seats: state.seats.map((seat) => {
          const booking = data?.find((b: Booking) => b.seat_id === seat.id)
          return booking
            ? { ...seat, status: 'booked', bookedBy: booking.user_name }
            : seat
        }),
        isLoading: false,
      }))
    } catch {
      set({ isLoading: false })
      get().addToast('Failed to load bookings', 'error')
    }
  },

  selectSeat: (seat) => set({ selectedSeat: seat }),

  bookSeat: async (seatId, userName) => {
    const { seats } = get()
    const seat = seats.find((s) => s.id === seatId)
    if (!seat || seat.status === 'booked') {
      get().addToast('Seat is already booked!', 'error')
      return
    };

    // for Optimistic update
    set((state) => ({
      seats: state.seats.map((s) =>
        s.id === seatId ? { ...s, status: 'booked', bookedBy: userName } : s
      ),
      selectedSeat: null,
    }));

    // Api call from supbase DB server
    try {
      const { error } = await supabase.from('bookings').insert({
        seat_id: seatId,
        user_name: userName,
        status: 'booked',
        booked_at: new Date().toISOString(),
      });

      if (error) throw error
      get().addToast(`${seatId} booked successfully!`, 'success')
    } catch {
      // for Rollback
      set((state) => ({
        seats: state.seats.map((s) =>
          s.id === seatId ? { ...s, status: 'available', bookedBy: undefined } : s
        ),
      }))
      get().addToast('Booking failed. Please try again.', 'error')
    }
  },

  cancelBooking: async (seatId) => {
    // Optimistic update
    set((state) => ({
      seats: state.seats.map((s) =>
        s.id === seatId ? { ...s, status: 'available', bookedBy: undefined } : s
      ),
      selectedSeat: null,
    }))

    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('seat_id', seatId)
        .eq('status', 'booked')

      if (error) throw error
      get().addToast(`${seatId} booking cancelled.`, 'info')
    } catch {
      get().addToast('Failed to cancel booking.', 'error')
    }
  },

  applyBookingUpdate: (booking) => {
    set((state) => ({
      seats: state.seats.map((s) =>
        s.id === booking.seat_id
          ? { ...s, status: 'booked', bookedBy: booking.user_name }
          : s
      ),
    }))
  },

  applyCancelUpdate: (seatId) => {
    set((state) => ({
      seats: state.seats.map((s) =>
        s.id === seatId ? { ...s, status: 'available', bookedBy: undefined } : s
      ),
    }))
  },

  subscribeToRealtime: () => {
    const channel = supabase
      .channel('bookings-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'bookings' },
        (payload) => {
          get().applyBookingUpdate(payload.new as Booking)
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'bookings' },
        (payload) => {
          const booking = payload.new as Booking
          if (booking.status === 'cancelled') {
            get().applyCancelUpdate(booking.seat_id)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  },

  setFilter: (filter) => set({ filter }),

  addToast: (message, type) => {
    const id = Math.random().toString(36).slice(2)
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }))
    setTimeout(() => get().removeToast(id), 3500)
  },

  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
