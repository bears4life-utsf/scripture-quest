import type { CollectionId, PlayableCollectionId } from '../types'

export interface CollectionTheme {
  id: CollectionId
  name: string
  shortName: string
  accent: string
  accentSoft: string
}

export const COLLECTION_THEMES: CollectionTheme[] = [
  { id: 'bom', name: 'Book of Mormon', shortName: 'Book of Mormon', accent: '#D6AD60', accentSoft: '#F3E6C4' },
  { id: 'ot', name: 'Old Testament', shortName: 'Old Testament', accent: '#8C3A4A', accentSoft: '#F0D5DA' },
  { id: 'nt', name: 'New Testament', shortName: 'New Testament', accent: '#2F5F9E', accentSoft: '#D5E2F3' },
  { id: 'dc', name: 'Doctrine and Covenants', shortName: 'D&C', accent: '#2F6B4F', accentSoft: '#D5E8DC' },
  { id: 'pgp', name: 'Pearl of Great Price', shortName: 'Pearl of Great Price', accent: '#6B4C9A', accentSoft: '#E4D9F2' },
  { id: 'all', name: 'All Scriptures', shortName: 'All Scriptures', accent: '#2A7A78', accentSoft: '#D3EBEA' },
]

export const PLAYABLE_COLLECTIONS: PlayableCollectionId[] = ['bom', 'ot', 'nt', 'dc', 'pgp']

export function themeFor(id: CollectionId): CollectionTheme {
  return COLLECTION_THEMES.find((item) => item.id === id) ?? COLLECTION_THEMES[5]
}
