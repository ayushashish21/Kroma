import type { Swatch } from '../types/palette'
import { hexToHsl, hslToHex, normalizeHex } from './colorMath'

export function shiftPaletteHsl(
  swatches: Swatch[],
  hueDelta: number,
  satDelta: number,
  lightDelta: number
): Swatch[] {
  return swatches.map((swatch) => {
    if (swatch.locked) return swatch
    const { h, s, l } = hexToHsl(swatch.hex)
    const nextHex = hslToHex(
      h + hueDelta,
      Math.max(0, Math.min(100, s + satDelta)),
      Math.max(4, Math.min(98, l + lightDelta))
    )
    return { ...swatch, hex: normalizeHex(nextHex) }
  })
}

export function encodePaletteToParam(swatches: Swatch[]): string {
  return swatches.map((s) => s.hex.replace('#', '')).join('-')
}

export function decodePaletteFromUrl(): string[] | null {
  try {
    const params = new URLSearchParams(window.location.search)
    const raw = params.get('p')
    if (!raw) return null
    const parts = raw.split('-').filter((c) => /^[0-9a-fA-F]{6}$/.test(c))
    if (parts.length !== 5) return null
    return parts.map((c) => `#${c.toUpperCase()}`)
  } catch {
    return null
  }
}
