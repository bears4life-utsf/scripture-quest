import { describe, expect, it } from 'vitest'
import { pointsForAnswer, streakMultiplier, levelFromXp } from '../src/config/scoring'
import { scoreAnswer, xpForGame } from '../src/game/scoring'
import { selectDailyQuestions, selectQuestions, shuffleAnswers } from '../src/game/selection'
import { todayKey, addDays } from '../src/game/rng'
import { updateDailyStreak, createDefaultProgress, finalizeGame } from '../src/services/progress'
import { exportProgress, importProgress } from '../src/services/storage'
import type { ActiveGame, TriviaQuestion } from '../src/types'

const sample: TriviaQuestion = {
  id: 'q1',
  collectionId: 'ot',
  type: 'trivia',
  difficulty: 'easy',
  question: 'Who built an ark to survive the flood?',
  correctAnswer: 'Noah',
  incorrectAnswers: ['Moses', 'Abraham', 'Daniel'],
  explanation: 'God told Noah to make an ark.',
  scriptureReferences: ['Genesis 6:14'],
  sourceVerseIds: ['ot:genesis:6:14'],
  factId: 'ot-noah-ark',
  tags: ['noah'],
  generationMethod: 'authored-trivia',
  validationStatus: 'automated',
}

describe('scoring', () => {
  it('awards base points and streak multipliers', () => {
    expect(pointsForAnswer('easy', 1)).toBe(100)
    expect(streakMultiplier(3)).toBe(1.25)
    expect(streakMultiplier(5)).toBe(1.5)
    expect(streakMultiplier(10)).toBe(2)
    expect(scoreAnswer('medium', true, 2)).toEqual({ points: 250, nextStreak: 3 })
    expect(scoreAnswer('hard', false, 4)).toEqual({ points: 0, nextStreak: 0 })
  })

  it('awards completion and perfect bonuses', () => {
    expect(xpForGame({ correctDifficulties: ['easy', 'easy'], perfect: true, daily: false })).toBe(10 + 10 + 25 + 50)
  })

  it('increases level requirements', () => {
    expect(levelFromXp(0)).toBe(1)
    expect(levelFromXp(1000)).toBeGreaterThan(1)
  })
})

describe('question selection', () => {
  it('preserves the correct answer when shuffling', () => {
    const shuffled = shuffleAnswers(sample, () => 0.2)
    expect(shuffled.answers).toContain('Noah')
    expect(new Set(shuffled.answers).size).toBe(4)
  })

  it('does not repeat facts in a session', () => {
    const bank = [
      sample,
      { ...sample, id: 'q2', question: 'Who survived the flood?', factId: 'ot-noah-ark' },
      {
        ...sample,
        id: 'q3',
        question: 'Who defeated Goliath?',
        correctAnswer: 'David',
        factId: 'ot-david',
        sourceVerseIds: ['ot:1-samuel:17:50'],
        scriptureReferences: ['1 Samuel 17:50'],
      },
    ]
    const selected = selectQuestions({
      bank,
      collectionId: 'ot',
      difficulty: 'easy',
      mode: 'trivia',
      length: 5,
      random: () => 0.1,
    })
    expect(selected).toHaveLength(2)
  })

  it('does not repeat the same source verse in a session', () => {
    const bank = [
      sample,
      { ...sample, id: 'q2', question: 'Who survived the flood in an ark?', factId: 'ot-noah-ark-2' },
      { ...sample, id: 'q3', question: 'Who defeated Goliath?', correctAnswer: 'David', factId: 'ot-david', sourceVerseIds: ['ot:1-samuel:17:50'], scriptureReferences: ['1 Samuel 17:50'] },
    ]
    const selected = selectQuestions({
      bank,
      collectionId: 'ot',
      difficulty: 'easy',
      mode: 'trivia',
      length: 5,
      random: () => 0.1,
    })
    expect(selected).toHaveLength(2)
    expect(selected.map((question) => question.sourceVerseIds[0]).sort()).toEqual(['ot:1-samuel:17:50', 'ot:genesis:6:14'])
  })

  it('selects the same daily questions for the same date and version', () => {
    const bank: TriviaQuestion[] = ['bom', 'ot', 'nt', 'dc', 'pgp'].flatMap((collectionId, index) =>
      (['easy', 'medium', 'hard'] as const).map((difficulty) => ({
        ...sample,
        id: `${collectionId}-${difficulty}`,
        collectionId: collectionId as TriviaQuestion['collectionId'],
        difficulty,
        factId: `${collectionId}-${difficulty}`,
        question: `${collectionId} ${difficulty} ${index}`,
        sourceVerseIds: [`${collectionId}:${difficulty}:1`],
        scriptureReferences: [`${collectionId} ${difficulty}`],
      })),
    )
    const first = selectDailyQuestions(bank, '2026-12-22', '1.0.0').map((question) => question.id)
    const second = selectDailyQuestions(bank, '2026-12-22', '1.0.0').map((question) => question.id)
    expect(first).toEqual(second)
    expect(first).toHaveLength(5)
  })
})

describe('streaks and storage', () => {
  it('calculates daily streak boundaries', () => {
    expect(updateDailyStreak(null, '2026-12-22', 0)).toBe(1)
    expect(updateDailyStreak('2026-12-21', '2026-12-22', 3)).toBe(4)
    expect(updateDailyStreak('2026-12-20', '2026-12-22', 3)).toBe(1)
    expect(addDays('2026-12-22', -1)).toBe('2026-12-21')
    expect(todayKey(new Date(2026, 11, 22))).toBe('2026-12-22')
  })

  it('exports and imports progress', () => {
    const progress = createDefaultProgress()
    progress.xp = 120
    const restored = importProgress(exportProgress(progress))
    expect(restored.xp).toBe(120)
  })

  it('does not award duplicate rewards for the same game id', () => {
    const progress = createDefaultProgress()
    const game: ActiveGame = {
      id: 'game-1',
      kind: 'standard',
      settings: { collectionId: 'ot', difficulty: 'easy', mode: 'trivia', length: 5, timer: 0 },
      questions: [],
      currentIndex: 0,
      score: 100,
      streak: 1,
      bestStreak: 1,
      answers: [
        {
          questionId: 'q1',
          factId: 'ot-noah-ark',
          question: sample.question,
          selectedAnswer: 'Noah',
          correctAnswer: 'Noah',
          answers: ['Noah', 'Moses', 'Abraham', 'Daniel'],
          correct: true,
          explanation: sample.explanation,
          scriptureReferences: sample.scriptureReferences,
          sourceVerseIds: sample.sourceVerseIds,
          difficulty: 'easy',
          type: 'trivia',
          collectionId: 'ot',
          points: 100,
        },
      ],
      startedAt: new Date().toISOString(),
      rewardClaimed: false,
    }
    const first = finalizeGame(progress, game, [sample])
    const second = finalizeGame(first.progress, game, [sample])
    expect(first.progress.xp).toBeGreaterThan(progress.xp)
    expect(second.progress.xp).toBe(first.progress.xp)
  })
})
