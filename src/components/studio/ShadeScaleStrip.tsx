import { generateShadeScale, getReadableTextColor } from '../../utils/colorMath'

interface ShadeScaleStripProps {
  accentHex: string
  isDarkShell: boolean
  onCopy: (text: string, label?: string) => void
}

export function ShadeScaleStrip({
  accentHex,
  isDarkShell,
  onCopy,
}: ShadeScaleStripProps) {
  const shades = generateShadeScale(accentHex)

  return (
    <section
      className={`rounded-2xl border p-4 space-y-3 ${
        isDarkShell
          ? 'border-white/10 bg-[#18181D]'
          : 'border-black/10 bg-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider opacity-80">
            Tailwind Accent Scale (50–950)
          </h2>
          <p className="text-[11px] opacity-60">
            Auto-generated from Accent ({accentHex}) — tap any stop to copy
          </p>
        </div>
        <span className="font-mono text-[11px] opacity-60">11 stops</span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-1.5">
        {shades.map((step) => {
          const textColor = getReadableTextColor(step.hex)
          return (
            <button
              key={step.stop}
              type="button"
              onClick={() => onCopy(step.hex, `Copied ${step.stop} (${step.hex})`)}
              style={{ backgroundColor: step.hex, color: textColor }}
              className="group flex flex-col items-start justify-between rounded-xl p-2.5 h-16 transition-transform duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer"
            >
              <span className="font-mono text-[10px] font-bold opacity-85">
                {step.stop}
              </span>
              <span className="font-mono text-[10px] sm:text-[9px] opacity-80 group-hover:opacity-100">
                {step.hex}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
