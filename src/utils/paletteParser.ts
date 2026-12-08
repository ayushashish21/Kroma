import { getRelativeLuminance, hexToHsl, normalizeHex, rgbToHex } from './colorMath'

/**
 * Extracts HEX or RGB colors from any pasted Coolors URL, CSS variables,
 * Tailwind config, JSON snippet, or plain text, and maps them into 60-30-10 roles.
 */
export function parsePaletteFromText(
  raw: string
): [string, string, string, string, string] | null {
  const found: string[] = []

  // 1. Match Coolors URL path segments (e.g. coolors.co/0b0d14-14213d-fca311-e5e5e5-3b82f6)
  const coolorsMatch = raw.match(/coolors\.co\/(?:palette\/)?([0-9a-fA-F]{6}(?:-[0-9a-fA-F]{6}){1,9})/)
  if (coolorsMatch?.[1]) {
    for (const part of coolorsMatch[1].split('-')) {
      found.push(normalizeHex(part))
    }
  }

  // 2. Match #RRGGBB and #RGB hex tokens
  const hexMatches = raw.match(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g) ?? []
  for (const h of hexMatches) {
    found.push(normalizeHex(h))
  }

  // 3. Match rgb(r, g, b) tokens
  const rgbRegex = /rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/gi
  let rgbMatch: RegExpExecArray | null
  while ((rgbMatch = rgbRegex.exec(raw)) !== null) {
    found.push(rgbToHex(Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])))
  }

  const unique = Array.from(new Set(found))
  if (unique.length === 0) return null

  // If user pasted exact 5 ordered colors (like a Coolors URL), preserve exact order
  if (coolorsMatch && unique.length >= 5) {
    return [unique[0], unique[1], unique[2], unique[3], unique[4]]
  }

  // Pad if fewer than 5 colors provided
  while (unique.length < 5) {
    const base = unique[unique.length - 1]
    unique.push(base === '#0E0E11' ? '#F4F5F7' : '#0E0E11')
  }

  const pool = unique.slice(0, 8).map((hex) => ({
    hex,
    lum: getRelativeLuminance(hex),
    sat: hexToHsl(hex).s,
  }))

  const byLum = [...pool].sort((a, b) => a.lum - b.lum)
  const darkest = byLum[0]
  const lightest = byLum[byLum.length - 1]
  const avgLum = pool.reduce((sum, item) => sum + item.lum, 0) / pool.length
  const darkTheme = avgLum < 0.36

  const canvas = darkTheme ? darkest.hex : lightest.hex
  const ink = darkTheme ? lightest.hex : darkest.hex

  const rest = pool.filter((item) => item.hex !== canvas && item.hex !== ink)
  const bySat = [...rest].sort((a, b) => b.sat - a.sat)

  const accent = bySat[0]?.hex ?? unique[0]
  const secondary = bySat[1]?.hex ?? unique[1]
  const surface =
    bySat[2]?.hex ??
    byLum[darkTheme ? 1 : Math.max(0, byLum.length - 2)]?.hex ??
    unique[2]

  return [canvas, surface, ink, accent, secondary]
}
