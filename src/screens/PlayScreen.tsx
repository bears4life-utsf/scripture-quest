import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { COLLECTION_THEMES } from '../config/collections'
import { CollectionArt } from '../illustrations/Collections'

export function PlayScreen() {
  const navigate = useNavigate()
  return (
    <div className="screen play-screen">
      <button className="back-btn" onClick={() => navigate('/')}>
        <ChevronLeft size={20} />
        Back
      </button>
      <h1 className="serif page-title">Choose a Scripture</h1>
      <div className="collection-grid">
        {COLLECTION_THEMES.map((collection) => (
          <button
            key={collection.id}
            className="collection-card"
            onClick={() => navigate(`/setup/${collection.id}`)}
          >
            <CollectionArt id={collection.id} />
            <span className="collection-name">{collection.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
