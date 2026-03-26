# Rollendar — Codebase Overview

## What It Does

Rollendar is a single-page visa stay tracker. Users log trips by date range across multiple visa zones, and the app calculates remaining days under rolling-window rules (e.g. Schengen: 90 days in any 180-day window). Fully client-side — no backend, no API calls.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5
- **Styling:** Tailwind CSS v4, dark mode via `prefers-color-scheme`
- **UI primitives:** Radix UI Dialog, Base UI Checkbox, Lucide icons
- **Utilities:** clsx, tailwind-merge (`cn()` helper)
- **Package manager:** pnpm

## Data Model (`app/lib/types.ts`)

```ts
type Trip = {
  id: string
  entry: string       // YYYY-MM-DD
  exit: string        // YYYY-MM-DD
  exitCounts: boolean // whether exit day counts as a stayed day
  zoneId: string
}

type Zone = {
  id: string
  name: string
  maxDays: number     // max days allowed in rolling window
  windowDays: number  // rolling window length in days
  colorIdx: number    // index into ZONE_COLOR_PALETTE
}
```

## Architecture

All state lives in `VisaCalculator.tsx` (root component) and is persisted to `localStorage` under the key `"rollendar"`. No context API, no external state library — plain React `useState`/`useEffect` with prop drilling.

**State shape in VisaCalculator:**
- `zones` — array of visa rule objects
- `activeZoneId` — currently selected zone
- `trips` — array of stay records
- `zoneEditorState` — add/edit mode + target zoneId
- `pendingTrip` / `overlappingTrips` — overlap confirmation flow
- `ready` — hydration flag to prevent SSR mismatch

**localStorage:** Hydrates on mount, saves on state change. Auto-migrates from legacy single-rule "slendar" format.

## Key Files

| File | Role |
|------|------|
| `app/components/VisaCalculator.tsx` | Root component; owns all state |
| `app/components/Calendar.tsx` | Interactive 3-month calendar; trip range selection |
| `app/components/TripList.tsx` | Trip list with delete + exitCounts toggle |
| `app/components/ZoneEditor.tsx` | Zone CRUD form with preset buttons |
| `app/components/ui/dialog.tsx` | Radix Dialog wrapper for overlap confirmation |
| `app/components/ui/checkbox.tsx` | Styled Radix + Lucide checkbox |
| `app/lib/calculator.ts` | Core rolling-window algorithm |
| `app/lib/types.ts` | TypeScript interfaces |
| `app/lib/zones.ts` | Zone presets + color palette |
| `app/lib/dates.ts` | Date parsing/formatting utilities |
| `app/lib/theme.ts` | `cn()` utility |

## Core Algorithm (`app/lib/calculator.ts`)

- `calcMaxStayFrom()` — simulates forward day-by-day (up to 366 days) to find the latest safe exit date
- `calcDaysUsedInWindow()` — counts trip days overlapping the rolling window
- `isDayInWindow()` — checks if a date falls within the current rolling window

All dates are stored as YYYY-MM-DD strings and parsed as local-time `Date` objects (avoids UTC offset issues).

## Zone Color Palette (`app/lib/zones.ts`)

6 color schemes (sky, fuchsia, rose, amber, emerald, slate), each with band, circle, text, hover, and dot variants for calendar rendering.

## Built-in Zone Presets

- Schengen — 90 days / 180-day window
- Australia Subclass 600 — 360 days / 540-day window
- UAE VoA — 90 days / 180-day window

## UX Patterns

- Double-click a zone tab to edit it
- Click calendar days to select a trip range; ESC cancels
- Confirmation dialog when a new trip overlaps existing ones
- Back-to-back trips are allowed (exit date = next entry date is not an overlap)
- Trips span across different zones independently (no cross-zone conflict detection)

## Routing

Single page only. `app/page.tsx` renders `<VisaCalculator />`. No other routes.
