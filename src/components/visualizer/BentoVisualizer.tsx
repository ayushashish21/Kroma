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
      className="rounded-2xl sm:rounded-3xl border border-black/10 p-4 sm:p-6 lg:p-8 shadow-lg transition-colors duration-300 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/10 pb-4 sm:pb-5">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider opacity-70">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <span>{badgeText}</span>
            <span className="rounded bg-current/10 px-1.5 py-0.5 truncate max-w-[200px]">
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
            className="text-xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight"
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

      {/* Responsive Grid: 1 col mobile -> 2 col tablet -> 12 col desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        <div className="md:col-span-2 lg:col-span-5 flex flex-col gap-4">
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

        <div className="md:col-span-1 lg:col-span-4">
          <PricingCard
            surface={surface}
            ink={ink}
            accent={accent}
            secondary={secondary}
          />
        </div>

        <div className="md:col-span-1 lg:col-span-3 flex flex-col gap-4">
          <SvgRecolorCard
            canvas={canvas}
            surface={surface}
            ink={ink}
            accent={accent}
            secondary={secondary}
          />
        </div>

        <div className="md:col-span-2 lg:col-span-12">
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

      {/* Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 sm:px-4 py-2.5 ${
          isDarkShell
            ? 'border-white/10 bg-[#18181D]'
            : 'border-black/10 bg-white'
        }`}
      >
        <div className="flex items-center gap-2 text-xs">
          <Contrast className="h-4 w-4 shrink-0 text-[#0066FF]" />
          <span className="font-bold">Live UI Visualizer</span>
          <span className="hidden md:inline opacity-60">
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
            <span>{splitMode ? 'Exit Split' : 'Light / Dark Split'}</span>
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

      {/* Dedicated Touch-Friendly Slider Bar in Split Mode (never hijacks mobile vertical scroll) */}
      {splitMode && (
        <div
          className={`flex items-center gap-3 rounded-2xl border px-4 py-2.5 ${
            isDarkShell
              ? 'border-white/10 bg-[#18181D]'
              : 'border-black/10 bg-white'
          }`}
        >
          <span className="shrink-0 font-mono text-[10px] sm:text-[11px] opacity-70">
            Active ({currentlyDark ? 'Dark' : 'Light'})
          </span>
          <input
            type="range"
            min={5}
            max={95}
            value={splitPos}
            onChange={(e) => setSplitPos(Number(e.target.value))}
            aria-label="Slide to compare Light and Dark theme twin"
            className="w-full accent-[#0066FF] cursor-ew-resize"
          />
          <span className="shrink-0 font-mono text-[10px] sm:text-[11px] opacity-70">
            {twinLabel} ({splitPos}%)
          </span>
        </div>
      )}

      {/* Preview Container */}
      {!splitMode ? (
        <BentoBoard
          swatches={swatches}
          visionFilter={visionFilter}
          fontPairing={fontPairing}
          badgeText={currentlyDark ? 'Active Dark Theme' : 'Active Light Theme'}
        />
      ) : (
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl select-none">
          <BentoBoard
            swatches={twinSwatches}
            visionFilter={visionFilter}
            fontPairing={fontPairing}
            badgeText={`Auto ${twinLabel}`}
          />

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

          <div
            style={{ left: `${splitPos}%` }}
            className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-[#0066FF] shadow-[0_0_16px_rgba(0,102,255,0.85)]"
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-[#0066FF] text-white shadow-xl ring-4 ring-white/80">
              <ArrowLeftRight className="h-4 w-4" />
            </div>
          </div>

          {/* Direct drag overlay enabled on md+ desktop/tablet; mobile uses the dedicated slider bar above */}
          <input
            type="range"
            min={5}
            max={95}
            value={splitPos}
            onChange={(e) => setSplitPos(Number(e.target.value))}
            aria-label="Drag to compare Light and Dark theme twin"
            className="hidden md:block absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>
      )}
    </section>
  )
}
