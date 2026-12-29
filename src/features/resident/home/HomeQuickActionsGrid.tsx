import { Car, Home, IndianRupee, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { IconBadge } from '@src/design-system/primitives/IconBadge'
import { SurfaceCard } from '@src/design-system/primitives/SurfaceCard'

export function HomeQuickActionsGrid({
  onVehicles,
}: {
  onVehicles: () => void
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const actions = [
    {
      key: 'flatKyc.title',
      icon: Home,
      tone: 'teal',
      go: () => navigate('/home/my-flat'),
    },
    {
      key: 'services.title',
      icon: Wrench,
      tone: 'peach',
      go: () => navigate('/home/services'),
    },
    {
      key: 'accounts.title',
      icon: IndianRupee,
      tone: 'amber',
      go: () => navigate('/home/accounts'),
    },
    { key: 'vehicles.myFlatCta', icon: Car, tone: 'sky', go: onVehicles },
  ] as const

  return (
    <div className="grid grid-cols-2 gap-3">
      {actions.map((action) => (
        <SurfaceCard
          key={action.key}
          onClick={() => void action.go()}
          className="flex min-h-20 items-center gap-2.5 p-3!"
        >
          <IconBadge icon={action.icon} tone={action.tone} size="sm" />
          <span className="min-w-0 text-sm leading-snug font-semibold break-words">
            {t(action.key)}
          </span>
        </SurfaceCard>
      ))}
    </div>
  )
}
