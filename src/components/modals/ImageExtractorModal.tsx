import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Image as ImageIcon, Sparkles, Upload, X } from 'lucide-react'
import { extractPaletteFromImageFile } from '../../utils/imageExtractor'

interface ImageExtractorModalProps {
  isOpen: boolean
  onClose: () => void
  isDarkShell: boolean
  onApplyPalette: (hexes: [string, string, string, string, string], label: string) => void
}

export function ImageExtractorModal({
  isOpen,
  onClose,
  isDarkShell,
  onApplyPalette,
}: ImageExtractorModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [extracted, setExtracted] = useState<[string, string, string, string, string] | null>(null)
  const [fileName, setFileName] = useState<string>('Image Palette')
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload a PNG, JPG, or WebP image.')
      return
    }
    setError(null)
    setFileName(file.name.replace(/\.[^.]+$/, ''))
    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)
    try {
      const colors = await extractPaletteFromImageFile(file)
      setExtracted(colors)
    } catch {
      setError('Could not extract colors from this image.')
    }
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
            className={`relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl ${
              isDarkShell
                ? 'border-white/15 bg-[#16161B] text-[#F4F4F6]'
                : 'border-black/10 bg-white text-[#111114]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-current/10 px-5 py-4">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-[#0066FF]" />
                <div>
                  <h2 className="text-base font-bold">Image-to-Palette Extractor</h2>
                  <p className="text-xs opacity-60">
                    Drop any photo or UI screenshot to extract a 60–30–10 system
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
              <label
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                  const file = e.dataTransfer.files?.[0]
                  if (file) void processFile(file)
                }}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#0066FF] bg-[#0066FF]/10'
                    : 'border-current/20 hover:border-current/40'
                }`}
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Uploaded preview"
                    className="max-h-52 rounded-xl object-contain shadow-md"
                  />
                ) : (
                  <div className="space-y-2 py-6">
                    <Upload className="mx-auto h-7 w-7 opacity-60" />
                    <div className="text-sm font-semibold">
                      Drop an image here or click to browse
                    </div>
                    <div className="text-xs opacity-55">
                      Runs 100% locally in your browser (PNG, JPG, WebP)
                    </div>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) void processFile(file)
                  }}
                  className="sr-only"
                />
              </label>

              {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

              {extracted && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider opacity-60">
                    Extracted 60–30–10 Swatches
                  </div>
                  <div className="flex h-14 overflow-hidden rounded-xl border border-current/10">
                    {extracted.map((hex, i) => (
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
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-current/10 px-5 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-current/15 px-3.5 py-2 text-xs font-semibold hover:bg-current/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!extracted}
                onClick={() => {
                  if (!extracted) return
                  onApplyPalette(extracted, `From: ${fileName}`)
                  onClose()
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0052CC] disabled:opacity-40 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Apply to Studio</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
