export type PlayableCollectionId = 'bom' | 'ot' | 'nt' | 'dc' | 'pgp'
export type QuestionType =
  | 'trivia'
  | 'who-am-i'
  | 'finish-verse'
  | 'who-said-it'
  | 'reference'
  | 'what-happened-next'
export type Difficulty = 'easy' | 'medium' | 'hard'

export interface CatalogVerse {
  id: string
  collectionId: PlayableCollectionId
  reference: string
  displayReference: string
  book: string
  chapter: number | null
  section: number | null
  verse: number
  text: string
  normalizedText: string
}

export interface AuthoredQuestion {
  collectionId: PlayableCollectionId
  type: QuestionType
  difficulty: Difficulty
  question: string
  correctAnswer: string
  incorrectAnswers: [string, string, string]
  explanation: string
  scriptureReferences: string[]
  relatedCharacterIds?: string[]
  factId: string
  tags: string[]
  generationMethod: string
}

export interface TriviaQuestion extends AuthoredQuestion {
  id: string
  sourceVerseIds: string[]
  validationStatus: 'pending' | 'automated' | 'reviewed' | 'rejected'
}
