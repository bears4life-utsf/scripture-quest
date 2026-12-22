import { useNavigate } from 'react-router-dom'
import { COLLECTION_THEMES } from '../config/collections'
import { CollectionArt } from '../illustrations/Collections'

export function PlayScreen() {
  const navigate = useNavigate()
  return (
    <div className="screen">
      <button className="text-action mb-4" onClick={() => navigate('/')}>Back</button>
      <h1 className="serif text-4xl">Play Trivia</h1>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {COLLECTION_THEMES.map((collection) => (
          <button
            key={collection.id}
            className="card collection-card"
            onClick={() => navigate(`/setup/${collection.id}`)}
          >
            <CollectionArt id={collection.id} className="h-16 w-full" />
            <p className="mt-2 font-semibold leading-tight">{collection.name}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
