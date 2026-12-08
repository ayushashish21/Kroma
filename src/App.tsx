import { useEffect, useState } from 'react'
import { KineticHeadline } from './components/hero/KineticHeadline'
import { PresetMarquee } from './components/hero/PresetMarquee'
import { CommandPalette } from './components/layout/CommandPalette'
import { MobileActionBar } from './components/layout/MobileActionBar'
import { Navbar } from './components/layout/Navbar'
import { Toast } from './components/layout/Toast'
import { ExportModal } from './components/modals/ExportModal'
import { ImageExtractorModal } from './components/modals/ImageExtractorModal'
import { ImportPaletteModal } from './components/modals/ImportPaletteModal'
import { SavedLibraryDrawer } from './components/modals/SavedLibraryDrawer'
import { AdjustBar } from './components/studio/AdjustBar'
import { ControlBar } from './components/studio/ControlBar'
import { MeshGradientStudio } from './components/studio/MeshGradientStudio'
import { PromptBar } from './components/studio/PromptBar'
import { ShadeScaleStrip } from './components/studio/ShadeScaleStrip'
import { SwatchDock } from './components/studio/SwatchDock'
import { BentoVisualizer } from './components/visualizer/BentoVisualizer'
import { FONT_PAIRINGS, type FontPairing } from './data/fontPairings'
import { useClipboard } from './hooks/useClipboard'
import { usePaletteStudio } from './hooks/usePaletteStudio'
import { exportBrandCardPng } from './utils/brandCardExport'
import { generatePaletteFromPrompt } from './utils/promptEngine'

interface EyeDropperCtor {
  new (): { open: () => Promise<{ sRGBHex: string }> }
}

type WindowWithEyeDropper = Window & { EyeDropper?: EyeDropperCtor }

export default function App() {
  const studio = usePaletteStudio()
  const { copy, toastMessage, showToast } = useClipboard()

  const [isDarkShell, setIsDarkShell] = useState(false)
  const [fontPairing, setFontPairing] = useState<FontPairing>(FONT_PAIRINGS[0])
  const [isAdjustOpen, setIsAdjustOpen] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [isImageModalOpen, setIsImageModalOpen] = useState(false)
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [isLibraryOpen, setIsLibraryOpen] = useState(false)
  const [isCommandOpen, setIsCommandOpen] = useState(false)

  const hasEyeDropper =
    typeof window !== 'undefined' &&
    typeof (window as WindowWithEyeDropper).EyeDropper === 'function'

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsCommandOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleSampleScreenColor = async (targetSwatchId?: string) => {
    const Ctor = (window as WindowWithEyeDropper).EyeDropper
    if (!Ctor) {
      showToast('Screen Eyedropper requires Chrome, Edge, or Arc')
      return
    }
    try {
      const dropper = new Ctor()
      const { sRGBHex } = await dropper.open()
      const id = targetSwatchId ?? studio.swatches[3]?.id
      if (id) {
        studio.updateSwatchHex(id, sRGBHex)
        showToast(`Sampled ${sRGBHex.toUpperCase()}`)
      }
    } catch {
      // User canceled eyedropper
    }
  }

  const handleSavePalette = () => {
    const entry = studio.saveCurrentPalette()
    showToast(`Saved "${entry.name}" to Library`)
  }

  const handleShareUrl = () => {
    void copy(window.location.href, 'Copied shareable palette URL!')
  }

  const handlePromptGenerate = (prompt: string) => {
    const result = generatePaletteFromPrompt(prompt)
    studio.applyHexList(result.colors, result.title)
    showToast(`Conjured "${result.title}"`)
  }

  const handleDownloadBrandCard = () => {
    exportBrandCardPng(studio.swatches, studio.activePresetName, fontPairing)
    showToast('Downloaded 1600×1000 Brand Card PNG')
  }

  const accentHex = studio.swatches[3]?.hex ?? '#0066FF'

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDarkShell
          ? 'bg-[#111114] text-[#F4F4F6]'
          : 'bg-[#FAFAFA] text-[#0E0E11]'
      }`}
    >
      <Navbar
        swatches={studio.swatches}
        savedCount={studio.savedPalettes.length}
        isDarkShell={isDarkShell}
        onToggleShell={() => setIsDarkShell((d) => !d)}
        onOpenLibrary={() => setIsLibraryOpen(true)}
        onOpenCommand={() => setIsCommandOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
      />

      <main className="mx-auto max-w-7xl 2xl:max-w-[1440px] px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 sm:pb-10 space-y-6 sm:space-y-8">
        <KineticHeadline swatches={studio.swatches} isDarkShell={isDarkShell} />

        <PresetMarquee
          activePresetName={studio.activePresetName}
          isDarkShell={isDarkShell}
          onSelectPreset={studio.applyPreset}
        />

        <div className="space-y-3">
          <PromptBar
            fontPairing={fontPairing}
            onFontPairingChange={(fp) => {
              setFontPairing(fp)
              showToast(`Typography: ${fp.name}`)
            }}
            onGenerateFromPrompt={handlePromptGenerate}
            onDownloadBrandCard={handleDownloadBrandCard}
            isDarkShell={isDarkShell}
          />

          <ControlBar
            harmonyMode={studio.harmonyMode}
            onHarmonyChange={studio.setHarmonyMode}
            visionFilter={studio.visionFilter}
            onVisionChange={studio.setVisionFilter}
            onRegenerate={studio.regenerate}
            onUndo={studio.undo}
            onRedo={studio.redo}
            canUndo={studio.canUndo}
            canRedo={studio.canRedo}
            isAdjustOpen={isAdjustOpen}
            onToggleAdjust={() => setIsAdjustOpen((o) => !o)}
            onOpenImportModal={() => setIsImportModalOpen(true)}
            onOpenImageExtractor={() => setIsImageModalOpen(true)}
            onSavePalette={handleSavePalette}
            onShareUrl={handleShareUrl}
            onOpenExport={() => setIsExportOpen(true)}
            activePresetName={studio.activePresetName}
            isDarkShell={isDarkShell}
          />

          <AdjustBar
            isOpen={isAdjustOpen}
            swatches={studio.swatches}
            isDarkShell={isDarkShell}
            onApply={(h, s, l) => {
              studio.applyGlobalAdjust(h, s, l)
              showToast('Applied global HSL shift')
            }}
          />

          <SwatchDock
            swatches={studio.swatches}
            onToggleLock={studio.toggleLock}
            onUpdateHex={studio.updateSwatchHex}
            onReorder={studio.reorderSwatches}
            onSampleSwatch={(id) => void handleSampleScreenColor(id)}
            hasEyeDropper={hasEyeDropper}
            onCopy={copy}
          />
        </div>

        <BentoVisualizer
          swatches={studio.swatches}
          visionFilter={studio.visionFilter}
          fontPairing={fontPairing}
          isDarkShell={isDarkShell}
          onApplyTwin={(twinColors, label) => {
            studio.applyHexList(twinColors, label)
            showToast(`Swapped to ${label}`)
          }}
        />

        <MeshGradientStudio
          swatches={studio.swatches}
          isDarkShell={isDarkShell}
          onCopy={copy}
        />

        <ShadeScaleStrip
          accentHex={accentHex}
          isDarkShell={isDarkShell}
          onCopy={copy}
        />

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-current/10 pt-6 pb-4 text-xs opacity-60">
          <span>Kroma v4 — Live UI Color, WebGL Shader, Typography &amp; Token Studio</span>
          <span className="font-mono hidden sm:inline">
            Space: Generate · Drag: Swap Roles · ⌘Z: Undo · ⌘K: Command Palette
          </span>
        </footer>
      </main>

      <MobileActionBar
        isDarkShell={isDarkShell}
        canUndo={studio.canUndo}
        onRegenerate={studio.regenerate}
        onUndo={studio.undo}
        onOpenImport={() => setIsImportModalOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        swatches={studio.swatches}
        isDarkShell={isDarkShell}
        onCopy={copy}
      />

      <ImportPaletteModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        isDarkShell={isDarkShell}
        onImport={(colors, label) => {
          studio.applyHexList(colors, label)
          showToast('Imported palette into studio')
        }}
        onPickScreenColor={() => void handleSampleScreenColor()}
        hasEyeDropper={hasEyeDropper}
      />

      <ImageExtractorModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        isDarkShell={isDarkShell}
        onApplyPalette={(hexes, label) => {
          studio.applyHexList(hexes, label)
          showToast('Extracted palette from image')
        }}
      />

      <SavedLibraryDrawer
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        savedPalettes={studio.savedPalettes}
        isDarkShell={isDarkShell}
        onLoad={(colors, name) => {
          studio.applyHexList(colors, name)
          showToast(`Loaded "${name}"`)
        }}
        onDelete={studio.deleteSavedPalette}
      />

      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        isDarkShell={isDarkShell}
        onToggleShell={() => setIsDarkShell((d) => !d)}
        onRegenerate={studio.regenerate}
        onSelectPreset={studio.applyPreset}
        onVisionChange={studio.setVisionFilter}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        onOpenImageExtractor={() => setIsImageModalOpen(true)}
        onOpenLibrary={() => setIsLibraryOpen(true)}
        onShareUrl={handleShareUrl}
        onOpenExport={() => setIsExportOpen(true)}
      />

      <Toast message={toastMessage} />
    </div>
  )
}
