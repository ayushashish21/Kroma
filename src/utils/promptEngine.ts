import { hslToHex } from './colorMath'

interface PromptResult {
  colors: [string, string, string, string, string]
  title: string
}

interface VibeRule {
  keywords: string[]
  title: string
  hueRange: [number, number]
  accentShift: number
  secondaryShift: number
  dark: boolean
  sat: number
}

const VIBE_RULES: VibeRule[] = [
  {
    keywords: ['kyoto', 'tea', 'matcha', 'zen', 'japan', 'bamboo', 'forest', 'nature'],
    title: 'Kyoto Tea House',
    hueRange: [95, 145],
    accentShift: 28,
    secondaryShift: -35,
    dark: false,
    sat: 34,
  },
  {
    keywords: ['fintech', 'bank', 'saas', 'linear', 'ai', 'startup', 'dashboard', 'tech'],
    title: 'Fintech Dark Mode',
    hueRange: [215, 250],
    accentShift: 18,
    secondaryShift: 135,
    dark: true,
    sat: 78,
  },
  {
    keywords: ['cyber', 'neon', 'synth', 'vapor', 'gaming', 'matrix', 'hacker', 'future'],
    title: 'Cyberpunk Synth',
    hueRange: [265, 310],
    accentShift: 155,
    secondaryShift: -120,
    dark: true,
    sat: 90,
  },
  {
    keywords: ['luxury', 'gold', 'fashion', 'watch', 'hotel', 'premium', 'royal', 'noir'],
    title: 'Obsidian & Gold',
    hueRange: [35, 50],
    accentShift: 5,
    secondaryShift: 185,
    dark: true,
    sat: 76,
  },
  {
    keywords: ['swiss', 'editorial', 'magazine', 'architecture', 'minimal', 'bauhaus', 'clean'],
    title: 'Swiss Editorial',
    hueRange: [0, 18],
    accentShift: 4,
    secondaryShift: 205,
    dark: false,
    sat: 72,
  },
  {
    keywords: ['coffee', 'bakery', 'warm', 'clay', 'terracotta', 'autumn', 'desert', 'cafe'],
    title: 'Warm Terracotta',
    hueRange: [15, 36],
    accentShift: -8,
    secondaryShift: 150,
    dark: false,
    sat: 58,
  },
  {
    keywords: ['ocean', 'beach', 'coastal', 'water', 'nordic', 'ice', 'winter', 'medical', 'health'],
    title: 'Nordic Coastal',
    hueRange: [185, 215],
    accentShift: -20,
    secondaryShift: 165,
    dark: false,
    sat: 64,
  },
  {
    keywords: ['pastel', 'candy', 'playful', 'kids', 'spring', 'floral', 'peach', 'pink'],
    title: 'Soft Pastel Studio',
    hueRange: [320, 355],
    accentShift: 140,
    secondaryShift: 210,
    dark: false,
    sat: 62,
  },
]

export const QUICK_PROMPTS = [
  'Kyoto tea house',
  'Fintech dark mode',
  'Swiss editorial',
  'Obsidian luxury gold',
  'Cyberpunk neon',
  'Warm terracotta cafe',
]

function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

export function generatePaletteFromPrompt(prompt: string): PromptResult {
  const clean = prompt.trim()
  const lower = clean.toLowerCase()
  const jitter = Math.floor(Math.random() * 16) - 8

  const explicitDark = /\b(dark|night|midnight|noir|obsidian|black|cyber|neon)\b/.test(lower)
  const explicitLight = /\b(light|white|paper|minimal|pastel|cream|clean|day)\b/.test(lower)

  const matched = VIBE_RULES.find((rule) =>
    rule.keywords.some((kw) => lower.includes(kw))
  )

  if (matched) {
    const isDark = explicitLight ? false : explicitDark ? true : matched.dark
    const baseHue =
      matched.hueRange[0] +
      Math.floor(Math.random() * (matched.hueRange[1] - matched.hueRange[0] + 1))
    const accentHue = (baseHue + matched.accentShift + jitter + 360) % 360
    const secondaryHue = (baseHue + matched.secondaryShift + jitter + 360) % 360

    const colors: [string, string, string, string, string] = isDark
      ? [
          hslToHex(baseHue, 16, 7),
          hslToHex(baseHue, 18, 13),
          hslToHex(baseHue, 10, 95),
          hslToHex(accentHue, matched.sat, 58),
          hslToHex(secondaryHue, Math.max(40, matched.sat - 12), 56),
        ]
      : [
          hslToHex(baseHue, 24, 97),
          hslToHex(baseHue, 22, 91),
          hslToHex(baseHue, 20, 12),
          hslToHex(accentHue, matched.sat, 46),
          hslToHex(secondaryHue, Math.max(35, matched.sat - 14), 48),
        ]

    return {
      colors,
      title: clean.length > 2 ? `Vibe: ${clean}` : matched.title,
    }
  }

  // Deterministic + lively fallback for any custom prompt
  const seed = hashString(lower || String(Date.now()))
  const baseHue = (seed + Math.floor(Math.random() * 24)) % 360
  const isDark = explicitDark || (!explicitLight && seed % 2 === 0)

  const colors: [string, string, string, string, string] = isDark
    ? [
        hslToHex(baseHue, 14, 7),
        hslToHex(baseHue, 18, 13),
        hslToHex(baseHue, 10, 95),
        hslToHex((baseHue + 135) % 360, 78, 60),
        hslToHex((baseHue + 225) % 360, 64, 56),
      ]
    : [
        hslToHex(baseHue, 22, 97),
        hslToHex(baseHue, 20, 91),
        hslToHex(baseHue, 22, 12),
        hslToHex((baseHue + 150) % 360, 70, 48),
        hslToHex((baseHue + 210) % 360, 56, 50),
      ]

  return {
    colors,
    title: clean ? `Vibe: ${clean}` : 'Generated Vibe',
  }
}
