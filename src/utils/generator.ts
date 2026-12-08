import type { HarmonyMode, Swatch, SwatchRole } from '../types/palette'
import { hslToHex, normalizeHex } from './colorMath'

export const ROLE_META: Array<{ role: SwatchRole; label: string }> = [
  { role: 'canvas', label: 'Canvas 60%' },
  { role: 'surface', label: 'Surface 30%' },
  { role: 'ink', label: 'Ink / Text' },
  { role: 'accent', label: 'Accent 10%' },
  { role: 'secondary', label: 'Secondary' },
]

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function createSwatchesFromHexes(hexes: string[]): Swatch[] {
  return ROLE_META.map((meta, idx) => ({
    id: `${meta.role}-${idx}`,
    hex: normalizeHex(hexes[idx] ?? '#111111'),
    locked: false,
    role: meta.role,
    label: meta.label,
  }))
}

export function generatePalette(current: Swatch[], mode: HarmonyMode): Swatch[] {
  const baseHue = rand(0, 359)
  let nextHexes: [string, string, string, string, string]

  switch (mode) {
    case 'dark-saas': {
      nextHexes = [
        hslToHex(baseHue, rand(10, 22), rand(6, 9)),
        hslToHex(baseHue, rand(12, 24), rand(12, 16)),
        hslToHex(baseHue, rand(8, 16), rand(93, 97)),
        hslToHex((baseHue + rand(20, 140)) % 360, rand(72, 92), rand(56, 66)),
        hslToHex((baseHue + rand(160, 250)) % 360, rand(60, 82), rand(54, 64)),
      ]
      break
    }
    case 'analogous': {
      nextHexes = [
        hslToHex(baseHue, rand(18, 35), rand(95, 98)),
        hslToHex((baseHue + 12) % 360, rand(20, 38), rand(88, 92)),
        hslToHex(baseHue, rand(20, 36), rand(10, 16)),
        hslToHex((baseHue + 28) % 360, rand(68, 88), rand(46, 56)),
        hslToHex((baseHue + 52) % 360, rand(58, 78), rand(48, 58)),
      ]
      break
    }
    case 'triadic': {
      nextHexes = [
        hslToHex(baseHue, rand(12, 24), rand(95, 98)),
        hslToHex(baseHue, rand(14, 28), rand(89, 93)),
        hslToHex(baseHue, rand(22, 35), rand(11, 16)),
        hslToHex((baseHue + 120) % 360, rand(70, 88), rand(48, 56)),
        hslToHex((baseHue + 240) % 360, rand(62, 82), rand(46, 56)),
      ]
      break
    }
    case 'monochromatic': {
      const sat = rand(18, 45)
      nextHexes = [
        hslToHex(baseHue, Math.max(8, sat - 12), 96),
        hslToHex(baseHue, sat, 89),
        hslToHex(baseHue, Math.min(60, sat + 10), 12),
        hslToHex(baseHue, Math.min(85, sat + 32), 46),
        hslToHex(baseHue, Math.min(75, sat + 20), 62),
      ]
      break
    }
    case 'pastel': {
      nextHexes = [
        hslToHex(baseHue, rand(30, 50), 97),
        hslToHex((baseHue + 24) % 360, rand(36, 58), 91),
        hslToHex(baseHue, rand(20, 34), 16),
        hslToHex((baseHue + 145) % 360, rand(58, 76), 68),
        hslToHex((baseHue + 215) % 360, rand(52, 70), 72),
      ]
      break
    }
    case 'editorial':
    default: {
      const isDark = Math.random() > 0.6
      nextHexes = isDark
        ? [
            hslToHex(baseHue, rand(8, 18), rand(7, 10)),
            hslToHex(baseHue, rand(10, 20), rand(14, 18)),
            hslToHex(baseHue, rand(10, 20), rand(92, 96)),
            hslToHex((baseHue + rand(30, 180)) % 360, rand(65, 85), rand(55, 65)),
            hslToHex((baseHue + rand(180, 300)) % 360, rand(42, 68), rand(50, 60)),
          ]
        : [
            hslToHex(baseHue, rand(18, 40), rand(95, 98)),
            hslToHex(baseHue, rand(16, 36), rand(88, 92)),
            hslToHex(baseHue, rand(14, 28), rand(10, 15)),
            hslToHex((baseHue + rand(120, 220)) % 360, rand(55, 80), rand(44, 54)),
            hslToHex((baseHue + rand(40, 100)) % 360, rand(38, 62), rand(46, 56)),
          ]
      break
    }
  }

  return current.map((swatch, idx) =>
    swatch.locked
      ? swatch
      : {
          ...swatch,
          hex: normalizeHex(nextHexes[idx]),
        }
  )
}
