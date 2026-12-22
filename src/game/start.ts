import { themeFor } from '../config/collections'
import { selectQuestions } from './selection'
import type { ActiveGame, CollectionId, GameSettings, PlayerProgress, TriviaQuestion } from '../types'

export function quickPlaySettings(progress: PlayerProgress): GameSettings {
  return {
    collectionId: progress.settings.preferredCollection ?? 'all',
    difficulty: progress.settings.preferredDifficulty,
    mode: progress.settings.preferredMode,
    length: progress.settings.preferredLength,
    timer: progress.settings.preferredTimer,
  }
}

export function preferenceSummary(settings: GameSettings): string {
  const collection = themeFor(settings.collectionId).name
  const difficulty = settings.difficulty === 'mixed' ? 'Mixed' : settings.difficulty[0].toUpperCase() + settings.difficulty.slice(1)
  return `${collection} · ${difficulty} · ${settings.length} questions`
}

export function unfinishedGameSummary(game: ActiveGame): string {
  return `${themeFor(game.settings.collectionId).name} · Question ${game.currentIndex + 1} of ${game.questions.length}`
}

export function createStandardGame(options: {
  bank: TriviaQuestion[]
  progress: PlayerProgress
  settings: GameSettings
}): ActiveGame | null {
  const questions = selectQuestions({
    bank: options.bank,
    collectionId: options.settings.collectionId,
    difficulty: options.settings.difficulty,
    mode: options.settings.mode,
    length: options.settings.length,
    seenQuestionIds: options.progress.stats.seenQuestionIds,
    missedQuestionIds: options.progress.stats.missedQuestionIds,
  })
  if (questions.length === 0) return null
  return {
    id: crypto.randomUUID(),
    kind: 'standard',
    settings: options.settings,
    questions,
    currentIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    answers: [],
    startedAt: new Date().toISOString(),
    rewardClaimed: false,
  }
}

export function rememberSettings(progress: PlayerProgress, settings: GameSettings): PlayerProgress {
  return {
    ...progress,
    lastGameSetup: settings,
    settings: {
      ...progress.settings,
      preferredCollection: settings.collectionId,
      preferredDifficulty: settings.difficulty,
      preferredLength: settings.length,
      preferredTimer: settings.timer,
      preferredMode: settings.mode,
    },
  }
}

export function confirmReplaceGame(activeGame: ActiveGame | null): boolean {
  if (!activeGame) return true
  return window.confirm('Start a new game? Your unfinished game will be lost.')
}

export type { CollectionId }
