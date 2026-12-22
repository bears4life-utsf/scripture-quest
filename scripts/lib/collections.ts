export type PlayableCollectionId = 'bom' | 'ot' | 'nt' | 'dc' | 'pgp'

export interface CollectionSource {
  id: PlayableCollectionId
  name: string
  shortName: string
  nestedFile: string
  kind: 'books' | 'sections'
}

export const COLLECTIONS: CollectionSource[] = [
  {
    id: 'bom',
    name: 'Book of Mormon',
    shortName: 'Book of Mormon',
    nestedFile: 'book-of-mormon.json',
    kind: 'books',
  },
  {
    id: 'ot',
    name: 'Old Testament',
    shortName: 'Old Testament',
    nestedFile: 'old-testament.json',
    kind: 'books',
  },
  {
    id: 'nt',
    name: 'New Testament',
    shortName: 'New Testament',
    nestedFile: 'new-testament.json',
    kind: 'books',
  },
  {
    id: 'dc',
    name: 'Doctrine and Covenants',
    shortName: 'D&C',
    nestedFile: 'doctrine-and-covenants.json',
    kind: 'sections',
  },
  {
    id: 'pgp',
    name: 'Pearl of Great Price',
    shortName: 'Pearl of Great Price',
    nestedFile: 'pearl-of-great-price.json',
    kind: 'books',
  },
]

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[—–]/g, '-')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function verseId(
  collectionId: PlayableCollectionId,
  book: string,
  chapter: number | null,
  section: number | null,
  verse: number,
): string {
  if (collectionId === 'dc') {
    return `dc:${section}:${verse}`
  }
  return `${collectionId}:${slugify(book)}:${chapter}:${verse}`
}

export function displayReference(
  collectionId: PlayableCollectionId,
  book: string,
  chapter: number | null,
  section: number | null,
  verse: number,
): string {
  if (collectionId === 'dc') {
    return `Doctrine and Covenants ${section}:${verse}`
  }
  return `${book} ${chapter}:${verse}`
}
