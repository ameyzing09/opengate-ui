import { useMemo, type ReactNode } from 'react'
import { AppServicesContext } from '@src/app/services/appServicesContext'
import { createAppServices } from '@src/app/services/createAppServices'

export function AppServicesProvider({ children }: { children: ReactNode }) {
  const services = useMemo(() => createAppServices(), [])
  return (
    <AppServicesContext.Provider value={services}>
      {children}
    </AppServicesContext.Provider>
  )
}
