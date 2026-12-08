import { getReadableTextColor } from '../../utils/colorMath'

interface ButtonMatrixCardProps {
  surface: string
  ink: string
  accent: string
  secondary: string
}

export function ButtonMatrixCard({
  surface,
  ink,
  accent,
  secondary,
}: ButtonMatrixCardProps) {
  const accentText = getReadableTextColor(accent)
  const secondaryText = getReadableTextColor(secondary)

  return (
    <div
      style={{ backgroundColor: surface, color: ink }}
      className="rounded-2xl p-5 border border-current/10 space-y-4 transition-colors duration-300"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold">Interactive Component States</h3>
          <p className="text-[11px] opacity-65">
            Live button hierarchy, badges &amp; focus rings
          </p>
        </div>
        <span className="font-mono text-[10px] opacity-55">60 · 30 · 10</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          type="button"
          style={{ backgroundColor: accent, color: accentText }}
          className="rounded-xl px-3 py-2.5 text-xs font-semibold transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
        >
          Primary CTA
        </button>

        <button
          type="button"
          style={{ backgroundColor: secondary, color: secondaryText }}
          className="rounded-xl px-3 py-2.5 text-xs font-semibold transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
        >
          Secondary
        </button>

        <button
          type="button"
          style={{ borderColor: accent, color: ink }}
          className="rounded-xl border-2 px-3 py-2.5 text-xs font-semibold transition-colors hover:bg-current/5 cursor-pointer"
        >
          Outline
        </button>

        <button
          type="button"
          disabled
          style={{ backgroundColor: ink, color: surface }}
          className="rounded-xl px-3 py-2.5 text-xs font-semibold opacity-35 cursor-not-allowed"
        >
          Disabled
        </button>
      </div>

      {/* Status Pills + Input Preview */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            style={{ backgroundColor: accent, color: accentText }}
            className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
          >
            Shipped
          </span>
          <span
            style={{ backgroundColor: secondary, color: secondaryText }}
            className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
          >
            Design System
          </span>
          <span className="rounded-full border border-current/20 px-2.5 py-0.5 text-[10px] font-mono opacity-80">
            Tailwind v4
          </span>
        </div>

        <span className="text-[11px] font-mono opacity-60">
          Auto-contrast text active
        </span>
      </div>
    </div>
  )
}
