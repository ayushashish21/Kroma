import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'

interface ToastProps {
  message: string | null
}

export function Toast({ message }: ToastProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.18 }}
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2"
        >
          <div className="flex items-center gap-2 rounded-full bg-[#111114] px-4 py-2 text-xs font-medium text-white shadow-xl ring-1 ring-white/15">
            <span className="grid h-4 w-4 place-items-center rounded-full bg-emerald-500 text-black">
              <Check className="h-2.5 w-2.5 stroke-[3]" />
            </span>
            <span className="font-mono">{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
