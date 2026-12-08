import type { ExportFormat, Swatch } from '../types/palette'
import { generateShadeScale, hexToOklch } from './colorMath'
import { deriveThemeTwin, isPaletteDark } from './themeTwin'

export function formatExport(swatches: Swatch[], format: ExportFormat): string {
  const accent = swatches.find((s) => s.role === 'accent') ?? swatches[3]
  const shades = generateShadeScale(accent.hex)

  switch (format) {
    case 'css': {
      const vars = swatches
        .map((s) => `  --color-${s.role}: ${s.hex};`)
        .join('\n')
      const shadeVars = shades
        .map((st) => `  --color-accent-${st.stop}: ${st.hex};`)
        .join('\n')
      return `:root {\n  /* Semantic 60-30-10 Tokens */\n${vars}\n\n  /* Accent Scale */\n${shadeVars}\n}`
    }

    case 'tailwind-v4': {
      const vars = swatches
        .map((s) => `  --color-kroma-${s.role}: ${s.hex};`)
        .join('\n')
      const shadeVars = shades
        .map((st) => `  --color-brand-${st.stop}: ${st.hex};`)
        .join('\n')
      return `@import "tailwindcss";\n\n@theme {\n${vars}\n\n${shadeVars}\n}`
    }

    case 'tailwind-oklch': {
      const vars = swatches
        .map((s) => `  --color-kroma-${s.role}: ${hexToOklch(s.hex)};`)
        .join('\n')
      const shadeVars = shades
        .map((st) => `  --color-brand-${st.stop}: ${hexToOklch(st.hex)};`)
        .join('\n')
      return `@import "tailwindcss";\n\n@theme {\n  /* Perceptual OKLCH Tokens */\n${vars}\n\n${shadeVars}\n}`
    }

    case 'shadcn': {
      const currentlyDark = isPaletteDark(swatches)
      const twin = deriveThemeTwin(swatches)
      const lightSet = currentlyDark ? twin : swatches
      const darkSet = currentlyDark ? swatches : twin

      const mapShadcn = (set: Swatch[]) => {
        const c = set[0].hex
        const s = set[1].hex
        const i = set[2].hex
        const a = set[3].hex
        const sec = set[4].hex
        return [
          `  --background: ${hexToOklch(c)};`,
          `  --foreground: ${hexToOklch(i)};`,
          `  --card: ${hexToOklch(s)};`,
          `  --card-foreground: ${hexToOklch(i)};`,
          `  --primary: ${hexToOklch(a)};`,
          `  --primary-foreground: ${hexToOklch(c)};`,
          `  --secondary: ${hexToOklch(sec)};`,
          `  --secondary-foreground: ${hexToOklch(c)};`,
          `  --muted: ${hexToOklch(s)};`,
          `  --muted-foreground: ${hexToOklch(i)};`,
          `  --accent: ${hexToOklch(a)};`,
          `  --border: ${hexToOklch(s)};`,
          `  --ring: ${hexToOklch(a)};`,
        ].join('\n')
      }

      return `/* shadcn/ui globals.css (Light + Auto-Derived Dark Twin) */\n:root {\n${mapShadcn(lightSet)}\n}\n\n.dark {\n${mapShadcn(darkSet)}\n}`
    }

    case 'figma-dtcg': {
      const dtcg = {
        $schema: 'https://tr.designtokens.org/format/',
        kroma: {
          semantic: Object.fromEntries(
            swatches.map((s) => [
              s.role,
              {
                $type: 'color',
                $value: s.hex,
                $description: `${s.label} (${hexToOklch(s.hex)})`,
              },
            ])
          ),
          accentScale: Object.fromEntries(
            shades.map((st) => [
              String(st.stop),
              {
                $type: 'color',
                $value: st.hex,
              },
            ])
          ),
        },
      }
      return JSON.stringify(dtcg, null, 2)
    }

    case 'json': {
      const payload = {
        semantic: Object.fromEntries(
          swatches.map((s) => [
            s.role,
            { hex: s.hex, oklch: hexToOklch(s.hex), label: s.label },
          ])
        ),
        accentScale: Object.fromEntries(shades.map((st) => [st.stop, st.hex])),
      }
      return JSON.stringify(payload, null, 2)
    }
  }
}
