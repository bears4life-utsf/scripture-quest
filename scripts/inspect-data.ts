import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { COLLECTIONS } from './lib/collections.ts'

const root = resolve(import.meta.dirname, '..')
const dataDir = resolve(root, 'LDS-Scriptures')

function load(rel: string): unknown {
  return JSON.parse(readFileSync(resolve(dataDir, rel), 'utf8'))
}

for (const collection of COLLECTIONS) {
  const nested = load(collection.nestedFile) as Record<string, unknown>
  console.log(`\n${collection.name}`)
  console.log(`  file: ${collection.nestedFile}`)
  console.log(`  version: ${String(nested.version)}  modified: ${String(nested.last_modified)}`)
  console.log(`  top-level keys: ${Object.keys(nested).join(', ')}`)

  if (collection.kind === 'sections') {
    const sections = nested.sections as Array<{ section: number; verses: unknown[] }>
    const verses = sections.reduce((sum, section) => sum + section.verses.length, 0)
    console.log(`  sections: ${sections.length}`)
    console.log(`  verses: ${verses}`)
  } else {
    const books = nested.books as Array<{ book: string; chapters: Array<{ verses: unknown[] }> }>
    const verses = books.reduce(
      (sum, book) => sum + book.chapters.reduce((inner, chapter) => inner + chapter.verses.length, 0),
      0,
    )
    console.log(`  books: ${books.length}`)
    console.log(`  verses: ${verses}`)
    console.log(`  titles: ${books.map((book) => book.book).join(', ')}`)
  }
}
