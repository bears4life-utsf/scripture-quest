import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CHARACTER_CARDS } from '../config/cards'
import { ACHIEVEMENTS } from '../config/achievements'
import { levelFromXp, xpForLevel } from '../config/scoring'
import { createStandardGame } from '../game/start'
import { dailyShareText, gameShareText, shareText, dayNumber } from '../services/share'
import { useAppState } from '../state/AppState'

export function ResultsScreen() {
  const navigate = useNavigate()
  const { lastResult, progress, bank, newCards, newAchievements, setActiveGame } = useAppState()
  const [review, setReview] = useState(false)
  const [shareStatus, setShareStatus] = useState('')
  const [shownXp, setShownXp] = useState(0)

  useEffect(() => {
    if (!lastResult) return
    if (progress.settings.reducedMotion) {
      setShownXp(lastResult.xpEarned)
      return
    }
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 700)
      setShownXp(Math.round(lastResult.xpEarned * t))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [lastResult, progress.settings.reducedMotion])

  if (!lastResult) {
    return (
      <div className="screen">
        <button className="btn btn-navy" onClick={() => navigate('/')}>Home</button>
      </div>
    )
  }

  const level = levelFromXp(progress.xp)
  const currentFloor = xpForLevel(level)
  const nextFloor = xpForLevel(level + 1)
  const span = Math.max(1, nextFloor - currentFloor)
  const toward = Math.min(100, Math.round(((progress.xp - currentFloor) / span) * 100))
  const message = lastResult.perfect
    ? 'Perfect game. That was masterful.'
    : lastResult.personalBest
      ? 'A new personal best.'
      : lastResult.correct >= lastResult.total / 2
        ? 'Well played. Ready for another round?'
        : 'Good effort. Another round will help it stick.'

  async function share() {
    if (!lastResult) return
    const text =
      lastResult.kind === 'daily' && lastResult.dailyDate
        ? dailyShareText({
            dayNumber: dayNumber(lastResult.dailyDate),
            results: lastResult.answers.map((answer) => answer.correct),
            correct: lastResult.correct,
            streak: progress.stats.currentDailyStreak,
          })
        : gameShareText({ score: lastResult.score, correct: lastResult.correct, total: lastResult.total })
    const status = await shareText(text)
    setShareStatus(status === 'copied' ? 'Copied' : status === 'shared' ? 'Shared' : 'Unable to share')
  }

  function playAgain() {
    if (!lastResult) return
    if (lastResult.kind === 'daily') {
      navigate('/daily')
      return
    }
    if (lastResult.kind === 'family') {
      navigate('/family')
      return
    }
    const game = createStandardGame({ bank, progress, settings: lastResult.settings })
    if (!game) {
      navigate('/')
      return
    }
    setActiveGame(game)
    navigate('/game')
  }

  return (
    <div className={`screen results-screen ${lastResult.perfect ? 'perfect-results' : ''}`}>
      {lastResult.perfect && <div className="confetti" aria-hidden="true" />}
      <p className="serif results-score">{lastResult.correct}/{lastResult.total}</p>
      <h1 className="serif page-title">{lastResult.perfect ? 'Perfect' : 'Game complete'}</h1>
      <p className="results-message">{message}</p>
      <p className="results-xp">+{shownXp} XP</p>
      <div className="level-meter" aria-label={`Level ${level} progress`}>
        <div className="level-meter-fill" style={{ width: `${toward}%` }} />
      </div>
      <p className="muted text-sm">Level {level} · {toward}% to next level</p>

      {(newCards.length > 0 || newAchievements.length > 0) && (
        <section className="reward-reveal">
          {newCards.map((id) => (
            <p key={id}>New collectible · {CHARACTER_CARDS.find((card) => card.id === id)?.name}</p>
          ))}
          {newAchievements.map((id) => (
            <p key={id} className="serif">Achievement · {ACHIEVEMENTS.find((item) => item.id === id)?.name}</p>
          ))}
        </section>
      )}

      {lastResult.familyPlayers && (
        <section className="card mt-4 p-4">
          {lastResult.familyPlayers.map((player) => (
            <p key={player.id} className="flex justify-between py-1">
              <span>{player.name}</span>
              <span>{player.score}</span>
            </p>
          ))}
        </section>
      )}

      <div className="results-actions">
        <button className="btn btn-gold start-game" onClick={playAgain}>Play Again</button>
        <button className="btn btn-ghost" onClick={() => void share()}>Share</button>
        <button className="btn btn-ghost" onClick={() => setReview((value) => !value)}>Review Answers</button>
        <button className="btn btn-ghost" onClick={() => navigate('/')}>Home</button>
      </div>
      {shareStatus && <p className="muted mt-2 text-sm">{shareStatus}</p>}

      {review && (
        <div className="mt-5 grid gap-3">
          {lastResult.answers.map((answer, index) => (
            <article key={answer.questionId} className="card p-4">
              <p className="font-semibold">{index + 1}. {answer.question}</p>
              <p className="mt-2 text-sm">Your answer: {answer.selectedAnswer ?? 'No answer'}</p>
              <p className="text-sm">Correct answer: {answer.correctAnswer}</p>
              <p className="muted mt-2 text-sm">{answer.explanation}</p>
              <p className="muted text-sm">{answer.scriptureReferences.join(' · ')}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
