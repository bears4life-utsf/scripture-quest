import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { normalizeText } from './lib/collections.ts'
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

function pickDistractors(correct: string, pool: string[], count: number, seed: string): string[] {
  const used = new Set([correct.toLowerCase()])
  const choices: string[] = []
  let cursor = Number.parseInt(hashId(seed).slice(0, 6), 16)
  const candidates = pool.filter((word) => {
    const key = word.toLowerCase()
    return key !== correct.toLowerCase() && Math.abs(word.length - correct.length) <= 4
  })
  while (choices.length < count && candidates.length > 0) {
    cursor = (cursor * 1664525 + 1013904223) >>> 0
    const word = candidates[cursor % candidates.length]
    const key = word.toLowerCase()
    if (!used.has(key)) {
      used.add(key)
      choices.push(word)
    }
    if (used.size > pool.length + 1) break
  }
  const fallback = ['faith', 'covenant', 'wilderness', 'temple', 'prophet', 'promise', 'kingdom', 'servant']
  for (const word of fallback) {
    if (choices.length >= count) break
    if (!used.has(word.toLowerCase()) && word.toLowerCase() !== correct.toLowerCase()) {
      used.add(word.toLowerCase())
      choices.push(word)
    }
  }
  return choices.slice(0, count)
}

function toQuestion(authored: AuthoredQuestion, index: number): TriviaQuestion {
  const verses = resolveRefs(authored.scriptureReferences)
  if (!uniqueAnswers(authored.correctAnswer, authored.incorrectAnswers)) {
    throw new Error(`Invalid answers for ${authored.factId}`)
  }
  return {
    ...authored,
    id: `${authored.collectionId}-${authored.type}-${hashId(`${authored.factId}|${authored.question}|${index}`)}`,
    sourceVerseIds: verses.map((verse) => verse.id),
    validationStatus: 'automated',
  }
}

const questions: TriviaQuestion[] = []
const usedFacts = new Set<string>()
const usedPrompts = new Set<string>()

function addQuestion(authored: AuthoredQuestion): void {
  const promptKey = `${authored.collectionId}|${authored.question.trim().toLowerCase()}`
  if (usedPrompts.has(promptKey)) return
  if (usedFacts.has(`${authored.factId}|${authored.type}`)) return
  usedPrompts.add(promptKey)
  usedFacts.add(`${authored.factId}|${authored.type}`)
  questions.push(toQuestion(authored, questions.length))
}

for (const authored of AUTHORED_QUESTIONS) {
  addQuestion(authored)
}

const wordPool = catalog.flatMap((verse) => contentWords(verse.text))

for (const seed of FINISH_VERSE_SEEDS) {
  const verse = byReference.get(seed.reference)
  if (!verse) {
    console.warn(`Skipping finish-verse seed, missing ${seed.reference}`)
    continue
  }
  const pattern = new RegExp(`\\b${seed.blank.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)
  if (!pattern.test(verse.text)) {
    console.warn(`Skipping finish-verse seed, blank not found in ${seed.reference}: ${seed.blank}`)
    continue
  }
  const occurrences = verse.text.match(new RegExp(`\\b${seed.blank.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g')) ?? []
  if (occurrences.length !== 1) {
    console.warn(`Skipping ambiguous finish-verse seed ${seed.reference}`)
    continue
  }
  const duplicates = byNormalized.get(verse.normalizedText) ?? []
  if (duplicates.length > 1) {
    console.warn(`Skipping duplicated finish-verse passage ${seed.reference}`)
    continue
  }
  const blanked = verse.text.replace(pattern, '______')
  const distractors = pickDistractors(seed.blank, wordPool, 3, seed.reference) as [string, string, string]
  addQuestion({
    collectionId: verse.collectionId,
    type: 'finish-verse',
    difficulty: seed.difficulty,
    question: `Finish the verse: “${blanked}”`,
    correctAnswer: seed.blank,
    incorrectAnswers: distractors,
    explanation: `${verse.displayReference} reads: “${verse.text}”`,
    scriptureReferences: [verse.reference],
    factId: `finish-${verse.id}`,
    tags: ['verse', 'completion', verse.book],
    generationMethod: 'programmatic-finish-verse',
  })
}

for (const seed of REFERENCE_SEEDS) {
  const verse = byReference.get(seed.reference)
  if (!verse) {
    console.warn(`Skipping reference seed, missing ${seed.reference}`)
    continue
  }
  const duplicates = byNormalized.get(verse.normalizedText) ?? []
  if (duplicates.length > 1) {
    console.warn(`Skipping duplicated reference passage ${seed.reference}`)
    continue
  }
  const excerpt = verse.text.length > 180 ? `${verse.text.slice(0, 177).trim()}…` : verse.text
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
  if (!uniqueAnswers(correct, incorrect)) {
    console.warn(`Skipping reference seed with colliding answers ${seed.reference}`)
    continue
  }
  addQuestion({
    collectionId: verse.collectionId,
    type: 'reference',
    difficulty: seed.difficulty,
    question: `Where is this written? “${excerpt}”`,
    correctAnswer: correct,
    incorrectAnswers: incorrect,
    explanation: `This passage is found in ${verse.displayReference}.`,
    scriptureReferences: [verse.reference],
    factId: `reference-${verse.id}`,
    tags: ['reference', verse.book],
    generationMethod: 'programmatic-reference',
  })
}

const AUTO_TARGETS: Record<PlayableCollectionId, { finish: number; reference: number }> = {
  bom: { finish: 55, reference: 45 },
  ot: { finish: 60, reference: 50 },
  nt: { finish: 60, reference: 50 },
  dc: { finish: 40, reference: 30 },
  pgp: { finish: 20, reference: 15 },
}

function hashNumber(value: string): number {
  return Number.parseInt(hashId(value).slice(0, 8), 16)
}

for (const collectionId of Object.keys(AUTO_TARGETS) as PlayableCollectionId[]) {
  const uniqueVerses = catalog
    .filter((verse) => verse.collectionId === collectionId)
    .filter((verse) => (byNormalized.get(verse.normalizedText) ?? []).length === 1)
    .filter((verse) => verse.text.length >= 48 && verse.text.length <= 170)
    .sort((a, b) => hashNumber(a.id) - hashNumber(b.id))

  let finishCount = 0
  for (const verse of uniqueVerses) {
    if (finishCount >= AUTO_TARGETS[collectionId].finish) break
    const words = contentWords(verse.text).filter((word) => word.length >= 5)
    const blank = words.sort((a, b) => b.length - a.length)[0]
    if (!blank) continue
    const pattern = new RegExp(`\\b${blank.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)
    const occurrences = verse.text.match(new RegExp(`\\b${blank.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g')) ?? []
    if (occurrences.length !== 1) continue
    const blanked = verse.text.replace(pattern, '______')
    const distractors = pickDistractors(blank, wordPool, 3, verse.id) as [string, string, string]
    const before = questions.length
    addQuestion({
      collectionId,
      type: 'finish-verse',
      difficulty: finishCount % 5 === 0 ? 'hard' : finishCount % 2 === 0 ? 'easy' : 'medium',
      question: `Finish the verse: “${blanked}”`,
      correctAnswer: blank,
      incorrectAnswers: distractors,
      explanation: `${verse.displayReference} reads: “${verse.text}”`,
      scriptureReferences: [verse.reference],
      factId: `finish-${verse.id}`,
      tags: ['verse', 'completion', verse.book],
      generationMethod: 'programmatic-finish-verse',
    })
    if (questions.length > before) finishCount += 1
  }

  let referenceCount = 0
  for (const verse of uniqueVerses) {
    if (referenceCount >= AUTO_TARGETS[collectionId].reference) break
    const difficulty: Difficulty = referenceCount % 5 === 0 ? 'hard' : referenceCount % 2 === 0 ? 'easy' : 'medium'
    const excerpt = verse.text.length > 180 ? `${verse.text.slice(0, 177).trim()}…` : verse.text
    let correct = verse.displayReference
    let incorrect: [string, string, string]
    if (difficulty === 'easy') {
      if (verse.collectionId === 'dc') {
        correct = `Section ${verse.section}`
        const sections = [1, 4, 18, 76, 84, 89, 121, 138].filter((section) => section !== verse.section)
        incorrect = [`Section ${sections[0]}`, `Section ${sections[1]}`, `Section ${sections[2]}`]
      } else {
        correct = verse.book
        const books = [...new Set(catalog.filter((item) => item.collectionId === collectionId).map((item) => item.book))].filter(
          (book) => book !== correct,
        )
        if (books.length < 3) continue
        incorrect = [books[0], books[1], books[2]]
      }
    } else if (difficulty === 'medium') {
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
      question: `Where is this written? “${excerpt}”`,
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
    console.warn(`Skipping who-said seed, missing ${seed.reference}`)
    continue
  }
  const context = seed.contextReference ? byReference.get(seed.contextReference) : verse
  if (!context) {
    console.warn(`Skipping who-said seed, missing context ${seed.contextReference}`)
    continue
  }
  const speakerNeedle = seed.speakerEvidence.toLowerCase()
  if (!`${verse.text} ${context.text}`.toLowerCase().includes(speakerNeedle)) {
    console.warn(`Skipping who-said seed, speaker evidence not found for ${seed.reference}`)
    continue
  }
  if (!verse.text.toLowerCase().includes(seed.quote.toLowerCase().slice(0, 24))) {
    console.warn(`Skipping who-said seed, quote not found in ${seed.reference}`)
    continue
  }
  addQuestion({
    collectionId: verse.collectionId,
    type: 'who-said-it',
    difficulty: seed.difficulty,
    question: `Who said this? “${seed.quote}”`,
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
  version: '1.0.0',
  generatedAt: new Date().toISOString(),
  total: questions.length,
  byCollection,
  byDifficulty,
  byType,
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
console.log(JSON.stringify({ byCollection, byDifficulty, byType }, null, 2))

// silence unused import if content dir listing is unused
void readdirSync
void normalizeText
