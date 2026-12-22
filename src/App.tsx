import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { ChartColumn, House, Library } from 'lucide-react'
import { AppStateProvider, useAppState } from './state/AppState'
import { HomeScreen } from './screens/HomeScreen'
import { PlayScreen } from './screens/PlayScreen'
import { SetupScreen } from './screens/SetupScreen'
import { GameScreen } from './screens/GameScreen'
import { ResultsScreen } from './screens/ResultsScreen'
import { CollectionScreen } from './screens/CollectionScreen'
import { StatsScreen } from './screens/StatsScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { AboutScreen } from './screens/AboutScreen'
import { DailyScreen } from './screens/DailyScreen'
import { FamilyPassScreen, FamilyScreen } from './screens/FamilyScreen'
import { ReadingScreen } from './screens/ReadingScreen'

function layoutFor(pathname: string): string {
  if (pathname === '/game' || pathname === '/family/pass') return 'game'
  if (pathname === '/results') return 'results'
  if (pathname === '/collection' || pathname === '/stats') return 'wide'
  return 'home'
}

function Shell() {
  const location = useLocation()
  const navigate = useNavigate()
  const { loading, error } = useAppState()
  const hideNav = ['/game', '/family/pass', '/results'].includes(location.pathname) || location.pathname.startsWith('/setup')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  if (loading) {
    return <div className="screen">Loading Scripture Quest…</div>
  }
  if (error) {
    return <div className="screen">{error}</div>
  }

  return (
    <div className="app-shell">
      <div className={`app-frame layout-${layoutFor(location.pathname)}`}>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/play" element={<PlayScreen />} />
          <Route path="/setup/:collectionId" element={<SetupScreen />} />
          <Route path="/game" element={<GameScreen />} />
          <Route path="/results" element={<ResultsScreen />} />
          <Route path="/collection" element={<CollectionScreen />} />
          <Route path="/stats" element={<StatsScreen />} />
          <Route path="/more" element={<Navigate to="/settings" replace />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="/about" element={<AboutScreen />} />
          <Route path="/daily" element={<DailyScreen />} />
          <Route path="/family" element={<FamilyScreen />} />
          <Route path="/family/pass" element={<FamilyPassScreen />} />
          <Route path="/reading" element={<ReadingScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        {!hideNav && (
          <nav className="bottom-nav" aria-label="Primary">
            <NavButton to="/" label="Home" icon={<House size={18} />} active={location.pathname === '/' || location.pathname === '/play' || location.pathname.startsWith('/setup')} />
            <NavButton to="/collection" label="Collection" icon={<Library size={18} />} active={location.pathname === '/collection'} />
            <NavButton to="/stats" label="Stats" icon={<ChartColumn size={18} />} active={location.pathname === '/stats'} />
          </nav>
        )}
      </div>
    </div>
  )

  function NavButton({ to, label, icon, active }: { to: string; label: string; icon: React.ReactNode; active: boolean }) {
    return (
      <button className={`nav-btn ${active ? 'active' : ''}`} onClick={() => navigate(to)}>
        {icon}
        {label}
      </button>
    )
  }
}

export default function App() {
  return (
    <AppStateProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </AppStateProvider>
  )
}
