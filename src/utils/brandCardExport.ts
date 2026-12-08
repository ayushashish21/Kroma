import type { FontPairing } from '../data/fontPairings'
import type { Swatch } from '../types/palette'
import {
  getContrastRatio,
  getReadableTextColor,
  getWcagGrade,
  hexToOklch,
} from './colorMath'

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

export function exportBrandCardPng(
  swatches: Swatch[],
  paletteName: string,
  fontPairing: FontPairing
) {
  const width = 1600
  const height = 1000
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const bgCanvas = swatches[0]?.hex ?? '#0B0D14'
  const surface = swatches[1]?.hex ?? '#14213D'
  const ink = swatches[2]?.hex ?? '#F4F5F7'
  const accent = swatches[3]?.hex ?? '#FCA311'

  // Card Background
  ctx.fillStyle = '#0E0E12'
  ctx.fillRect(0, 0, width, height)

  // Subtle top accent glow
  const glow = ctx.createRadialGradient(width * 0.82, 80, 20, width * 0.82, 80, 700)
  glow.addColorStop(0, `${accent}33`)
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  // Header
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '800 54px Inter, system-ui, sans-serif'
  ctx.fillText(paletteName || 'Kroma Design System', 72, 118)

  ctx.fillStyle = 'rgba(255,255,255,0.62)'
  ctx.font = '500 24px "JetBrains Mono", monospace'
  ctx.fillText(`TYPOGRAPHY: ${fontPairing.name.toUpperCase()}  ·  60-30-10 SYSTEM`, 72, 162)

  // Brand badge top-right
  drawRoundedRect(ctx, width - 290, 72, 218, 52, 26)
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  ctx.fill()
  ctx.fillStyle = '#FFFFFF'
  ctx.font = '700 20px "JetBrains Mono", monospace'
  ctx.fillText('KROMA v3.0', width - 245, 105)

  // 5 Swatch Columns
  const startX = 72
  const startY = 215
  const gap = 22
  const totalW = width - 144
  const cardW = (totalW - gap * 4) / 5
  const cardH = 540

  swatches.forEach((swatch, idx) => {
    const x = startX + idx * (cardW + gap)
    const textColor = getReadableTextColor(swatch.hex)

    drawRoundedRect(ctx, x, startY, cardW, cardH, 28)
    ctx.fillStyle = swatch.hex
    ctx.fill()

    // Role pill
    drawRoundedRect(ctx, x + 22, startY + 24, cardW - 44, 38, 19)
    ctx.fillStyle = textColor === '#FFFFFF' ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.10)'
    ctx.fill()

    ctx.fillStyle = textColor
    ctx.font = '700 16px "JetBrains Mono", monospace'
    ctx.fillText(swatch.label.toUpperCase(), x + 38, startY + 49)

    // HEX + OKLCH at bottom of swatch
    ctx.font = '800 32px "JetBrains Mono", monospace'
    ctx.fillText(swatch.hex, x + 24, startY + cardH - 64)

    ctx.font = '500 15px "JetBrains Mono", monospace'
    ctx.globalAlpha = 0.8
    ctx.fillText(hexToOklch(swatch.hex), x + 24, startY + cardH - 30)
    ctx.globalAlpha = 1
  })

  // Footer WCAG Strip
  const footerY = 805
  drawRoundedRect(ctx, 72, footerY, totalW, 128, 24)
  ctx.fillStyle = 'rgba(255,255,255,0.06)'
  ctx.fill()

  const pairs = [
    { label: 'INK ON CANVAS', fg: ink, bg: bgCanvas },
    { label: 'INK ON SURFACE', fg: ink, bg: surface },
    { label: 'ACCENT ON CANVAS', fg: accent, bg: bgCanvas },
  ]

  pairs.forEach((pair, idx) => {
    const px = 104 + idx * 470
    const ratio = getContrastRatio(pair.fg, pair.bg)
    const grade = getWcagGrade(ratio)

    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '600 16px "JetBrains Mono", monospace'
    ctx.fillText(pair.label, px, footerY + 48)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = '800 30px "JetBrains Mono", monospace'
    ctx.fillText(`${ratio}:1`, px, footerY + 92)

    drawRoundedRect(ctx, px + 140, footerY + 62, 98, 36, 10)
    ctx.fillStyle = grade === 'AAA' || grade === 'AA' ? '#10B981' : '#F59E0B'
    ctx.fill()
    ctx.fillStyle = '#0A0A0B'
    ctx.font = '800 16px "JetBrains Mono", monospace'
    ctx.fillText(grade, px + 162, footerY + 86)
  })

  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `kroma-brand-card-${Date.now()}.png`
    link.click()
    URL.revokeObjectURL(url)
  }, 'image/png')
}
