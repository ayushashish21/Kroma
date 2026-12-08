import { Bookmark, Command, Download, Moon, Sun } from 'lucide-react'
import type { Swatch } from '../../types/palette'

interface NavbarProps {
  swatches: Swatch[]
  savedCount: number
  isDarkShell: boolean
  onToggleShell: () => void
  onOpenLibrary: () => void
  onOpenCommand: () => void
  onOpenExport: () => void
}

export function Navbar({
  swatches,
  savedCount,
  isDarkShell,
  onToggleShell,
  onOpenLibrary,
  onOpenCommand,
  onOpenExport,
}: NavbarProps) {
  const btnClass = isDarkShell
    ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.09]'
    : 'border-black/10 bg-white hover:bg-black/[0.04]'

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        isDarkShell
          ? 'border-white/10 bg-[#111114]/80 text-[#F4F4F6]'
          : 'border-black/10 bg-[#FAFAFA]/80 text-[#0E0E11]'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-16">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 overflow-hidden rounded-lg ring-1 ring-current/15">
            {swatches.slice(0, 4).map((s) => (
              <span
                key={s.id}
                className="h-full flex-1 transition-colors duration-300"
                style={{ backgroundColor: s.hex }}
              />
            ))}
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold tracking-tight">Kroma</span>
            <span className="hidden sm:inline-block rounded-full border border-current/15 px-2 py-0.5 font-mono text-[10px] opacity-70">
              v4.0 Studio
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLibrary}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition-colors cursor-pointer ${btnClass}`}
          >
            <Bookmark className="h-3.5 w-3.5 opacity-75" />
            <span className="hidden sm:inline">Library</span>
            <span className="rounded-full bg-[#0066FF]/15 px-1.5 py-0.2 font-mono text-[10px] font-bold text-[#0066FF]">
              {savedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition-colors cursor-pointer ${btnClass}`}
          >
            <Command className="h-3.5 w-3.5 opacity-70" />
            <span className="hidden md:inline opacity-75">Quick Actions</span>
            <kbd className="rounded bg-current/10 px-1.5 py-0.5 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleShell}
            title={isDarkShell ? 'Switch to Light Workspace' : 'Switch to Dark Workspace'}
            className={`grid h-8 w-8 place-items-center rounded-xl border transition-colors cursor-pointer ${btnClass}`}
          >
            {isDarkShell ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#0066FF] px-3.5 py-1.5 text-xs font-semibold text-white transition-all hover:bg-[#0052CC] active:scale-[0.98] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>
    </header>
  )
}
