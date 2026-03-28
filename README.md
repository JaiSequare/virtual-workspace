# Workspace Visualizer
An interactive 3D workspace booking application built with Next.js, react-three-fiber, and using Supabase database.

---

# Features
* 3D Office Layout - 16 desks rendered in a 4×4 grid using react-three-fiber
* Hover & Click Interactions - hover tooltips, selection animations, orbit controls
* Real-time Bookings - Supabase Realtime syncs all connected clients instantly
* Dashboard Panel - live stats (total / booked / available), occupancy bar
* Filter Controls - show All / Available / Booked seats
* Camera Controls - orbit, zoom, pan + reset button
* Concurrent Booking Safety - optimistic UI with rollback on conflict
* Toast Notifications - success, error, and info feedback

---

# Tech Stack
* Framework - Next.js 14 (App Router)
* Language - TypeScript
* 3D Engine - react-three-fiber + @react-three/drei
* Animation - @react-spring/three
* Backend/DB - Supabase (PostgreSQL + Realtime)
* State - Zustand
* Styling - Tailwind CSS
* Deployment - Vercel

---

# Setup Instructions
1. Clone and install
```bash
git clone <your-repo-url>
cd workspace-booker
npm install
```

2. Set up Supabase
* Go to [supabase.com](https://supabase.com) and create a new project.
* Open the *SQL Editor* and run the contents of `supabase-setup.sql`.
* Go to *Database → Replication* and enable Realtime for the `bookings` table.

3. Configure environment variables
```bash
cp .env.local.example .env.local
```

Edit `.env` file name and add variables in given below.
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Find these in your Supabase dashboard under *Settings → API*.

4. Run locally
```bash
npm run dev
```

Open [http://localhost:3000]

---

# Deployment (Vercel)
```bash
npm install -g vercel
vercel
```

Add the two environment variables in the Vercel project settings :
1. `NEXT_PUBLIC_SUPABASE_URL` 
2. `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

# Architecture Decisions
1. react-three-fiber over plain Three.js
R3F integrates with React's rendering cycle, so Zustand state changes automatically trigger 3D scene re-renders — no manual DOM syncing required.

2. Supabase over Firebase
Supabase provides a structured SQL schema with constraints (preventing duplicate active bookings), and its Realtime feature uses PostgreSQL's native `LISTEN/NOTIFY` — more reliable for concurrent booking scenarios.

3. Zustand over Redux / Context
Lightweight and boilerplate-free. The store is the single source of truth for both the 3D scene colors and the UI panels. Zustand's `subscribe` works well with R3F's render loop.

4. Optimistic UI
When a user books a seat, the UI updates immediately (seat turns red) before the Supabase call completes. If the call fails (e.g., concurrent booking), the state rolls back and an error toast is shown.

5. Dynamic import for Scene
Three.js uses browser APIs (`window`, `WebGL`) that are incompatible with Next.js SSR. The `Scene` component is dynamically imported with `ssr: false` to prevent build errors.

---

# Project Structure
```
workspace-booker/
├── app/
│   ├── layout.tsx         # Root layout + fonts
│   ├── page.tsx           # Main page — canvas + overlays
│   └── globals.css        # Tailwind + keyframe animations
├── components/
│   ├── 3d/
│   │   ├── Scene.tsx      # Canvas, lights, floor, OrbitControls
│   │   └── Desk.tsx       # Individual desk mesh + interactions
│   └── ui/
│       ├── Dashboard.tsx  # Stats, filters, camera controls
│       ├── BookingPanel.tsx # Seat detail + booking form
│       └── Toast.tsx      # Notification toasts
├── store/
│   └── useBookingStore.ts # Zustand store — seats, bookings, realtime
├── lib/
│   └── supabase.ts        # Supabase client + types
├── supabase-setup.sql     # DB schema + RLS policies
└── .env.local.example     # Environment variable template
```


# -------------------- Thanks --------------------