import { ClipboardPaste, Download, Shuffle, Undo2 } from 'lucide-react'

interface MobileActionBarProps {
  isDarkShell: boolean
  canUndo: boolean
  onRegenerate: () => void
  onUndo: () => void
  onOpenImport: () => void
  onOpenExport: () => void
}

export function MobileActionBar({
  isDarkShell,
  canUndo,
  onRegenerate,
  onUndo,
  onOpenImport,
  onOpenExport,
}: MobileActionBarProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 sm:hidden px-3 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div
        className={`pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-2 rounded-2xl border p-2 shadow-2xl backdrop-blur-xl ${
          isDarkShell
            ? 'border-white/15 bg-[#16161B]/90 text-[#F4F4F6]'
            : 'border-black/10 bg-white/90 text-[#0E0E11]'
        }`}
      >
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-current/15 disabled:opacity-30 active:scale-95 cursor-pointer"
        >
          <Undo2 className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onRegenerate}
          className={`flex flex-1 items-center justify-center gap-2 h-10 rounded-xl text-xs font-bold active:scale-[0.98] cursor-pointer ${
            isDarkShell ? 'bg-white text-black' : 'bg-black text-white'
          }`}
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>Generate</span>
        </button>

        <button
          type="button"
          onClick={onOpenImport}
          aria-label="Import palette"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-current/15 active:scale-95 cursor-pointer"
        >
          <ClipboardPaste className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          aria-label="Export tokens"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0066FF] text-white active:scale-95 cursor-pointer"
        >
          <Download className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
