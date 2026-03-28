# ShiftLog — Full Upgrade Brief

## Current State
Basic MVP with: login, start shift, add notes (normal/urgent/task), end shift, history.

## Research Findings — What's Missing vs Competitors
Based on analysis of TigerConnect, HotSOS, Deputy, Connecteam:
1. No real-time updates (workers must refresh manually)
2. No photo attachments on notes
3. No PWA (can't install on phone)
4. No manager analytics dashboard
5. No shift checklists (opening/closing procedures)
6. No business self-registration
7. No multiple departments/locations per business
8. No export/report download
9. No note templates for common issues
10. UI needs polish: loading states, animations, better mobile nav

---

## WHAT TO BUILD — Full Feature Upgrade

### 1. PWA (Progressive Web App)
Add to `public/manifest.json`:
```json
{
  "name": "ShiftLog",
  "short_name": "ShiftLog",
  "description": "Shift handoff made simple",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0a0a0f",
  "theme_color": "#ec4899",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

Add `public/sw.js` service worker for offline support + push notifications.
Generate simple icons using Canvas API or SVG saved as PNG.
Add `<link rel="manifest">` to root layout.
Add install prompt banner in the app.

### 2. Real-Time Updates (Server-Sent Events)
- Add `/api/events` SSE endpoint that streams new notes every 10 seconds
- In the active shift page, connect to SSE and update notes list without reload
- Show "New note added by Maria" toast notification
- Use `EventSource` on the client

### 3. Photo Attachments on Notes
- Add optional photo capture button on note form (camera icon)
- Use `<input type="file" accept="image/*" capture="environment">` for mobile camera
- Resize image client-side to max 800px, convert to base64
- Store in SQLite as TEXT (base64 JPEG)
- Display as thumbnail in note list, click to expand

### 4. Manager Dashboard (`/app/manager`)
Only accessible to `role === 'manager'`. Sections:
- **Overview cards**: Active shifts count, total notes today, urgent notes today, shifts completed this week
- **Live view**: Table of all current active shifts (who, started when, notes count)
- **Analytics chart**: Bar chart (pure CSS, no Chart.js) — notes per day last 7 days
- **Team management**: List of all workers, their last shift, total shifts
- **All shifts history**: Full table with filters by date and worker
- Add "Manager" button in app nav (only shows for managers)

### 5. Shift Checklists
Add new DB table `checklists`:
```sql
CREATE TABLE checklist_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_id INTEGER NOT NULL,
  department TEXT DEFAULT 'all',
  text TEXT NOT NULL,
  type TEXT DEFAULT 'opening', -- 'opening' or 'closing'
  position INTEGER DEFAULT 0
);

CREATE TABLE checklist_completions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shift_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  completed_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

- At start of shift: show opening checklist (manager-defined items)
- At end of shift: show closing checklist
- Managers can add/edit/delete checklist items in their dashboard
- Seed demo data: Pizza Roma has opening (check cash register, unlock doors, etc.) and closing checklists

### 6. Business Self-Registration (`/register`)
New page with form:
- Business name
- Business type (select: Restaurant, Pharmacy, Hotel, Clinic, Retail, Other)
- Your name (first manager)
- Email
- Choose a business code (validated for uniqueness)
- PIN for manager

On submit: create business + first manager user in DB, redirect to `/login`

Add "Register your business" link on login page.

### 7. Multiple Departments
Add `department` field to:
- `users` table (TEXT, e.g., "Kitchen", "Front", "Bar", "All")  
- `shifts` table (TEXT, department this shift covers)

On shift start: if user has department, prefill. Manager can see per-department view.
In note list: show department badge on each note.

Update seed data: 
- Giuseppe: All departments (manager)
- Maria: Kitchen  
- Lucas: Front of House

### 8. Note Export / Shift Report Download
- On history page, add "Download Report" button for each shift
- Generate a clean text report (or simple HTML→print)
- Include: shift date/time, worker name, all notes with timestamps, checklist completion status
- Use `window.print()` with print-specific CSS for clean PDF output
- Also add "Copy to clipboard" option for quick sharing

### 9. Note Templates (Quick Add)
Add a templates system:
- Pre-defined quick notes per business (manager configures)
- Show as chips above the text input: [🔧 Equipment Issue] [🚰 Plumbing] [👤 Customer Complaint] [📦 Low Stock] [⚡ Emergency]
- Clicking a template pre-fills the text input (user can edit)
- Seed 5 default templates per business type

### 10. UI/UX Polish
**Mobile Navigation:** Add fixed bottom nav bar on mobile (< 768px):
- Icons: 🏠 Home | ⏱️ Shift | 📋 History | (👤 Manager if manager)
- Current active tab highlighted in pink

**Loading States:**
- Skeleton loading placeholders for lists
- Spinner on buttons while submitting
- Optimistic UI: notes appear instantly, then sync

**Animations:**
- Notes slide in from right when added
- Cards fade in on page load (staggered)
- Urgent notes pulse animation
- Success animation when shift handed off

**Better Empty States:**
- "No notes yet — add the first one!" with illustration
- "No shift history" with illustration  

**Toast Notifications:**
- Success/error toasts (built-in, no library)
- "Note added ✓", "Shift ended ✓", "Error saving, try again"

**Theme:**
- Keep dark theme
- Add gradient accents (pink #ec4899 to purple #8b5cf6)
- Better typography hierarchy
- Card borders with subtle glow on hover

---

## Database Migrations
Add to `lib/db.ts` — detect and add missing columns/tables:
```typescript
// Add photo_data column if not exists
db.exec(`ALTER TABLE notes ADD COLUMN photo_data TEXT`); // catch error if exists
// Add department column to users and shifts
db.exec(`ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'All'`);
db.exec(`ALTER TABLE shifts ADD COLUMN department TEXT DEFAULT 'All'`);
// Create new tables
db.exec(`CREATE TABLE IF NOT EXISTS checklist_items (...)`);
db.exec(`CREATE TABLE IF NOT EXISTS checklist_completions (...)`);
db.exec(`CREATE TABLE IF NOT EXISTS note_templates (...)`);
```

---

## API Routes to Add/Update
- `GET /api/events` — SSE stream for real-time updates
- `POST /api/register` — Business registration
- `GET /api/manager/stats` — Dashboard stats (manager only)
- `GET /api/manager/active-shifts` — Currently active shifts
- `GET /api/checklist` — Get checklist items for business
- `POST /api/checklist` — Add checklist item (manager)
- `DELETE /api/checklist/[id]` — Delete item (manager)
- `POST /api/checklist/[id]/complete` — Mark checklist item done during shift
- `GET /api/templates` — Get note templates for business
- `POST /api/templates` — Add template (manager)
- `GET /api/shifts/[id]/report` — Get full shift report data

---

## File/Folder Structure After Upgrade
```
/app
  /page.tsx              ← Landing page (already exists, improve it)
  /login/page.tsx        ← Login (improve UX)
  /register/page.tsx     ← NEW: Business registration
  /app
    /layout.tsx          ← Add bottom nav
    /page.tsx            ← Dashboard (improve)
    /shift/page.tsx      ← Active shift (add SSE, photos, templates)
    /history/page.tsx    ← History (add export)
    /manager/page.tsx    ← NEW: Manager dashboard
    /manager/settings/page.tsx  ← NEW: Checklist + template management
/api
  /events/route.ts       ← NEW: SSE
  /register/route.ts     ← NEW
  /manager/...           ← NEW routes
  /checklist/...         ← NEW routes
  /templates/...         ← NEW routes
/components
  /Toast.tsx             ← NEW
  /BottomNav.tsx         ← NEW
  /PhotoCapture.tsx      ← NEW
  /Checklist.tsx         ← NEW
  /TemplateChips.tsx     ← NEW
  /Skeleton.tsx          ← NEW
/public
  /manifest.json         ← NEW (PWA)
  /sw.js                 ← NEW (service worker)
  /icon-192.png          ← Generate programmatically
  /icon-512.png          ← Generate programmatically
```

---

## Implementation Notes
1. Keep SQLite (fine for MVP, don't over-engineer)
2. No new npm packages unless absolutely necessary (keep bundle small)
3. For the PWA icons: create SVG → convert inline, or use a simple canvas script
4. SSE: use `Response` with `ReadableStream` in Next.js App Router
5. Keep existing auth working
6. All new pages must be mobile-first
7. Test that the build succeeds (`npm run build`) after all changes
8. Don't break existing functionality

---

## When Done
Run: `openclaw system event --text "Done: ShiftLog full upgrade complete — all features built" --mode now`
Then do `npm run build` to verify no TypeScript errors.
