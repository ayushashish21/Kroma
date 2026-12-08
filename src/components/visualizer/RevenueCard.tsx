import { ArrowUpRight } from 'lucide-react'
import { getReadableTextColor } from '../../utils/colorMath'

interface RevenueCardProps {
  surface: string
  ink: string
  accent: string
  secondary: string
}

const BARS = [
  { label: 'Mon', height: 42 },
  { label: 'Tue', height: 68 },
  { label: 'Wed', height: 54 },
  { label: 'Thu', height: 86 },
  { label: 'Fri', height: 74 },
  { label: 'Sat', height: 95 },
  { label: 'Sun', height: 64 },
]

export function RevenueCard({ surface, ink, accent, secondary }: RevenueCardProps) {
  const accentText = getReadableTextColor(accent)

  return (
    <div
      style={{ backgroundColor: surface, color: ink }}
      className="flex flex-col justify-between rounded-2xl p-5 border border-current/10 transition-colors duration-300"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider opacity-65">
            Monthly Recurring
          </span>
          <div className="mt-1 text-3xl font-extrabold tracking-tight">$48,920</div>
        </div>
        <span
          style={{ backgroundColor: accent, color: accentText }}
          className="inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
        >
          +24.8%
          <ArrowUpRight className="h-3 w-3" />
        </span>
      </div>

      {/* Live Bar Chart */}
      <div className="mt-6 flex items-end justify-between gap-2 h-28">
        {BARS.map((bar, idx) => {
          const isPeak = idx === 5
          return (
            <div key={bar.label} className="flex flex-1 flex-col items-center gap-1.5 h-full justify-end">
              <div
                style={{
                  height: `${bar.height}%`,
                  backgroundColor: isPeak ? accent : secondary,
                  opacity: isPeak ? 1 : 0.65,
                }}
                className="w-full rounded-t-lg transition-all duration-300 hover:opacity-100"
              />
              <span className="text-[10px] font-mono opacity-60">{bar.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
