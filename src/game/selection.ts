import { PLAYABLE_COLLECTIONS } from '../config/collections'
import type {
  CollectionId,
  Difficulty,
  DifficultyChoice,
  GameMode,
  PlayableCollectionId,
  QuestionType,
  ShuffledQuestion,
  TriviaQuestion,
} from '../types'
import { hashString, mulberry32, shuffle } from './rng'

export function collectionsFor(collectionId: CollectionId): PlayableCollectionId[] {
  return collectionId === 'all' ? PLAYABLE_COLLECTIONS : [collectionId]
}

export function matchesMode(question: TriviaQuestion, mode: GameMode): boolean {
  return mode === 'mixed' || question.type === mode
}

export function matchesDifficulty(question: TriviaQuestion, difficulty: DifficultyChoice): boolean {
  return difficulty === 'mixed' || question.difficulty === difficulty
}

export function availableQuestions(
  bank: TriviaQuestion[],
  collectionId: CollectionId,
  difficulty: DifficultyChoice,
  mode: GameMode,
): TriviaQuestion[] {
  const collections = new Set(collectionsFor(collectionId))
  return bank.filter(
    (question) =>
      collections.has(question.collectionId) &&
      matchesDifficulty(question, difficulty) &&
      matchesMode(question, mode),
  )
}

export function shuffleAnswers(question: TriviaQuestion, random: () => number = Math.random): ShuffledQuestion {
  return {
    ...question,
    answers: shuffle([question.correctAnswer, ...question.incorrectAnswers], random),
  }
}

export function selectQuestions(options: {
  bank: TriviaQuestion[]
  collectionId: CollectionId
  difficulty: DifficultyChoice
  mode: GameMode
  length: number
  seenQuestionIds?: string[]
  missedQuestionIds?: string[]
  random?: () => number
}): ShuffledQuestion[] {
  const random = options.random ?? Math.random
  const pool = availableQuestions(options.bank, options.collectionId, options.difficulty, options.mode)
  const seen = new Set(options.seenQuestionIds ?? [])
  const missed = new Set(options.missedQuestionIds ?? [])
  const unseen = pool.filter((question) => !seen.has(question.id))
  const missedPool = pool.filter((question) => missed.has(question.id))
  const remainder = pool.filter((question) => seen.has(question.id) && !missed.has(question.id))
  const ordered = [...shuffle(unseen, random), ...shuffle(missedPool, random), ...shuffle(remainder, random)]

  const selected: TriviaQuestion[] = []
  const usedFacts = new Set<string>()
  const usedVerses = new Set<string>()
  for (const question of ordered) {
    if (selected.length >= options.length) break
    if (usedFacts.has(question.factId)) continue
    const verses = verseKeys(question)
    if (verses.some((verse) => usedVerses.has(verse))) continue
    usedFacts.add(question.factId)
    for (const verse of verses) usedVerses.add(verse)
    selected.push(question)
  }

  return selected.map((question) => shuffleAnswers(question, random))
}

export function selectDailyQuestions(bank: TriviaQuestion[], dateKey: string, version: string): ShuffledQuestion[] {
  const random = mulberry32(hashString(`${dateKey}|${version}`))
  const plan: Array<{ collectionId: PlayableCollectionId; difficulty: Difficulty }> = [
    { collectionId: 'bom', difficulty: 'easy' },
    { collectionId: 'ot', difficulty: 'easy' },
    { collectionId: 'nt', difficulty: 'medium' },
    { collectionId: 'dc', difficulty: 'medium' },
    { collectionId: 'pgp', difficulty: 'hard' },
  ]
  const chosen: TriviaQuestion[] = []
  const usedFacts = new Set<string>()
  const usedVerses = new Set<string>()

  for (const slot of plan) {
    const pool = bank.filter(
      (question) =>
        question.collectionId === slot.collectionId &&
        question.difficulty === slot.difficulty &&
        !usedFacts.has(question.factId) &&
        !verseKeys(question).some((verse) => usedVerses.has(verse)),
    )
    const pick = shuffle(pool, random)[0]
    if (pick) {
      chosen.push(pick)
      usedFacts.add(pick.factId)
      for (const verse of verseKeys(pick)) usedVerses.add(verse)
    }
  }

  return chosen.map((question) => shuffleAnswers(question, random))
}

function verseKeys(question: TriviaQuestion): string[] {
  return question.sourceVerseIds.length > 0 ? question.sourceVerseIds : question.scriptureReferences
}

export function modeLabel(mode: GameMode): string {
  const labels: Record<GameMode, string> = {
    mixed: 'Mixed',
    trivia: 'Scripture Trivia',
    'who-am-i': 'Who Am I?',
    'finish-verse': 'Finish the Verse',
    'who-said-it': 'Who Said It?',
    reference: 'Where Is It Written?',
    'what-happened-next': 'What Happened Next?',
  }
  return labels[mode]
}

export function typeLabel(type: QuestionType): string {
  return modeLabel(type)
}
