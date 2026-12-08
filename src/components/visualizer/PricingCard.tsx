import { Check } from 'lucide-react'
import { getReadableTextColor } from '../../utils/colorMath'

interface PricingCardProps {
  surface: string
  ink: string
  accent: string
  secondary: string
}

const PERKS = [
  'Unlimited OKLCH design tokens',
  'Real-time WCAG & blindness checks',
  'Custom SVG brand recoloring',
  '1-click Tailwind v4 export',
]

export function PricingCard({ surface, ink, accent, secondary }: PricingCardProps) {
  const accentText = getReadableTextColor(accent)
  const secondaryText = getReadableTextColor(secondary)

  return (
    <div
      style={{ backgroundColor: surface, color: ink }}
      className="flex flex-col justify-between rounded-2xl p-5 border border-current/10 transition-colors duration-300"
    >
      <div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold">Studio Pro</span>
          <span
            style={{ backgroundColor: secondary, color: secondaryText }}
            className="rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase"
          >
            Popular
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-3xl font-extrabold tracking-tight">$19</span>
          <span className="text-xs opacity-65">/ month</span>
        </div>

        <ul className="mt-4 space-y-2 text-xs">
          {PERKS.map((perk) => (
            <li key={perk} className="flex items-center gap-2">
              <span
                style={{ backgroundColor: accent, color: accentText }}
                className="grid h-4 w-4 shrink-0 place-items-center rounded-full"
              >
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              <span className="opacity-85">{perk}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        style={{ backgroundColor: accent, color: accentText }}
        className="mt-5 w-full rounded-xl py-2.5 text-xs font-bold transition-transform hover:brightness-110 active:scale-[0.98] cursor-pointer"
      >
        Start Building Free
      </button>
    </div>
  )
}
