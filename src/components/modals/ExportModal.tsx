import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Copy, Download, X } from 'lucide-react'
import type { ExportFormat, Swatch } from '../../types/palette'
import { formatExport } from '../../utils/exporters'

interface ExportModalProps {
  isOpen: boolean
  onClose: () => void
  swatches: Swatch[]
  isDarkShell: boolean
  onCopy: (text: string, label?: string) => void
}

const TABS: Array<{ id: ExportFormat; label: string; ext: string }> = [
  { id: 'tailwind-oklch', label: 'Tailwind v4 (OKLCH)', ext: 'css' },
  { id: 'shadcn', label: 'shadcn/ui (Light+Dark)', ext: 'css' },
  { id: 'figma-dtcg', label: 'Figma Tokens (DTCG)', ext: 'json' },
  { id: 'tailwind-v4', label: 'Tailwind v4 (HEX)', ext: 'css' },
  { id: 'css', label: 'CSS Variables', ext: 'css' },
  { id: 'json', label: 'Raw JSON', ext: 'json' },
]

export function ExportModal({
  isOpen,
  onClose,
  swatches,
  isDarkShell,
  onCopy,
}: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('tailwind-oklch')
  const [copiedLocal, setCopiedLocal] = useState(false)

  const code = formatExport(swatches, format)
  const activeTab = TABS.find((t) => t.id === format) ?? TABS[0]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const handleCopy = () => {
    onCopy(code, `Copied ${activeTab.label}`)
    setCopiedLocal(true)
    window.setTimeout(() => setCopiedLocal(false), 1500)
  }

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `kroma-${activeTab.id}.${activeTab.ext}`
    link.click()
    URL.revokeObjectURL(url)
  }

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
            className={`relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl ${
              isDarkShell
                ? 'border-white/15 bg-[#16161B] text-[#F4F4F6]'
                : 'border-black/10 bg-white text-[#111114]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-current/10 px-5 py-4">
              <div>
                <h2 className="text-base font-bold">Export Production Tokens</h2>
                <p className="text-xs opacity-60">
                  Tailwind v4 OKLCH, shadcn/ui Light+Dark globals, Figma DTCG &amp; CSS
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-lg opacity-70 hover:bg-current/10 hover:opacity-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-current/10 px-5 py-3">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFormat(tab.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    format === tab.id
                      ? 'bg-[#0066FF] text-white'
                      : 'bg-current/5 hover:bg-current/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-5">
              <pre className="max-h-80 overflow-auto rounded-xl bg-[#0D0E12] p-4 font-mono text-xs leading-relaxed text-[#E5E7EB]">
                <code>{code}</code>
              </pre>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-current/10 px-5 py-3.5">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3.5 py-2 text-xs font-semibold hover:bg-current/10 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download .{activeTab.ext}</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0052CC] cursor-pointer"
              >
                {copiedLocal ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
