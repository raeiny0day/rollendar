export type ZoneColorScheme = {
  band: string // trip band background on calendar
  overrideBand?: string // optional override for when overlapping selection would make band colors indistinguishable
  circle: string // trip start/end cap circle
  innerText: string // text color inside the band (non-cap days)
  overrideInnerText: string // text color for when overlapping selection would make innerText unreadable
  hoverInnerText?: string // optional text color on hover, for better contrast when band colors are similar
  dot: string // dot used in TripList and zone tabs
}

// All class strings must be spelled out in full — no template literals —
// so Tailwind v4's static scanner picks them up at build time.
export const ZONE_COLOR_PALETTE: ZoneColorScheme[] = [
  {
    band: "bg-sky-100 dark:bg-sky-900/50",
    overrideBand: "bg-sky-200 dark:bg-sky-700/50",
    circle: "bg-sky-500",
    innerText: "text-sky-800 dark:text-sky-200",
    overrideInnerText: "text-sky-900 dark:text-sky-100",
    hoverInnerText: "hover:text-sky-500",
    dot: "bg-sky-500",
  },
  {
    band: "bg-fuchsia-100 dark:bg-fuchsia-900/50",
    overrideBand: "bg-fuchsia-200 dark:bg-fuchsia-700/50",
    circle: "bg-fuchsia-500",
    innerText: "text-fuchsia-800 dark:text-fuchsia-200",
    overrideInnerText: "text-fuchsia-900 dark:text-fuchsia-100",
    hoverInnerText: "hover:text-fuchsia-500",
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
    overrideBand: "bg-rose-200 dark:bg-rose-700/50",
    circle: "bg-rose-500",
    innerText: "text-rose-800 dark:text-rose-200",
    overrideInnerText: "text-rose-900 dark:text-rose-100",
    hoverInnerText: "hover:text-rose-500",
    dot: "bg-rose-500",
  },
  {
    band: "bg-amber-100 dark:bg-amber-900/50",
    overrideBand: "bg-amber-200 dark:bg-amber-700/50",
    circle: "bg-amber-500",
    innerText: "text-amber-800 dark:text-amber-200",
    overrideInnerText: "text-amber-900 dark:text-amber-100",
    hoverInnerText: "hover:text-amber-500",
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
    overrideBand: "bg-emerald-200 dark:bg-emerald-700/50",
    circle: "bg-emerald-500",
    innerText: "text-emerald-800 dark:text-emerald-200",
    overrideInnerText: "text-emerald-900 dark:text-emerald-100",
    hoverInnerText: "hover:text-emerald-500",
    dot: "bg-emerald-500",
  },
  {
    band: "bg-slate-100 dark:bg-slate-900/50",
    overrideBand: "bg-slate-200 dark:bg-slate-700/50",
    circle: "bg-slate-500",
    innerText: "text-slate-800 dark:text-slate-200",
    overrideInnerText: "text-slate-900 dark:text-slate-100",
    hoverInnerText: "hover:text-slate-500",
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
