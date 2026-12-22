import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { mixedCategory, selectQuestions } from '../src/game/selection.ts'
import { mulberry32 } from '../src/game/rng.ts'
import type { TriviaQuestion } from '../src/types.ts'

const root = resolve(import.meta.dirname, '..')
const bank = ['bom', 'ot', 'nt', 'dc', 'pgp'].flatMap(
  (id) => JSON.parse(readFileSync(resolve(root, `public/data/questions/${id}.json`), 'utf8')) as TriviaQuestion[],
)

const sessions = 1000
const typeCounts: Record<string, number> = {}
const categoryCounts: Record<string, number> = {}
const difficultyCounts: Record<string, number> = {}
let questions = 0
let duplicateQuestions = 0
let duplicateFacts = 0
let unsupported = 0

for (let i = 0; i < sessions; i += 1) {
  const random = mulberry32(1000 + i)
  const selected = selectQuestions({
    bank,
    collectionId: 'all',
    difficulty: 'mixed',
    mode: 'mixed',
    length: 10,
    random,
  })
  if (selected.length === 0) unsupported += 1
  const ids = new Set<string>()
  const facts = new Set<string>()
  for (const question of selected) {
    questions += 1
    typeCounts[question.type] = (typeCounts[question.type] ?? 0) + 1
    const category = mixedCategory(question)
    categoryCounts[category] = (categoryCounts[category] ?? 0) + 1
    difficultyCounts[question.difficulty] = (difficultyCounts[question.difficulty] ?? 0) + 1
    if (ids.has(question.id)) duplicateQuestions += 1
    if (facts.has(question.factId)) duplicateFacts += 1
    ids.add(question.id)
    facts.add(question.factId)
    if (!question.answers.includes(question.correctAnswer)) unsupported += 1
  }
}

const report = {
  sessions,
  questions,
  typeCounts,
  categoryCounts,
  categoryShare: Object.fromEntries(
    Object.entries(categoryCounts).map(([key, value]) => [key, Number((value / Math.max(questions, 1)).toFixed(3))]),
  ),
  difficultyCounts,
  duplicateQuestions,
  duplicateFacts,
  unsupported,
  coverage: {
    total: bank.length,
    easy: bank.filter((question) => question.difficulty === 'easy').length,
    medium: bank.filter((question) => question.difficulty === 'medium').length,
    hard: bank.filter((question) => question.difficulty === 'hard').length,
  },
}

mkdirSync(resolve(root, 'reports'), { recursive: true })
writeFileSync(resolve(root, 'reports/mixed-simulation.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
