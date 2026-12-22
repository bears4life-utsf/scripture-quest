export type CollectionId = 'bom' | 'ot' | 'nt' | 'dc' | 'pgp' | 'all'

export type PlayableCollectionId = Exclude<CollectionId, 'all'>

export type QuestionType =
  | 'trivia'
  | 'who-am-i'
  | 'finish-verse'
  | 'who-said-it'
  | 'reference'
  | 'what-happened-next'

export type Difficulty = 'easy' | 'medium' | 'hard'

export type DifficultyChoice = Difficulty | 'mixed'

export type GameMode = QuestionType | 'mixed'

export type TimerOption = 0 | 15 | 30 | 60

export type ValidationStatus = 'pending' | 'automated' | 'reviewed' | 'rejected'

export type CardRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

export interface ScriptureVerse {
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

export interface ScriptureChapter {
  book: string
  chapter: number | null
  section: number | null
  heading?: string
  verses: Array<{ verse: number; text: string; reference: string }>
}

export interface CollectionMeta {
  id: PlayableCollectionId
  name: string
  shortName: string
  verseCount: number
  bookCount: number
  books: Array<{
    name: string
    chapters: number
    verses: number
    usesSections?: boolean
  }>
}

export interface TriviaQuestion {
  id: string
  collectionId: PlayableCollectionId
  type: QuestionType
  difficulty: Difficulty
  question: string
  correctAnswer: string
  incorrectAnswers: [string, string, string]
  explanation: string
  scriptureReferences: string[]
  sourceVerseIds: string[]
  relatedCharacterIds?: string[]
  factId: string
  tags: string[]
  generationMethod: string
  validationStatus: ValidationStatus
}

export interface ShuffledQuestion extends TriviaQuestion {
  answers: string[]
}

export interface GameSettings {
  collectionId: CollectionId
  difficulty: DifficultyChoice
  mode: GameMode
  length: 5 | 10 | 20
  timer: TimerOption
}

export interface AnswerRecord {
  questionId: string
  factId: string
  question: string
  selectedAnswer: string | null
  correctAnswer: string
  answers: string[]
  correct: boolean
  explanation: string
  scriptureReferences: string[]
  sourceVerseIds: string[]
  difficulty: Difficulty
  type: QuestionType
  collectionId: PlayableCollectionId
  points: number
  relatedCharacterIds?: string[]
}

export interface ActiveGame {
  id: string
  kind: 'standard' | 'daily' | 'family' | 'practice' | 'reading'
  settings: GameSettings
  questions: ShuffledQuestion[]
  currentIndex: number
  score: number
  streak: number
  bestStreak: number
  answers: AnswerRecord[]
  startedAt: string
  dailyDate?: string
  dailyScored?: boolean
  family?: FamilyGameState
  reading?: { book: string; startChapter: number; endChapter: number }
  rewardClaimed: boolean
}

export interface FamilyPlayer {
  id: string
  name: string
  difficulty: Difficulty
  score: number
  correct: number
  answered: number
}

export interface FamilyGameState {
  players: FamilyPlayer[]
  currentPlayerIndex: number
  rounds: number
  collections: CollectionId[]
  phase: 'pass' | 'question' | 'reveal' | 'complete'
}

export interface GameResult {
  id: string
  kind: ActiveGame['kind']
  settings: GameSettings
  score: number
  correct: number
  total: number
  accuracy: number
  bestStreak: number
  xpEarned: number
  answers: AnswerRecord[]
  completedAt: string
  personalBest: boolean
  perfect: boolean
  dailyDate?: string
  familyWinnerIds?: string[]
  familyPlayers?: FamilyPlayer[]
}

export interface CharacterCard {
  id: string
  name: string
  collectionId: PlayableCollectionId
  rarity: CardRarity
  biography: string
  fact: string
  references: string[]
  unlock: CardUnlock
  symbol: string
}

export type CardUnlock =
  | { type: 'correct-character'; characterId: string; count: number }
  | { type: 'collection-correct'; collectionId: PlayableCollectionId; count: number }
  | { type: 'games-played'; count: number }
  | { type: 'daily-complete'; count: number }
  | { type: 'cards-unlocked'; count: number }

export interface AchievementDef {
  id: string
  name: string
  description: string
  icon: string
  target: number
}

export interface UnlockedCard {
  id: string
  unlockedAt: string
}

export interface UnlockedAchievement {
  id: string
  unlockedAt: string
}

export interface PlayerStats {
  gamesPlayed: number
  questionsAnswered: number
  correctAnswers: number
  highestScore: number
  bestStreak: number
  currentDailyStreak: number
  longestDailyStreak: number
  lastPlayDate: string | null
  lastDailyDate: string | null
  dailyChallengesCompleted: number
  perfectGames: number
  familyWins: number
  byCollection: Record<PlayableCollectionId, { answered: number; correct: number }>
  byDifficulty: Record<Difficulty, { answered: number; correct: number }>
  byType: Record<QuestionType, { answered: number; correct: number }>
  masteredFactIds: string[]
  seenQuestionIds: string[]
  missedQuestionIds: string[]
  collectionsPlayed: PlayableCollectionId[]
  playDates: string[]
}

export interface PlayerSettings {
  nickname: string
  sound: boolean
  haptics: boolean
  reducedMotion: boolean
  theme: 'light' | 'dark'
  preferredCollection: CollectionId
  preferredDifficulty: DifficultyChoice
  preferredLength: 5 | 10 | 20
  preferredTimer: TimerOption
  preferredMode: GameMode
}

export interface DailyRecord {
  date: string
  score: number
  correct: number
  answers: boolean[]
  completedAt: string
  shared?: boolean
}

export interface PlayerProgress {
  version: number
  xp: number
  stats: PlayerStats
  settings: PlayerSettings
  unlockedCards: UnlockedCard[]
  unlockedAchievements: UnlockedAchievement[]
  dailyHistory: DailyRecord[]
  recentGames: GameResult[]
  lastGameSetup: GameSettings | null
  interruptedGame: ActiveGame | null
  claimedRewardIds: string[]
}

export interface QuestionBankManifest {
  version: string
  generatedAt: string
  total: number
  byCollection: Record<PlayableCollectionId, number>
  byDifficulty: Record<Difficulty, number>
  byType: Record<QuestionType, number>
  files: Record<PlayableCollectionId, string>
}

export interface AppDataManifest {
  dataVersion: string
  questionBankVersion: string
  generatedAt: string
  verseCounts: Record<PlayableCollectionId, number>
  collections: CollectionMeta[]
}
