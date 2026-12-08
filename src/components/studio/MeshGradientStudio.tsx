import { useMemo, useRef, useState } from 'react'
import { Code2, Copy, Download, Flame, RefreshCw, Sparkles } from 'lucide-react'
import type { Swatch } from '../../types/palette'
import { WebGLFluidCanvas } from './WebGLFluidCanvas'

interface MeshGradientStudioProps {
  swatches: Swatch[]
  isDarkShell: boolean
  onCopy: (text: string, label?: string) => void
}

interface OrbPoint {
  x: number
  y: number
  radius: number
}

const DEFAULT_ORBS: OrbPoint[] = [
  { x: 18, y: 22, radius: 58 },
  { x: 82, y: 20, radius: 54 },
  { x: 76, y: 82, radius: 60 },
  { x: 24, y: 78, radius: 52 },
]

function randomOrbs(): OrbPoint[] {
  return Array.from({ length: 4 }, () => ({
    x: Math.floor(Math.random() * 80) + 10,
    y: Math.floor(Math.random() * 80) + 10,
    radius: Math.floor(Math.random() * 26) + 46,
  }))
}

export function MeshGradientStudio({
  swatches,
  isDarkShell,
  onCopy,
}: MeshGradientStudioProps) {
  const [mode, setMode] = useState<'shader' | 'mesh'>('shader')
  const [orbs, setOrbs] = useState<OrbPoint[]>(DEFAULT_ORBS)
  const [withGrain, setWithGrain] = useState(true)
  const [speed, setSpeed] = useState(0.75)
  const [warp, setWarp] = useState(1.65)
  const shaderCanvasRef = useRef<HTMLCanvasElement | null>(null)

  const colors = useMemo<[string, string, string, string, string]>(
    () => [
      swatches[0]?.hex ?? '#0B0D14',
      swatches[1]?.hex ?? '#14213D',
      swatches[2]?.hex ?? '#F4F5F7',
      swatches[3]?.hex ?? '#FCA311',
      swatches[4]?.hex ?? '#3B82F6',
    ],
    [swatches]
  )

  const base = colors[0]
  const orbColors = [colors[3], colors[4], colors[1], colors[2]]

  const backgroundImage = useMemo(() => {
    return orbs
      .map(
        (orb, idx) =>
          `radial-gradient(at ${orb.x}% ${orb.y}%, ${orbColors[idx]} 0px, transparent ${orb.radius}%)`
      )
      .join(', ')
  }, [orbs, orbColors[0], orbColors[1], orbColors[2], orbColors[3]])

  const cssSnippet = `background-color: ${base};\nbackground-image:\n  ${orbs
    .map(
      (orb, idx) =>
        `radial-gradient(at ${orb.x}% ${orb.y}%, ${orbColors[idx]} 0px, transparent ${orb.radius}%)`
    )
    .join(',\n  ')};`

  const reactShaderSnippet = `// Drop-in Kroma Fluid Shader Component (Zero Dependencies)
export function ShaderBackground() {
  const palette = ${JSON.stringify(colors)};
  return (
    <div
      className="fixed inset-0 -z-10"
      style={{
        backgroundColor: palette[0],
        backgroundImage: \`
          radial-gradient(at 18% 22%, \${palette[3]} 0px, transparent 58%),
          radial-gradient(at 82% 20%, \${palette[4]} 0px, transparent 54%),
          radial-gradient(at 76% 82%, \${palette[1]} 0px, transparent 60%)
        \`,
      }}
    />
  );
}`

  const handleDownload4K = () => {
    if (mode === 'shader' && shaderCanvasRef.current) {
      const url = shaderCanvasRef.current.toDataURL('image/png')
      const link = document.createElement('a')
      link.href = url
      link.download = 'kroma-webgl-fluid.png'
      link.click()
      return
    }

    const width = 3840
    const height = 2160
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = base
    ctx.fillRect(0, 0, width, height)

    orbs.forEach((orb, idx) => {
      const cx = (orb.x / 100) * width
      const cy = (orb.y / 100) * height
      const rad = (orb.radius / 100) * Math.max(width, height) * 0.85
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad)
      grad.addColorStop(0, orbColors[idx])
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)
    })

    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'kroma-mesh-4k.png'
      link.click()
      URL.revokeObjectURL(url)
    }, 'image/png')
  }

  return (
    <section
      className={`rounded-2xl border p-5 space-y-4 ${
        isDarkShell
          ? 'border-white/10 bg-[#18181D]'
          : 'border-black/10 bg-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {mode === 'shader' ? (
            <Flame className="h-4 w-4 text-[#0066FF]" />
          ) : (
            <Sparkles className="h-4 w-4 text-[#0066FF]" />
          )}
          <div>
            <h2 className="text-sm font-bold">WebGL Fluid Shader &amp; Mesh Lab</h2>
            <p className="text-xs opacity-60">
              Real-time 60fps GLSL shader &amp; CSS mesh driven by your 5 active swatches
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Toggle */}
          <div className="inline-flex rounded-xl border border-current/15 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMode('shader')}
              className={`rounded-lg px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                mode === 'shader' ? 'bg-[#0066FF] text-white' : 'opacity-70 hover:opacity-100'
              }`}
            >
              WebGL Fluid
            </button>
            <button
              type="button"
              onClick={() => setMode('mesh')}
              className={`rounded-lg px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                mode === 'mesh' ? 'bg-[#0066FF] text-white' : 'opacity-70 hover:opacity-100'
              }`}
            >
              CSS Mesh
            </button>
          </div>

          <button
            type="button"
            onClick={() => setWithGrain((g) => !g)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              withGrain
                ? 'border-[#0066FF] bg-[#0066FF]/10 text-[#0066FF]'
                : 'border-current/15 hover:bg-current/10'
            }`}
          >
            Grain: {withGrain ? 'On' : 'Off'}
          </button>

          {mode === 'mesh' && (
            <button
              type="button"
              onClick={() => setOrbs(randomOrbs())}
              className="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-1.5 text-xs font-semibold hover:bg-current/10 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Remix</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              onCopy(
                mode === 'shader' ? reactShaderSnippet : cssSnippet,
                mode === 'shader'
                  ? 'Copied React <ShaderBackground/>'
                  : 'Copied Mesh Gradient CSS'
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-current/15 px-3 py-1.5 text-xs font-semibold hover:bg-current/10 cursor-pointer"
          >
            {mode === 'shader' ? (
              <>
                <Code2 className="h-3.5 w-3.5" />
                <span>Copy React</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy CSS</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload4K}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066FF] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0052CC] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{mode === 'shader' ? 'Capture PNG' : '4K PNG'}</span>
          </button>
        </div>
      </div>

      {/* Shader Sliders */}
      {mode === 'shader' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-current/10 px-4 py-3">
          <label className="space-y-1">
            <div className="flex justify-between font-mono text-[11px]">
              <span className="opacity-70">Flow Speed</span>
              <span>{speed.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full accent-[#0066FF] cursor-pointer"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between font-mono text-[11px]">
              <span className="opacity-70">Fluid Warp</span>
              <span>{warp.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.4}
              max={3.2}
              step={0.05}
              value={warp}
              onChange={(e) => setWarp(Number(e.target.value))}
              className="w-full accent-[#0066FF] cursor-pointer"
            />
          </label>
        </div>
      )}

      {/* Live Preview Viewport */}
      <div className="relative h-60 sm:h-72 w-full overflow-hidden rounded-2xl border border-current/10">
        {mode === 'shader' ? (
          <WebGLFluidCanvas
            colors={colors}
            speed={speed}
            warp={warp}
            withGrain={withGrain}
            canvasRef={shaderCanvasRef}
          />
        ) : (
          <div
            style={{ backgroundColor: base, backgroundImage }}
            className="relative h-full w-full transition-all duration-500"
          >
            {withGrain && (
              <div
                className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(255,255,255,0.45) 0.5px, transparent 0.5px)',
                  backgroundSize: '4px 4px',
                }}
              />
            )}
          </div>
        )}

        <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 font-mono text-[10px] text-white backdrop-blur-md">
          {mode === 'shader'
            ? 'GLSL Domain-Warped Fluid · 60fps WebGL'
            : '3840 × 2160 CSS Mesh · Wallpaper Ready'}
        </div>
      </div>
    </section>
  )
}
