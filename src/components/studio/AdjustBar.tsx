import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, RotateCcw, SlidersHorizontal } from 'lucide-react'
import type { Swatch } from '../../types/palette'
import { shiftPaletteHsl } from '../../utils/colorAdjust'

interface AdjustBarProps {
  isOpen: boolean
  swatches: Swatch[]
  isDarkShell: boolean
  onApply: (hueDelta: number, satDelta: number, lightDelta: number) => void
}

export function AdjustBar({
  isOpen,
  swatches,
  isDarkShell,
  onApply,
}: AdjustBarProps) {
  const [hue, setHue] = useState(0)
  const [sat, setSat] = useState(0)
  const [light, setLight] = useState(0)

  const hasChanges = hue !== 0 || sat !== 0 || light !== 0

  const previewSwatches = useMemo(
    () => shiftPaletteHsl(swatches, hue, sat, light),
    [swatches, hue, sat, light]
  )

  const handleReset = () => {
    setHue(0)
    setSat(0)
    setLight(0)
  }

  const handleApply = () => {
    if (!hasChanges) return
    onApply(hue, sat, light)
    handleReset()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.22 }}
          className="overflow-hidden"
        >
          <div
            className={`rounded-2xl border p-4 space-y-4 ${
              isDarkShell
                ? 'border-white/10 bg-[#18181D]'
                : 'border-black/10 bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#0066FF]" />
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider">
                    Global Palette Tuner (HSL)
                  </h3>
                  <p className="text-[11px] opacity-60">
                    Shift all unlocked swatches together while preserving harmony
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!hasChanges}
                  className="inline-flex items-center gap-1 rounded-lg border border-current/15 px-2.5 py-1.5 text-xs font-medium hover:bg-current/10 disabled:opacity-35 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={!hasChanges}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0066FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0052CC] disabled:opacity-35 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Apply Shift</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="opacity-75">Hue</span>
                  <span>{hue > 0 ? `+${hue}°` : `${hue}°`}</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={hue}
                  onChange={(e) => setHue(Number(e.target.value))}
                  className="w-full accent-[#0066FF] cursor-pointer"
                />
              </label>

              <label className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="opacity-75">Saturation</span>
                  <span>{sat > 0 ? `+${sat}%` : `${sat}%`}</span>
                </div>
                <input
                  type="range"
                  min={-50}
                  max={50}
                  value={sat}
                  onChange={(e) => setSat(Number(e.target.value))}
                  className="w-full accent-[#0066FF] cursor-pointer"
                />
              </label>

              <label className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="opacity-75">Lightness</span>
                  <span>{light > 0 ? `+${light}%` : `${light}%`}</span>
                </div>
                <input
                  type="range"
                  min={-35}
                  max={35}
                  value={light}
                  onChange={(e) => setLight(Number(e.target.value))}
                  className="w-full accent-[#0066FF] cursor-pointer"
                />
              </label>
            </div>

            {/* Live Preview Strip */}
            <div className="flex h-9 overflow-hidden rounded-xl border border-current/10">
              {previewSwatches.map((s) => (
                <div
                  key={s.id}
                  style={{ backgroundColor: s.hex }}
                  className="flex-1 transition-colors duration-150"
                  title={`${s.label}: ${s.hex}`}
                />
              ))}
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}
