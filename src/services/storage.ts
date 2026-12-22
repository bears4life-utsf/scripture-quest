import { PROGRESS_SCHEMA_VERSION, STORAGE_KEY } from '../config/app'
import type { PlayerProgress } from '../types'
import { createDefaultProgress } from './progress'

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultProgress()
    const parsed = JSON.parse(raw) as PlayerProgress
    if (!parsed || typeof parsed !== 'object' || parsed.version !== PROGRESS_SCHEMA_VERSION) {
      return migrateProgress(parsed)
    }
    return { ...createDefaultProgress(), ...parsed, settings: { ...createDefaultProgress().settings, ...parsed.settings } }
  } catch {
    return createDefaultProgress()
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Storage may be unavailable in private mode; the session can continue in memory.
  }
}

export function exportProgress(progress: PlayerProgress): string {
  return JSON.stringify(progress, null, 2)
}

export function importProgress(raw: string): PlayerProgress {
  const parsed = JSON.parse(raw) as PlayerProgress
  if (!parsed || typeof parsed !== 'object' || typeof parsed.xp !== 'number') {
    throw new Error('This file is not a valid Scripture Quest progress export.')
  }
  return migrateProgress(parsed)
}

function migrateProgress(value: Partial<PlayerProgress> | null | undefined): PlayerProgress {
  const defaults = createDefaultProgress()
  if (!value || typeof value !== 'object') return defaults
  return {
    ...defaults,
    ...value,
    version: PROGRESS_SCHEMA_VERSION,
    settings: { ...defaults.settings, ...value.settings },
    stats: { ...defaults.stats, ...value.stats },
    unlockedCards: value.unlockedCards ?? [],
    unlockedAchievements: value.unlockedAchievements ?? [],
    dailyHistory: value.dailyHistory ?? [],
    recentGames: value.recentGames ?? [],
    claimedRewardIds: value.claimedRewardIds ?? [],
  }
}
