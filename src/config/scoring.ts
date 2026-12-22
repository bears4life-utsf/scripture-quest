import type { Difficulty } from '../types'

export const BASE_POINTS: Record<Difficulty, number> = {
  easy: 100,
  medium: 200,
  hard: 300,
}

export const STREAK_MULTIPLIERS = [
  { streak: 10, multiplier: 2 },
  { streak: 5, multiplier: 1.5 },
  { streak: 3, multiplier: 1.25 },
] as const

export const XP_CORRECT: Record<Difficulty, number> = {
  easy: 10,
  medium: 20,
  hard: 30,
}

export const XP_COMPLETE_GAME = 25
export const XP_PERFECT_GAME = 50
export const XP_DAILY_CHALLENGE = 50

export const LEVEL_TITLES = [
  'Explorer',
  'Student',
  'Reader',
  'Researcher',
  'Historian',
  'Scholar',
  'Scribe',
  'Master Scholar',
  'Scripture Expert',
  'Scripture Legend',
] as const

export function xpForLevel(level: number): number {
  if (level <= 1) return 0
  return Math.round(80 * (level - 1) ** 1.45)
}

export function levelFromXp(xp: number): number {
  let level = 1
  while (xpForLevel(level + 1) <= xp && level < 99) {
    level += 1
  }
  return level
}

export function titleForLevel(level: number): string {
  const index = Math.min(LEVEL_TITLES.length - 1, Math.floor((level - 1) / 2))
  return LEVEL_TITLES[index]
}

export function streakMultiplier(streak: number): number {
  for (const rule of STREAK_MULTIPLIERS) {
    if (streak >= rule.streak) return rule.multiplier
  }
  return 1
}

export function pointsForAnswer(difficulty: Difficulty, streakAfterAnswer: number): number {
  return Math.round(BASE_POINTS[difficulty] * streakMultiplier(streakAfterAnswer))
}
