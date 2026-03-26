"use client"

import { useState, useEffect } from "react"
import type { Trip, Zone } from "../lib/types"
import { getToday } from "../lib/dates"
import { calcDaysUsedInWindow, calcMaxStayFrom } from "../lib/calculator"
import { ZONE_COLOR_PALETTE, ZONE_PRESETS } from "../lib/zones"
import Calendar from "./Calendar"
import TripList from "./TripList"
import ZoneEditor from "./ZoneEditor"
import { Dialog, DialogContent, DialogFooter } from "./ui/dialog"
import { XIcon, PencilIcon } from "lucide-react"

function genId(): string {
  return Math.random().toString(36).slice(2, 10)
}

const DEFAULT_ZONE: Zone = {
  ...ZONE_PRESETS[0],
  id: genId(),
  colorIdx: 0,
}

type ZoneEditorState = { mode: "add" } | { mode: "edit"; zoneId: string }

export default function VisaCalculator() {
  const today = getToday()
  const [zones, setZones] = useState<Zone[]>([])
  const [activeZoneId, setActiveZoneId] = useState<string>("")
  const [trips, setTrips] = useState<Trip[]>([])
  const [zoneEditorState, setZoneEditorState] =
    useState<ZoneEditorState | null>(null)
  const [ready, setReady] = useState(false)
  const [pendingTrip, setPendingTrip] = useState<{
    entry: string
    exit: string
  } | null>(null)
  const [overlappingTrips, setOverlappingTrips] = useState<Trip[]>([])

  // Hydrate from localStorage after mount to avoid SSR mismatch
  useEffect(() => {
    try {
      const raw = localStorage.getItem("rollendar") // <-- IGNORE, was "slendar" before
      if (raw) {
        const saved = JSON.parse(raw)

        let loadedZones: Zone[]
        let loadedActiveZoneId: string

        if (Array.isArray(saved.zones) && saved.zones.length > 0) {
          // New format
          loadedZones = saved.zones
          loadedActiveZoneId = saved.activeZoneId ?? saved.zones[0].id
        } else {
          // Migrate from old format (single rule)
          const migratedZone: Zone = {
            id: genId(),
            name: "Schengen",
            maxDays: saved.rule?.maxDays ?? 90,
            windowDays: saved.rule?.windowDays ?? 180,
            colorIdx: 0,
          }
          loadedZones = [migratedZone]
          loadedActiveZoneId = migratedZone.id
        }

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setZones(loadedZones)
        setActiveZoneId(loadedActiveZoneId)

        if (Array.isArray(saved.trips)) {
          const firstZoneId = loadedZones[0].id
          setTrips(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            saved.trips.map((t: any) => ({
              ...t,
              zoneId: t.zoneId ?? firstZoneId,
            })),
          )
        }
      } else {
        // Fresh start
        setZones([DEFAULT_ZONE])
        setActiveZoneId(DEFAULT_ZONE.id)
      }
    } catch {
      setZones([DEFAULT_ZONE])
      setActiveZoneId(DEFAULT_ZONE.id)
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    localStorage.setItem(
      "rollendar",
      JSON.stringify({ zones, activeZoneId, trips }),
    )
  }, [zones, activeZoneId, trips, ready])

  // --- Zone management ---

  function addZone() {
    const newZone: Zone = {
      id: genId(),
      name: `Zone ${zones.length + 1}`,
      maxDays: 90,
      windowDays: 180,
      colorIdx: zones.length % ZONE_COLOR_PALETTE.length,
    }
    setZones((prev) => [...prev, newZone])
    setActiveZoneId(newZone.id)
    setZoneEditorState({ mode: "edit", zoneId: newZone.id })
  }

  function saveZone(updated: Zone) {
    setZones((prev) => prev.map((z) => (z.id === updated.id ? updated : z)))
    setZoneEditorState(null)
  }

  function deleteZone(id: string) {
    if (zones.length === 1) return
    const remaining = zones.filter((z) => z.id !== id)
    const nextActiveId = activeZoneId === id ? remaining[0].id : activeZoneId
    setZones(remaining)
    setActiveZoneId(nextActiveId)
    setTrips((prev) => prev.filter((t) => t.zoneId !== id))
    if (
      zoneEditorState &&
      "zoneId" in zoneEditorState &&
      zoneEditorState.zoneId === id
    ) {
      setZoneEditorState(null)
    }
  }

  // --- Trip management ---

  function addTrip(entry: string, exit: string) {
    const conflicts = trips.filter((t) => {
      // Disabling zone check for conflicting stay because they happen across different zones.
      /* if (t.zoneId !== activeZoneId) {
        return false
      } */
      // it used to be <= before, but that caused issues with back-to-back trips where exit = entry of next trip
      return t.entry < exit && entry < t.exit
    })
    if (conflicts.length > 0) {
      setPendingTrip({ entry, exit })
      setOverlappingTrips(conflicts)
      return
    }
    setTrips((prev) => [
      ...prev,
      { id: genId(), entry, exit, exitCounts: true, zoneId: activeZoneId },
    ])
  }

  function confirmReplace() {
    if (!pendingTrip) return
    const conflictIds = new Set(overlappingTrips.map((t) => t.id))
    setTrips((prev) => [
      ...prev.filter((t) => !conflictIds.has(t.id)),
      {
        id: genId(),
        entry: pendingTrip.entry,
        exit: pendingTrip.exit,
        exitCounts: true,
        zoneId: activeZoneId,
      },
    ])
    setPendingTrip(null)
    setOverlappingTrips([])
  }

  function deleteTrip(id: string) {
    setTrips((prev) => prev.filter((t) => t.id !== id))
  }

  function toggleExitCounts(id: string) {
    setTrips((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exitCounts: !t.exitCounts } : t)),
    )
  }

  // --- Derived values for active zone ---

  const activeZone = zones.find((z) => z.id === activeZoneId) ?? zones[0]
  const zoneTrips = trips.filter((t) => t.zoneId === activeZone?.id)

  const daysUsed = activeZone
    ? calcDaysUsedInWindow(zoneTrips, activeZone.windowDays, today)
    : 0
  const daysRemaining = activeZone ? activeZone.maxDays - daysUsed : 0
  const maxStay = activeZone
    ? calcMaxStayFrom(
        zoneTrips,
        { maxDays: activeZone.maxDays, windowDays: activeZone.windowDays },
        today,
      )
    : null
  const usedPct = activeZone
    ? Math.min(100, (daysUsed / activeZone.maxDays) * 100)
    : 0

  const availableDays = maxStay ? maxStay.days : 0

  const statusColor = !maxStay
    ? "text-red-500"
    : availableDays <= (activeZone?.maxDays ?? 90) * 0.2
      ? "text-amber-500"
      : "text-emerald-500"

  const barColor = !maxStay
    ? "bg-red-500"
    : availableDays <= (activeZone?.maxDays ?? 90) * 0.2
      ? "bg-amber-400"
      : "bg-emerald-500"

  // Zone editor draft zone (the zone being edited/created)
  const editorZone: Zone | null =
    zoneEditorState?.mode === "edit"
      ? (zones.find((z) => z.id === zoneEditorState.zoneId) ?? null)
      : zoneEditorState?.mode === "add"
        ? null
        : null

  if (!ready) return null

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-(family-name:--font-geist-sans)">
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-4">
        {/* Header + zones */}
        <div className="space-y-3">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tracking-tight">
              Rollendar
            </h1>
            <h2 className="text-md font-medium text-zinc-700 dark:text-zinc-300 tracking-tight">
              The simplest rolling-window stay calculator
            </h2>
          </div>

          {/* Zone tabs */}
          <div className="flex flex-wrap items-center gap-4">
            {zones.map((zone) => {
              const colors =
                ZONE_COLOR_PALETTE[zone.colorIdx % ZONE_COLOR_PALETTE.length]
              const isActive = zone.id === activeZoneId
              return (
                <div
                  key={zone.id}
                  className={`flex items-center rounded-full border pr-2 transition-all duration-75 ${
                    isActive
                      ? "bg-zinc-900 dark:bg-zinc-200 text-white dark:text-zinc-900 border-transparent"
                      : "border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:border-zinc-500 dark:hover:border-zinc-400"
                  }`}
                >
                  <button
                    onClick={() => {
                      setActiveZoneId(zone.id)
                      setZoneEditorState(null)
                    }}
                    onDoubleClick={() =>
                      setZoneEditorState({ mode: "edit", zoneId: zone.id })
                    }
                    className={`flex items-center gap-1.5 px-3 py-1 text-sm cursor-pointer`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${colors.dot}`}
                    />
                    {zone.name || (
                      <span className="italic text-zinc-400">unnamed</span>
                    )}
                  </button>
                  {isActive && (
                    <button
                      onClick={() =>
                        setZoneEditorState(
                          zoneEditorState?.mode === "edit" &&
                            "zoneId" in zoneEditorState &&
                            zoneEditorState.zoneId === zone.id
                            ? null
                            : { mode: "edit", zoneId: zone.id },
                        )
                      }
                      className={`px-1 text-zinc-300 dark:text-zinc-600 ${colors.hoverInnerText}`}
                      aria-label="Edit zone"
                    >
                      <PencilIcon className="w-4 h-4 transition-colors stroke-2" />
                    </button>
                  )}
                  {zones.length > 1 && (
                    <button
                      onClick={() => deleteZone(zone.id)}
                      className="px-1 text-zinc-300 dark:text-zinc-600 hover:text-rose-500"
                      aria-label="Delete zone"
                    >
                      <XIcon className="w-4 h-4 transition-colors stroke-2" />
                    </button>
                  )}
                </div>
              )
            })}
            {zones.length < 6 ? (
              <button
                onClick={addZone}
                className="px-3 py-1 text-sm rounded-full border border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-400 hover:border-zinc-400 dark:hover:border-zinc-500 hover:text-zinc-500 transition-colors"
              >
                + Add zone
              </button>
            ) : (
              <></>
            )}
          </div>

          {/* Zone editor */}
          {zoneEditorState && editorZone && (
            <ZoneEditor
              zone={editorZone}
              title={zoneEditorState.mode === "add" ? "New zone" : "Edit zone"}
              onSave={saveZone}
              onCancel={() => setZoneEditorState(null)}
            />
          )}
        </div>

        {/* Summary */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 flex flex-col sm:flex-row gap-8 sm:items-center">
          <div className="shrink-0">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400">
              Days available from today
            </p>
            <p
              className={`text-6xl font-bold tabular-nums mt-0.5 ${statusColor}`}
            >
              {availableDays >= 365 ? "365+" : availableDays}
            </p>
            {maxStay && maxStay.days < 365 && (
              <p className="text-xs text-zinc-400 mt-1">
                until{" "}
                {maxStay.until.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}{" "}
                in{" "}
                <span className="font-bold text-lg">
                  {activeZone?.name || "the selected zone"}
                </span>
              </p>
            )}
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
                {daysRemaining} of {activeZone?.maxDays} days left in current
                window
                <span className="text-zinc-400">
                  {" "}
                  · snapshot as of today, last {activeZone?.windowDays} days
                </span>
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
          <Calendar
            trips={trips}
            zones={zones}
            activeZoneId={activeZoneId}
            onAddTrip={addTrip}
          />
        </div>

        {/* Trip list — filtered to active zone */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
          <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-3">
            Trips
          </p>
          <TripList
            trips={trips}
            zones={zones}
            onDelete={deleteTrip}
            onToggleExitCounts={toggleExitCounts}
          />
        </div>
        {/* zoneTrips.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-3">
              Trips · {activeZone?.name}
            </p>
            <TripList
              trips={zoneTrips}
              zones={zones}
              onDelete={deleteTrip}
              onToggleExitCounts={toggleExitCounts}
            />
          </div>
        ) */}
      </div>

      <Dialog
        open={pendingTrip !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingTrip(null)
            setOverlappingTrips([])
          }
        }}
      >
        <DialogContent
          title="Overlapping stay"
          description={
            overlappingTrips.length === 1
              ? `This trip overlaps with an existing stay (${overlappingTrips[0].entry} → ${overlappingTrips[0].exit}). Replace it?`
              : `This trip overlaps with ${overlappingTrips.length} existing stays. Replace them?`
          }
        >
          <DialogFooter>
            <button
              onClick={() => {
                setPendingTrip(null)
                setOverlappingTrips([])
              }}
              className="px-4 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmReplace}
              className="px-4 py-2 text-sm rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-300 transition-colors"
            >
              Replace
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
