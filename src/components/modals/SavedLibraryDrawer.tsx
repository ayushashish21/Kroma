import { AnimatePresence, motion } from 'motion/react'
import { Bookmark, Trash2, X } from 'lucide-react'
import type { SavedPalette } from '../../types/palette'

interface SavedLibraryDrawerProps {
  isOpen: boolean
  onClose: () => void
  savedPalettes: SavedPalette[]
  isDarkShell: boolean
  onLoad: (colors: [string, string, string, string, string], name: string) => void
  onDelete: (id: string) => void
}

export function SavedLibraryDrawer({
  isOpen,
  onClose,
  savedPalettes,
  isDarkShell,
  onLoad,
  onDelete,
}: SavedLibraryDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className={`relative z-10 flex h-full w-full max-w-sm flex-col border-l shadow-2xl ${
              isDarkShell
                ? 'border-white/15 bg-[#16161B] text-[#F4F4F6]'
                : 'border-black/10 bg-white text-[#111114]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-current/10 px-5 py-4">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-[#0066FF]" />
                <h2 className="text-sm font-bold">Saved Library ({savedPalettes.length})</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-lg opacity-70 hover:bg-current/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {savedPalettes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-current/20 p-6 text-center space-y-1.5">
                  <div className="text-sm font-semibold">No saved palettes yet</div>
                  <p className="text-xs opacity-60">
                    Click the Save button in the Control Bar to bookmark your favorite color systems locally.
                  </p>
                </div>
              ) : (
                savedPalettes.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-current/10 p-3 space-y-2.5 hover:border-current/25 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onLoad(item.colors, item.name)
                        onClose()
                      }}
                      className="flex h-12 w-full overflow-hidden rounded-xl ring-1 ring-black/10 cursor-pointer"
                    >
                      {item.colors.map((hex, i) => (
                        <span
                          key={i}
                          className="h-full flex-1"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </button>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onLoad(item.colors, item.name)
                          onClose()
                        }}
                        className="truncate text-xs font-semibold hover:underline cursor-pointer"
                      >
                        {item.name}
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        title="Remove saved palette"
                        className="grid h-7 w-7 place-items-center rounded-lg opacity-60 hover:bg-red-500/15 hover:text-red-500 hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
