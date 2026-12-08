import { getRelativeLuminance, hexToHsl, rgbToHex } from './colorMath'

interface Pixel {
  r: number
  g: number
  b: number
}

function colorDistSq(a: Pixel, b: Pixel): number {
  const dr = a.r - b.r
  const dg = a.g - b.g
  const db = a.b - b.b
  return dr * dr + dg * dg + db * db
}

export async function extractPaletteFromImageFile(
  file: File
): Promise<[string, string, string, string, string]> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () =>
      typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Read error'))
    reader.onerror = () => reject(new Error('File read failed'))
    reader.readAsDataURL(file)
  })

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('Invalid image'))
    el.src = dataUrl
  })

  const canvas = document.createElement('canvas')
  const maxDim = 96
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
  canvas.width = Math.max(16, Math.round(img.width * scale))
  canvas.height = Math.max(16, Math.round(img.height * scale))

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const pixels: Pixel[] = []
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 140) continue
    pixels.push({ r: data[i], g: data[i + 1], b: data[i + 2] })
  }

  if (pixels.length < 5) {
    return ['#0B0D14', '#14213D', '#F4F5F7', '#FCA311', '#3B82F6']
  }

  // Lightweight k-means clustering (k = 6) for distinct colors
  const k = 6
  const step = Math.max(1, Math.floor(pixels.length / k))
  let centroids: Pixel[] = Array.from({ length: k }, (_, i) => ({
    ...pixels[Math.min(pixels.length - 1, i * step)],
  }))

  for (let iter = 0; iter < 8; iter++) {
    const sums = Array.from({ length: k }, () => ({ r: 0, g: 0, b: 0, count: 0 }))
    for (const p of pixels) {
      let bestIdx = 0
      let bestDist = Infinity
      for (let c = 0; c < k; c++) {
        const d = colorDistSq(p, centroids[c])
        if (d < bestDist) {
          bestDist = d
          bestIdx = c
        }
      }
      sums[bestIdx].r += p.r
      sums[bestIdx].g += p.g
      sums[bestIdx].b += p.b
      sums[bestIdx].count += 1
    }

    centroids = centroids.map((old, idx) =>
      sums[idx].count > 0
        ? {
            r: sums[idx].r / sums[idx].count,
            g: sums[idx].g / sums[idx].count,
            b: sums[idx].b / sums[idx].count,
          }
        : old
    )
  }

  const hexes = centroids.map((c) => rgbToHex(c.r, c.g, c.b))
  const scored = hexes.map((hex) => ({
    hex,
    lum: getRelativeLuminance(hex),
    sat: hexToHsl(hex).s,
  }))

  // Smart 60-30-10 role mapping: pick highest-contrast pair for canvas/ink, highest-sat for accent
  const byLum = [...scored].sort((a, b) => a.lum - b.lum)
  const darkest = byLum[0]
  const lightest = byLum[byLum.length - 1]
  const isDarkPhoto = scored.reduce((acc, s) => acc + s.lum, 0) / scored.length < 0.35

  const canvasHex = isDarkPhoto ? darkest.hex : lightest.hex
  const inkHex = isDarkPhoto ? lightest.hex : darkest.hex

  const remaining = scored.filter((s) => s.hex !== canvasHex && s.hex !== inkHex)
  const bySat = [...remaining].sort((a, b) => b.sat - a.sat)

  const accentHex = bySat[0]?.hex ?? '#0066FF'
  const secondaryHex = bySat[1]?.hex ?? '#2A9D8F'
  const surfaceHex = bySat[2]?.hex ?? byLum[isDarkPhoto ? 1 : byLum.length - 2]?.hex ?? '#1C1C21'

  return [canvasHex, surfaceHex, inkHex, accentHex, secondaryHex]
}
