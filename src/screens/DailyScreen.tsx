import { useNavigate } from 'react-router-dom'
import { QUESTION_BANK_VERSION } from '../config/app'
import { selectDailyQuestions } from '../game/selection'
import { todayKey } from '../game/rng'
import { confirmReplaceGame } from '../game/start'
import { useAppState } from '../state/AppState'

export function DailyScreen() {
  const navigate = useNavigate()
  const { bank, progress, activeGame, setActiveGame } = useAppState()
  const today = todayKey()
  const existing = progress.dailyHistory.find((item) => item.date === today)

  function start(scored: boolean) {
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
      dailyScored: scored,
      rewardClaimed: false,
    })
    navigate('/game')
  }

  return (
    <div className="screen">
      <button className="text-action mb-4" onClick={() => navigate('/')}>Back</button>
      <h1 className="serif text-4xl">Daily Challenge</h1>
      {existing ? (
        <div className="mt-5">
          <p className="serif text-5xl">{existing.correct}/5</p>
          <p className="muted mt-2">Completed</p>
          <button className="btn btn-gold mt-6 w-full" onClick={() => start(false)}>Practice Replay</button>
        </div>
      ) : (
        <button className="btn btn-gold mt-6 w-full" onClick={() => start(true)}>Play</button>
      )}
    </div>
  )
}
