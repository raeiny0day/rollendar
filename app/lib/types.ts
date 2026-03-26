export type Trip = {
  id: string
  entry: string       // YYYY-MM-DD
  exit: string        // YYYY-MM-DD
  exitCounts: boolean // whether the exit day itself counts as a stayed day
  zoneId: string
}

export type Zone = {
  id: string
  name: string
  maxDays: number
  windowDays: number
  colorIdx: number    // index into ZONE_COLOR_PALETTE in zones.ts
}

export type Rule = {
  maxDays: number
  windowDays: number
}
