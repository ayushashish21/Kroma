import { useCallback, useEffect, useRef, useState } from 'react'

export function useClipboard() {
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    setToastMessage(message)
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => {
      setToastMessage(null)
    }, 2000)
  }, [])

  const copy = useCallback(
    async (text: string, customLabel?: string) => {
      try {
        await navigator.clipboard.writeText(text)
        showToast(customLabel ?? `Copied ${text}`)
      } catch {
        showToast('Clipboard unavailable')
      }
    },
    [showToast]
  )

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  return { copy, toastMessage, showToast }
}
