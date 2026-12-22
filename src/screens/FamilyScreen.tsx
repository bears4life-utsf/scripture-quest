import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, X } from 'lucide-react'
import { COLLECTION_THEMES } from '../config/collections'
import { selectQuestions } from '../game/selection'
import { confirmReplaceGame } from '../game/start'
import { LeaveGameSheet } from '../components/LeaveGameSheet'
import { useAppState } from '../state/AppState'
import type { CollectionId, Difficulty, FamilyPlayer } from '../types'

export function FamilyScreen() {
  const navigate = useNavigate()
  const { bank, activeGame, setActiveGame } = useAppState()
  const [players, setPlayers] = useState<FamilyPlayer[]>([
    { id: 'p1', name: 'Player 1', difficulty: 'easy', score: 0, correct: 0, answered: 0 },
    { id: 'p2', name: 'Player 2', difficulty: 'easy', score: 0, correct: 0, answered: 0 },
  ])
  const [rounds, setRounds] = useState(5)
  const [collectionId, setCollectionId] = useState<CollectionId>('all')
  const [moreOpen, setMoreOpen] = useState(false)

  function start() {
    if (!confirmReplaceGame(activeGame)) return
    const length = Math.min(20, players.length * rounds) as 5 | 10 | 20
    const questions = selectQuestions({
      bank,
      collectionId,
      difficulty: 'mixed',
      mode: 'mixed',
      length: players.length * rounds,
    })
    if (questions.length === 0) return
    setActiveGame({
      id: crypto.randomUUID(),
      kind: 'family',
      settings: { collectionId, difficulty: 'mixed', mode: 'mixed', length, timer: 0 },
      questions,
      currentIndex: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      answers: [],
      startedAt: new Date().toISOString(),
      rewardClaimed: false,
      family: {
        players,
        currentPlayerIndex: 0,
        rounds,
        collections: [collectionId],
        phase: 'pass',
      },
    })
    navigate('/family/pass')
  }

  return (
    <div className="screen">
      <button className="text-action mb-4" onClick={() => navigate('/')}>Back</button>
      <h1 className="serif text-4xl">Family Mode</h1>
      <div className="mt-4 flex items-center justify-between">
        <p className="font-semibold">{players.length} players</p>
        <div className="flex gap-2">
          <button className="btn btn-ghost" disabled={players.length <= 2} onClick={() => setPlayers((current) => current.slice(0, -1))}>−</button>
          <button className="btn btn-ghost" disabled={players.length >= 6} onClick={() => setPlayers((current) => [...current, { id: `p${current.length + 1}`, name: `Player ${current.length + 1}`, difficulty: 'easy', score: 0, correct: 0, answered: 0 }])}>+</button>
        </div>
      </div>
      <div className="mt-4 grid gap-3">
        {players.map((player, index) => (
          <div key={player.id} className="card p-3">
            <input
              className="min-h-11 w-full rounded-xl border border-[var(--line)] bg-transparent px-3"
              value={player.name}
              aria-label={`Player ${index + 1} name`}
              onChange={(event) =>
                setPlayers((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, name: event.target.value } : item)))
              }
            />
            <div className="segment mt-2">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((difficulty) => (
                <button
                  key={difficulty}
                  className={`segment-btn ${player.difficulty === difficulty ? 'active' : ''}`}
                  onClick={() =>
                    setPlayers((current) =>
                      current.map((item, itemIndex) => (itemIndex === index ? { ...item, difficulty } : item)),
                    )
                  }
                >
                  {difficulty[0].toUpperCase() + difficulty.slice(1)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button className="more-toggle mt-4" onClick={() => setMoreOpen((value) => !value)} aria-expanded={moreOpen}>
        More Options
        <ChevronDown size={18} className={moreOpen ? 'rotate-180' : ''} />
      </button>
      {moreOpen && (
        <div className="mt-3 grid gap-3">
          <label className="setup-row">
            Scripture
            <select value={collectionId} onChange={(event) => setCollectionId(event.target.value as CollectionId)}>
              {COLLECTION_THEMES.map((collection) => (
                <option key={collection.id} value={collection.id}>{collection.name}</option>
              ))}
            </select>
          </label>
          <label className="setup-row">
            Questions each
            <select value={rounds} onChange={(event) => setRounds(Number(event.target.value))}>
              {[3, 5, 8].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      <button className="btn btn-gold mt-5 w-full text-lg" onClick={start}>Start Game</button>
    </div>
  )
}

export function FamilyPassScreen() {
  const navigate = useNavigate()
  const { activeGame, setActiveGame, setLastResult } = useAppState()
  const [showLeave, setShowLeave] = useState(false)
  const player = activeGame?.family?.players[activeGame.family.currentPlayerIndex]
  if (!activeGame?.family || !player) {
    return (
      <div className="screen">
        <button className="btn btn-navy" onClick={() => navigate('/')}>Home</button>
      </div>
    )
  }
  return (
    <div className="screen gameplay">
      <button className="icon-btn" onClick={() => setShowLeave(true)} aria-label="Leave game">
        <X size={18} />
      </button>
      <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center">
        <h1 className="serif text-4xl">{player.name}’s Turn</h1>
        <button
          className="btn btn-gold mt-8 w-full max-w-sm text-lg"
          onClick={() => {
            setActiveGame({ ...activeGame, family: { ...activeGame.family!, phase: 'question' } })
            navigate('/game')
          }}
        >
          I’m Ready
        </button>
      </div>
      {showLeave && (
        <LeaveGameSheet
          onKeepPlaying={() => setShowLeave(false)}
          onLeave={() => navigate('/')}
          onQuit={() => {
            setLastResult(null)
            setActiveGame(null)
            navigate('/')
          }}
        />
      )}
    </div>
  )
}
