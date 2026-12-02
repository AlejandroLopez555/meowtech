import { useContext } from 'react'
import { SetupContext } from './SetupContext'

export function useSetup() {
  const context = useContext(SetupContext)
  if (!context) {
    throw new Error('useSetup debe usarse dentro de <SetupProvider>')
  }
  return context
}