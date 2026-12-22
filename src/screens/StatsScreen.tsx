import { useNavigate } from 'react-router-dom'
import { ACHIEVEMENTS } from '../config/achievements'
import { CHARACTER_CARDS } from '../config/cards'
import { PLAYABLE_COLLECTIONS, themeFor } from '../config/collections'
import { levelFromXp, titleForLevel } from '../config/scoring'
import { selectQuestions } from '../game/selection'
import { achievementProgress, collectionMastery, consecutivePlayDays } from '../services/progress'
import { useAppState } from '../state/AppState'

export function StatsScreen() {
  const navigate = useNavigate()
  const { progress, bank, setActiveGame } = useAppState()
  const accuracy = progress.stats.questionsAnswered
    ? Math.round((progress.stats.correctAnswers / progress.stats.questionsAnswered) * 100)
    : 0

  function practiceMissed() {
    const missed = bank.filter((question) => progress.stats.missedQuestionIds.includes(question.id))
    if (missed.length === 0) return
    const questions = selectQuestions({
      bank: missed,
      collectionId: 'all',
      difficulty: 'mixed',
      mode: 'mixed',
      length: Math.min(10, missed.length),
    })
    setActiveGame({
      id: crypto.randomUUID(),
      kind: 'practice',
      settings: { collectionId: 'all', difficulty: 'mixed', mode: 'mixed', length: 10, timer: 0 },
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
      <h1 className="serif text-4xl">Statistics</h1>
      <p className="muted mt-2">
        Mastery counts unique verified facts you have answered correctly, not repeated attempts at the same fact.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Games" value={String(progress.stats.gamesPlayed)} />
        <Stat label="Answered" value={String(progress.stats.questionsAnswered)} />
        <Stat label="Correct" value={String(progress.stats.correctAnswers)} />
        <Stat label="Accuracy" value={`${accuracy}%`} />
        <Stat label="Highest Score" value={String(progress.stats.highestScore)} />
        <Stat label="Best Streak" value={String(progress.stats.bestStreak)} />
        <Stat label="Daily Streak" value={String(progress.stats.currentDailyStreak)} />
        <Stat label="Longest Daily" value={String(progress.stats.longestDailyStreak)} />
        <Stat label="XP" value={String(progress.xp)} />
        <Stat label="Level" value={`${levelFromXp(progress.xp)} · ${titleForLevel(levelFromXp(progress.xp))}`} />
        <Stat label="Cards" value={`${progress.unlockedCards.length}/${CHARACTER_CARDS.length}`} />
        <Stat label="Achievements" value={`${progress.unlockedAchievements.length}/${ACHIEVEMENTS.length}`} />
        <Stat label="Play Streak" value={String(consecutivePlayDays(progress))} />
      </div>

      <h2 className="serif mt-6 text-2xl">Collection mastery</h2>
      <div className="mt-3 grid gap-3">
        {PLAYABLE_COLLECTIONS.map((id) => {
          const mastery = collectionMastery(progress, bank, id)
          const bucket = progress.stats.byCollection[id]
          const collectionAccuracy = bucket.answered ? Math.round((bucket.correct / bucket.answered) * 100) : 0
          return (
            <div key={id} className="card p-3">
              <div className="flex justify-between text-sm">
                <span>{themeFor(id).name}</span>
                <span>{mastery}% mastery · {collectionAccuracy}% accuracy</span>
              </div>
              <div className="progress-track mt-2">
                <div className="progress-fill" style={{ width: `${mastery}%` }} />
              </div>
            </div>
          )
        })}
      </div>

      <h2 className="serif mt-6 text-2xl">Achievements</h2>
      <div className="mt-3 grid gap-2">
        {ACHIEVEMENTS.map((achievement) => {
          const value = Math.min(achievement.target, achievementProgress(progress, achievement.id, bank))
          const unlocked = progress.unlockedAchievements.some((item) => item.id === achievement.id)
          return (
            <div key={achievement.id} className="card p-3">
              <div className="flex justify-between gap-3">
                <div>
                  <p className="font-semibold">{achievement.name}</p>
                  <p className="muted text-sm">{achievement.description}</p>
                </div>
                <span className="text-sm">{unlocked ? 'Unlocked' : `${value}/${achievement.target}`}</span>
              </div>
            </div>
          )
        })}
      </div>

      <button className="btn btn-gold mt-5 w-full" onClick={practiceMissed} disabled={progress.stats.missedQuestionIds.length === 0}>
        Practice Missed Questions
      </button>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3">
      <p className="muted text-xs">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  )
}
