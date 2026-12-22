import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  COLLECTIONS,
  displayReference,
  normalizeText,
  verseId,
  type PlayableCollectionId,
} from './lib/collections.ts'

interface NestedVerse {
  reference: string
  text: string
  verse: number
  heading?: string
  subheading?: string
}

interface NestedChapter {
  chapter: number
  reference: string
  heading?: string
  note?: string
  verses: NestedVerse[]
}

interface NestedBook {
  book: string
  heading?: string
  chapters: NestedChapter[]
}

interface NestedSection {
  section: number
  reference: string
  signature?: string
  verses: NestedVerse[]
}

interface ProcessedVerse {
  id: string
  collectionId: PlayableCollectionId
  collectionName: string
  book: string
  chapter: number | null
  section: number | null
  verse: number
  reference: string
  displayReference: string
  text: string
  normalizedText: string
}

const root = resolve(import.meta.dirname, '..')
const sourceDir = resolve(root, 'LDS-Scriptures')
const outDir = resolve(root, 'public/data')
const scriptureDir = resolve(outDir, 'scripture')

mkdirSync(scriptureDir, { recursive: true })

function loadJson<T>(file: string): T {
  return JSON.parse(readFileSync(resolve(sourceDir, file), 'utf8')) as T
}

const allVerses: ProcessedVerse[] = []
const collectionsMeta = []
const verseCounts = {} as Record<PlayableCollectionId, number>
const lookup: Record<string, ProcessedVerse> = {}
const byReference: Record<string, string> = {}
const normalizedIndex: Record<string, string[]> = {}

for (const collection of COLLECTIONS) {
  const nested = loadJson<Record<string, unknown>>(collection.nestedFile)
  const verses: ProcessedVerse[] = []
  const booksMeta: Array<{ name: string; chapters: number; verses: number; usesSections?: boolean }> = []
  const readerBooks: Array<{
    name: string
    heading?: string
    chapters: Array<{
      chapter: number | null
      section: number | null
      heading?: string
      signature?: string
      verses: Array<{ verse: number; text: string; reference: string }>
    }>
  }> = []

  if (collection.kind === 'sections') {
    const sections = nested.sections as NestedSection[]
    const chapters = sections.map((section) => {
      const chapterVerses = section.verses.map((verse) => {
        const processed: ProcessedVerse = {
          id: verseId(collection.id, collection.name, null, section.section, verse.verse),
          collectionId: collection.id,
          collectionName: collection.name,
          book: collection.name,
          chapter: null,
          section: section.section,
          verse: verse.verse,
          reference: verse.reference,
          displayReference: displayReference(collection.id, collection.name, null, section.section, verse.verse),
          text: verse.text,
          normalizedText: normalizeText(verse.text),
        }
        verses.push(processed)
        return { verse: verse.verse, text: verse.text, reference: processed.displayReference }
      })
      return {
        chapter: null,
        section: section.section,
        signature: section.signature,
        verses: chapterVerses,
      }
    })
    booksMeta.push({
      name: collection.name,
      chapters: sections.length,
      verses: verses.length,
      usesSections: true,
    })
    readerBooks.push({ name: collection.name, chapters })
  } else {
    const books = nested.books as NestedBook[]
    for (const book of books) {
      let bookVerses = 0
      const chapters = book.chapters.map((chapter) => {
        const chapterVerses = chapter.verses.map((verse) => {
          const processed: ProcessedVerse = {
            id: verseId(collection.id, book.book, chapter.chapter, null, verse.verse),
            collectionId: collection.id,
            collectionName: collection.name,
            book: book.book,
            chapter: chapter.chapter,
            section: null,
            verse: verse.verse,
            reference: verse.reference,
            displayReference: displayReference(collection.id, book.book, chapter.chapter, null, verse.verse),
            text: verse.text,
            normalizedText: normalizeText(verse.text),
          }
          verses.push(processed)
          bookVerses += 1
          return { verse: verse.verse, text: verse.text, reference: processed.displayReference }
        })
        return {
          chapter: chapter.chapter,
          section: null,
          heading: chapter.heading,
          verses: chapterVerses,
        }
      })
      booksMeta.push({ name: book.book, chapters: book.chapters.length, verses: bookVerses })
      readerBooks.push({ name: book.book, heading: book.heading, chapters })
    }
  }

  for (const verse of verses) {
    lookup[verse.id] = verse
    byReference[verse.reference] = verse.id
    byReference[verse.displayReference] = verse.id
    const bucket = normalizedIndex[verse.normalizedText] ?? []
    bucket.push(verse.id)
    normalizedIndex[verse.normalizedText] = bucket
  }

  allVerses.push(...verses)
  verseCounts[collection.id] = verses.length
  collectionsMeta.push({
    id: collection.id,
    name: collection.name,
    shortName: collection.shortName,
    verseCount: verses.length,
    bookCount: booksMeta.length,
    books: booksMeta,
  })

  writeFileSync(
    resolve(scriptureDir, `${collection.id}.json`),
    JSON.stringify({
      id: collection.id,
      name: collection.name,
      books: readerBooks,
    }),
  )

  console.log(`${collection.name}: ${verses.length} verses`)
}

const duplicatePassages = Object.entries(normalizedIndex)
  .filter(([, ids]) => ids.length > 1)
  .map(([text, ids]) => ({ text, ids }))

mkdirSync(resolve(root, 'scripts/content'), { recursive: true })
mkdirSync(resolve(root, 'reports'), { recursive: true })

writeFileSync(
  resolve(root, 'scripts/content/scripture-lookup.json'),
  JSON.stringify({
    byId: Object.fromEntries(
      allVerses.map((verse) => [
        verse.id,
        {
          id: verse.id,
          collectionId: verse.collectionId,
          reference: verse.reference,
          displayReference: verse.displayReference,
          book: verse.book,
          chapter: verse.chapter,
          section: verse.section,
          verse: verse.verse,
          text: verse.text,
        },
      ]),
    ),
    byReference,
  }),
)

writeFileSync(
  resolve(root, 'reports/duplicate-passages.json'),
  JSON.stringify({
    count: duplicatePassages.length,
    passages: duplicatePassages.slice(0, 2000),
  }),
)

const manifest = {
  dataVersion: '1.0.0',
  questionBankVersion: '1.0.0',
  generatedAt: new Date().toISOString(),
  verseCounts,
  totalVerses: allVerses.length,
  collections: collectionsMeta,
  sources: COLLECTIONS.map((collection) => collection.nestedFile),
}

writeFileSync(resolve(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2))
writeFileSync(
  resolve(root, 'scripts/content/verse-catalog.json'),
  JSON.stringify(
    allVerses.map((verse) => ({
      id: verse.id,
      collectionId: verse.collectionId,
      reference: verse.reference,
      displayReference: verse.displayReference,
      book: verse.book,
      chapter: verse.chapter,
      section: verse.section,
      verse: verse.verse,
      text: verse.text,
      normalizedText: verse.normalizedText,
    })),
  ),
)

console.log(`Wrote ${allVerses.length} verses to public/data`)
console.log(`Duplicate normalized passages: ${duplicatePassages.length}`)
