import { Home, IndianRupee } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { useSafeBack } from '@src/app/useSafeBack'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { AmenitiesResidentView } from '@src/features/amenities/AmenitiesResidentView'
import { HelpdeskResidentView } from '@src/features/helpdesk/HelpdeskResidentView'
import { ServicesSegment } from '@src/features/resident/ServicesSegment'

export default function ResidentServicesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const onBack = useSafeBack('/home')
  const [section, setSection] = useState<'helpdesk' | 'amenities'>('helpdesk')

  return (
    <AppShell
      title={t('services.title')}
      backLabel={t('services.backHome')}
      onBack={onBack}
      showVersion
    >
      <div className="flex flex-col gap-4">
        <TactileButton
          variant="ghost"
          onClick={() => navigate('/home/my-flat')}
        >
          <Home className="size-4" aria-hidden />
          {t('flatKyc.title')}
        </TactileButton>
        <TactileButton
          variant="ghost"
          onClick={() => navigate('/home/accounts')}
        >
          <IndianRupee className="size-4" aria-hidden />
          {t('accounts.title')}
        </TactileButton>
        <ServicesSegment value={section} onChange={setSection} />
        {section === 'helpdesk' ? (
          <HelpdeskResidentView active />
        ) : (
          <AmenitiesResidentView active={section === 'amenities'} />
        )}
      </div>
    </AppShell>
  )
}
