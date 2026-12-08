import { useCallback, useEffect, useState } from 'react'
import { PRESET_PALETTES } from '../data/presets'
import type {
  HarmonyMode,
  PresetPalette,
  SavedPalette,
  Swatch,
  VisionFilter,
} from '../types/palette'
import {
  decodePaletteFromUrl,
  encodePaletteToParam,
  shiftPaletteHsl,
} from '../utils/colorAdjust'
import { normalizeHex } from '../utils/colorMath'
import { createSwatchesFromHexes, generatePalette, ROLE_META } from '../utils/generator'

const STORAGE_KEY = 'kroma_saved_palettes_v2'

function getInitialSwatches(): Swatch[] {
  const fromUrl = decodePaletteFromUrl()
  if (fromUrl) return createSwatchesFromHexes(fromUrl)
  return createSwatchesFromHexes(PRESET_PALETTES[0].colors)
}

function loadSavedPalettes(): SavedPalette[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function usePaletteStudio() {
  const [swatches, setSwatches] = useState<Swatch[]>(getInitialSwatches)
  const [past, setPast] = useState<Swatch[][]>([])
  const [future, setFuture] = useState<Swatch[][]>([])
  const [harmonyMode, setHarmonyMode] = useState<HarmonyMode>('editorial')
  const [visionFilter, setVisionFilter] = useState<VisionFilter>('none')
  const [activePresetName, setActivePresetName] = useState<string>(() =>
    decodePaletteFromUrl() ? 'Shared Palette' : PRESET_PALETTES[0].name
  )
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>(loadSavedPalettes)

  // Live URL sync (?p=HEX-HEX-HEX-HEX-HEX)
  useEffect(() => {
    const param = encodePaletteToParam(swatches)
    const url = new URL(window.location.href)
    if (url.searchParams.get('p') !== param) {
      url.searchParams.set('p', param)
      window.history.replaceState({}, '', url.toString())
    }
  }, [swatches])

  // Persist saved palettes
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPalettes))
    } catch {
      // Ignore storage quota errors
    }
  }, [savedPalettes])

  const commit = useCallback((next: Swatch[], presetName = 'Custom Harmony') => {
    setSwatches((prev) => {
      setPast((h) => [...h.slice(-24), prev])
      return next
    })
    setFuture([])
    setActivePresetName(presetName)
  }, [])

  const regenerate = useCallback(() => {
    setSwatches((prev) => {
      const next = generatePalette(prev, harmonyMode)
      setPast((h) => [...h.slice(-24), prev])
      return next
    })
    setFuture([])
    setActivePresetName(`Generated (${harmonyMode})`)
  }, [harmonyMode])

  const applyPreset = useCallback(
    (preset: PresetPalette) => {
      const next = createSwatchesFromHexes(preset.colors)
      commit(next, preset.name)
    },
    [commit]
  )

  const applyHexList = useCallback(
    (hexes: [string, string, string, string, string], label = 'Extracted Palette') => {
      const next = createSwatchesFromHexes(hexes)
      commit(next, label)
    },
    [commit]
  )

  const toggleLock = useCallback((id: string) => {
    setSwatches((prev) =>
      prev.map((s) => (s.id === id ? { ...s, locked: !s.locked } : s))
    )
  }, [])

  const updateSwatchHex = useCallback((id: string, hex: string) => {
    const normalized = normalizeHex(hex)
    setSwatches((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, hex: normalized } : s))
      setPast((h) => [...h.slice(-24), prev])
      return next
    })
    setFuture([])
    setActivePresetName('Custom Edit')
  }, [])

  // Drag-and-drop role reorder: moves color + lock state into new role slot
  const reorderSwatches = useCallback((fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return
    setSwatches((prev) => {
      const moved = [...prev]
      const [item] = moved.splice(fromIdx, 1)
      moved.splice(toIdx, 0, item)
      const retagged = moved.map((s, idx) => ({
        ...s,
        id: `${ROLE_META[idx].role}-${idx}`,
        role: ROLE_META[idx].role,
        label: ROLE_META[idx].label,
      }))
      setPast((h) => [...h.slice(-24), prev])
      return retagged
    })
    setFuture([])
    setActivePresetName('Reordered Roles')
  }, [])

  const applyGlobalAdjust = useCallback(
    (hueDelta: number, satDelta: number, lightDelta: number) => {
      setSwatches((prev) => {
        const next = shiftPaletteHsl(prev, hueDelta, satDelta, lightDelta)
        setPast((h) => [...h.slice(-24), prev])
        return next
      })
      setFuture([])
      setActivePresetName('Tuned Palette')
    },
    []
  )

  const saveCurrentPalette = useCallback(
    (customName?: string) => {
      const hexes = swatches.map((s) => s.hex) as [string, string, string, string, string]
      const entry: SavedPalette = {
        id: `saved-${Date.now()}`,
        name: customName?.trim() || activePresetName || 'Untitled Palette',
        createdAt: Date.now(),
        colors: hexes,
      }
      setSavedPalettes((prev) => [entry, ...prev])
      return entry
    },
    [swatches, activePresetName]
  )

  const deleteSavedPalette = useCallback((id: string) => {
    setSavedPalettes((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const undo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast
      const previous = prevPast[prevPast.length - 1]
      setSwatches((curr) => {
        setFuture((f) => [curr, ...f])
        return previous
      })
      setActivePresetName('Restored')
      return prevPast.slice(0, -1)
    })
  }, [])

  const redo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture
      const [next, ...rest] = prevFuture
      setSwatches((curr) => {
        setPast((p) => [...p, curr])
        return next
      })
      setActivePresetName('Restored')
      return rest
    })
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable

      if (isEditable) return

      if (e.code === 'Space' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        regenerate()
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) {
          redo()
        } else {
          undo()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [regenerate, undo, redo])

  return {
    swatches,
    harmonyMode,
    setHarmonyMode,
    visionFilter,
    setVisionFilter,
    activePresetName,
    regenerate,
    applyPreset,
    applyHexList,
    toggleLock,
    updateSwatchHex,
    reorderSwatches,
    applyGlobalAdjust,
    savedPalettes,
    saveCurrentPalette,
    deleteSavedPalette,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  }
}
