import {
  BookmarkPlus,
  ClipboardPaste,
  Download,
  Eye,
  Image as ImageIcon,
  Redo2,
  Share2,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Undo2,
} from 'lucide-react'
import type { HarmonyMode, VisionFilter } from '../../types/palette'

interface ControlBarProps {
  harmonyMode: HarmonyMode
  onHarmonyChange: (mode: HarmonyMode) => void
  visionFilter: VisionFilter
  onVisionChange: (filter: VisionFilter) => void
  onRegenerate: () => void
  onUndo: () => void
  onRedo: () => void
  canUndo: boolean
  canRedo: boolean
  isAdjustOpen: boolean
  onToggleAdjust: () => void
  onOpenImageExtractor: () => void
  onOpenImportModal: () => void
  onSavePalette: () => void
  onShareUrl: () => void
  onOpenExport: () => void
  activePresetName: string
  isDarkShell: boolean
}

const HARMONY_OPTIONS: Array<{ value: HarmonyMode; label: string }> = [
  { value: 'editorial', label: 'Editorial' },
  { value: 'dark-saas', label: 'Dark SaaS' },
  { value: 'analogous', label: 'Analogous' },
  { value: 'triadic', label: 'Triadic' },
  { value: 'monochromatic', label: 'Monochrome' },
  { value: 'pastel', label: 'Pastel' },
]

const VISION_OPTIONS: Array<{ value: VisionFilter; label: string }> = [
  { value: 'none', label: 'Normal Vision' },
  { value: 'protanopia', label: 'Protanopia' },
  { value: 'deuteranopia', label: 'Deuteranopia' },
  { value: 'tritanopia', label: 'Tritanopia' },
  { value: 'achromatopsia', label: 'Achromatopsia' },
]

export function ControlBar({
  harmonyMode,
  onHarmonyChange,
  visionFilter,
  onVisionChange,
  onRegenerate,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  isAdjustOpen,
  onToggleAdjust,
  onOpenImageExtractor,
  onOpenImportModal,
  onSavePalette,
  onShareUrl,
  onOpenExport,
  activePresetName,
  isDarkShell,
}: ControlBarProps) {
  const surfaceClass = isDarkShell
    ? 'border-white/10 bg-[#18181D]'
    : 'border-black/10 bg-white'

  const pillClass = isDarkShell
    ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.09]'
    : 'border-black/10 bg-black/[0.03] hover:bg-black/[0.07]'

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border p-3 shadow-xs ${surfaceClass}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRegenerate}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-transform active:scale-[0.98] cursor-pointer ${
            isDarkShell
              ? 'bg-white text-black hover:bg-white/90'
              : 'bg-black text-white hover:bg-black/85'
          }`}
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>Generate</span>
          <kbd className="hidden sm:inline-block rounded bg-current/15 px-1.5 py-0.5 font-mono text-[10px]">
            Space
          </kbd>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (⌘Z)"
            className={`grid h-9 w-9 place-items-center rounded-xl border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${pillClass}`}
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (⇧⌘Z)"
            className={`grid h-9 w-9 place-items-center rounded-xl border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${pillClass}`}
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <span className="hidden 2xl:inline-block pl-1 text-xs font-mono opacity-60">
          {activePresetName}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <label className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs ${pillClass}`}>
          <Sparkles className="h-3.5 w-3.5 opacity-70" />
          <select
            value={harmonyMode}
            onChange={(e) => onHarmonyChange(e.target.value as HarmonyMode)}
            aria-label="Harmony mode"
            className="bg-transparent font-medium outline-none cursor-pointer"
          >
            {HARMONY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="text-black">
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs ${pillClass}`}>
          <Eye className="h-3.5 w-3.5 opacity-70" />
          <select
            value={visionFilter}
            onChange={(e) => onVisionChange(e.target.value as VisionFilter)}
            aria-label="Color blindness simulator"
            className="bg-transparent font-medium outline-none cursor-pointer"
          >
            {VISION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="text-black">
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={onOpenImportModal}
          title="Paste Coolors URL, CSS, or HEX codes"
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${pillClass}`}
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Import</span>
        </button>

        <button
          type="button"
          onClick={onOpenImageExtractor}
          title="Extract palette from photo"
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${pillClass}`}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Image</span>
        </button>

        <button
          type="button"
          onClick={onToggleAdjust}
          title="Tune Hue, Saturation, Lightness"
          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
            isAdjustOpen
              ? 'border-[#0066FF] bg-[#0066FF]/15 text-[#0066FF]'
              : pillClass
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Tune</span>
        </button>

        <button
          type="button"
          onClick={onSavePalette}
          title="Save palette to library"
          className={`grid h-9 w-9 place-items-center rounded-xl border transition-colors cursor-pointer ${pillClass}`}
        >
          <BookmarkPlus className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onShareUrl}
          title="Copy shareable palette URL"
          className={`grid h-9 w-9 place-items-center rounded-xl border transition-colors cursor-pointer ${pillClass}`}
        >
          <Share2 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066FF] px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-[#0052CC] active:scale-[0.98] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>
      </div>
    </div>
  )
}
