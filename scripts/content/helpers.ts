import type { AuthoredQuestion, Difficulty, PlayableCollectionId, QuestionType } from '../lib/question-types.ts'

export function q(
  collectionId: PlayableCollectionId,
  difficulty: Difficulty,
  type: QuestionType,
  question: string,
  correctAnswer: string,
  incorrectAnswers: [string, string, string],
  explanation: string,
  scriptureReferences: string[],
  factId: string,
  tags: string[] = [],
  relatedCharacterIds?: string[],
): AuthoredQuestion {
  return {
    collectionId,
    difficulty,
    type,
    question,
    correctAnswer,
    incorrectAnswers,
    explanation,
    scriptureReferences,
    factId,
    tags,
    relatedCharacterIds,
    generationMethod: type === 'who-am-i' || type === 'what-happened-next' ? 'authored-context' : 'authored-trivia',
  }
}
