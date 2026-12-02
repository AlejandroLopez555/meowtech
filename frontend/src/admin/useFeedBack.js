import { useContext } from 'react'
import { FeedbackContext } from './FeedbackContext'

export function useFeedback() {
  const context = useContext(FeedbackContext)
  if (!context) {
    throw new Error('useFeedback debe usarse dentro de <FeedbackProvider>')
  }
  return context
}