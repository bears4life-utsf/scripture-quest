import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronRight, Flame, Settings, Sun, Users } from 'lucide-react'
import { COLLECTION_THEMES } from '../config/collections'
import { CollectionArt } from '../illustrations/Collections'
import { Logo } from '../illustrations/Logo'
import { consecutivePlayDays } from '../services/progress'
import { todayKey } from '../game/rng'
import { QUESTION_BANK_VERSION } from '../config/app'
import { selectDailyQuestions } from '../game/selection'
import {
  confirmReplaceGame,
  createStandardGame,
  preferenceSummary,
  quickPlaySettings,
  unfinishedGameSummary,
} from '../game/start'
import { useAppState } from '../state/AppState'
import { GameSetupSheet } from '../components/GameSetupSheet'
import type { CollectionId } from '../types'

export function HomeScreen({ initialSetup }: { initialSetup?: CollectionId }) {
  const navigate = useNavigate()
  const { progress, bank, activeGame, setActiveGame, setLastResult } = useAppState()
  const today = todayKey()
  const daily = progress.dailyHistory.find((item) => item.date === today)
  const streak = consecutivePlayDays(progress)
  const settings = quickPlaySettings(progress)
  const [collectionsOpen, setCollectionsOpen] = useState(false)
  const [setupCollection, setSetupCollection] = useState<CollectionId | null>(initialSetup ?? null)

  function startPlayNow() {
    if (!confirmReplaceGame(activeGame)) return
    const game = createStandardGame({ bank, progress, settings })
    if (!game) return
    setActiveGame(game)
    navigate('/game')
  }

  function continueGame() {
    if (!activeGame) return
    if (activeGame.kind === 'family' && activeGame.family?.phase === 'pass') {
      navigate('/family/pass')
      return
    }
    navigate('/game')
  }

  function startDaily() {
    if (daily) {
      const result = progress.recentGames.find((item) => item.kind === 'daily' && item.dailyDate === today)
      if (result) setLastResult(result)
      navigate('/daily')
      return
    }
    if (!confirmReplaceGame(activeGame)) return
    const questions = selectDailyQuestions(bank, today, QUESTION_BANK_VERSION)
    setActiveGame({
      id: crypto.randomUUID(),
      kind: 'daily',
      settings: { collectionId: 'all', difficulty: 'mixed', mode: 'mixed', length: 5, timer: 0 },
      questions,
      currentIndex: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      answers: [],
      startedAt: new Date().toISOString(),
      dailyDate: today,
      dailyScored: true,
      rewardClaimed: false,
    })
    navigate('/game')
  }

  return (
    <div className="screen home-screen">
      <header className="home-header">
        <div className="flex items-center gap-3">
          <Logo size={40} />
          <p className="serif text-2xl leading-none">Scripture Quest</p>
        </div>
        <div className="flex items-center gap-2">
          {streak > 0 && (
            <div className="streak-pill" aria-label={`${streak} day streak`}>
              <Flame size={15} className="gold" />
              {streak}
            </div>
          )}
          <Link to="/settings" className="icon-btn" aria-label="Settings">
            <Settings size={18} />
          </Link>
        </div>
      </header>

      {activeGame ? (
        <div className="mt-8">
          <button className="btn btn-gold play-now" onClick={continueGame}>Continue Game</button>
          <p className="preference-line">{unfinishedGameSummary(activeGame)}</p>
          <button className="text-action" onClick={startPlayNow}>Start New Game</button>
        </div>
      ) : (
        <div className="mt-8">
          <button className="btn btn-gold play-now" onClick={startPlayNow}>Play Now</button>
          <button className="preference-line" onClick={() => setSetupCollection(settings.collectionId)}>
            {preferenceSummary(settings)}
          </button>
        </div>
      )}

      <button className="daily-card mt-6" onClick={startDaily}>
        <span className="daily-icon"><Sun size={18} /></span>
        <span className="flex-1 text-left">
          <span className="block font-semibold">Daily Challenge</span>
          <span className="block text-sm text-[#e7dcc6]">
            {daily ? `${daily.correct}/5 correct · Completed` : '5 questions'}
          </span>
        </span>
        <ChevronRight size={18} />
      </button>

      <button className="family-row mt-3" onClick={() => navigate('/family')}>
        <Users size={18} />
        Family Mode
      </button>

      <button
        className="choose-row mt-5"
        onClick={() => setCollectionsOpen((value) => !value)}
        aria-expanded={collectionsOpen}
      >
        Choose a Scripture
        <ChevronDown size={18} className={collectionsOpen ? 'rotate-180' : ''} />
      </button>

      {collectionsOpen && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          {COLLECTION_THEMES.map((collection) => (
            <button
              key={collection.id}
              className="card collection-card"
              onClick={() => setSetupCollection(collection.id)}
            >
              <CollectionArt id={collection.id} className="h-14 w-full" />
              <p className="mt-2 font-semibold leading-tight">{collection.name}</p>
            </button>
          ))}
        </div>
      )}

      <GameSetupSheet
        collectionId={setupCollection ?? 'all'}
        open={setupCollection !== null}
        onClose={() => setSetupCollection(null)}
      />
    </div>
  )
}
