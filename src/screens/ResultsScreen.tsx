import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CHARACTER_CARDS } from '../config/cards'
import { ACHIEVEMENTS } from '../config/achievements'
import { levelFromXp, titleForLevel, xpForLevel } from '../config/scoring'
import { dailyShareText, gameShareText, shareText, dayNumber } from '../services/share'
import { useAppState } from '../state/AppState'

export function ResultsScreen() {
  const navigate = useNavigate()
  const { lastResult, progress, newCards, newAchievements } = useAppState()
  const [review, setReview] = useState(false)
  const [shareStatus, setShareStatus] = useState('')

  if (!lastResult) {
    return (
      <div className="screen">
        <p>No results to show.</p>
        <button className="btn btn-navy mt-4" onClick={() => navigate('/')}>Return Home</button>
      </div>
    )
  }

  const level = levelFromXp(progress.xp)
  const nextXp = xpForLevel(level + 1)
  const prevXp = xpForLevel(level)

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
    setShareStatus(status === 'copied' ? 'Copied to clipboard' : status === 'shared' ? 'Shared' : 'Unable to share')
  }

  return (
    <div className="screen">
      <p className="text-sm uppercase tracking-[0.16em] text-[var(--gold)]">Quest Complete</p>
      <h1 className="serif text-4xl">{lastResult.perfect ? 'A perfect journey' : 'Well traveled'}</h1>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Score" value={String(lastResult.score)} />
        <Stat label="Correct" value={`${lastResult.correct}/${lastResult.total}`} />
        <Stat label="Accuracy" value={`${lastResult.accuracy}%`} />
        <Stat label="Best Streak" value={String(lastResult.bestStreak)} />
        <Stat label="XP Earned" value={String(lastResult.xpEarned)} />
        <Stat label="Level" value={`${level} · ${titleForLevel(level)}`} />
      </div>
      {lastResult.personalBest && <p className="mt-3 font-semibold text-[var(--success)]">New personal best</p>}
      <div className="progress-track mt-4">
        <div className="progress-fill" style={{ width: `${Math.min(100, ((progress.xp - prevXp) / Math.max(1, nextXp - prevXp)) * 100)}%` }} />
      </div>
      {newCards.length > 0 && (
        <section className="card mt-4 p-4">
          <h2 className="serif text-2xl">New cards</h2>
          {newCards.map((id) => (
            <p key={id}>{CHARACTER_CARDS.find((card) => card.id === id)?.name}</p>
          ))}
        </section>
      )}
      {newAchievements.length > 0 && (
        <section className="card mt-4 p-4">
          <h2 className="serif text-2xl">Achievements</h2>
          {newAchievements.map((id) => (
            <p key={id}>{ACHIEVEMENTS.find((item) => item.id === id)?.name}</p>
          ))}
        </section>
      )}
      {lastResult.familyPlayers && (
        <section className="card mt-4 p-4">
          <h2 className="serif text-2xl">Family scoreboard</h2>
          {lastResult.familyPlayers.map((player) => (
            <p key={player.id}>{player.name}: {player.score}</p>
          ))}
        </section>
      )}
      <div className="mt-5 grid gap-2">
        <button className="btn btn-gold" onClick={() => navigate(lastResult.kind === 'daily' ? '/daily' : `/setup/${lastResult.settings.collectionId}`)}>Play Again</button>
        <button className="btn btn-navy" onClick={() => setReview((value) => !value)}>Review Answers</button>
        <button className="btn btn-ghost" onClick={() => navigate('/play')}>Change Game</button>
        <button className="btn btn-ghost" onClick={() => void share()}>Share Results</button>
        <button className="btn btn-ghost" onClick={() => navigate('/')}>Return Home</button>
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3">
      <p className="muted text-xs">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  )
}
