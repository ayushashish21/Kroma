import { PRESET_PALETTES } from '../../data/presets'
import type { PresetPalette } from '../../types/palette'

interface PresetMarqueeProps {
  activePresetName: string
  isDarkShell: boolean
  onSelectPreset: (preset: PresetPalette) => void
}

export function PresetMarquee({
  activePresetName,
  isDarkShell,
  onSelectPreset,
}: PresetMarqueeProps) {
  const trackItems = [...PRESET_PALETTES, ...PRESET_PALETTES]

  return (
    <section aria-label="Curated portfolio presets" className="kroma-marquee py-2">
      <div className="kroma-marquee-track">
        {trackItems.map((preset, index) => {
          const isActive = preset.name === activePresetName
          return (
            <button
              key={`${preset.id}-${index}`}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`group flex items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                isDarkShell
                  ? isActive
                    ? 'border-white/40 bg-white/10'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                  : isActive
                    ? 'border-black/40 bg-black/[0.05]'
                    : 'border-black/10 bg-white hover:border-black/25 hover:shadow-sm'
              }`}
            >
              <div className="flex h-7 w-20 overflow-hidden rounded-lg ring-1 ring-black/10">
                {preset.colors.map((hex, idx) => (
                  <span
                    key={`${preset.id}-${idx}`}
                    className="h-full flex-1 transition-all duration-200 group-hover:first:flex-[1.3]"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <div className="pr-1">
                <div className="text-xs font-semibold leading-tight">{preset.name}</div>
                <div className="text-[10px] font-mono opacity-60">{preset.tag}</div>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
