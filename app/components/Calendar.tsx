'use client'

import { useState, useEffect } from 'react'
import type { Trip, Zone } from "../lib/types"
import {
  parseDate,
  formatDate,
  getToday,
  isSameDay,
  formatMonthYear,
  getMonthGrid,
} from '../lib/dates'
import { isDayInTrip, tripEffectiveLastDay, isDayInWindow } from '../lib/calculator'
import { ZONE_COLOR_PALETTE, type ZoneColorScheme } from "../lib/zones"

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

type Props = {
  trips: Trip[]
  zones: Zone[]
  activeZoneId: string
  onAddTrip: (entry: string, exit: string) => void
}

export default function Calendar({
  trips,
  zones,
  activeZoneId,
  onAddTrip,
}: Props) {
  const today = getToday()
  const [base, setBase] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  })
  const [selStart, setSelStart] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)

  const activeZone = zones.find((z) => z.id === activeZoneId) ?? zones[0]

  // Cancel selection on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelStart(null)
        setHovered(null)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const months = [0, 1, 2].map((offset) => {
    let m = base.month + offset
    let y = base.year
    while (m > 11) {
      m -= 12
      y++
    }
    return { year: y, month: m }
  })

  function prevMonth() {
    setBase((b) => {
      let m = b.month - 1,
        y = b.year
      if (m < 0) {
        m = 11
        y--
      }
      return { year: y, month: m }
    })
  }

  function nextMonth() {
    setBase((b) => {
      let m = b.month + 1,
        y = b.year
      if (m > 11) {
        m = 0
        y++
      }
      return { year: y, month: m }
    })
  }

  function getSelRange(): [Date, Date] | null {
    if (!selStart) return null
    const anchor = parseDate(selStart)
    const cursor = parseDate(hovered ?? selStart)
    return anchor <= cursor ? [anchor, cursor] : [cursor, anchor]
  }

  function handleClick(dateStr: string) {
    if (!selStart) {
      setSelStart(dateStr)
    } else {
      if (dateStr === selStart) {
        setSelStart(null)
        setHovered(null)
        return
      }
      const a = parseDate(selStart)
      const b = parseDate(dateStr)
      const [entry, exit] = a <= b ? [selStart, dateStr] : [dateStr, selStart]
      onAddTrip(entry, exit)
      setSelStart(null)
      setHovered(null)
    }
  }

  function getDayProps(dateStr: string) {
    const d = parseDate(dateStr)
    const isToday = isSameDay(d, today)
    const inWindow = activeZone
      ? isDayInWindow(dateStr, activeZone.windowDays, today)
      : false

    let inTrip = false
    let isTripStart = false
    let isTripEnd = false
    let tripColors: ZoneColorScheme | null = null

    for (const trip of trips) {
      if (!isDayInTrip(dateStr, trip)) continue
      inTrip = true
      if (trip.entry === dateStr) isTripStart = true
      if (isSameDay(tripEffectiveLastDay(trip), d)) isTripEnd = true
      // First matching trip wins for color (trips rarely overlap)
      if (!tripColors) {
        const zone = zones.find((z) => z.id === trip.zoneId)
        tripColors =
          ZONE_COLOR_PALETTE[(zone?.colorIdx ?? 0) % ZONE_COLOR_PALETTE.length]
      }
    }

    const selRange = getSelRange()
    let inSel = false
    let isSelStart = false
    let isSelEnd = false
    if (selRange) {
      const [from, to] = selRange
      inSel = d >= from && d <= to
      isSelStart = isSameDay(d, from)
      isSelEnd = isSameDay(d, to)
    }

    return {
      isToday,
      inWindow,
      inTrip,
      isTripStart,
      isTripEnd,
      solo: isTripStart && isTripEnd,
      tripColors,
      inSel,
      isSelStart,
      isSelEnd,
      selSolo: isSelStart && isSelEnd,
    }
  }

  // Zones that have at least one trip — for the legend
  const zonesWithTrips = zones.filter((z) =>
    trips.some((t) => t.zoneId === z.id),
  )

  return (
    <div>
      {/* Navigation */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={prevMonth}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 transition-colors text-xl leading-none"
        >
          ‹
        </button>
        <div className="md:flex gap-4 hidden md:gap-10 flex-1 justify-between">
          {months.map((m) => (
            <span
              key={`${m.year}-${m.month}`}
              className="flex-1 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 text-center w-24 sm:w-32"
            >
              {formatMonthYear(m.year, m.month)}
            </span>
          ))}
        </div>
        <button
          onClick={nextMonth}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 transition-colors text-xl leading-none"
        >
          ›
        </button>
      </div>

      {/* Month grids */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {months.map(({ year, month }) => {
          const cells = getMonthGrid(year, month)
          return (
            <div
              key={`${year}-${month}`}
              className="md:border-none border-b border-zinc-600 dark:border-zinc-400"
            >
              <div className="md:hidden flex justify-center">
                <span className="font-medium text-zinc-600 dark:text-zinc-400 text-center">
                  {formatMonthYear(year, month)}
                </span>
              </div>
              {/* Weekday header */}
              <div className="grid grid-cols-7 mb-1">
                {WEEKDAYS.map((d) => (
                  <div
                    key={d}
                    className="text-center text-[10px] font-medium text-zinc-400 dark:text-zinc-600 py-1"
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Days */}
              <div
                className="grid grid-cols-7"
                onMouseLeave={() => setHovered(null)}
              >
                {cells.map((dateStr, i) => {
                  if (!dateStr) return <div key={`e-${i}`} className="h-9" />

                  const {
                    isToday,
                    inWindow,
                    inTrip,
                    isTripStart,
                    isTripEnd,
                    solo,
                    tripColors,
                    inSel,
                    isSelStart,
                    isSelEnd,
                    selSolo,
                  } = getDayProps(dateStr)

                  const dayNum = parseDate(dateStr).getDate()

                  let textColor = "text-zinc-700 dark:text-zinc-300"
                  if (inTrip && (isTripStart || isTripEnd || solo))
                    textColor = "text-white"
                  if (inTrip && !isTripStart && !isTripEnd)
                    textColor =
                      tripColors?.innerText ??
                      "text-indigo-800 dark:text-indigo-200"
                  if (!inTrip && inSel && (isSelStart || isSelEnd))
                    textColor = "text-white"
                  if (!inTrip && inSel && !isSelStart && !isSelEnd)
                    textColor = "text-sky-800 dark:text-sky-200"
                  if (!inTrip && !inSel && isToday)
                    textColor = "text-indigo-600 dark:text-indigo-400 font-bold"

                  return (
                    <div
                      key={dateStr}
                      className="relative h-9 flex items-center justify-center cursor-pointer select-none"
                      onClick={() => handleClick(dateStr)}
                      onMouseEnter={() => {
                        if (selStart) setHovered(dateStr)
                      }}
                    >
                      {/* Rolling-window tint (behind everything) */}
                      {inWindow && !inTrip && !inSel && (
                        <div className="absolute inset-0 bg-blue-50 dark:bg-blue-950/30" />
                      )}

                      {/* Selection preview */}
                      {!inTrip && inSel && (
                        <>
                          {!selSolo && (
                            <div
                              className={[
                                "absolute inset-y-1 bg-sky-200 dark:bg-sky-800/60",
                                isSelStart ? "left-1/2" : "left-0",
                                isSelEnd ? "right-1/2" : "right-0",
                              ].join(" ")}
                            />
                          )}
                          {(isSelStart || isSelEnd || selSolo) && (
                            <div className="absolute inset-1 rounded-full bg-sky-400 dark:bg-sky-600" />
                          )}
                        </>
                      )}

                      {/* Trip band + circle */}
                      {inTrip && tripColors && (
                        <>
                          {!solo && (
                            <div
                              className={[
                                "absolute inset-y-1",
                                tripColors.band,
                                isTripStart ? "left-1/2" : "left-0",
                                isTripEnd ? "right-1/2" : "right-0",
                              ].join(" ")}
                            />
                          )}
                          {(isTripStart || isTripEnd || solo) && (
                            <div
                              className={`absolute inset-1 rounded-full ${tripColors.circle}`}
                            />
                          )}
                        </>
                      )}

                      {/* Today ring */}
                      {isToday && !inTrip && !inSel && (
                        <div className="absolute inset-1 rounded-full ring-1 ring-indigo-500" />
                      )}
                      {isToday && inTrip && (
                        <div className="absolute inset-1 rounded-full ring-1 ring-white/40" />
                      )}

                      {/* Day number */}
                      <span className={`relative z-10 text-xs ${textColor}`}>
                        {dayNum}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Status / hint */}
      <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
        <div className="flex flex-wrap gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-blue-100 dark:bg-blue-950/50 inline-block" />
            Rolling window
          </span>
          {zonesWithTrips.length > 0 ? (
            zonesWithTrips.map((z) => {
              const colors =
                ZONE_COLOR_PALETTE[z.colorIdx % ZONE_COLOR_PALETTE.length]
              return (
                <span key={z.id} className="flex items-center gap-1.5">
                  <span
                    className={`w-3 h-3 rounded-full ${colors.circle} inline-block`}
                  />
                  {z.name}
                </span>
              )
            })
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-indigo-500 inline-block" />
              Trip
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full ring-1 ring-indigo-500 inline-block" />
            Today
          </span>
        </div>
        {selStart ? (
          <span>
            From{" "}
            <span className="font-medium text-zinc-600 dark:text-zinc-300">
              {selStart}
            </span>
            {" — click exit day · "}
            <button
              onClick={() => {
                setSelStart(null)
                setHovered(null)
              }}
              className="text-indigo-500 hover:underline"
            >
              cancel
            </button>
          </span>
        ) : (
          <span>Click a day to start adding a trip</span>
        )}
      </div>
    </div>
  )
}
