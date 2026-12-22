import { useNavigate } from 'react-router-dom'
import { QUESTION_BANK_VERSION } from '../config/app'
import { selectDailyQuestions } from '../game/selection'
import { todayKey } from '../game/rng'
import { useAppState } from '../state/AppState'

export function DailyScreen() {
  const navigate = useNavigate()
  const { bank, progress, setActiveGame } = useAppState()
  const today = todayKey()
  const existing = progress.dailyHistory.find((item) => item.date === today)

  function start(scored: boolean) {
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
      <button className="btn btn-ghost mb-4" onClick={() => navigate('/')}>Back</button>
      <h1 className="serif text-4xl">Daily Challenge</h1>
      <p className="muted mt-2">Five questions, the same for every player today.</p>
      {existing ? (
        <div className="card mt-4 p-4">
          <p className="font-semibold">Today’s scored attempt is complete.</p>
          <p className="mt-2">{existing.correct}/5 correct · {existing.score} points</p>
          <button className="btn btn-gold mt-4 w-full" onClick={() => start(false)}>Practice Replay</button>
        </div>
      ) : (
        <button className="btn btn-gold mt-5 w-full" onClick={() => start(true)}>Start Today’s Challenge</button>
      )}
    </div>
  )
}
