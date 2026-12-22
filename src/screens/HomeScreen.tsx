import { Link, useNavigate } from 'react-router-dom'
import { Flame, Settings } from 'lucide-react'
import { COLLECTION_THEMES, themeFor } from '../config/collections'
import { levelFromXp, titleForLevel } from '../config/scoring'
import { CollectionArt } from '../illustrations/Collections'
import { Logo } from '../illustrations/Logo'
import { consecutivePlayDays, collectionMastery } from '../services/progress'
import { todayKey } from '../game/rng'
import { useAppState } from '../state/AppState'
import { selectQuestions } from '../game/selection'

export function HomeScreen() {
  const navigate = useNavigate()
  const { progress, bank, setActiveGame } = useAppState()
  const level = levelFromXp(progress.xp)
  const today = todayKey()
  const dailyDone = progress.dailyHistory.some((item) => item.date === today)
  const streak = consecutivePlayDays(progress)

  function startQuickPlay() {
    const questions = selectQuestions({
      bank,
      collectionId: 'all',
      difficulty: progress.settings.preferredDifficulty,
      mode: 'mixed',
      length: 10,
      seenQuestionIds: progress.stats.seenQuestionIds,
      missedQuestionIds: progress.stats.missedQuestionIds,
    })
    setActiveGame({
      id: crypto.randomUUID(),
      kind: 'standard',
      settings: {
        collectionId: 'all',
        difficulty: progress.settings.preferredDifficulty,
        mode: 'mixed',
        length: 10,
        timer: progress.settings.preferredTimer,
      },
      questions,
      currentIndex: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      answers: [],
      startedAt: new Date().toISOString(),
      rewardClaimed: false,
    })
    navigate('/game')
  }

  return (
    <div className="screen">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            <p className="serif text-2xl leading-none">Scripture Quest</p>
            <p className="muted text-sm">{titleForLevel(level)} · Level {level}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="card flex min-h-11 items-center gap-1 px-3 text-sm">
            <Flame size={16} className="gold" />
            {streak}
          </div>
          <Link to="/settings" className="btn btn-ghost flex min-h-11 min-w-11 items-center justify-center" aria-label="Settings">
            <Settings size={18} />
          </Link>
        </div>
      </header>

      <section className="featured-card mb-4 overflow-hidden p-5">
        <p className="text-sm uppercase tracking-[0.18em] text-[var(--gold)]">Daily Challenge</p>
        <h1 className="serif mt-1 text-3xl text-[#f8f5ed]">Five questions for today</h1>
        <p className="mt-2 text-sm">
          {dailyDone ? 'Completed. Practice again without duplicate rewards.' : 'Two easy, two medium, one hard. Same challenge for every player today.'}
        </p>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span>Streak {progress.stats.currentDailyStreak} days</span>
          <span>{dailyDone ? 'Done today' : 'Not yet played'}</span>
        </div>
        <button className="btn btn-gold mt-4 w-full" onClick={() => navigate('/daily')}>
          {dailyDone ? 'Review Daily Challenge' : 'Start Challenge'}
        </button>
      </section>

      <button className="btn btn-navy mb-6 w-full text-lg" onClick={startQuickPlay}>
        Quick Play
      </button>

      <div className="mb-3 flex items-end justify-between">
        <h2 className="serif text-2xl">Scripture Collections</h2>
        <span className="muted text-sm">Choose a path</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {COLLECTION_THEMES.map((collection) => {
          const mastery =
            collection.id === 'all'
              ? Math.round(
                  (['bom', 'ot', 'nt', 'dc', 'pgp'] as const).reduce(
                    (sum, id) => sum + collectionMastery(progress, bank, id),
                    0,
                  ) / 5,
                )
              : collectionMastery(progress, bank, collection.id)
          return (
            <button
              key={collection.id}
              className="card overflow-hidden p-3 text-left"
              onClick={() => navigate(`/setup/${collection.id}`)}
            >
              <CollectionArt id={collection.id} />
              <p className="mt-2 font-semibold leading-tight">{collection.name}</p>
              <p className="muted mt-1 text-xs">Mastery {mastery}%</p>
              <div className="progress-track mt-2">
                <div className="progress-fill" style={{ width: `${mastery}%`, background: themeFor(collection.id).accent }} />
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
