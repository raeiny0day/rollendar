# Rollendar

A visa stay tracker that calculates remaining days across multiple jurisdictions using rolling-window rules.

Add trips to a calendar, assign them to a zone (Schengen, UK, US, etc.), and instantly see how many days you can still spend — accounting for the rolling window so days don't just count down, they also roll off as time passes.

## Features

- **Multi-zone support** — track Schengen, UK, US, Canada, Japan, Australia, or any custom rule
- **Rolling-window calculation** — the "days available" figure looks forward, sliding the window day by day, not just a static snapshot
- **Color-coded calendar** — trips across zones are visually distinct; the active zone's rolling window is highlighted
- **Zone editor** — preset picker, custom name/maxDays/windowDays, and a color swatch
- **Persistent** — state saved to `localStorage`, with migration from the legacy single-rule format

## Getting Started

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Stack

- Next.js (App Router) · React · TypeScript
- Tailwind CSS v4
- No backend — fully client-side, `localStorage` only
