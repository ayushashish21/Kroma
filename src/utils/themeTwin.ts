import type { Swatch } from '../types/palette'
import { getRelativeLuminance, hexToHsl, hslToHex, normalizeHex } from './colorMath'

export function isPaletteDark(swatches: Swatch[]): boolean {
  const canvas = swatches[0]?.hex ?? '#0B0D14'
  return getRelativeLuminance(canvas) < 0.35
}

/**
 * Generates the mathematically balanced Light or Dark twin of a 60-30-10 palette
 * while preserving hue identity and enforcing readable contrast.
 */
export function deriveThemeTwin(swatches: Swatch[]): Swatch[] {
  const currentlyDark = isPaletteDark(swatches)

  return swatches.map((swatch) => {
    const { h, s, l } = hexToHsl(swatch.hex)
    let nextHex = swatch.hex

    switch (swatch.role) {
      case 'canvas': {
        nextHex = currentlyDark
          ? hslToHex(h, Math.min(26, Math.max(8, s)), 97)
          : hslToHex(h, Math.min(22, Math.max(8, s)), 7)
        break
      }
      case 'surface': {
        nextHex = currentlyDark
          ? hslToHex(h, Math.min(28, Math.max(10, s)), 91)
          : hslToHex(h, Math.min(24, Math.max(10, s)), 13)
        break
      }
      case 'ink': {
        nextHex = currentlyDark
          ? hslToHex(h, Math.min(24, Math.max(10, s)), 11)
          : hslToHex(h, Math.min(16, Math.max(6, s)), 95)
        break
      }
      case 'accent': {
        const targetL = currentlyDark
          ? Math.max(40, Math.min(52, l - 12))
          : Math.max(56, Math.min(68, l + 12))
        nextHex = hslToHex(h, Math.min(95, Math.max(45, s)), targetL)
        break
      }
      case 'secondary': {
        const targetL = currentlyDark
          ? Math.max(42, Math.min(54, l - 10))
          : Math.max(54, Math.min(66, l + 10))
        nextHex = hslToHex(h, Math.min(90, Math.max(38, s)), targetL)
        break
      }
    }

    return {
      ...swatch,
      hex: normalizeHex(nextHex),
    }
  })
}
