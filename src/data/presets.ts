import type { PresetPalette } from '../types/palette'

// Order: [canvas (60%), surface (30%), ink (text), accent (10%), secondary]
export const PRESET_PALETTES: PresetPalette[] = [
  {
    id: 'midnight-gold',
    name: 'Midnight Gold',
    tag: 'Dark Portfolio',
    colors: ['#0B0D14', '#14213D', '#F4F5F7', '#FCA311', '#3B82F6'],
  },
  {
    id: 'alabaster-onyx',
    name: 'Alabaster & Onyx',
    tag: 'Editorial',
    colors: ['#F4F6F3', '#E3E9E2', '#151614', '#4D7B93', '#7C895E'],
  },
  {
    id: 'moonlit-linear',
    name: 'Moonlit Linear',
    tag: 'Dark SaaS',
    colors: ['#131316', '#1C1C21', '#F4F4F6', '#818CF8', '#34D399'],
  },
  {
    id: 'golden-editorial',
    name: 'Golden Summer',
    tag: 'Warm Minimal',
    colors: ['#FEFAE0', '#FAEDCD', '#2B2A27', '#D4A373', '#606C38'],
  },
  {
    id: 'light-steel',
    name: 'Light Steel',
    tag: 'Clean SaaS',
    colors: ['#F8F9FA', '#E9ECEF', '#212529', '#0066FF', '#6C757D'],
  },
  {
    id: 'coastal-studio',
    name: 'Sunny Studio',
    tag: 'Creative',
    colors: ['#FFFFFF', '#F1F5F9', '#264653', '#E76F51', '#2A9D8F'],
  },
  {
    id: 'cyber-matcha',
    name: 'Cyber Matcha',
    tag: 'Developer',
    colors: ['#0D1110', '#18221F', '#ECFDF5', '#A3E635', '#2DD4BF'],
  },
  {
    id: 'warm-terracotta',
    name: 'Clay & Linen',
    tag: 'Studio',
    colors: ['#FFFBF5', '#F5EBE0', '#2D2424', '#C8553D', '#588B8B'],
  },
]
