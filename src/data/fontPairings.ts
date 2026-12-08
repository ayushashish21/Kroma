export interface FontPairing {
  id: string
  name: string
  vibe: string
  display: string
  body: string
}

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'space-inter',
    name: 'Space Grotesk + Inter',
    vibe: 'Modern SaaS',
    display: '"Space Grotesk", system-ui, sans-serif',
    body: '"Inter", system-ui, sans-serif',
  },
  {
    id: 'playfair-dm',
    name: 'Playfair Display + DM Sans',
    vibe: 'Editorial',
    display: '"Playfair Display", Georgia, serif',
    body: '"DM Sans", system-ui, sans-serif',
  },
  {
    id: 'syne-inter',
    name: 'Syne + Inter',
    vibe: 'Awwwards Bold',
    display: '"Syne", system-ui, sans-serif',
    body: '"Inter", system-ui, sans-serif',
  },
  {
    id: 'bricolage-dm',
    name: 'Bricolage + DM Sans',
    vibe: 'Creative Studio',
    display: '"Bricolage Grotesque", system-ui, sans-serif',
    body: '"DM Sans", system-ui, sans-serif',
  },
  {
    id: 'instrument-dm',
    name: 'Instrument Serif + DM Sans',
    vibe: 'Luxury Minimal',
    display: '"Instrument Serif", Georgia, serif',
    body: '"DM Sans", system-ui, sans-serif',
  },
  {
    id: 'jetbrains-inter',
    name: 'JetBrains Mono + Inter',
    vibe: 'Developer / CLI',
    display: '"JetBrains Mono", monospace',
    body: '"Inter", system-ui, sans-serif',
  },
]
