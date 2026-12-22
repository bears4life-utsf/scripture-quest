import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Flame, Settings, Users } from 'lucide-react'
import { Logo } from '../illustrations/Logo'
import { consecutivePlayDays } from '../services/progress'
import { todayKey } from '../game/rng'
import { unfinishedGameSummary } from '../game/start'
import { LeaveGameSheet } from '../components/LeaveGameSheet'
import { useAppState } from '../state/AppState'

export function HomeScreen() {
  const navigate = useNavigate()
  const { progress, activeGame, setActiveGame } = useAppState()
  const [showQuit, setShowQuit] = useState(false)
  const today = todayKey()
  const dailyDone = progress.dailyHistory.some((item) => item.date === today)
  const streak = consecutivePlayDays(progress)

  function continueGame() {
    if (!activeGame) return
    if (activeGame.kind === 'family' && activeGame.family?.phase === 'pass') {
      navigate('/family/pass')
      return
    }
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

      {activeGame && (
        <div className="mt-6">
          <button className="btn btn-gold play-now" onClick={continueGame}>Continue Game</button>
          <p className="preference-line">{unfinishedGameSummary(activeGame)}</p>
          <button className="text-action quit-game" onClick={() => setShowQuit(true)}>Quit Game</button>
        </div>
      )}

      <section className="featured-card mt-6 p-5">
        <p className="daily-kicker text-sm uppercase tracking-[0.18em]">Daily Challenge</p>
        <h1 className="serif mt-1 text-3xl text-[#F8F6F0]">Five questions for today</h1>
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

      <button className="btn btn-navy mt-4 w-full text-lg" onClick={() => navigate('/play')}>
        Play Trivia
      </button>

      <button className="family-row mt-3" onClick={() => navigate('/family')}>
        <Users size={18} />
        Family Mode
      </button>

      {showQuit && activeGame && (
        <LeaveGameSheet
          canLeave={false}
          onKeepPlaying={() => setShowQuit(false)}
          onQuit={() => {
            setActiveGame(null)
            setShowQuit(false)
          }}
        />
      )}
    </div>
  )
}
