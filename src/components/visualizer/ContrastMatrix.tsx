import { getContrastRatio, getWcagGrade } from '../../utils/colorMath'

interface ContrastMatrixProps {
  canvas: string
  surface: string
  ink: string
  accent: string
  secondary: string
}

export function ContrastMatrix({
  canvas,
  surface,
  ink,
  accent,
  secondary,
}: ContrastMatrixProps) {
  const pairs = [
    { label: 'Ink on Canvas', fg: ink, bg: canvas },
    { label: 'Ink on Surface', fg: ink, bg: surface },
    { label: 'Accent on Canvas', fg: accent, bg: canvas },
    { label: 'Secondary on Surface', fg: secondary, bg: surface },
  ]

  return (
    <div
      style={{ backgroundColor: surface, color: ink }}
      className="rounded-2xl p-5 border border-current/10 space-y-3 transition-colors duration-300"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold">Live WCAG Contrast Audit</h3>
          <p className="text-[11px] opacity-65">
            Instant readability check for core 60–30–10 pairs
          </p>
        </div>
        <span className="font-mono text-[10px] opacity-55">WCAG 2.1</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {pairs.map((pair) => {
          const ratio = getContrastRatio(pair.fg, pair.bg)
          const grade = getWcagGrade(ratio)
          const pass = grade === 'AAA' || grade === 'AA'

          return (
            <div
              key={pair.label}
              style={{ backgroundColor: pair.bg, color: pair.fg }}
              className="flex items-center justify-between rounded-xl border border-current/15 px-3.5 py-2.5"
            >
              <div>
                <div className="text-xs font-bold leading-tight">{pair.label}</div>
                <div className="font-mono text-[10px] opacity-80">
                  {ratio}:1 ratio
                </div>
              </div>

              <span
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                  pass
                    ? 'bg-emerald-500/90 text-black'
                    : 'bg-amber-400/90 text-black'
                }`}
              >
                {grade}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
