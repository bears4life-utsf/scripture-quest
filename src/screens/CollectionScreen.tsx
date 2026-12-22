import { useState } from 'react'
import { CHARACTER_CARDS } from '../config/cards'
import { cardProgress, cardTarget } from '../services/progress'
import { useAppState } from '../state/AppState'

export function CollectionScreen() {
  const { progress, bank } = useAppState()
  const [selected, setSelected] = useState<string | null>(null)
  const unlocked = new Set(progress.unlockedCards.map((card) => card.id))
  const card = CHARACTER_CARDS.find((item) => item.id === selected)

  return (
    <div className="screen">
      <h1 className="serif text-4xl">Collection</h1>
      <p className="muted mt-2">{progress.unlockedCards.length} of {CHARACTER_CARDS.length} cards unlocked</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {CHARACTER_CARDS.map((item) => {
          const isUnlocked = unlocked.has(item.id)
          return (
            <button
              key={item.id}
              className="card min-h-36 p-3 text-left"
              onClick={() => isUnlocked && setSelected(item.id)}
            >
              <div className={`mb-3 h-16 rounded-2xl ${isUnlocked ? 'bg-[var(--navy)]' : 'bg-[#cfc6b6]'}`} />
              <p className="font-semibold">{isUnlocked ? item.name : 'Locked'}</p>
              <p className="muted text-xs capitalize">{item.rarity}</p>
              {!isUnlocked && (
                <p className="muted mt-1 text-xs">
                  {cardProgress(progress, item.id, bank)}/{cardTarget(item.id)}
                </p>
              )}
            </button>
          )
        })}
      </div>
      {card && (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/40 p-4">
          <div className="card max-h-[80dvh] w-full max-w-lg overflow-auto p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--gold)]">{card.rarity}</p>
            <h2 className="serif text-3xl">{card.name}</h2>
            <p className="mt-3 leading-relaxed">{card.biography}</p>
            <p className="mt-3 text-sm">{card.fact}</p>
            <p className="muted mt-3 text-sm">{card.references.join(' · ')}</p>
            <p className="muted mt-2 text-sm">
              Unlocked {progress.unlockedCards.find((item) => item.id === card.id)?.unlockedAt.slice(0, 10)}
            </p>
            <button className="btn btn-navy mt-4 w-full" onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
