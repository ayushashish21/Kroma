import { useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Crosshair,
  GripVertical,
  Lock,
  Pipette,
  Unlock,
} from 'lucide-react'
import type { Swatch } from '../../types/palette'
import { getReadableTextColor, hexToOklch } from '../../utils/colorMath'

interface SwatchDockProps {
  swatches: Swatch[]
  onToggleLock: (id: string) => void
  onUpdateHex: (id: string, hex: string) => void
  onReorder: (fromIdx: number, toIdx: number) => void
  onSampleSwatch: (id: string) => void
  hasEyeDropper: boolean
  onCopy: (text: string, label?: string) => void
}

export function SwatchDock({
  swatches,
  onToggleLock,
  onUpdateHex,
  onReorder,
  onSampleSwatch,
  hasEyeDropper,
  onCopy,
}: SwatchDockProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const [overIdx, setOverIdx] = useState<number | null>(null)

  const handleDragStart = (idx: number, e: React.DragEvent<HTMLDivElement>) => {
    setDragIdx(idx)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(idx))
  }

  const handleDragOver = (idx: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (overIdx !== idx) setOverIdx(idx)
  }

  const handleDrop = (targetIdx: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const raw = e.dataTransfer.getData('text/plain')
    const sourceIdx = dragIdx ?? (raw ? Number(raw) : null)
    if (sourceIdx !== null && !Number.isNaN(sourceIdx) && sourceIdx !== targetIdx) {
      onReorder(sourceIdx, targetIdx)
    }
    setDragIdx(null)
    setOverIdx(null)
  }

  const handleDragEnd = () => {
    setDragIdx(null)
    setOverIdx(null)
  }

  return (
    <section aria-label="Interactive color swatches" className="w-full space-y-1.5">
      <div className="flex flex-col md:flex-row md:h-[220px] lg:h-[240px] w-full overflow-hidden rounded-2xl border border-black/10 shadow-sm">
        {swatches.map((swatch, idx) => {
          const textColor = getReadableTextColor(swatch.hex)
          const isHovered = hoveredId === swatch.id
          const isDropTarget = overIdx === idx && dragIdx !== null && dragIdx !== idx
          const isBeingDragged = dragIdx === idx
          const oklch = hexToOklch(swatch.hex)

          return (
            <div
              key={swatch.id}
              draggable
              onDragStart={(e) => handleDragStart(idx, e)}
              onDragOver={(e) => handleDragOver(idx, e)}
              onDrop={(e) => handleDrop(idx, e)}
              onDragEnd={handleDragEnd}
              onMouseEnter={() => setHoveredId(swatch.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                backgroundColor: swatch.hex,
                color: textColor,
                flexGrow: isHovered && dragIdx === null ? 2.35 : 1,
              }}
              className={`relative flex min-h-[116px] md:min-h-0 flex-1 flex-col justify-between p-4 transition-[flex-grow,background-color,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] min-w-0 md:cursor-grab md:active:cursor-grabbing ${
                isBeingDragged ? 'opacity-55' : 'opacity-100'
              } ${isDropTarget ? 'ring-4 ring-inset ring-white/80' : ''}`}
            >
              {/* Top Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 min-w-0">
                  <GripVertical className="hidden md:block h-3.5 w-3.5 shrink-0 opacity-60" />
                  <span className="truncate rounded-full bg-current/12 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider font-semibold">
                    {swatch.label}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {/* Touch-friendly Up/Down swap controls on mobile & tablet */}
                  <div className="flex md:hidden items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onReorder(idx, idx - 1)}
                      aria-label={`Move ${swatch.label} up`}
                      className="grid h-8 w-8 place-items-center rounded-lg bg-current/10 hover:bg-current/20 disabled:opacity-25 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === swatches.length - 1}
                      onClick={() => onReorder(idx, idx + 1)}
                      aria-label={`Move ${swatch.label} down`}
                      className="grid h-8 w-8 place-items-center rounded-lg bg-current/10 hover:bg-current/20 disabled:opacity-25 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {hasEyeDropper && (
                    <button
                      type="button"
                      onClick={() => onSampleSwatch(swatch.id)}
                      title="Sample pixel from screen"
                      className="hidden sm:grid h-8 w-8 md:h-7 md:w-7 place-items-center rounded-lg bg-current/10 hover:bg-current/20 transition-colors cursor-pointer"
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <label
                    title="Pick custom color"
                    className="relative grid h-8 w-8 md:h-7 md:w-7 place-items-center rounded-lg bg-current/10 hover:bg-current/20 transition-colors cursor-pointer"
                  >
                    <Pipette className="h-3.5 w-3.5" />
                    <input
                      type="color"
                      value={swatch.hex}
                      onChange={(e) => onUpdateHex(swatch.id, e.target.value)}
                      className="sr-only"
                      aria-label={`Change ${swatch.label} color`}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => onToggleLock(swatch.id)}
                    title={swatch.locked ? 'Unlock swatch' : 'Lock swatch'}
                    className={`grid h-8 w-8 md:h-7 md:w-7 place-items-center rounded-lg transition-colors cursor-pointer ${
                      swatch.locked
                        ? 'bg-current/25'
                        : 'bg-current/10 hover:bg-current/20'
                    }`}
                  >
                    {swatch.locked ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5 opacity-75" />
                    )}
                  </button>
                </div>
              </div>

              {/* Bottom Row */}
              <div className="flex flex-row md:flex-col items-baseline md:items-start justify-between gap-2 pt-3 md:pt-0">
                <button
                  type="button"
                  onClick={() => onCopy(swatch.hex, `Copied ${swatch.hex}`)}
                  className="group inline-flex items-center gap-1.5 font-mono text-base sm:text-lg font-bold tracking-tight cursor-pointer hover:opacity-85"
                >
                  <span>{swatch.hex}</span>
                  <Copy className="h-3.5 w-3.5 opacity-60 md:opacity-0 transition-opacity group-hover:opacity-100" />
                </button>

                <button
                  type="button"
                  onClick={() => onCopy(oklch, `Copied ${oklch}`)}
                  className={`truncate font-mono text-[11px] transition-opacity duration-200 cursor-pointer hover:underline ${
                    isHovered ? 'opacity-90' : 'opacity-75 md:opacity-65'
                  }`}
                >
                  {oklch}
                </button>
              </div>
            </div>
          )
        })}
      </div>
      <p className="text-[11px] font-mono opacity-55 text-right">
        <span className="hidden md:inline">
          Tip: Drag any swatch to swap 60–30–10 roles · Use crosshair to sample any screen pixel
        </span>
        <span className="md:hidden">
          Tip: Tap ↑ / ↓ to swap 60–30–10 UI roles · Tap HEX or OKLCH to copy
        </span>
      </p>
    </section>
  )
}
