import type {
  AppDataManifest,
  PlayableCollectionId,
  QuestionBankManifest,
  TriviaQuestion,
} from '../types'

const cache = new Map<string, unknown>()

function dataUrl(path: string): string {
  return new URL(`data/${path}`, window.location.href).toString()
}

async function loadJson<T>(path: string): Promise<T> {
  if (cache.has(path)) return cache.get(path) as T
  const response = await fetch(dataUrl(path))
  if (!response.ok) {
    throw new Error(`Unable to load ${path}`)
  }
  const data = (await response.json()) as T
  cache.set(path, data)
  return data
}

export function loadManifest(): Promise<AppDataManifest> {
  return loadJson<AppDataManifest>('manifest.json')
}

export function loadQuestionManifest(): Promise<QuestionBankManifest> {
  return loadJson<QuestionBankManifest>('questions/manifest.json')
}

export async function loadQuestions(collectionId?: PlayableCollectionId | 'all'): Promise<TriviaQuestion[]> {
  if (!collectionId || collectionId === 'all') {
    const collections: PlayableCollectionId[] = ['bom', 'ot', 'nt', 'dc', 'pgp']
    const banks = await Promise.all(collections.map((id) => loadJson<TriviaQuestion[]>(`questions/${id}.json`)))
    return banks.flat()
  }
  return loadJson<TriviaQuestion[]>(`questions/${collectionId}.json`)
}

export interface ScriptureBook {
  name: string
  heading?: string
  chapters: Array<{
    chapter: number | null
    section: number | null
    heading?: string
    signature?: string
    verses: Array<{ verse: number; text: string; reference: string }>
  }>
}

export interface ScriptureCollectionFile {
  id: PlayableCollectionId
  name: string
  books: ScriptureBook[]
}

export function loadScripture(collectionId: PlayableCollectionId): Promise<ScriptureCollectionFile> {
  return loadJson<ScriptureCollectionFile>(`scripture/${collectionId}.json`)
}

export function findPassage(
  collection: ScriptureCollectionFile,
  reference: string,
): { book: string; heading?: string; verses: Array<{ verse: number; text: string; reference: string }>; focus: number } | null {
  const normalized = reference.replace(/^D&C\s+/, 'Doctrine and Covenants ')
  const match = normalized.match(/^(.*)\s+(\d+):(\d+)$/)
  if (!match) return null
  const bookName = match[1]
  const chapterOrSection = Number(match[2])
  const verseNumber = Number(match[3])

  for (const book of collection.books) {
    if (collection.id !== 'dc' && book.name !== bookName) continue
    for (const chapter of book.chapters) {
      const number = chapter.chapter ?? chapter.section
      if (number !== chapterOrSection) continue
      const index = chapter.verses.findIndex((verse) => verse.verse === verseNumber)
      if (index >= 0) {
        const start = Math.max(0, index - 2)
        const end = Math.min(chapter.verses.length, index + 3)
        return {
          book: book.name,
          heading: chapter.heading ?? book.heading,
          verses: chapter.verses.slice(start, end),
          focus: verseNumber,
        }
      }
    }
  }
  return null
}
