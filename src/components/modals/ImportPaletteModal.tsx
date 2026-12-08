import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ClipboardPaste, Pipette, Sparkles, X } from 'lucide-react'
import { parsePaletteFromText } from '../../utils/paletteParser'

interface ImportPaletteModalProps {
  isOpen: boolean
  onClose: () => void
  isDarkShell: boolean
  onImport: (colors: [string, string, string, string, string], label: string) => void
  onPickScreenColor: () => void
  hasEyeDropper: boolean
}

export function ImportPaletteModal({
  isOpen,
  onClose,
  isDarkShell,
  onImport,
  onPickScreenColor,
  hasEyeDropper,
}: ImportPaletteModalProps) {
  const [input, setInput] = useState('')
  const parsed = parsePaletteFromText(input)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className={`relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl ${
              isDarkShell
                ? 'border-white/15 bg-[#16161B] text-[#F4F4F6]'
                : 'border-black/10 bg-white text-[#111114]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-current/10 px-5 py-4">
              <div className="flex items-center gap-2">
                <ClipboardPaste className="h-4 w-4 text-[#0066FF]" />
                <div>
                  <h2 className="text-base font-bold">Reverse-Import Colors</h2>
                  <p className="text-xs opacity-60">
                    Paste any Coolors URL, CSS variables, Tailwind config, or HEX/RGB list
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-lg opacity-70 hover:bg-current/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <textarea
                rows={4}
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Paste anything here:\n• https://coolors.co/0b0d14-14213d-f4f5f7-fca311-3b82f6\n• --bg: #131316; --surface: #1C1C21; --text: #F4F4F6; --accent: #818CF8;\n• #FEFAE0 #FAEDCD #2B2A27 #D4A373 #606C38`}
                className={`w-full rounded-xl border p-3 font-mono text-xs leading-relaxed outline-none ${
                  isDarkShell
                    ? 'border-white/15 bg-black/30 focus:border-[#0066FF]'
                    : 'border-black/15 bg-[#FAFAFA] focus:border-[#0066FF]'
                }`}
              />

              {parsed ? (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider opacity-60">
                    Detected 60–30–10 Mapping
                  </div>
                  <div className="flex h-14 overflow-hidden rounded-xl border border-current/10">
                    {parsed.map((hex, i) => (
                      <div
                        key={i}
                        style={{ backgroundColor: hex }}
                        className="flex-1 grid place-items-end p-1.5"
                      >
                        <span className="rounded bg-black/55 px-1.5 py-0.5 font-mono text-[9px] text-white">
                          {hex}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs opacity-55">
                  Waiting for valid HEX, RGB, or Coolors URL tokens...
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-current/10 px-5 py-3.5">
              {hasEyeDropper ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onPickScreenColor()
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-2 text-xs font-semibold hover:bg-current/10 cursor-pointer"
                >
                  <Pipette className="h-3.5 w-3.5 text-[#0066FF]" />
                  <span>Screen Eyedropper</span>
                </button>
              ) : (
                <span className="text-[11px] opacity-50">
                  Supports #HEX, rgb(), CSS &amp; Coolors links
                </span>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-current/15 px-3.5 py-2 text-xs font-semibold hover:bg-current/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!parsed}
                  onClick={() => {
                    if (!parsed) return
                    onImport(parsed, 'Imported Palette')
                    setInput('')
                    onClose()
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0052CC] disabled:opacity-40 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Load into Studio</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
