import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { availableQuestions } from '../src/game/selection'
import type { TriviaQuestion } from '../src/types'

const root = resolve(import.meta.dirname, '..')
const bank = ['bom', 'ot', 'nt', 'dc', 'pgp'].flatMap((id) =>
  JSON.parse(readFileSync(resolve(root, `public/data/questions/${id}.json`), 'utf8')) as TriviaQuestion[],
)

describe('question bank', () => {
  it('contains more than 1000 validated questions', () => {
    expect(bank.length).toBeGreaterThanOrEqual(1000)
  })

  it('has playable easy mixed questions for every collection', () => {
    for (const collectionId of ['bom', 'ot', 'nt', 'dc', 'pgp', 'all'] as const) {
      const available = availableQuestions(bank, collectionId, 'easy', 'mixed')
      expect(available.length).toBeGreaterThan(0)
    }
  })

  it('keeps every question tied to a scripture reference', () => {
    expect(bank.every((question) => question.scriptureReferences.length > 0)).toBe(true)
    expect(bank.every((question) => question.incorrectAnswers.length === 3)).toBe(true)
  })
})
