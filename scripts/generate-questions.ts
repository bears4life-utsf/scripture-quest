import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type {
  AuthoredQuestion,
  CatalogVerse,
  Difficulty,
  PlayableCollectionId,
  QuestionType,
  TriviaQuestion,
} from './lib/question-types.ts'
import { AUTHORED_QUESTIONS } from './content/authored.ts'
import { FINISH_VERSE_SEEDS, REFERENCE_SEEDS, WHO_SAID_SEEDS } from './content/seeds.ts'
import {
  answersLookCompatible,
  chooseFinishDistractors,
  classifyAnswer,
  CURATED_FINISH_DISTRACTORS,
  excerptAroundBlank,
} from './lib/distractors.ts'

const root = resolve(import.meta.dirname, '..')
const catalog = JSON.parse(
  readFileSync(resolve(root, 'scripts/content/verse-catalog.json'), 'utf8'),
) as CatalogVerse[]

const byReference = new Map<string, CatalogVerse>()
const byNormalized = new Map<string, CatalogVerse[]>()
for (const verse of catalog) {
  byReference.set(verse.reference, verse)
  byReference.set(verse.displayReference, verse)
  byReference.set(verse.reference.replace('D&C', 'Doctrine and Covenants'), verse)
  const bucket = byNormalized.get(verse.normalizedText) ?? []
  bucket.push(verse)
  byNormalized.set(verse.normalizedText, bucket)
}

const STOP = new Set([
  'the', 'and', 'of', 'unto', 'a', 'an', 'to', 'in', 'that', 'for', 'is', 'it', 'he', 'she',
  'they', 'them', 'his', 'her', 'their', 'be', 'was', 'were', 'with', 'as', 'by', 'on', 'or',
  'from', 'this', 'these', 'those', 'i', 'ye', 'you', 'thy', 'thee', 'thou', 'shall', 'will',
  'have', 'had', 'has', 'not', 'but', 'all', 'my', 'me', 'we', 'our', 'us', 'are', 'been',
  'which', 'who', 'whom', 'when', 'then', 'so', 'if', 'at', 'into', 'upon', 'also', 'there',
])

function hashId(value: string): string {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

function resolveRefs(refs: string[]): CatalogVerse[] {
  return refs.map((ref) => {
    const verse = byReference.get(ref)
    if (!verse) {
      throw new Error(`Unknown scripture reference: ${ref}`)
    }
    return verse
  })
}

function uniqueAnswers(correct: string, incorrect: [string, string, string]): boolean {
  const all = [correct, ...incorrect].map((item) => item.trim().toLowerCase())
  return new Set(all).size === 4 && all.every(Boolean)
}

function contentWords(text: string): string[] {
  return text
    .replace(/[^A-Za-z0-9'—-]+/g, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^'+|'+$/g, ''))
    .filter((word) => word.length > 2 && !STOP.has(word.toLowerCase()))
}

function recalibrate(authored: AuthoredQuestion): AuthoredQuestion {
  let difficulty = authored.difficulty
  if (authored.type === 'finish-verse' && difficulty === 'easy' && authored.generationMethod !== 'curated-finish-verse') {
    difficulty = 'medium'
  }
  if (authored.type === 'reference' && difficulty === 'easy' && authored.generationMethod === 'programmatic-reference') {
    difficulty = 'medium'
  }
  if (difficulty === 'easy' && authored.question.length > 150 && authored.type !== 'finish-verse' && authored.type !== 'reference') {
    difficulty = 'medium'
  }
  if (
    difficulty === 'easy' &&
    /section \d+/i.test(authored.question) &&
    !/word of wisdom|first elder|second elder|marvelous work/i.test(authored.question)
  ) {
    difficulty = 'medium'
  }
  if (difficulty === 'easy' && authored.type === 'trivia' && authored.question.length > 110) {
    difficulty = 'medium'
  }
  return { ...authored, difficulty }
}

function toQuestion(authored: AuthoredQuestion): TriviaQuestion {
  const calibrated = recalibrate(authored)
  const verses = resolveRefs(calibrated.scriptureReferences)
  if (!uniqueAnswers(calibrated.correctAnswer, calibrated.incorrectAnswers)) {
    throw new Error(`Invalid answers for ${calibrated.factId}`)
  }
  return {
    ...calibrated,
    id: `${calibrated.collectionId}-${calibrated.type}-${hashId(calibrated.factId)}`,
    sourceVerseIds: verses.map((verse) => verse.id),
    validationStatus: 'automated',
  }
}

const questions: TriviaQuestion[] = []
const usedFacts = new Set<string>()
const usedPrompts = new Set<string>()
const skipped: Array<{ reason: string; detail: string }> = []

function addQuestion(authored: AuthoredQuestion): boolean {
  const promptKey = `${authored.collectionId}|${authored.question.trim().toLowerCase()}`
  if (usedPrompts.has(promptKey)) return false
  if (usedFacts.has(`${authored.factId}|${authored.type}`)) return false
  usedPrompts.add(promptKey)
  usedFacts.add(`${authored.factId}|${authored.type}`)
  questions.push(toQuestion(authored))
  return true
}

for (const authored of AUTHORED_QUESTIONS) {
  addQuestion(authored)
}

function finishExplanation(verse: CatalogVerse): string {
  if (verse.text.length <= 180) {
    return `The complete verse in ${verse.displayReference} reads: “${verse.text}”`
  }
  return `This wording is from ${verse.displayReference}. Open Read Scripture to see the full passage in context.`
}

function addFinishVerse(verse: CatalogVerse, blank: string, difficulty: Difficulty, curated: boolean): boolean {
  const pattern = new RegExp(`\\b${blank.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
  const match = verse.text.match(pattern)
  if (!match) {
    skipped.push({ reason: 'blank-missing', detail: verse.reference })
    return false
  }
  const actualBlank = match[0]
  const occurrences = verse.text.match(new RegExp(`\\b${blank.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi')) ?? []
  if (occurrences.length !== 1 && !curated) {
    skipped.push({ reason: 'ambiguous-blank', detail: verse.reference })
    return false
  }
  blank = actualBlank
  const duplicates = byNormalized.get(verse.normalizedText) ?? []
  if (duplicates.length > 1) {
    skipped.push({ reason: 'duplicate-passage', detail: verse.reference })
    return false
  }
  const distractors = chooseFinishDistractors(
    blank,
    verse.text,
    verse.reference,
    CURATED_FINISH_DISTRACTORS[verse.reference],
  )
  if (!distractors) {
    skipped.push({ reason: 'implausible-distractors', detail: `${verse.reference}:${blank}` })
    return false
  }
  if (!curated && !answersLookCompatible(blank, distractors)) {
    skipped.push({ reason: 'implausible-distractors', detail: `${verse.reference}:${blank}` })
    return false
  }
  const excerpt = excerptAroundBlank(verse.text, blank, 160)
  return addQuestion({
    collectionId: verse.collectionId,
    type: 'finish-verse',
    difficulty: curated ? difficulty : difficulty === 'easy' ? 'medium' : difficulty,
    question: excerpt,
    correctAnswer: blank,
    incorrectAnswers: distractors,
    explanation: finishExplanation(verse),
    scriptureReferences: [verse.reference],
    factId: `finish-${verse.id}`,
    tags: ['verse', 'completion', verse.book],
    generationMethod: curated ? 'curated-finish-verse' : 'programmatic-finish-verse',
  })
}

for (const seed of FINISH_VERSE_SEEDS) {
  const verse = byReference.get(seed.reference)
  if (!verse) {
    skipped.push({ reason: 'missing-seed', detail: seed.reference })
    continue
  }
  addFinishVerse(verse, seed.blank, seed.difficulty, true)
}

for (const seed of REFERENCE_SEEDS) {
  const verse = byReference.get(seed.reference)
  if (!verse) {
    skipped.push({ reason: 'missing-reference-seed', detail: seed.reference })
    continue
  }
  const duplicates = byNormalized.get(verse.normalizedText) ?? []
  if (duplicates.length > 1) continue
  const excerpt = verse.text.length > 160 ? `${verse.text.slice(0, 157).trim()}…` : verse.text
  let correct = verse.displayReference
  let incorrect: [string, string, string]
  if (seed.difficulty === 'easy') {
    correct = verse.collectionId === 'dc' ? 'Doctrine and Covenants' : verse.book
    const pool =
      verse.collectionId === 'bom'
        ? ['1 Nephi', 'Alma', 'Mosiah', 'Helaman', 'Ether', 'Moroni', '3 Nephi']
        : verse.collectionId === 'ot'
          ? ['Genesis', 'Exodus', 'Psalms', 'Isaiah', 'Daniel', 'Jonah', 'Ruth']
          : verse.collectionId === 'nt'
            ? ['Matthew', 'Luke', 'John', 'Acts', 'Romans', 'Revelation', 'James']
            : verse.collectionId === 'pgp'
              ? ['Moses', 'Abraham', 'Joseph Smith—Matthew', 'Joseph Smith—History', 'Articles of Faith']
              : ['Doctrine and Covenants']
    if (verse.collectionId === 'dc') {
      correct = `Section ${verse.section}`
      const sections = [1, 4, 18, 76, 84, 89, 121, 138].filter((section) => section !== verse.section)
      incorrect = [`Section ${sections[0]}`, `Section ${sections[1]}`, `Section ${sections[2]}`]
    } else {
      const options = pool.filter((item) => item !== correct)
      incorrect = [options[0], options[1], options[2]]
    }
  } else if (seed.difficulty === 'medium') {
    correct =
      verse.collectionId === 'dc'
        ? `Doctrine and Covenants ${verse.section}`
        : `${verse.book} ${verse.chapter}`
    const chapter = verse.chapter ?? verse.section ?? 1
    incorrect = [
      verse.collectionId === 'dc' ? `Doctrine and Covenants ${chapter + 1}` : `${verse.book} ${chapter + 1}`,
      verse.collectionId === 'dc' ? `Doctrine and Covenants ${Math.max(1, chapter - 1)}` : `${verse.book} ${Math.max(1, chapter - 1)}`,
      verse.collectionId === 'dc' ? `Doctrine and Covenants ${chapter + 3}` : `${verse.book} ${chapter + 2}`,
    ]
    if (new Set([correct, ...incorrect]).size < 4) {
      incorrect = [
        verse.collectionId === 'dc' ? 'Doctrine and Covenants 1' : `${verse.book} 1`,
        verse.collectionId === 'dc' ? 'Doctrine and Covenants 2' : `${verse.book} 2`,
        verse.collectionId === 'dc' ? 'Doctrine and Covenants 3' : `${verse.book} 3`,
      ].filter((item) => item !== correct)
        .slice(0, 3) as [string, string, string]
    }
  } else {
    const nearby = catalog.filter(
      (item) =>
        item.collectionId === verse.collectionId &&
        item.book === verse.book &&
        item.id !== verse.id &&
        item.normalizedText !== verse.normalizedText,
    )
    const picks = nearby.slice(0, 12)
    incorrect = [
      picks[0]?.displayReference ?? verse.displayReference,
      picks[3]?.displayReference ?? verse.displayReference,
      picks[7]?.displayReference ?? verse.displayReference,
    ]
  }
  if (!uniqueAnswers(correct, incorrect)) continue
  addQuestion({
    collectionId: verse.collectionId,
    type: 'reference',
    difficulty: seed.difficulty,
    question: excerpt,
    correctAnswer: correct,
    incorrectAnswers: incorrect,
    explanation: `This passage is found in ${verse.displayReference}.`,
    scriptureReferences: [verse.reference],
    factId: `reference-${verse.id}`,
    tags: ['reference', verse.book],
    generationMethod: 'curated-reference',
  })
}

const AUTO_TARGETS: Record<PlayableCollectionId, { finish: number; reference: number }> = {
  bom: { finish: 28, reference: 18 },
  ot: { finish: 28, reference: 18 },
  nt: { finish: 28, reference: 18 },
  dc: { finish: 18, reference: 12 },
  pgp: { finish: 12, reference: 8 },
}

function hashNumber(value: string): number {
  return Number.parseInt(hashId(value).slice(0, 8), 16)
}

for (const collectionId of Object.keys(AUTO_TARGETS) as PlayableCollectionId[]) {
  const uniqueVerses = catalog
    .filter((verse) => verse.collectionId === collectionId)
    .filter((verse) => (byNormalized.get(verse.normalizedText) ?? []).length === 1)
    .filter((verse) => verse.text.length >= 48 && verse.text.length <= 180)
    .sort((a, b) => hashNumber(a.id) - hashNumber(b.id))

  let finishCount = 0
  for (const verse of uniqueVerses) {
    if (finishCount >= AUTO_TARGETS[collectionId].finish) break
    const words = contentWords(verse.text).filter((word) => classifyAnswer(word) !== 'unknown' && word.length >= 4)
    const blank = words.sort((a, b) => b.length - a.length)[0]
    if (!blank) continue
    const difficulty: Difficulty = finishCount % 4 === 0 ? 'hard' : 'medium'
    const before = questions.length
    addFinishVerse(verse, blank, difficulty, false)
    if (questions.length > before) finishCount += 1
  }

  let referenceCount = 0
  for (const verse of uniqueVerses) {
    if (referenceCount >= AUTO_TARGETS[collectionId].reference) break
    const difficulty: Difficulty = referenceCount % 3 === 0 ? 'hard' : 'medium'
    const excerpt = verse.text.length > 160 ? `${verse.text.slice(0, 157).trim()}…` : verse.text
    let correct = verse.displayReference
    let incorrect: [string, string, string]
    if (difficulty === 'medium') {
      const chapter = verse.chapter ?? verse.section ?? 1
      correct = verse.collectionId === 'dc' ? `Doctrine and Covenants ${verse.section}` : `${verse.book} ${verse.chapter}`
      incorrect = [
        verse.collectionId === 'dc' ? `Doctrine and Covenants ${chapter + 1}` : `${verse.book} ${chapter + 1}`,
        verse.collectionId === 'dc' ? `Doctrine and Covenants ${Math.max(1, chapter - 1)}` : `${verse.book} ${Math.max(1, chapter - 1)}`,
        verse.collectionId === 'dc' ? `Doctrine and Covenants ${chapter + 3}` : `${verse.book} ${chapter + 2}`,
      ]
    } else {
      const nearby = uniqueVerses.filter((item) => item.book === verse.book && item.id !== verse.id)
      if (nearby.length < 3) continue
      incorrect = [nearby[0].displayReference, nearby[1].displayReference, nearby[2].displayReference]
    }
    if (!uniqueAnswers(correct, incorrect)) continue
    const before = questions.length
    addQuestion({
      collectionId,
      type: 'reference',
      difficulty,
      question: excerpt,
      correctAnswer: correct,
      incorrectAnswers: incorrect,
      explanation: `This passage is found in ${verse.displayReference}.`,
      scriptureReferences: [verse.reference],
      factId: `reference-${verse.id}`,
      tags: ['reference', verse.book],
      generationMethod: 'programmatic-reference',
    })
    if (questions.length > before) referenceCount += 1
  }
}

for (const seed of WHO_SAID_SEEDS) {
  const verse = byReference.get(seed.reference)
  if (!verse) {
    skipped.push({ reason: 'missing-who-said', detail: seed.reference })
    continue
  }
  const context = seed.contextReference ? byReference.get(seed.contextReference) : verse
  if (!context) {
    skipped.push({ reason: 'missing-who-said-context', detail: seed.contextReference ?? seed.reference })
    continue
  }
  const speakerNeedle = seed.speakerEvidence.toLowerCase()
  if (!`${verse.text} ${context.text}`.toLowerCase().includes(speakerNeedle)) {
    skipped.push({ reason: 'speaker-evidence-missing', detail: seed.reference })
    continue
  }
  if (!verse.text.toLowerCase().includes(seed.quote.toLowerCase().slice(0, 24))) {
    skipped.push({ reason: 'quote-missing', detail: seed.reference })
    continue
  }
  addQuestion({
    collectionId: verse.collectionId,
    type: 'who-said-it',
    difficulty: seed.difficulty,
    question: `“${seed.quote}”`,
    correctAnswer: seed.speaker,
    incorrectAnswers: seed.incorrectAnswers,
    explanation: seed.explanation,
    scriptureReferences: seed.contextReference ? [seed.reference, seed.contextReference] : [seed.reference],
    relatedCharacterIds: seed.relatedCharacterIds,
    factId: `said-${verse.id}`,
    tags: ['speaker', seed.speaker],
    generationMethod: 'context-verified-speaker',
  })
}

const outDir = resolve(root, 'public/data/questions')
mkdirSync(outDir, { recursive: true })

const collections: PlayableCollectionId[] = ['bom', 'ot', 'nt', 'dc', 'pgp']
const byCollection = {} as Record<PlayableCollectionId, number>
const byDifficulty = { easy: 0, medium: 0, hard: 0 } as Record<Difficulty, number>
const byType = {
  trivia: 0,
  'who-am-i': 0,
  'finish-verse': 0,
  'who-said-it': 0,
  reference: 0,
  'what-happened-next': 0,
} as Record<QuestionType, number>

for (const collectionId of collections) {
  const bank = questions.filter((question) => question.collectionId === collectionId)
  byCollection[collectionId] = bank.length
  writeFileSync(resolve(outDir, `${collectionId}.json`), JSON.stringify(bank))
}

for (const question of questions) {
  byDifficulty[question.difficulty] += 1
  byType[question.type] += 1
}

const manifest = {
  version: '2.0.0',
  generatedAt: new Date().toISOString(),
  total: questions.length,
  byCollection,
  byDifficulty,
  byType,
  skipped,
  files: {
    bom: 'questions/bom.json',
    ot: 'questions/ot.json',
    nt: 'questions/nt.json',
    dc: 'questions/dc.json',
    pgp: 'questions/pgp.json',
  },
}

writeFileSync(resolve(root, 'public/data/questions/manifest.json'), JSON.stringify(manifest, null, 2))
writeFileSync(resolve(root, 'scripts/content/generated-questions.json'), JSON.stringify(questions))

const appManifestPath = resolve(root, 'public/data/manifest.json')
const appManifest = JSON.parse(readFileSync(appManifestPath, 'utf8')) as Record<string, unknown>
appManifest.questionBankVersion = manifest.version
appManifest.questionCounts = manifest
writeFileSync(appManifestPath, JSON.stringify(appManifest, null, 2))

console.log(`Generated ${questions.length} questions`)
console.log(JSON.stringify({ byCollection, byDifficulty, byType, skipped: skipped.length }, null, 2))
if (skipped.length) console.log(skipped.slice(0, 20))
