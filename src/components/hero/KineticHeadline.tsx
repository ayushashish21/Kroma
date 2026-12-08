import { useState } from 'react'
import { motion } from 'motion/react'
import type { Swatch } from '../../types/palette'

interface KineticHeadlineProps {
  swatches: Swatch[]
  isDarkShell: boolean
}

const LINE_ONE = 'Build color systems'
const LINE_TWO = 'that actually ship.'

export function KineticHeadline({ swatches, isDarkShell }: KineticHeadlineProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)

  const paintPalette = [
    swatches[3]?.hex ?? '#0066FF',
    swatches[4]?.hex ?? '#2A9D8F',
    swatches[1]?.hex ?? '#FCA311',
  ]

  const renderLine = (text: string, lineIdx: number) => (
    <span className="block">
      {text.split('').map((char, idx) => {
        const key = `${lineIdx}-${idx}`
        const isHovered = hoveredKey === key
        const hoverColor = paintPalette[(idx + lineIdx) % paintPalette.length]

        if (char === ' ') {
          return (
            <span key={key} className="inline-block w-[0.28em]">
              &nbsp;
            </span>
          )
        }

        return (
          <motion.span
            key={key}
            onMouseEnter={() => setHoveredKey(key)}
            onMouseLeave={() => setHoveredKey(null)}
            animate={{
              y: isHovered ? -6 : 0,
              scale: isHovered ? 1.08 : 1,
              color: isHovered
                ? hoverColor
                : isDarkShell
                  ? '#F4F4F6'
                  : '#0E0E11',
            }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            className="inline-block cursor-default select-none"
          >
            {char}
          </motion.span>
        )
      })}
    </span>
  )

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-2 rounded-full border border-current/10 px-3 py-1 text-xs font-mono tracking-wide opacity-80">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: swatches[3]?.hex ?? '#0066FF' }}
        />
        <span>Press Spacebar anywhere to remix</span>
      </div>

      <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.03]">
        {renderLine(LINE_ONE, 0)}
        {renderLine(LINE_TWO, 1)}
      </h1>

      <p className="max-w-2xl text-sm sm:text-base opacity-70 leading-relaxed">
        Hover across the headline, lock your favorite swatches, inspect live WCAG contrast &amp;
        color-blindness filters across real UI blocks, and export production Tailwind v4 OKLCH tokens.
      </p>
    </div>
  )
}
