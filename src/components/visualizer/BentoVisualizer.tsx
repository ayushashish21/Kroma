import { useMemo, useState } from 'react'
import { ArrowLeftRight, Columns2, Contrast } from 'lucide-react'
import type { FontPairing } from '../../data/fontPairings'
import type { Swatch, VisionFilter } from '../../types/palette'
import { getReadableTextColor } from '../../utils/colorMath'
import { deriveThemeTwin, isPaletteDark } from '../../utils/themeTwin'
import { ButtonMatrixCard } from './ButtonMatrixCard'
import { ContrastMatrix } from './ContrastMatrix'
import { PricingCard } from './PricingCard'
import { RevenueCard } from './RevenueCard'
import { SvgRecolorCard } from './SvgRecolorCard'

interface BentoVisualizerProps {
  swatches: Swatch[]
  visionFilter: VisionFilter
  fontPairing: FontPairing
  isDarkShell: boolean
  onApplyTwin: (twinColors: [string, string, string, string, string], label: string) => void
}

function BentoBoard({
  swatches,
  visionFilter,
  fontPairing,
  badgeText,
}: {
  swatches: Swatch[]
  visionFilter: VisionFilter
  fontPairing: FontPairing
  badgeText: string
}) {
  const canvas = swatches[0]?.hex ?? '#0B0D14'
  const surface = swatches[1]?.hex ?? '#14213D'
  const ink = swatches[2]?.hex ?? '#F4F5F7'
  const accent = swatches[3]?.hex ?? '#FCA311'
  const secondary = swatches[4]?.hex ?? '#3B82F6'
  const accentText = getReadableTextColor(accent)

  const filterUrl =
    visionFilter === 'none' ? undefined : `url(#kroma-vision-${visionFilter})`

  return (
    <div
      style={{
        backgroundColor: canvas,
        color: ink,
        filter: filterUrl,
        fontFamily: fontPairing.body,
      }}
      className="rounded-3xl border border-black/10 p-5 sm:p-8 shadow-lg transition-colors duration-300 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/10 pb-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider opacity-70">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <span>{badgeText}</span>
            <span className="rounded bg-current/10 px-1.5 py-0.5">
              {fontPairing.name}
            </span>
            {visionFilter !== 'none' && (
              <span className="rounded bg-current/15 px-1.5 py-0.5 font-semibold">
                {visionFilter}
              </span>
            )}
          </div>
          <h2
            style={{ fontFamily: fontPairing.display }}
            className="text-2xl sm:text-4xl font-extrabold tracking-tight"
          >
            Your Next Product, Styled in Real Time
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-xl border border-current/15 px-3 py-2 text-xs font-medium opacity-80">
            View Docs
          </span>
          <span
            style={{ backgroundColor: accent, color: accentText }}
            className="rounded-xl px-4 py-2 text-xs font-bold shadow-xs"
          >
            Launch App
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 flex flex-col gap-4">
          <RevenueCard
            surface={surface}
            ink={ink}
            accent={accent}
            secondary={secondary}
          />
          <ContrastMatrix
            canvas={canvas}
            surface={surface}
            ink={ink}
            accent={accent}
            secondary={secondary}
          />
        </div>

        <div className="md:col-span-4">
          <PricingCard
            surface={surface}
            ink={ink}
            accent={accent}
            secondary={secondary}
          />
        </div>

        <div className="md:col-span-3 flex flex-col gap-4">
          <SvgRecolorCard
            canvas={canvas}
            surface={surface}
            ink={ink}
            accent={accent}
            secondary={secondary}
          />
        </div>

        <div className="md:col-span-12">
          <ButtonMatrixCard
            surface={surface}
            ink={ink}
            accent={accent}
            secondary={secondary}
          />
        </div>
      </div>
    </div>
  )
}

export function BentoVisualizer({
  swatches,
  visionFilter,
  fontPairing,
  isDarkShell,
  onApplyTwin,
}: BentoVisualizerProps) {
  const [splitMode, setSplitMode] = useState(false)
  const [splitPos, setSplitPos] = useState(50)

  const currentlyDark = useMemo(() => isPaletteDark(swatches), [swatches])
  const twinSwatches = useMemo(() => deriveThemeTwin(swatches), [swatches])
  const twinLabel = currentlyDark ? 'Light Twin' : 'Dark Twin'

  const handleSwapToTwin = () => {
    const hexes = twinSwatches.map((s) => s.hex) as [string, string, string, string, string]
    onApplyTwin(hexes, `Auto ${twinLabel}`)
  }

  return (
    <section aria-label="Live UI Bento Visualizer" className="space-y-3">
      {/* Hidden SVG Color-Blindness Matrices */}
      <svg className="sr-only" aria-hidden="true">
        <defs>
          <filter id="kroma-vision-protanopia">
            <feColorMatrix
              type="matrix"
              values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="kroma-vision-deuteranopia">
            <feColorMatrix
              type="matrix"
              values="0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="kroma-vision-tritanopia">
            <feColorMatrix
              type="matrix"
              values="0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="kroma-vision-achromatopsia">
            <feColorMatrix
              type="matrix"
              values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      {/* Split-Screen & Twin Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 ${
          isDarkShell
            ? 'border-white/10 bg-[#18181D]'
            : 'border-black/10 bg-white'
        }`}
      >
        <div className="flex items-center gap-2 text-xs">
          <Contrast className="h-4 w-4 text-[#0066FF]" />
          <span className="font-bold">Live UI Visualizer</span>
          <span className="hidden sm:inline opacity-60">
            · Auto-derived {twinLabel} ready for comparison
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSplitMode((m) => !m)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              splitMode
                ? 'border-[#0066FF] bg-[#0066FF] text-white'
                : 'border-current/15 hover:bg-current/10'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>{splitMode ? 'Exit Split Compare' : 'Light / Dark Split'}</span>
          </button>

          <button
            type="button"
            onClick={handleSwapToTwin}
            className="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-1.5 text-xs font-semibold hover:bg-current/10 cursor-pointer"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>Swap to {twinLabel}</span>
          </button>
        </div>
      </div>

      {/* Preview Container */}
      {!splitMode ? (
        <BentoBoard
          swatches={swatches}
          visionFilter={visionFilter}
          fontPairing={fontPairing}
          badgeText={currentlyDark ? 'Active Dark Theme' : 'Active Light Theme'}
        />
      ) : (
        <div className="space-y-2.5">
          <div className="relative overflow-hidden rounded-3xl select-none">
            {/* Base Layer: Derived Twin */}
            <BentoBoard
              swatches={twinSwatches}
              visionFilter={visionFilter}
              fontPairing={fontPairing}
              badgeText={`Auto ${twinLabel}`}
            />

            {/* Clipped Overlay Layer: Active Palette */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
            >
              <BentoBoard
                swatches={swatches}
                visionFilter={visionFilter}
                fontPairing={fontPairing}
                badgeText={currentlyDark ? 'Active Dark Theme' : 'Active Light Theme'}
              />
            </div>

            {/* Vertical Divider Line + Handle */}
            <div
              style={{ left: `${splitPos}%` }}
              className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-[#0066FF] shadow-[0_0_16px_rgba(0,102,255,0.85)]"
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-[#0066FF] text-white shadow-xl ring-4 ring-white/80">
                <ArrowLeftRight className="h-4 w-4" />
              </div>
            </div>

            {/* Full-Area Accessible Range Slider */}
            <input
              type="range"
              min={5}
              max={95}
              value={splitPos}
              onChange={(e) => setSplitPos(Number(e.target.value))}
              aria-label="Drag to compare Light and Dark theme twin"
              className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono opacity-65 px-1">
            <span>← Left: Active ({currentlyDark ? 'Dark' : 'Light'})</span>
            <span>Drag divider ({splitPos}%)</span>
            <span>Right: Auto {twinLabel} →</span>
          </div>
        </div>
      )}
    </section>
  )
}
