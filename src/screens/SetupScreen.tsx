import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { themeFor } from '../config/collections'
import { availableQuestions, modeLabel, selectQuestions } from '../game/selection'
import { useAppState } from '../state/AppState'
import type { CollectionId, DifficultyChoice, GameMode, GameSettings, TimerOption } from '../types'

const MODES: GameMode[] = ['mixed', 'trivia', 'who-am-i', 'finish-verse', 'who-said-it', 'reference', 'what-happened-next']
const DIFFICULTIES: DifficultyChoice[] = ['easy', 'medium', 'hard', 'mixed']
const LENGTHS: Array<5 | 10 | 20> = [5, 10, 20]
const TIMERS: TimerOption[] = [0, 15, 30, 60]

export function SetupScreen() {
  const { collectionId = 'all' } = useParams()
  const navigate = useNavigate()
  const { progress, bank, setActiveGame, setProgress } = useAppState()
  const theme = themeFor(collectionId as CollectionId)
  const saved = progress.lastGameSetup
  const [difficulty, setDifficulty] = useState<DifficultyChoice>(saved?.difficulty ?? progress.settings.preferredDifficulty)
  const [mode, setMode] = useState<GameMode>(saved?.mode ?? progress.settings.preferredMode)
  const [length, setLength] = useState<5 | 10 | 20>(saved?.length ?? progress.settings.preferredLength)
  const [timer, setTimer] = useState<TimerOption>(saved?.timer ?? progress.settings.preferredTimer)

  const available = useMemo(
    () => availableQuestions(bank, collectionId as CollectionId, difficulty, mode),
    [bank, collectionId, difficulty, mode],
  )

  function start() {
    if (available.length === 0) return
    const settings: GameSettings = {
      collectionId: collectionId as CollectionId,
      difficulty,
      mode,
      length,
      timer,
    }
    const questions = selectQuestions({
      bank,
      collectionId: settings.collectionId,
      difficulty,
      mode,
      length,
      seenQuestionIds: progress.stats.seenQuestionIds,
      missedQuestionIds: progress.stats.missedQuestionIds,
    })
    setProgress((current) => ({ ...current, lastGameSetup: settings }))
    setActiveGame({
      id: crypto.randomUUID(),
      kind: 'standard',
      settings,
      questions,
      currentIndex: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      answers: [],
      startedAt: new Date().toISOString(),
      rewardClaimed: false,
    })
    navigate('/game')
  }

  return (
    <div className="screen">
      <button className="btn btn-ghost mb-4" onClick={() => navigate(-1)}>Back</button>
      <p className="text-sm uppercase tracking-[0.16em]" style={{ color: theme.accent }}>{theme.name}</p>
      <h1 className="serif text-4xl">Game Setup</h1>
      <p className="muted mt-2">Choose only combinations supported by the current question bank.</p>

      <Section title="Difficulty">
        {DIFFICULTIES.map((item) => (
          <Choice key={item} active={difficulty === item} onClick={() => setDifficulty(item)} label={item} />
        ))}
      </Section>
      <Section title="Game Mode">
        {MODES.map((item) => (
          <Choice key={item} active={mode === item} onClick={() => setMode(item)} label={modeLabel(item)} />
        ))}
      </Section>
      <Section title="Game Length">
        {LENGTHS.map((item) => (
          <Choice key={item} active={length === item} onClick={() => setLength(item)} label={`${item} Questions`} />
        ))}
      </Section>
      <Section title="Timer">
        {TIMERS.map((item) => (
          <Choice key={item} active={timer === item} onClick={() => setTimer(item)} label={item === 0 ? 'Off' : `${item}s`} />
        ))}
      </Section>

      {available.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-[color-mix(in_srgb,var(--error)_12%,transparent)] p-3 text-sm">
          No questions are available for this difficulty and mode in {theme.name}. Choose another combination.
        </p>
      ) : (
        <p className="muted mt-4 text-sm">{available.length} questions available. This game will use {Math.min(length, available.length)}.</p>
      )}

      <button className="btn btn-gold mt-5 w-full" disabled={available.length === 0} onClick={start}>
        Start Game
      </button>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <h2 className="mb-2 font-semibold">{title}</h2>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  )
}

function Choice({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button className={`btn ${active ? 'btn-navy' : 'btn-ghost'} capitalize`} onClick={onClick}>
      {label}
    </button>
  )
}
