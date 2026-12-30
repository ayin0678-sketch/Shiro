import { ClientOnly } from '~/components/common/ClientOnly'
import { FABContainer } from '~/components/ui/fab'
import { AmbientSoundWidget } from '~/components/widgets/ayin/AmbientSoundWidget'
import { AntfuPlumBackground } from '~/components/widgets/ayin/AntfuPlumBackground'
import { BackToTopRing } from '~/components/widgets/ayin/BackToTopRing'
import { CommandPaletteWidget } from '~/components/widgets/ayin/CommandPaletteWidget'
import { CustomContextMenuWidget } from '~/components/widgets/ayin/CustomContextMenuWidget'
import { FloatingMusicPlayer } from '~/components/widgets/ayin/FloatingMusicPlayer'
import { FocusPomodoroWidget } from '~/components/widgets/ayin/FocusPomodoroWidget'
import { HoshiPetWidget } from '~/components/widgets/ayin/HoshiPetWidget'
import { MobileBottomDock } from '~/components/widgets/ayin/MobileBottomDock'
import { OmikujiFortuneModal } from '~/components/widgets/ayin/OmikujiFortuneModal'
import { ReadingProgressBar } from '~/components/widgets/ayin/ReadingProgressBar'
import { ScratchpadWidget } from '~/components/widgets/ayin/ScratchpadWidget'
import { SelectionQuoteWidget } from '~/components/widgets/ayin/SelectionQuoteWidget'
import { SharePosterWidget } from '~/components/widgets/ayin/SharePosterWidget'
import { ShortcutsAndDelightsWidget } from '~/components/widgets/ayin/ShortcutsAndDelightsWidget'
import { StandbyClockWidget } from '~/components/widgets/ayin/StandbyClockWidget'
import { TactileSoundEngine } from '~/components/widgets/ayin/TactileSoundEngine'
import { TerminalOverlayWidget } from '~/components/widgets/ayin/TerminalOverlayWidget'
import { ThemeStudioWidget } from '~/components/widgets/ayin/ThemeStudioWidget'
import { VisitorGreetingToast } from '~/components/widgets/ayin/VisitorGreetingToast'
import { WeatherAtmosphereCanvas } from '~/components/widgets/ayin/WeatherAtmosphereCanvas'

import { Content } from '../content/Content'
import { Footer } from '../footer'
import { Header } from '../header'
import { RootDataAttributeBinder } from './RootDataAttributeBinder'

export const Root: Component = ({ children }) => (
  <>
    <Header />
    <Content>{children}</Content>

    <Footer />
    <ClientOnly>
      <AntfuPlumBackground />
      <WeatherAtmosphereCanvas />
      <ReadingProgressBar />
      <FABContainer />
      <CommandPaletteWidget />
      <FocusPomodoroWidget />
      <AmbientSoundWidget />
      <SharePosterWidget />
      <ThemeStudioWidget />
      <TerminalOverlayWidget />
      <SelectionQuoteWidget />
      <CustomContextMenuWidget />
      <OmikujiFortuneModal />
      <ScratchpadWidget />
      <ShortcutsAndDelightsWidget />
      <StandbyClockWidget />
      <VisitorGreetingToast />
      <BackToTopRing />
      <TactileSoundEngine />
      <FloatingMusicPlayer />
      <HoshiPetWidget />
      <MobileBottomDock />
      <RootDataAttributeBinder />
    </ClientOnly>
  </>
)
