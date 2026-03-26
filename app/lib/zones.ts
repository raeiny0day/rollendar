export type ZoneColorScheme = {
  band: string // trip band background on calendar
  circle: string // trip start/end cap circle
  innerText: string // text color inside the band (non-cap days)
  dot: string // dot used in TripList and zone tabs
}

// All class strings must be spelled out in full — no template literals —
// so Tailwind v4's static scanner picks them up at build time.
export const ZONE_COLOR_PALETTE: ZoneColorScheme[] = [
  {
    band: "bg-amber-100 dark:bg-amber-900/50",
    circle: "bg-amber-500",
    innerText: "text-amber-800 dark:text-amber-200",
    dot: "bg-amber-500",
  },
  /* {
    band: "bg-lime-100 dark:bg-lime-900/50",
    circle: "bg-lime-500",
    innerText: "text-lime-800 dark:text-lime-200",
    dot: "bg-lime-500",
  }, */
  {
    band: "bg-emerald-100 dark:bg-emerald-900/50",
    circle: "bg-emerald-500",
    innerText: "text-emerald-800 dark:text-emerald-200",
    dot: "bg-emerald-500",
  },
  {
    band: "bg-sky-100 dark:bg-sky-900/50",
    circle: "bg-sky-500",
    innerText: "text-sky-800 dark:text-sky-200",
    dot: "bg-sky-500",
  },
  {
    band: "bg-fuchsia-100 dark:bg-fuchsia-900/50",
    circle: "bg-fuchsia-500",
    innerText: "text-fuchsia-800 dark:text-fuchsia-200",
    dot: "bg-fuchsia-500",
  },
  /* {
    band: "bg-orange-100 dark:bg-orange-900/50",
    circle: "bg-orange-500",
    innerText: "text-orange-800 dark:text-orange-200",
    dot: "bg-orange-500",
  }, */
  /* {
    band: "bg-teal-100 dark:bg-teal-900/50",
    circle: "bg-teal-500",
    innerText: "text-teal-800 dark:text-teal-200",
    dot: "bg-teal-500",
  }, */
  {
    band: "bg-rose-100 dark:bg-rose-900/50",
    circle: "bg-rose-500",
    innerText: "text-rose-800 dark:text-rose-200",
    dot: "bg-rose-500",
  },
  {
    band: "bg-slate-100 dark:bg-slate-900/50",
    circle: "bg-slate-500",
    innerText: "text-slate-800 dark:text-slate-200",
    dot: "bg-slate-500",
  },
]

export type ZonePreset = {
  name: string
  maxDays: number
  windowDays: number
}

export const ZONE_PRESETS: ZonePreset[] = [
  { name: "Schengen", maxDays: 90, windowDays: 180 },
  { name: "UK – Standard Visitor", maxDays: 180, windowDays: 365 },
  { name: "US – B1/B2", maxDays: 180, windowDays: 365 },
  { name: "Canada – Visitor", maxDays: 180, windowDays: 365 },
  { name: "Japan – Tourist", maxDays: 90, windowDays: 180 },
  { name: "Australia – ETA", maxDays: 90, windowDays: 365 },
]
