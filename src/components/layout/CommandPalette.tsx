import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Bookmark,
  ClipboardPaste,
  Download,
  Eye,
  Image as ImageIcon,
  Moon,
  Search,
  Share2,
  Shuffle,
  Sun,
  X,
} from 'lucide-react'
import { PRESET_PALETTES } from '../../data/presets'
import type { PresetPalette, VisionFilter } from '../../types/palette'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  isDarkShell: boolean
  onToggleShell: () => void
  onRegenerate: () => void
  onSelectPreset: (preset: PresetPalette) => void
  onVisionChange: (filter: VisionFilter) => void
  onOpenImportModal: () => void
  onOpenImageExtractor: () => void
  onOpenLibrary: () => void
  onShareUrl: () => void
  onOpenExport: () => void
}

export function CommandPalette({
  isOpen,
  onClose,
  isDarkShell,
  onToggleShell,
  onRegenerate,
  onSelectPreset,
  onVisionChange,
  onOpenImportModal,
  onOpenImageExtractor,
  onOpenLibrary,
  onShareUrl,
  onOpenExport,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!isOpen) setQuery('')
  }, [isOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const filteredPresets = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return PRESET_PALETTES
    return PRESET_PALETTES.filter(
      (p) => p.name.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q)
    )
  }, [query])

  const visionItems: Array<{ label: string; value: VisionFilter }> = [
    { label: 'Normal Vision', value: 'none' },
    { label: 'Protanopia Simulation', value: 'protanopia' },
    { label: 'Deuteranopia Simulation', value: 'deuteranopia' },
    { label: 'Tritanopia Simulation', value: 'tritanopia' },
    { label: 'Achromatopsia (Grayscale)', value: 'achromatopsia' },
  ]

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className={`relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border shadow-2xl ${
              isDarkShell
                ? 'border-white/15 bg-[#16161B] text-[#F4F4F6]'
                : 'border-black/10 bg-white text-[#111114]'
            }`}
          >
            <div className="flex items-center gap-2.5 border-b border-current/10 px-4 py-3">
              <Search className="h-4 w-4 opacity-50" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search presets, studio tools, or vision filters..."
                className="w-full bg-transparent text-sm outline-none placeholder:opacity-45"
              />
              <button
                type="button"
                onClick={onClose}
                className="grid h-6 w-6 place-items-center rounded-md opacity-60 hover:bg-current/10 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-[62vh] overflow-y-auto p-2 space-y-3">
              <div>
                <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider opacity-50">
                  Studio Actions
                </div>
                <div className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      onRegenerate()
                      onClose()
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-current/10 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Shuffle className="h-3.5 w-3.5 opacity-70" />
                      Generate New Harmony
                    </span>
                    <kbd className="rounded bg-current/10 px-1.5 py-0.5 font-mono text-[10px]">
                      Space
                    </kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenImportModal()
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-current/10 cursor-pointer"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5 opacity-70" />
                    Reverse-Import Coolors URL / CSS / HEX
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenImageExtractor()
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-current/10 cursor-pointer"
                  >
                    <ImageIcon className="h-3.5 w-3.5 opacity-70" />
                    Extract Palette from Image
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenLibrary()
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-current/10 cursor-pointer"
                  >
                    <Bookmark className="h-3.5 w-3.5 opacity-70" />
                    Open Saved Library
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onShareUrl()
                      onClose()
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-current/10 cursor-pointer"
                  >
                    <Share2 className="h-3.5 w-3.5 opacity-70" />
                    Copy Shareable Palette URL
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onToggleShell()
                      onClose()
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-current/10 cursor-pointer"
                  >
                    {isDarkShell ? (
                      <Sun className="h-3.5 w-3.5 opacity-70" />
                    ) : (
                      <Moon className="h-3.5 w-3.5 opacity-70" />
                    )}
                    Toggle {isDarkShell ? 'Light' : 'Dark'} Workspace Shell
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOpenExport()
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-current/10 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 opacity-70" />
                    Export Tailwind v4 / shadcn/ui / Figma Tokens
                  </button>
                </div>
              </div>

              <div>
                <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider opacity-50">
                  Portfolio Presets ({filteredPresets.length})
                </div>
                <div className="space-y-0.5">
                  {filteredPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onSelectPreset(preset)
                        onClose()
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-current/10 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-4 w-14 overflow-hidden rounded ring-1 ring-black/10">
                          {preset.colors.map((hex, i) => (
                            <span
                              key={i}
                              className="h-full flex-1"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                        <span className="font-medium">{preset.name}</span>
                      </div>
                      <span className="font-mono text-[10px] opacity-55">
                        {preset.tag}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider opacity-50">
                  Color-Blindness Simulation
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {visionItems.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => {
                        onVisionChange(item.value)
                        onClose()
                      }}
                      className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs hover:bg-current/10 cursor-pointer text-left"
                    >
                      <Eye className="h-3.5 w-3.5 opacity-60 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
