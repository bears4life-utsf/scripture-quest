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

export type MixedCategory =
  | 'story'
  | 'who-am-i'
  | 'people-places'
  | 'what-happened-next'
  | 'who-said-it'
  | 'finish-verse'
  | 'reference'

export const MIXED_WEIGHTS: Record<MixedCategory, number> = {
  story: 40,
  'who-am-i': 20,
  'people-places': 15,
  'what-happened-next': 10,
  'who-said-it': 5,
  'finish-verse': 5,
  reference: 5,
}

export const EASY_MIXED_WEIGHTS: Record<MixedCategory, number> = {
  story: 50,
  'who-am-i': 25,
  'people-places': 15,
  'what-happened-next': 8,
  'who-said-it': 2,
  'finish-verse': 0,
  reference: 0,
}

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

export function mixedCategory(question: TriviaQuestion): MixedCategory {
  if (question.type === 'who-am-i') return 'who-am-i'
  if (question.type === 'what-happened-next') return 'what-happened-next'
  if (question.type === 'who-said-it') return 'who-said-it'
  if (question.type === 'finish-verse') return 'finish-verse'
  if (question.type === 'reference') return 'reference'
  const prompt = question.question.toLowerCase()
  const tags = question.tags.map((tag) => tag.toLowerCase())
  if (
    prompt.startsWith('who ') ||
    prompt.startsWith('where ') ||
    prompt.includes('which city') ||
    prompt.includes('which land') ||
    tags.includes('place') ||
    tags.includes('people')
  ) {
    return 'people-places'
  }
  return 'story'
}

function verseKeys(question: TriviaQuestion): string[] {
  return question.sourceVerseIds.length > 0 ? question.sourceVerseIds : question.scriptureReferences
}

function characterKeys(question: TriviaQuestion): string[] {
  return question.relatedCharacterIds ?? []
}

function priorityBuckets(pool: TriviaQuestion[], seen: Set<string>, missed: Set<string>, random: () => number) {
  const unseen = pool.filter((question) => !seen.has(question.id))
  const missedPool = pool.filter((question) => missed.has(question.id))
  const remainder = pool.filter((question) => seen.has(question.id) && !missed.has(question.id))
  return [...shuffle(unseen, random), ...shuffle(missedPool, random), ...shuffle(remainder, random)]
}

function canTake(
  question: TriviaQuestion,
  selected: TriviaQuestion[],
  usedFacts: Set<string>,
  usedVerses: Set<string>,
  usedCharacters: Map<string, number>,
  length: number,
): boolean {
  if (usedFacts.has(question.factId)) return false
  if (verseKeys(question).some((verse) => usedVerses.has(verse))) return false
  const last = selected[selected.length - 1]
  if (last && mixedCategory(last) === mixedCategory(question) && selected.length + 1 < length) return false
  if (question.type === 'finish-verse' && selected.filter((item) => item.type === 'finish-verse').length >= (length <= 10 ? 1 : 2)) {
    return false
  }
  const characters = characterKeys(question)
  if (characters.some((id) => (usedCharacters.get(id) ?? 0) >= 2)) return false
  return true
}

function takeQuestion(
  question: TriviaQuestion,
  selected: TriviaQuestion[],
  usedFacts: Set<string>,
  usedVerses: Set<string>,
  usedCharacters: Map<string, number>,
) {
  selected.push(question)
  usedFacts.add(question.factId)
  for (const verse of verseKeys(question)) usedVerses.add(verse)
  for (const id of characterKeys(question)) {
    usedCharacters.set(id, (usedCharacters.get(id) ?? 0) + 1)
  }
}

function pickWeightedCategory(
  weights: Record<MixedCategory, number>,
  available: Record<MixedCategory, TriviaQuestion[]>,
  random: () => number,
): MixedCategory | null {
  const entries = (Object.keys(weights) as MixedCategory[])
    .map((category) => ({ category, weight: available[category].length > 0 ? weights[category] : 0 }))
    .filter((item) => item.weight > 0)
  const total = entries.reduce((sum, item) => sum + item.weight, 0)
  if (total <= 0) return null
  let ticket = random() * total
  for (const item of entries) {
    ticket -= item.weight
    if (ticket <= 0) return item.category
  }
  return entries[entries.length - 1]?.category ?? null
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
  const selected: TriviaQuestion[] = []
  const usedFacts = new Set<string>()
  const usedVerses = new Set<string>()
  const usedCharacters = new Map<string, number>()

  if (options.mode === 'mixed') {
    const weights = options.difficulty === 'easy' ? EASY_MIXED_WEIGHTS : MIXED_WEIGHTS
    const remaining = priorityBuckets(pool, seen, missed, random)
    while (selected.length < options.length && remaining.length > 0) {
      const available = {
        story: remaining.filter((question) => mixedCategory(question) === 'story' && canTake(question, selected, usedFacts, usedVerses, usedCharacters, options.length)),
        'who-am-i': remaining.filter((question) => mixedCategory(question) === 'who-am-i' && canTake(question, selected, usedFacts, usedVerses, usedCharacters, options.length)),
        'people-places': remaining.filter((question) => mixedCategory(question) === 'people-places' && canTake(question, selected, usedFacts, usedVerses, usedCharacters, options.length)),
        'what-happened-next': remaining.filter((question) => mixedCategory(question) === 'what-happened-next' && canTake(question, selected, usedFacts, usedVerses, usedCharacters, options.length)),
        'who-said-it': remaining.filter((question) => mixedCategory(question) === 'who-said-it' && canTake(question, selected, usedFacts, usedVerses, usedCharacters, options.length)),
        'finish-verse': remaining.filter((question) => mixedCategory(question) === 'finish-verse' && canTake(question, selected, usedFacts, usedVerses, usedCharacters, options.length)),
        reference: remaining.filter((question) => mixedCategory(question) === 'reference' && canTake(question, selected, usedFacts, usedVerses, usedCharacters, options.length)),
      }
      const category = pickWeightedCategory(weights, available, random)
      const candidate = category ? available[category][0] : remaining.find((question) => canTake(question, selected, usedFacts, usedVerses, usedCharacters, options.length))
      if (!candidate) {
        const fallback = remaining.find((question) => !usedFacts.has(question.factId) && !verseKeys(question).some((verse) => usedVerses.has(verse)))
        if (!fallback) break
        takeQuestion(fallback, selected, usedFacts, usedVerses, usedCharacters)
        const index = remaining.findIndex((question) => question.id === fallback.id)
        if (index >= 0) remaining.splice(index, 1)
        continue
      }
      takeQuestion(candidate, selected, usedFacts, usedVerses, usedCharacters)
      const index = remaining.findIndex((question) => question.id === candidate.id)
      if (index >= 0) remaining.splice(index, 1)
    }
    return selected.map((question) => shuffleAnswers(question, random))
  }

  const ordered = priorityBuckets(pool, seen, missed, random)
  for (const question of ordered) {
    if (selected.length >= options.length) break
    if (usedFacts.has(question.factId)) continue
    if (verseKeys(question).some((verse) => usedVerses.has(verse))) continue
    takeQuestion(question, selected, usedFacts, usedVerses, usedCharacters)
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
    const preferred = pool.filter((question) => question.type === 'trivia' || question.type === 'who-am-i')
    const pick = shuffle(preferred.length > 0 ? preferred : pool, random)[0]
    if (pick) {
      chosen.push(pick)
      usedFacts.add(pick.factId)
      for (const verse of verseKeys(pick)) usedVerses.add(verse)
    }
  }

  return chosen.map((question) => shuffleAnswers(question, random))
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
