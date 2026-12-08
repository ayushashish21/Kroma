export type SwatchRole = 'canvas' | 'surface' | 'ink' | 'accent' | 'secondary'

export interface Swatch {
  id: string
  hex: string
  locked: boolean
  role: SwatchRole
  label: string
}

export type HarmonyMode =
  | 'editorial'
  | 'dark-saas'
  | 'analogous'
  | 'triadic'
  | 'monochromatic'
  | 'pastel'

export type VisionFilter =
  | 'none'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia'

export type ExportFormat =
  | 'tailwind-oklch'
  | 'tailwind-v4'
  | 'shadcn'
  | 'figma-dtcg'
  | 'css'
  | 'json'

export interface PresetPalette {
  id: string
  name: string
  tag: string
  colors: [string, string, string, string, string]
}

export interface SavedPalette {
  id: string
  name: string
  createdAt: number
  colors: [string, string, string, string, string]
}

export interface ShadeStep {
  stop: number
  hex: string
}
