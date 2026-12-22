import { CHARACTER_CARDS } from '../config/cards'
import { ACHIEVEMENTS } from '../config/achievements'
import { levelFromXp } from '../config/scoring'
import { addDays, todayKey } from '../game/rng'
import { xpForGame } from '../game/scoring'
import type {
  ActiveGame,
  AnswerRecord,
  Difficulty,
  GameResult,
  PlayableCollectionId,
  PlayerProgress,
  QuestionType,
  TriviaQuestion,
} from '../types'

const emptyBucket = () => ({ answered: 0, correct: 0 })

export function createDefaultProgress(): PlayerProgress {
  return {
    version: 1,
    xp: 0,
    stats: {
      gamesPlayed: 0,
      questionsAnswered: 0,
      correctAnswers: 0,
      highestScore: 0,
      bestStreak: 0,
      currentDailyStreak: 0,
      longestDailyStreak: 0,
      lastPlayDate: null,
      lastDailyDate: null,
      dailyChallengesCompleted: 0,
      perfectGames: 0,
      familyWins: 0,
      byCollection: {
        bom: emptyBucket(),
        ot: emptyBucket(),
        nt: emptyBucket(),
        dc: emptyBucket(),
        pgp: emptyBucket(),
      },
      byDifficulty: {
        easy: emptyBucket(),
        medium: emptyBucket(),
        hard: emptyBucket(),
      },
      byType: {
        trivia: emptyBucket(),
        'who-am-i': emptyBucket(),
        'finish-verse': emptyBucket(),
        'who-said-it': emptyBucket(),
        reference: emptyBucket(),
        'what-happened-next': emptyBucket(),
      },
      masteredFactIds: [],
      seenQuestionIds: [],
      missedQuestionIds: [],
      collectionsPlayed: [],
      playDates: [],
    },
    settings: {
      nickname: '',
      sound: true,
      haptics: true,
      reducedMotion: false,
      theme: 'light',
      preferredCollection: 'all',
      preferredDifficulty: 'easy',
      preferredLength: 10,
      preferredTimer: 0,
      preferredMode: 'mixed',
    },
    unlockedCards: [],
    unlockedAchievements: [],
    dailyHistory: [],
    recentGames: [],
    lastGameSetup: null,
    interruptedGame: null,
    claimedRewardIds: [],
  }
}

export function applyAnswerStats(progress: PlayerProgress, answer: AnswerRecord): PlayerProgress {
  const stats = structuredClone(progress.stats)
  stats.questionsAnswered += 1
  stats.byCollection[answer.collectionId].answered += 1
  stats.byDifficulty[answer.difficulty].answered += 1
  stats.byType[answer.type].answered += 1
  if (!stats.seenQuestionIds.includes(answer.questionId)) stats.seenQuestionIds.push(answer.questionId)
  if (answer.correct) {
    stats.correctAnswers += 1
    stats.byCollection[answer.collectionId].correct += 1
    stats.byDifficulty[answer.difficulty].correct += 1
    stats.byType[answer.type].correct += 1
    if (!stats.masteredFactIds.includes(answer.factId)) stats.masteredFactIds.push(answer.factId)
    stats.missedQuestionIds = stats.missedQuestionIds.filter((id) => id !== answer.questionId)
  } else if (!stats.missedQuestionIds.includes(answer.questionId)) {
    stats.missedQuestionIds.unshift(answer.questionId)
    stats.missedQuestionIds = stats.missedQuestionIds.slice(0, 50)
  }
  return { ...progress, stats }
}

export function finalizeGame(
  progress: PlayerProgress,
  game: ActiveGame,
  bank: TriviaQuestion[],
): { progress: PlayerProgress; result: GameResult; newCards: string[]; newAchievements: string[] } {
  if (progress.claimedRewardIds.includes(game.id) || game.rewardClaimed) {
    const existing = progress.recentGames.find((item) => item.id === game.id)
    return {
      progress,
      result:
        existing ??
        buildResult(game, 0, false),
      newCards: [],
      newAchievements: [],
    }
  }

  const today = todayKey()
  const correctAnswers = game.answers.filter((answer) => answer.correct)
  const perfect = game.answers.length > 0 && correctAnswers.length === game.answers.length
  const dailyScored = game.kind === 'daily' && game.dailyScored !== false
  const xpEarned = xpForGame({
    correctDifficulties: correctAnswers.map((answer) => answer.difficulty),
    perfect,
    daily: Boolean(dailyScored),
  })

  const next = structuredClone(progress)
  next.xp += xpEarned
  next.stats.gamesPlayed += 1
  next.stats.highestScore = Math.max(next.stats.highestScore, game.score)
  next.stats.bestStreak = Math.max(next.stats.bestStreak, game.bestStreak)
  if (perfect) next.stats.perfectGames += 1
  next.stats.lastPlayDate = today
  if (!next.stats.playDates.includes(today)) next.stats.playDates.push(today)
  for (const answer of game.answers) {
    if (!next.stats.collectionsPlayed.includes(answer.collectionId)) {
      next.stats.collectionsPlayed.push(answer.collectionId)
    }
  }

  if (game.kind === 'family' && game.family) {
    const high = Math.max(...game.family.players.map((player) => player.score))
    const winners = game.family.players.filter((player) => player.score === high)
    if (winners.length === 1) next.stats.familyWins += 1
  }

  if (dailyScored && game.dailyDate) {
    const already = next.dailyHistory.some((item) => item.date === game.dailyDate)
    if (!already) {
      next.dailyHistory.unshift({
        date: game.dailyDate,
        score: game.score,
        correct: correctAnswers.length,
        answers: game.answers.map((answer) => answer.correct),
        completedAt: new Date().toISOString(),
      })
      next.stats.dailyChallengesCompleted += 1
      next.stats.currentDailyStreak = updateDailyStreak(next.stats.lastDailyDate, game.dailyDate, next.stats.currentDailyStreak)
      next.stats.longestDailyStreak = Math.max(next.stats.longestDailyStreak, next.stats.currentDailyStreak)
      next.stats.lastDailyDate = game.dailyDate
    }
  }

  const previousBest = progress.stats.highestScore
  const result = buildResult(game, xpEarned, game.score > previousBest)
  next.recentGames = [result, ...next.recentGames].slice(0, 20)
  next.claimedRewardIds = [...next.claimedRewardIds, game.id]
  next.interruptedGame = null

  const newCards = unlockCards(next, bank)
  const newAchievements = unlockAchievements(next, game, bank)
  return { progress: next, result, newCards, newAchievements }
}

function buildResult(game: ActiveGame, xpEarned: number, personalBest: boolean): GameResult {
  const correct = game.answers.filter((answer) => answer.correct).length
  const high = game.family ? Math.max(...game.family.players.map((player) => player.score)) : 0
  return {
    id: game.id,
    kind: game.kind,
    settings: game.settings,
    score: game.score,
    correct,
    total: game.answers.length,
    accuracy: game.answers.length ? Math.round((correct / game.answers.length) * 100) : 0,
    bestStreak: game.bestStreak,
    xpEarned,
    answers: game.answers,
    completedAt: new Date().toISOString(),
    personalBest,
    perfect: game.answers.length > 0 && correct === game.answers.length,
    dailyDate: game.dailyDate,
    familyWinnerIds: game.family?.players.filter((player) => player.score === high).map((player) => player.id),
    familyPlayers: game.family?.players,
  }
}

export function updateDailyStreak(lastDailyDate: string | null, today: string, current: number): number {
  if (!lastDailyDate) return 1
  if (lastDailyDate === today) return current
  if (addDays(lastDailyDate, 1) === today) return current + 1
  return 1
}

export function consecutivePlayDays(progress: PlayerProgress, today = todayKey()): number {
  if (!progress.stats.lastPlayDate) return 0
  if (progress.stats.lastPlayDate !== today && progress.stats.lastPlayDate !== addDays(today, -1)) return 0
  const dates = new Set(progress.stats.playDates)
  let streak = 0
  let cursor = dates.has(today) ? today : addDays(today, -1)
  while (dates.has(cursor)) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

function unlockCards(progress: PlayerProgress, bank: TriviaQuestion[]): string[] {
  const unlocked = new Set(progress.unlockedCards.map((card) => card.id))
  const newly: string[] = []
  for (const card of CHARACTER_CARDS) {
    if (unlocked.has(card.id)) continue
    if (cardProgress(progress, card.id, bank) >= cardTarget(card.id)) {
      progress.unlockedCards.push({ id: card.id, unlockedAt: new Date().toISOString() })
      newly.push(card.id)
    }
  }
  return newly
}

export function cardTarget(cardId: string): number {
  const card = CHARACTER_CARDS.find((item) => item.id === cardId)
  if (!card) return 1
  if (card.unlock.type === 'correct-character') return card.unlock.count
  if (card.unlock.type === 'collection-correct') return card.unlock.count
  if (card.unlock.type === 'games-played') return card.unlock.count
  if (card.unlock.type === 'daily-complete') return card.unlock.count
  return card.unlock.count
}

export function cardProgress(progress: PlayerProgress, cardId: string, bank: TriviaQuestion[]): number {
  const card = CHARACTER_CARDS.find((item) => item.id === cardId)
  if (!card) return 0
  if (card.unlock.type === 'correct-character') {
    const characterId = card.unlock.characterId
    const facts = new Set(
      bank
        .filter((question) => question.relatedCharacterIds?.includes(characterId))
        .map((question) => question.factId),
    )
    return progress.stats.masteredFactIds.filter((factId) => facts.has(factId)).length
  }
  if (card.unlock.type === 'collection-correct') {
    return progress.stats.byCollection[card.unlock.collectionId].correct
  }
  if (card.unlock.type === 'games-played') return progress.stats.gamesPlayed
  if (card.unlock.type === 'daily-complete') return progress.stats.dailyChallengesCompleted
  return progress.unlockedCards.length
}

function unlockAchievements(progress: PlayerProgress, game: ActiveGame, bank: TriviaQuestion[]): string[] {
  const unlocked = new Set(progress.unlockedAchievements.map((item) => item.id))
  const newly: string[] = []
  for (const achievement of ACHIEVEMENTS) {
    if (unlocked.has(achievement.id)) continue
    if (achievementProgress(progress, achievement.id, bank, game) >= achievement.target) {
      progress.unlockedAchievements.push({ id: achievement.id, unlockedAt: new Date().toISOString() })
      newly.push(achievement.id)
    }
  }
  return newly
}

export function achievementProgress(
  progress: PlayerProgress,
  achievementId: string,
  bank: TriviaQuestion[],
  game?: ActiveGame,
): number {
  const stats = progress.stats
  switch (achievementId) {
    case 'first-steps':
      return stats.gamesPlayed
    case 'perfect-ten':
      return progress.recentGames.some((item) => item.total === 10 && item.correct === 10) ||
        (game?.answers.length === 10 && game.answers.every((answer) => answer.correct))
        ? 1
        : 0
    case 'on-fire':
      return stats.bestStreak
    case 'dedicated-reader':
    case 'thirty-days':
      return consecutivePlayDays(progress)
    case 'bom-scholar':
      return masteredInCollection(progress, bank, 'bom')
    case 'ot-scholar':
      return masteredInCollection(progress, bank, 'ot')
    case 'nt-scholar':
      return masteredInCollection(progress, bank, 'nt')
    case 'dc-scholar':
      return masteredInCollection(progress, bank, 'dc')
    case 'pgp-scholar':
      return masteredInCollection(progress, bank, 'pgp')
    case 'explorer':
      return stats.collectionsPlayed.length
    case 'family-champion':
      return stats.familyWins
    case 'collector':
    case 'master-collector':
      return progress.unlockedCards.length
    case 'daily-devotion':
    case 'daily-first':
      return stats.dailyChallengesCompleted
    case 'against-the-odds':
      return progress.recentGames.some(
        (item) => item.perfect && item.settings.difficulty === 'hard',
      ) || (game?.settings.difficulty === 'hard' && game.answers.every((answer) => answer.correct))
        ? 1
        : 0
    case 'century':
    case 'thousand-club':
      return stats.correctAnswers
    case 'quick-study':
      return stats.gamesPlayed
    case 'perfect-daily':
      return progress.dailyHistory.some((item) => item.correct === 5) ? 1 : 0
    case 'reader-path':
      return progress.claimedRewardIds.includes('read-scripture') ? 1 : 0
    default:
      return 0
  }
}

export function masteredInCollection(
  progress: PlayerProgress,
  bank: TriviaQuestion[],
  collectionId: PlayableCollectionId,
): number {
  const facts = new Set(bank.filter((question) => question.collectionId === collectionId).map((question) => question.factId))
  return progress.stats.masteredFactIds.filter((factId) => facts.has(factId)).length
}

export function collectionMastery(
  progress: PlayerProgress,
  bank: TriviaQuestion[],
  collectionId: PlayableCollectionId,
): number {
  const facts = new Set(bank.filter((question) => question.collectionId === collectionId).map((question) => question.factId))
  if (facts.size === 0) return 0
  const mastered = progress.stats.masteredFactIds.filter((factId) => facts.has(factId)).length
  return Math.round((mastered / facts.size) * 100)
}

export function playerLevel(progress: PlayerProgress): number {
  return levelFromXp(progress.xp)
}

export function markScriptureRead(progress: PlayerProgress): PlayerProgress {
  if (progress.claimedRewardIds.includes('read-scripture')) return progress
  return { ...progress, claimedRewardIds: [...progress.claimedRewardIds, 'read-scripture'] }
}

export type { Difficulty, QuestionType }
