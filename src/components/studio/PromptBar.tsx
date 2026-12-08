import { useState } from 'react'
import { ImageDown, Sparkles, Type, Wand2 } from 'lucide-react'
import { FONT_PAIRINGS, type FontPairing } from '../../data/fontPairings'
import { QUICK_PROMPTS } from '../../utils/promptEngine'

interface PromptBarProps {
  fontPairing: FontPairing
  onFontPairingChange: (pairing: FontPairing) => void
  onGenerateFromPrompt: (prompt: string) => void
  onDownloadBrandCard: () => void
  isDarkShell: boolean
}

export function PromptBar({
  fontPairing,
  onFontPairingChange,
  onGenerateFromPrompt,
  onDownloadBrandCard,
  isDarkShell,
}: PromptBarProps) {
  const [prompt, setPrompt] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return
    onGenerateFromPrompt(prompt)
  }

  const surfaceClass = isDarkShell
    ? 'border-white/10 bg-[#18181D]'
    : 'border-black/10 bg-white'

  const chipClass = isDarkShell
    ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.10]'
    : 'border-black/10 bg-black/[0.03] hover:bg-black/[0.07]'

  return (
    <section className={`rounded-2xl border p-3.5 space-y-3 shadow-xs ${surfaceClass}`}>
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
        <form onSubmit={handleSubmit} className="flex flex-1 items-center gap-2 min-w-0">
          <div
            className={`flex flex-1 min-w-0 items-center gap-2 rounded-xl border px-3 py-2.5 sm:py-2 ${
              isDarkShell ? 'border-white/10 bg-black/25' : 'border-black/10 bg-[#FAFAFA]'
            }`}
          >
            <Wand2 className="h-4 w-4 shrink-0 text-[#0066FF]" />
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder='Describe a vibe... e.g. "Kyoto tea house"'
              className="w-full min-w-0 bg-transparent text-xs sm:text-sm outline-none placeholder:opacity-50"
            />
          </div>
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0066FF] px-3.5 sm:px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#0052CC] active:scale-[0.98] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Conjure</span>
          </button>
        </form>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2">
          <label
            className={`inline-flex min-w-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs ${chipClass}`}
          >
            <Type className="h-3.5 w-3.5 shrink-0 opacity-70" />
            <select
              value={fontPairing.id}
              onChange={(e) => {
                const next = FONT_PAIRINGS.find((f) => f.id === e.target.value)
                if (next) onFontPairingChange(next)
              }}
              aria-label="Live typography pairing"
              className="w-full min-w-0 truncate bg-transparent font-medium outline-none cursor-pointer"
            >
              {FONT_PAIRINGS.map((fp) => (
                <option key={fp.id} value={fp.id} className="text-black">
                  {fp.name} ({fp.vibe})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onDownloadBrandCard}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${chipClass}`}
          >
            <ImageDown className="h-3.5 w-3.5 shrink-0 text-[#0066FF]" />
            <span>Brand Card PNG</span>
          </button>
        </div>
      </div>

      {/* Horizontal scroll on tiny phones, wrap on tablet+ */}
      <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap no-scrollbar pb-0.5 sm:pb-0">
        <span className="shrink-0 text-[10px] font-mono uppercase tracking-wider opacity-50 pr-1">
          Try:
        </span>
        {QUICK_PROMPTS.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => {
              setPrompt(sample)
              onGenerateFromPrompt(sample)
            }}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${chipClass}`}
          >
            {sample}
          </button>
        ))}
      </div>
    </section>
  )
}
