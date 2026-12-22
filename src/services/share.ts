import { APP_NAME, APP_URL } from '../config/app'

export async function shareText(text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (navigator.share) {
      await navigator.share({ title: APP_NAME, text })
      return 'shared'
    }
  } catch {
    // Fall through to clipboard when the share sheet is cancelled or unavailable.
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}

export function dailyShareText(options: {
  dayNumber: number
  results: boolean[]
  correct: number
  streak: number
}): string {
  const squares = options.results.map((correct) => (correct ? '🟩' : '🟥')).join('')
  return [
    APP_NAME,
    `Daily Challenge #${options.dayNumber}`,
    '',
    squares,
    '',
    `${options.correct}/5 Correct`,
    `🔥 ${options.streak} Day Streak`,
    '',
    'Can you beat my score?',
    '',
    APP_URL,
  ].join('\n')
}

export function gameShareText(options: { score: number; correct: number; total: number }): string {
  return [
    APP_NAME,
    `${options.correct}/${options.total} correct`,
    `Score: ${options.score}`,
    '',
    'Can you beat my score?',
    '',
    APP_URL,
  ].join('\n')
}

export function dayNumber(dateKey: string): number {
  const start = new Date('2026-01-01T00:00:00')
  const [year, month, day] = dateKey.split('-').map(Number)
  const current = new Date(year, month - 1, day)
  return Math.max(1, Math.round((current.getTime() - start.getTime()) / 86400000) + 1)
}
