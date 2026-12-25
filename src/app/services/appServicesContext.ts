import { createContext } from 'react'
import type { AppServices } from '@src/app/services/createAppServices'

export const AppServicesContext = createContext<AppServices | null>(null)
