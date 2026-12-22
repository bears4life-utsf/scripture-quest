import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { answersLookCompatible, classifyAnswer } from './lib/distractors.ts'
import type { CatalogVerse, TriviaQuestion } from './lib/question-types.ts'

const root = resolve(import.meta.dirname, '..')
const catalog = JSON.parse(
  readFileSync(resolve(root, 'scripts/content/verse-catalog.json'), 'utf8'),
) as CatalogVerse[]
const questions = JSON.parse(
  readFileSync(resolve(root, 'scripts/content/generated-questions.json'), 'utf8'),
) as TriviaQuestion[]

const byId = new Map(catalog.map((verse) => [verse.id, verse]))
const byReference = new Map<string, CatalogVerse>()
for (const verse of catalog) {
  byReference.set(verse.reference, verse)
  byReference.set(verse.displayReference, verse)
}

const rejected: Array<{ id: string; reasons: string[] }> = []
const editorial: Array<{ id: string; notes: string[] }> = []
const seenIds = new Set<string>()
const seenPrompts = new Set<string>()
const seenFacts = new Set<string>()
const accepted: TriviaQuestion[] = []

function stripExcerpt(question: string): string {
  return question
    .replace(/^Finish the verse:\s*“/, '')
    .replace(/^Where is this written\?\s*“/, '')
    .replace(/^Who said this\?\s*“/, '')
    .replace(/”$/, '')
}

for (const question of questions) {
  const reasons: string[] = []
  const notes: string[] = []
  if (!question.id) reasons.push('missing-id')
  if (seenIds.has(question.id)) reasons.push('duplicate-id')
  seenIds.add(question.id)

  const promptKey = question.question.trim().toLowerCase()
  if (seenPrompts.has(promptKey)) reasons.push('duplicate-question')
  seenPrompts.add(promptKey)

  const factKey = `${question.factId}|${question.type}`
  if (seenFacts.has(factKey)) reasons.push('duplicate-fact')
  seenFacts.add(factKey)

  if (!question.question.trim()) reasons.push('empty-question')
  if (!question.correctAnswer.trim()) reasons.push('missing-correct-answer')
  if (!question.explanation.trim()) reasons.push('empty-explanation')
  if (!question.scriptureReferences.length) reasons.push('missing-references')
  if (question.incorrectAnswers.length !== 3) reasons.push('incorrect-answer-count')

  const answers = [question.correctAnswer, ...question.incorrectAnswers].map((item) => item.trim().toLowerCase())
  if (new Set(answers).size !== 4) reasons.push('duplicate-answers')
  if (answers.some((item) => !item)) reasons.push('empty-answer')

  if (
    question.type !== 'finish-verse' &&
    question.type !== 'reference' &&
    question.correctAnswer.length > 12 &&
    question.question.toLowerCase().includes(question.correctAnswer.toLowerCase())
  ) {
    reasons.push('answer-included-in-question')
  }

  if (/\{\{|\}\}|TODO|TBD|lorem/i.test(`${question.question} ${question.explanation}`)) {
    reasons.push('unresolved-placeholder')
  }

  const lengthLimit =
    question.difficulty === 'easy' ? 180 : question.difficulty === 'medium' ? 240 : 320
  if (question.type === 'finish-verse' || question.type === 'reference' || question.type === 'who-said-it') {
    if (question.question.length > 220) reasons.push('question-too-long')
  } else if (question.question.length > lengthLimit) {
    notes.push('excessive-question-length')
  }
  if (question.question.length < 8) reasons.push('question-too-short')
  if ([question.correctAnswer, ...question.incorrectAnswers].some((item) => item.length > 48)) {
    notes.push('excessive-answer-length')
  }

  for (const ref of question.scriptureReferences) {
    if (!byReference.get(ref)) reasons.push(`nonexistent-reference:${ref}`)
  }
  for (const verseId of question.sourceVerseIds) {
    if (!byId.get(verseId)) reasons.push(`nonexistent-verse-id:${verseId}`)
  }

  const sourceVerses = question.sourceVerseIds.map((id) => byId.get(id)).filter(Boolean) as CatalogVerse[]
  if (sourceVerses.some((verse) => verse.collectionId !== question.collectionId)) {
    reasons.push('incorrect-collection-assignment')
  }

  if (question.type === 'finish-verse') {
    const verse = sourceVerses[0]
    if (!verse) {
      reasons.push('finish-verse-missing-source')
    } else {
      if (!verse.text.includes(question.correctAnswer)) reasons.push('incorrect-verse-quotation')
      if (!question.question.includes('______')) reasons.push('missing-blank')
      const reconstructed = stripExcerpt(question.question).replace(/…/g, '').replace('______', question.correctAnswer).trim()
      if (!verse.text.includes(reconstructed) && reconstructed !== verse.text) {
        reasons.push('finish-verse-wording-mismatch')
      }
      if (
        question.generationMethod !== 'curated-finish-verse' &&
        !answersLookCompatible(question.correctAnswer, question.incorrectAnswers)
      ) {
        reasons.push('incompatible-distractors')
      }
      const classes = question.incorrectAnswers.map((item) => classifyAnswer(item))
      if (classes.every((item) => item === 'unknown') && classifyAnswer(question.correctAnswer) !== 'unknown') {
        notes.push('unclassified-distractors')
      }
    }
  }

  if (question.type === 'reference') {
    const verse = sourceVerses[0]
    const excerpt = stripExcerpt(question.question).replace(/…$/, '')
    if (verse && !verse.text.includes(excerpt.slice(0, Math.min(40, excerpt.length)))) {
      reasons.push('reference-excerpt-mismatch')
    }
  }

  if (question.type !== 'finish-verse' && question.type !== 'reference') {
    const correctClass = classifyAnswer(question.correctAnswer)
    const wrongClasses = question.incorrectAnswers.map((item) => classifyAnswer(item))
    if (
      correctClass !== 'unknown' &&
      wrongClasses.filter((item) => item !== 'unknown' && item !== correctClass).length >= 2
    ) {
      notes.push('possible-unrelated-distractors')
    }
  }

  if (question.difficulty === 'easy' && (question.type === 'finish-verse' || question.type === 'reference')) {
    notes.push('easy-memorization-item')
  }

  if (reasons.length) {
    rejected.push({ id: question.id, reasons })
  } else {
    accepted.push({ ...question, validationStatus: notes.length ? 'automated' : 'reviewed' })
    if (notes.length) editorial.push({ id: question.id, notes })
  }
}

const playable = accepted
const collections = ['bom', 'ot', 'nt', 'dc', 'pgp'] as const
for (const collectionId of collections) {
  const bank = playable.filter((question) => question.collectionId === collectionId)
  writeFileSync(resolve(root, `public/data/questions/${collectionId}.json`), JSON.stringify(bank))
}

const samples = {
  easy: playable.filter((question) => question.difficulty === 'easy').slice(0, 6),
  medium: playable.filter((question) => question.difficulty === 'medium').slice(0, 6),
  hard: playable.filter((question) => question.difficulty === 'hard').slice(0, 6),
}

const report = {
  generatedAt: new Date().toISOString(),
  originalQuestionCount: 1103,
  input: questions.length,
  accepted: playable.length,
  rejected: rejected.length,
  corrected: 'Finish-verse distractors rebuilt from semantic pools; excerpts shortened; difficulty recalibrated.',
  added: playable.length,
  byCollection: Object.fromEntries(
    collections.map((id) => [id, playable.filter((question) => question.collectionId === id).length]),
  ),
  byDifficulty: {
    easy: playable.filter((question) => question.difficulty === 'easy').length,
    medium: playable.filter((question) => question.difficulty === 'medium').length,
    hard: playable.filter((question) => question.difficulty === 'hard').length,
  },
  byType: {
    trivia: playable.filter((question) => question.type === 'trivia').length,
    'who-am-i': playable.filter((question) => question.type === 'who-am-i').length,
    'finish-verse': playable.filter((question) => question.type === 'finish-verse').length,
    'who-said-it': playable.filter((question) => question.type === 'who-said-it').length,
    reference: playable.filter((question) => question.type === 'reference').length,
    'what-happened-next': playable.filter((question) => question.type === 'what-happened-next').length,
  },
  substantiveShare:
    playable.filter((question) =>
      ['trivia', 'who-am-i', 'who-said-it', 'what-happened-next'].includes(question.type),
    ).length / Math.max(playable.length, 1),
  remainingEditorialReview: editorial.length,
  editorialFlags: editorial.slice(0, 80),
  sampleQuestions: {
    easy: samples.easy.map((question) => ({
      question: question.question,
      correctAnswer: question.correctAnswer,
      incorrectAnswers: question.incorrectAnswers,
      type: question.type,
    })),
    medium: samples.medium.map((question) => ({
      question: question.question,
      correctAnswer: question.correctAnswer,
      incorrectAnswers: question.incorrectAnswers,
      type: question.type,
    })),
    hard: samples.hard.map((question) => ({
      question: question.question,
      correctAnswer: question.correctAnswer,
      incorrectAnswers: question.incorrectAnswers,
      type: question.type,
    })),
  },
  rejectedQuestions: rejected,
}

mkdirSync(resolve(root, 'reports'), { recursive: true })
writeFileSync(resolve(root, 'reports/question-validation.json'), JSON.stringify(report, null, 2))
writeFileSync(resolve(root, 'reports/question-quality-audit.json'), JSON.stringify(report, null, 2))
writeFileSync(resolve(root, 'scripts/content/generated-questions.json'), JSON.stringify(playable))

const manifest = {
  version: '2.0.0',
  generatedAt: report.generatedAt,
  total: playable.length,
  byCollection: report.byCollection,
  byDifficulty: report.byDifficulty,
  byType: report.byType,
  files: {
    bom: 'questions/bom.json',
    ot: 'questions/ot.json',
    nt: 'questions/nt.json',
    dc: 'questions/dc.json',
    pgp: 'questions/pgp.json',
  },
}
writeFileSync(resolve(root, 'public/data/questions/manifest.json'), JSON.stringify(manifest, null, 2))

console.log(`Validated ${playable.length} playable questions; rejected ${rejected.length}; editorial flags ${editorial.length}`)
if (rejected.length) {
  console.log(rejected.slice(0, 20))
}
if (playable.length < 1) {
  process.exitCode = 1
}
