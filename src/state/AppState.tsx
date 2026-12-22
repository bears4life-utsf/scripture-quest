import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadQuestions } from '../services/data'
import { loadProgress, saveProgress } from '../services/storage'
import { createDefaultProgress } from '../services/progress'
import type { ActiveGame, GameResult, PlayerProgress, TriviaQuestion } from '../types'

interface AppStateValue {
  progress: PlayerProgress
  setProgress: (updater: PlayerProgress | ((current: PlayerProgress) => PlayerProgress)) => void
  bank: TriviaQuestion[]
  loading: boolean
  error: string | null
  activeGame: ActiveGame | null
  setActiveGame: (game: ActiveGame | null) => void
  lastResult: GameResult | null
  setLastResult: (result: GameResult | null) => void
  newCards: string[]
  setNewCards: (ids: string[]) => void
  newAchievements: string[]
  setNewAchievements: (ids: string[]) => void
}

const AppStateContext = createContext<AppStateValue | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [progress, setProgressState] = useState<PlayerProgress>(() =>
    typeof window === 'undefined' ? createDefaultProgress() : loadProgress(),
  )
  const [bank, setBank] = useState<TriviaQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeGame, setActiveGame] = useState<ActiveGame | null>(progress.interruptedGame)
  const [lastResult, setLastResult] = useState<GameResult | null>(null)
  const [newCards, setNewCards] = useState<string[]>([])
  const [newAchievements, setNewAchievements] = useState<string[]>([])

  useEffect(() => {
    document.documentElement.dataset.theme = progress.settings.theme
    document.documentElement.style.setProperty(
      'scroll-behavior',
      progress.settings.reducedMotion ? 'auto' : 'smooth',
    )
  }, [progress.settings.theme, progress.settings.reducedMotion])

  useEffect(() => {
    saveProgress({ ...progress, interruptedGame: activeGame })
  }, [progress, activeGame])

  useEffect(() => {
    let cancelled = false
    loadQuestions('all')
      .then((questions) => {
        if (!cancelled) {
          setBank(questions)
          setLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('The question bank could not be loaded. Check that the app data was built.')
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo<AppStateValue>(
    () => ({
      progress,
      setProgress: (updater) => {
        setProgressState((current) => (typeof updater === 'function' ? updater(current) : updater))
      },
      bank,
      loading,
      error,
      activeGame,
      setActiveGame,
      lastResult,
      setLastResult,
      newCards,
      setNewCards,
      newAchievements,
      setNewAchievements,
    }),
    [progress, bank, loading, error, activeGame, lastResult, newCards, newAchievements],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext)
  if (!value) throw new Error('App state is unavailable')
  return value
}
