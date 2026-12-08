import { useMemo, useState } from 'react'
import { RotateCcw, Upload } from 'lucide-react'

interface SvgRecolorCardProps {
  canvas: string
  surface: string
  ink: string
  accent: string
  secondary: string
}

function recolorUploadedSvg(rawSvg: string, palette: string[]): string | null {
  try {
    const parser = new DOMParser()
    const doc = parser.parseFromString(rawSvg, 'image/svg+xml')
    const svgEl = doc.querySelector('svg')
    if (!svgEl) return null

    // Strip scripts & inline event handlers for safety
    svgEl.querySelectorAll('script, foreignObject').forEach((el) => el.remove())
    svgEl.querySelectorAll('*').forEach((el) => {
      for (const attr of Array.from(el.attributes)) {
        if (attr.name.toLowerCase().startsWith('on')) {
          el.removeAttribute(attr.name)
        }
      }
    })

    const colorMap = new Map<string, string>()
    let paletteIdx = 0

    const mapColor = (val: string | null): string | null => {
      if (!val) return null
      const lower = val.trim().toLowerCase()
      if (
        lower === 'none' ||
        lower === 'transparent' ||
        lower === 'currentcolor' ||
        lower.startsWith('url(') ||
        lower === '#fff' ||
        lower === '#ffffff' ||
        lower === 'white' ||
        lower === '#000' ||
        lower === '#000000' ||
        lower === 'black'
      ) {
        return null
      }
      if (!colorMap.has(lower)) {
        colorMap.set(lower, palette[paletteIdx % palette.length])
        paletteIdx += 1
      }
      return colorMap.get(lower) ?? null
    }

    svgEl.querySelectorAll('*').forEach((el) => {
      const nextFill = mapColor(el.getAttribute('fill'))
      if (nextFill) el.setAttribute('fill', nextFill)
      const nextStroke = mapColor(el.getAttribute('stroke'))
      if (nextStroke) el.setAttribute('stroke', nextStroke)
    })

    svgEl.setAttribute('width', '100%')
    svgEl.setAttribute('height', '100%')
    return new XMLSerializer().serializeToString(svgEl)
  } catch {
    return null
  }
}

export function SvgRecolorCard({
  canvas,
  surface,
  ink,
  accent,
  secondary,
}: SvgRecolorCardProps) {
  const [uploadedSvg, setUploadedSvg] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  const recoloredSvg = useMemo(() => {
    if (!uploadedSvg) return null
    return recolorUploadedSvg(uploadedSvg, [accent, secondary, ink, surface, canvas])
  }, [uploadedSvg, accent, secondary, ink, surface, canvas])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedSvg(reader.result)
        setFileName(file.name)
      }
    }
    reader.readAsText(file)
  }

  return (
    <div
      style={{ backgroundColor: surface, color: ink }}
      className="flex flex-col justify-between rounded-2xl p-5 border border-current/10 transition-colors duration-300"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold">Live SVG Recolorer</h3>
          <p className="text-[11px] opacity-65">
            {fileName ? `Recoloring ${fileName}` : 'Upload any .svg or press Spacebar'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {uploadedSvg && (
            <button
              type="button"
              onClick={() => {
                setUploadedSvg(null)
                setFileName(null)
              }}
              title="Reset to built-in artwork"
              className="grid h-8 w-8 place-items-center rounded-lg border border-current/15 hover:bg-current/10 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-current/15 px-2.5 py-1.5 text-[11px] font-semibold hover:bg-current/10 cursor-pointer">
            <Upload className="h-3 w-3" />
            <span>Upload SVG</span>
            <input
              type="file"
              accept=".svg,image/svg+xml"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {/* Vector Canvas */}
      <div
        style={{ backgroundColor: canvas }}
        className="mt-4 grid h-44 place-items-center overflow-hidden rounded-xl border border-current/10 p-4 transition-colors duration-300"
      >
        {recoloredSvg ? (
          <div
            className="h-36 w-full flex items-center justify-center [&>svg]:max-h-full [&>svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: recoloredSvg }}
          />
        ) : (
          <svg
            viewBox="0 0 320 150"
            className="h-full w-full max-w-[280px]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="14" y="14" width="124" height="122" rx="22" fill={surface} />
            <circle cx="76" cy="75" r="38" fill={accent} />
            <circle cx="96" cy="58" r="16" fill={canvas} fillOpacity="0.9" />
            <rect x="154" y="14" width="152" height="54" rx="16" fill={secondary} />
            <rect x="170" y="34" width="84" height="12" rx="6" fill={canvas} />
            <rect x="154" y="82" width="70" height="54" rx="16" fill={ink} />
            <rect x="236" y="82" width="70" height="54" rx="16" fill={accent} fillOpacity="0.85" />
            <path
              d="M258 109L268 119L286 99"
              stroke={canvas}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    </div>
  )
}
