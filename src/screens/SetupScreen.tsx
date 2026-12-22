import { useParams } from 'react-router-dom'
import { HomeScreen } from './HomeScreen'
import type { CollectionId } from '../types'

export function SetupScreen() {
  const { collectionId = 'all' } = useParams()
  return <HomeScreen initialSetup={collectionId as CollectionId} />
}
