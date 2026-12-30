import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppServices } from '@src/app/services/useAppServices'
import { roleHomePath } from '@src/app/auth/roleHomePath'
import { AppLoadingScreen } from '@src/design-system/primitives/AppLoadingScreen'

type GateState =
  | { kind: 'loading' }
  | { kind: 'ready'; bootstrapped: boolean }
  | { kind: 'fail_open' }

export function SocietyBootstrapOutlet() {
  const { onboarding, auth } = useAppServices()
  const location = useLocation()
  const [gate, setGate] = useState<GateState>({ kind: 'loading' })

  useEffect(() => {
    let alive = true
    void onboarding
      .getSocietyInfo()
      .then((info) => {
        if (alive) {
          setGate({ kind: 'ready', bootstrapped: info.isBootstrapped })
        }
      })
      .catch(() => {
        if (alive) setGate({ kind: 'fail_open' })
      })
    return () => {
      alive = false
    }
  }, [onboarding])

  if (gate.kind === 'loading') {
    return <AppLoadingScreen />
  }

  const bootstrapped = gate.kind === 'ready' ? gate.bootstrapped : true
  const onSetup = location.pathname.startsWith('/setup')
  const role = auth.getRole()

  if (onSetup && bootstrapped) {
    return <Navigate to={role ? roleHomePath(role) : '/login'} replace />
  }

  if (!onSetup && !bootstrapped && gate.kind === 'ready') {
    return <Navigate to="/setup" replace />
  }

  return <Outlet />
}
