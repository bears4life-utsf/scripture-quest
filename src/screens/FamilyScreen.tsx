import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { selectQuestions } from '../game/selection'
import { useAppState } from '../state/AppState'
import type { CollectionId, Difficulty, FamilyPlayer } from '../types'

export function FamilyScreen() {
  const navigate = useNavigate()
  const { bank, setActiveGame } = useAppState()
  const [players, setPlayers] = useState<FamilyPlayer[]>([
    { id: 'p1', name: 'Player 1', difficulty: 'easy', score: 0, correct: 0, answered: 0 },
    { id: 'p2', name: 'Player 2', difficulty: 'easy', score: 0, correct: 0, answered: 0 },
  ])
  const [rounds, setRounds] = useState(5)
  const [collectionId, setCollectionId] = useState<CollectionId>('all')

  function start() {
    const length = Math.min(20, players.length * rounds) as 5 | 10 | 20
    const questions = selectQuestions({
      bank,
      collectionId,
      difficulty: 'mixed',
      mode: 'mixed',
      length: players.length * rounds,
    })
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
      <button className="btn btn-ghost mb-4" onClick={() => navigate('/play')}>Back</button>
      <h1 className="serif text-4xl">Family Mode</h1>
      <p className="muted mt-2">Two to six players share one device. Each correct answer is worth 100 points, regardless of difficulty.</p>
      <div className="mt-4 grid gap-3">
        {players.map((player, index) => (
          <div key={player.id} className="card p-3">
            <input
              className="min-h-11 w-full rounded-xl border border-[var(--line)] bg-transparent px-3"
              value={player.name}
              onChange={(event) =>
                setPlayers((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, name: event.target.value } : item)))
              }
            />
            <div className="mt-2 flex gap-2">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((difficulty) => (
                <button
                  key={difficulty}
                  className={`btn ${player.difficulty === difficulty ? 'btn-navy' : 'btn-ghost'} capitalize`}
                  onClick={() =>
                    setPlayers((current) =>
                      current.map((item, itemIndex) => (itemIndex === index ? { ...item, difficulty } : item)),
                    )
                  }
                >
                  {difficulty}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <button className="btn btn-ghost" disabled={players.length >= 6} onClick={() => setPlayers((current) => [...current, { id: `p${current.length + 1}`, name: `Player ${current.length + 1}`, difficulty: 'easy', score: 0, correct: 0, answered: 0 }])}>Add Player</button>
        <button className="btn btn-ghost" disabled={players.length <= 2} onClick={() => setPlayers((current) => current.slice(0, -1))}>Remove Player</button>
      </div>
      <div className="mt-4 flex gap-2">
        {[3, 5, 8].map((value) => (
          <button key={value} className={`btn ${rounds === value ? 'btn-navy' : 'btn-ghost'}`} onClick={() => setRounds(value)}>{value} rounds</button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {(['all', 'bom', 'ot', 'nt', 'dc', 'pgp'] as CollectionId[]).map((id) => (
          <button key={id} className={`btn ${collectionId === id ? 'btn-navy' : 'btn-ghost'}`} onClick={() => setCollectionId(id)}>{id}</button>
        ))}
      </div>
      <button className="btn btn-gold mt-5 w-full" onClick={start}>Start Family Game</button>
    </div>
  )
}

export function FamilyPassScreen() {
  const navigate = useNavigate()
  const { activeGame, setActiveGame } = useAppState()
  const player = activeGame?.family?.players[activeGame.family.currentPlayerIndex]
  if (!activeGame?.family || !player) {
    return (
      <div className="screen">
        <button className="btn btn-navy" onClick={() => navigate('/')}>Return Home</button>
      </div>
    )
  }
  return (
    <div className="screen gameplay flex min-h-[80dvh] flex-col items-center justify-center text-center">
      <p className="text-sm uppercase tracking-[0.16em] text-[var(--gold)]">Pass the phone</p>
      <h1 className="serif mt-3 text-4xl">Pass the phone to {player.name}</h1>
      <p className="muted mt-3">Difficulty: {player.difficulty}</p>
      <button
        className="btn btn-gold mt-6 w-full max-w-sm"
        onClick={() => {
          setActiveGame({ ...activeGame, family: { ...activeGame.family!, phase: 'question' } })
          navigate('/game')
        }}
      >
        I’m Ready
      </button>
    </div>
  )
}
