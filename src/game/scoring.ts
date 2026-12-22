import { pointsForAnswer, XP_COMPLETE_GAME, XP_CORRECT, XP_DAILY_CHALLENGE, XP_PERFECT_GAME } from '../config/scoring'
import type { Difficulty } from '../types'

export function scoreAnswer(difficulty: Difficulty, correct: boolean, currentStreak: number): {
  points: number
  nextStreak: number
} {
  if (!correct) {
    return { points: 0, nextStreak: 0 }
  }
  const nextStreak = currentStreak + 1
  return { points: pointsForAnswer(difficulty, nextStreak), nextStreak }
}

export function xpForGame(options: {
  correctDifficulties: Difficulty[]
  perfect: boolean
  daily: boolean
}): number {
  const answerXp = options.correctDifficulties.reduce((sum, difficulty) => sum + XP_CORRECT[difficulty], 0)
  return (
    answerXp +
    XP_COMPLETE_GAME +
    (options.perfect ? XP_PERFECT_GAME : 0) +
    (options.daily ? XP_DAILY_CHALLENGE : 0)
  )
}
