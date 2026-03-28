-- Run this in your Supabase SQL Editor
-- Go to: https://supabase.com/dashboard → your project → SQL Editor

-- Create the bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  seat_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'cancelled')),
  booked_at TIMESTAMPTZ DEFAULT now()
);

-- Create an index for fast seat lookups
CREATE INDEX IF NOT EXISTS bookings_seat_id_idx ON bookings (seat_id);
CREATE INDEX IF NOT EXISTS bookings_status_idx ON bookings (status);

-- Enable Row Level Security (RLS)
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read bookings (public office view)
CREATE POLICY "Anyone can view bookings"
  ON bookings FOR SELECT
  USING (true);

-- Allow anyone to insert bookings
CREATE POLICY "Anyone can create bookings"
  ON bookings FOR INSERT
  WITH CHECK (true);

-- Allow updates (for cancellations)
CREATE POLICY "Anyone can update bookings"
  ON bookings FOR UPDATE
  USING (true);

-- Enable Realtime on this table
-- Go to: Supabase Dashboard → Database → Replication → bookings → enable
-- OR run:
ALTER PUBLICATION supabase_realtime ADD TABLE bookings;
