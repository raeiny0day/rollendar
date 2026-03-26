'use client'

import { useState } from 'react'
import type { Zone } from '../lib/types'
import { ZONE_PRESETS, ZONE_COLOR_PALETTE } from '../lib/zones'

type Props = {
  zone: Zone
  title: string
  onSave: (updated: Zone) => void
  onCancel: () => void
}

export default function ZoneEditor({ zone, title, onSave, onCancel }: Props) {
  const [name, setName] = useState(zone.name)
  const [maxDays, setMaxDays] = useState(zone.maxDays)
  const [windowDays, setWindowDays] = useState(zone.windowDays)
  const [colorIdx, setColorIdx] = useState(zone.colorIdx)

  const canSave = name.trim().length > 0 && maxDays >= 1 && windowDays >= 1

  function applyPreset(preset: (typeof ZONE_PRESETS)[0]) {
    setName(preset.name)
    setMaxDays(preset.maxDays)
    setWindowDays(preset.windowDays)
  }

  const isPresetActive = (p: (typeof ZONE_PRESETS)[0]) =>
    name === p.name && maxDays === p.maxDays && windowDays === p.windowDays

  return (
    <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700 p-4 space-y-3">
      <p className="text-[10px] uppercase tracking-widest text-zinc-400">{title}</p>

      {/* Preset picker */}
      <div>
        <p className="text-xs text-zinc-400 mb-1.5">Presets</p>
        <div className="flex flex-wrap gap-1.5">
          {ZONE_PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => applyPreset(p)}
              className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${
                isPresetActive(p)
                  ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-transparent'
                  : 'border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:border-zinc-500 dark:hover:border-zinc-400'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Color picker */}
      <div>
        <p className="text-xs text-zinc-400 mb-1.5">Color</p>
        <div className="flex gap-2">
          {ZONE_COLOR_PALETTE.map((c, i) => (
            <button
              key={i}
              onClick={() => setColorIdx(i)}
              className={`w-5 h-5 rounded-full ${c.circle} transition-all ${
                colorIdx === i ? 'ring-2 ring-offset-2 ring-zinc-400 dark:ring-zinc-500' : 'opacity-60 hover:opacity-100'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Name + rule inputs */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Zone name"
          className="text-sm border border-zinc-300 dark:border-zinc-700 rounded-md px-2 py-1 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-36"
        />
        <span className="text-sm text-zinc-500">Max</span>
        <input
          type="number"
          min={1}
          max={365}
          value={maxDays}
          onChange={(e) => setMaxDays(Math.max(1, Number(e.target.value) || 1))}
          className="w-16 text-sm border border-zinc-300 dark:border-zinc-700 rounded-md px-2 py-1 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <span className="text-sm text-zinc-500">days in any rolling</span>
        <input
          type="number"
          min={1}
          max={730}
          value={windowDays}
          onChange={(e) => setWindowDays(Math.max(1, Number(e.target.value) || 1))}
          className="w-20 text-sm border border-zinc-300 dark:border-zinc-700 rounded-md px-2 py-1 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <span className="text-sm text-zinc-500">days</span>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => canSave && onSave({ ...zone, name: name.trim(), maxDays, windowDays, colorIdx })}
          disabled={!canSave}
          className="px-3 py-1.5 text-sm rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Save
        </button>
        <button
          onClick={onCancel}
          className="px-3 py-1.5 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-500 hover:border-zinc-500 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
