import { useNavigate } from 'react-router-dom'
import { COLLECTION_THEMES } from '../config/collections'
import { CollectionArt } from '../illustrations/Collections'

export function PlayScreen() {
  const navigate = useNavigate()
  return (
    <div className="screen">
      <h1 className="serif text-4xl">Play</h1>
      <p className="muted mt-2">Start a daily challenge, a family game, or a collection quest.</p>
      <div className="mt-4 grid gap-3">
        <button className="btn btn-gold" onClick={() => navigate('/daily')}>Daily Challenge</button>
        <button className="btn btn-navy" onClick={() => navigate('/family')}>Family Mode</button>
        <button className="btn btn-ghost" onClick={() => navigate('/reading')}>Reading Challenge</button>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {COLLECTION_THEMES.map((collection) => (
          <button key={collection.id} className="card p-3 text-left" onClick={() => navigate(`/setup/${collection.id}`)}>
            <CollectionArt id={collection.id} />
            <p className="mt-2 font-semibold">{collection.name}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
