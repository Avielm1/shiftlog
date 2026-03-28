# ShiftLog — Build Brief

## What to build
A complete web app + landing page for "ShiftLog" — a shift handoff tool for businesses with shift workers (restaurants, pharmacies, clinics, hotels, retail).

## Tech Stack
- **Frontend + Backend:** Next.js 14 (App Router) with TypeScript
- **Database:** SQLite with better-sqlite3 (single file, no setup needed)
- **Auth:** Simple session-based auth (no OAuth needed — just username/password)
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Everything runs:** `npm run dev` on port 3000

## Project Structure
```
/app                    → Next.js app router pages
  /page.tsx             → Landing page (marketing)
  /login/page.tsx       → Login page
  /app/page.tsx         → Main app dashboard
  /app/shift/page.tsx   → Active shift view
  /app/history/page.tsx → Shift history
  /api/...              → API routes
/lib/db.ts              → SQLite database setup
/lib/auth.ts            → Auth helpers
/components/...         → Reusable components
```

## Database Schema
```sql
-- businesses table
CREATE TABLE businesses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL  -- join code like "PIZZA123"
);

-- users table  
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id INTEGER,
  name TEXT NOT NULL,
  pin TEXT NOT NULL,          -- simple 4-digit PIN
  role TEXT DEFAULT 'worker'  -- 'manager' or 'worker'
);

-- shifts table
CREATE TABLE shifts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id INTEGER,
  user_id INTEGER,
  started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ended_at DATETIME,
  summary TEXT
);

-- notes table (items added during shift)
CREATE TABLE notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shift_id INTEGER,
  content TEXT NOT NULL,
  type TEXT DEFAULT 'text',  -- 'text', 'urgent', 'task'
  is_done INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Seed Data (auto-create on first run)
- Business: "Pizza Roma" with code "DEMO123"
- Manager: "ג'וזפה" PIN: 1234
- Workers: "מריה" PIN: 2222, "לוקס" PIN: 3333

## Pages & Features

### 1. Landing Page (`/`)
Dark theme, professional, English + Hebrew support.
Sections:
- Hero: "Stop losing critical info between shifts" + CTA "Try Free"
- Problem: "Your team uses WhatsApp and sticky notes. Information gets lost. Every. Single. Day."
- Features: 3 key features with icons
- How it works: 3 steps
- Testimonials: 3 fake but realistic
- CTA: "Start Free Trial" → goes to /login

### 2. Login Page (`/login`)
- Business code input (e.g., "DEMO123")
- Then shows list of workers to tap → enter PIN
- Simple, mobile-first, works on phone

### 3. Main App Dashboard (`/app`)
Shows:
- Current active shift (if any) — who's on shift, how long
- Last shift summary — what was left for you
- Big "Start My Shift" button
- Recent notes from last shift (3-5 items)
- Button: "View History"

### 4. Active Shift View (`/app/shift`)
This is the main working screen during a shift:
- Header: "Your shift — 2h 34m" with End Shift button
- Add note area:
  - Text input with quick-add buttons: [📝 Normal] [🚨 Urgent] [✅ Task]
  - Submit button
- Notes list (newest on top):
  - Each note shows: content, type badge, time, "mark done" for tasks
  - Urgent notes highlighted in red
- Bottom: "End Shift & Handoff" button → shows summary screen

### 5. End Shift / Handoff Screen
- Auto-generated summary of all notes from this shift
- Edit before sending
- "Hand off to next shift" button → saves, shows confirmation
- Shows: "Shift handed off! Next team will see this."

### 6. History Page (`/app/history`)
- List of past shifts (date, who, duration, # of notes)
- Click to expand → see all notes

## Design
- Mobile-first (most workers use phones)
- Dark mode preferred for the app (easy on eyes in restaurants/kitchens)
- Landing page: dark theme, pink/purple gradients (like a modern SaaS)
- App: clean dark theme, easy tap targets, large buttons

## Important Implementation Notes
1. Use SQLite — initialize DB in lib/db.ts, create tables if not exist, seed demo data
2. Store session in a cookie (use iron-session or just a simple signed cookie)
3. The app should work fully offline-first mentality (no complex state management)
4. Keep it SIMPLE — this is an MVP, not enterprise software
5. All text in the app: English (landing page in English, app UI in English)
6. Make it actually functional — clicking things should work

## Commands to run after building:
```bash
npm install
npm run dev
```

## Notification
When completely done building and the app runs successfully, run:
openclaw system event --text "Done: ShiftLog app built at ~/shifthandoff — npm run dev to start" --mode now
