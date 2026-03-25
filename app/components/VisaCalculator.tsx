"use client"

import { useState, useEffect } from "react"
import type { Trip, Rule } from "../lib/types"
import { getToday } from "../lib/dates"
import { calcDaysUsedInWindow, calcMaxStayFrom } from "../lib/calculator"
import Calendar from "./Calendar"
import TripList from "./TripList"

const PRESETS: { label: string; maxDays: number; windowDays: number }[] = [
  { label: "Schengen", maxDays: 90, windowDays: 180 },
  { label: "Fiscality", maxDays: 180, windowDays: 365 },
]

function genId(): string {
  return Math.random().toString(36).slice(2, 10)
}

export default function VisaCalculator() {
  const today = getToday()
  const [rule, setRule] = useState<Rule>({ maxDays: 90, windowDays: 180 })
  const [trips, setTrips] = useState<Trip[]>([])
  const [ready, setReady] = useState(false)

  // Hydrate from localStorage after mount to avoid SSR mismatch
  useEffect(() => {
    try {
      const raw = localStorage.getItem("slendar")
      if (raw) {
        const saved = JSON.parse(raw)
        if (Array.isArray(saved.trips)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setTrips(saved.trips)
        }
        if (saved.rule) {
          setRule(saved.rule)
        }
      }
    } catch {
      /* ignore corrupt data */
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    localStorage.setItem("slendar", JSON.stringify({ trips, rule }))
  }, [trips, rule, ready])

  function addTrip(entry: string, exit: string) {
    setTrips((prev) => [
      ...prev,
      { id: genId(), entry, exit, exitCounts: false },
    ])
  }

  function deleteTrip(id: string) {
    setTrips((prev) => prev.filter((t) => t.id !== id))
  }

  function toggleExitCounts(id: string) {
    setTrips((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exitCounts: !t.exitCounts } : t)),
    )
  }

  const daysUsed = calcDaysUsedInWindow(trips, rule.windowDays, today)
  const daysRemaining = rule.maxDays - daysUsed
  const maxStay = calcMaxStayFrom(trips, rule, today)
  const usedPct = Math.min(100, (daysUsed / rule.maxDays) * 100)

  const statusColor =
    daysRemaining <= 0
      ? "text-red-500"
      : daysRemaining <= rule.maxDays * 0.2
        ? "text-amber-500"
        : "text-emerald-500"

  const barColor =
    daysRemaining <= 0
      ? "bg-red-500"
      : daysRemaining <= rule.maxDays * 0.2
        ? "bg-amber-400"
        : "bg-emerald-500"

  if (!ready) return null

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-(family-name:--font-geist-sans)">
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-4">
        {/* Header + rule config */}
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 tracking-tight">
            Stay calculator
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span className="text-sm text-zinc-500">Max</span>
            <input
              type="number"
              min={1}
              max={365}
              value={rule.maxDays}
              onChange={(e) =>
                setRule((r) => ({
                  ...r,
                  maxDays: Math.max(1, Number(e.target.value)),
                }))
              }
              className="w-16 text-sm border border-zinc-300 dark:border-zinc-700 rounded-md px-2 py-1 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <span className="text-sm text-zinc-500">days in any rolling</span>
            <input
              type="number"
              min={1}
              max={730}
              value={rule.windowDays}
              onChange={(e) =>
                setRule((r) => ({
                  ...r,
                  windowDays: Math.max(1, Number(e.target.value)),
                }))
              }
              className="w-20 text-sm border border-zinc-300 dark:border-zinc-700 rounded-md px-2 py-1 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <span className="text-sm text-zinc-500">days</span>
            <div className="flex gap-1.5 ml-1">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() =>
                    setRule({ maxDays: p.maxDays, windowDays: p.windowDays })
                  }
                  className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${
                    rule.maxDays === p.maxDays &&
                    rule.windowDays === p.windowDays
                      ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-transparent"
                      : "border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:border-zinc-500 dark:hover:border-zinc-400"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 flex flex-col sm:flex-row gap-5 sm:items-center">
          <div className="shrink-0">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400">
              Days remaining
            </p>
            <p
              className={`text-6xl font-bold tabular-nums mt-0.5 ${statusColor}`}
            >
              {Math.max(0, daysRemaining)}
            </p>
            <p className="text-xs text-zinc-400 mt-1">
              {daysUsed} of {rule.maxDays} used · last {rule.windowDays} days
            </p>
          </div>
          <div className="flex-1 space-y-2.5">
            <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${usedPct}%` }}
              />
            </div>
            {maxStay ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Entering today you can stay{" "}
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {maxStay.days >= 365 ? "365+" : maxStay.days} day
                  {maxStay.days !== 1 ? "s" : ""}
                </span>
                {maxStay.days < 365 && (
                  <>
                    {" "}
                    until{" "}
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      {maxStay.until.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </>
                )}
              </p>
            ) : (
              <p className="text-sm font-medium text-red-500">
                You cannot enter today — rolling limit reached
              </p>
            )}
          </div>
        </div>

        {/* Calendar */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
          <Calendar trips={trips} rule={rule} onAddTrip={addTrip} />
        </div>

        {/* Trip list */}
        {trips.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-3">
              Trips
            </p>
            <TripList
              trips={trips}
              onDelete={deleteTrip}
              onToggleExitCounts={toggleExitCounts}
            />
          </div>
        )}
      </div>
    </div>
  )
}
