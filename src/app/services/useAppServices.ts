import { useContext } from 'react'
import { AppServicesContext } from '@src/app/services/appServicesContext'
import type { AppServices } from '@src/app/services/createAppServices'

export function useAppServices(): AppServices {
  const ctx = useContext(AppServicesContext)
  if (!ctx) throw new Error('AppServicesProvider missing')
  return ctx
}
