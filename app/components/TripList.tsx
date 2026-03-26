import type { Trip, Zone } from '../lib/types'
import { formatShort, diffInDays, parseDate } from '../lib/dates'
import { tripEffectiveLastDay } from '../lib/calculator'
import { ZONE_COLOR_PALETTE } from '../lib/zones'

type Props = {
  trips: Trip[]
  zones: Zone[]
  onDelete: (id: string) => void
  onToggleExitCounts: (id: string) => void
}

export default function TripList({ trips, zones, onDelete, onToggleExitCounts }: Props) {
  const sorted = [...trips].sort((a, b) => b.entry.localeCompare(a.entry))

  return (
    <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
      {sorted.map(trip => {
        const last = tripEffectiveLastDay(trip)
        const days = Math.max(0, diffInDays(last, parseDate(trip.entry)) + 1)
        const zone = zones.find(z => z.id === trip.zoneId)
        const colors = ZONE_COLOR_PALETTE[(zone?.colorIdx ?? 0) % ZONE_COLOR_PALETTE.length]
        return (
          <div key={trip.id} className="flex items-center gap-3 py-2.5">
            <div className={`w-2 h-2 rounded-full ${colors.dot} shrink-0`} />
            <div className="flex-1 min-w-0 text-sm">
              <span className="text-zinc-800 dark:text-zinc-200">{formatShort(trip.entry)}</span>
              <span className="text-zinc-400 mx-1.5">→</span>
              <span className="text-zinc-800 dark:text-zinc-200">{formatShort(trip.exit)}</span>
              <span className="ml-2 text-xs text-zinc-400">
                {days} day{days !== 1 ? 's' : ''}
              </span>
            </div>
            <label className="flex items-center gap-1.5 text-xs text-zinc-400 cursor-pointer whitespace-nowrap shrink-0">
              <input
                type="checkbox"
                checked={trip.exitCounts}
                onChange={() => onToggleExitCounts(trip.id)}
                className="accent-indigo-500"
              />
              exit day counts
            </label>
            <button
              onClick={() => onDelete(trip.id)}
              className="text-zinc-300 dark:text-zinc-600 hover:text-red-400 transition-colors text-lg leading-none shrink-0"
              aria-label="Delete trip"
            >
              ×
            </button>
          </div>
        )
      })}
    </div>
  )
}
