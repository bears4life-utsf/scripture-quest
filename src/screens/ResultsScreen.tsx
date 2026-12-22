import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CHARACTER_CARDS } from '../config/cards'
import { ACHIEVEMENTS } from '../config/achievements'
import { createStandardGame } from '../game/start'
import { dailyShareText, gameShareText, shareText, dayNumber } from '../services/share'
import { useAppState } from '../state/AppState'

export function ResultsScreen() {
  const navigate = useNavigate()
  const { lastResult, progress, bank, newCards, newAchievements, setActiveGame } = useAppState()
  const [review, setReview] = useState(false)
  const [details, setDetails] = useState(false)
  const [shareStatus, setShareStatus] = useState('')

  if (!lastResult) {
    return (
      <div className="screen">
        <button className="btn btn-navy" onClick={() => navigate('/')}>Home</button>
      </div>
    )
  }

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
    <div className="screen results-screen">
      <p className="serif results-score">{lastResult.correct}/{lastResult.total}</p>
      <h1 className="serif mt-2 text-3xl">{lastResult.perfect ? 'Perfect' : lastResult.correct >= lastResult.total / 2 ? 'Well done' : 'Keep going'}</h1>
      <p className="muted mt-2">+{lastResult.xpEarned} XP</p>
      {lastResult.personalBest && <p className="mt-2 font-semibold text-[var(--success)]">New personal best</p>}

      {(newCards.length > 0 || newAchievements.length > 0) && (
        <section className="card mt-5 p-4">
          {newCards.map((id) => (
            <p key={id}>New card · {CHARACTER_CARDS.find((card) => card.id === id)?.name}</p>
          ))}
          {newAchievements.map((id) => (
            <p key={id}>Achievement · {ACHIEVEMENTS.find((item) => item.id === id)?.name}</p>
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

      <div className="mt-6 grid gap-2">
        <button className="btn btn-gold" onClick={playAgain}>Play Again</button>
        <button className="btn btn-ghost" onClick={() => void share()}>Share</button>
        <button className="btn btn-ghost" onClick={() => setReview((value) => !value)}>Review Answers</button>
        <button className="btn btn-ghost" onClick={() => navigate('/')}>Home</button>
      </div>
      {shareStatus && <p className="muted mt-2 text-sm">{shareStatus}</p>}

      <button className="text-action mt-4" onClick={() => setDetails((value) => !value)}>
        {details ? 'Hide details' : 'Details'}
      </button>
      {details && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="card p-3"><p className="muted text-xs">Score</p><p className="font-semibold">{lastResult.score}</p></div>
          <div className="card p-3"><p className="muted text-xs">Accuracy</p><p className="font-semibold">{lastResult.accuracy}%</p></div>
          <div className="card p-3"><p className="muted text-xs">Best Streak</p><p className="font-semibold">{lastResult.bestStreak}</p></div>
        </div>
      )}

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
