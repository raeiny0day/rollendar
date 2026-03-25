export type Trip = {
  id: string
  entry: string       // YYYY-MM-DD
  exit: string        // YYYY-MM-DD
  exitCounts: boolean // whether the exit day itself counts as a stayed day
}

export type Rule = {
  maxDays: number
  windowDays: number
}
