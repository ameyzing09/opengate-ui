import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { AmenitiesResidentView } from '@src/features/amenities/AmenitiesResidentView'
import { HelpdeskResidentView } from '@src/features/helpdesk/HelpdeskResidentView'
import { ServicesSegment } from '@src/features/resident/ServicesSegment'

export default function ResidentServicesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [section, setSection] = useState<'helpdesk' | 'amenities'>('helpdesk')

  return (
    <AppShell
      header={<h1 className="text-lg font-semibold">{t('services.title')}</h1>}
    >
      <TactileButton variant="ghost" onClick={() => navigate('/home')}>
        {t('services.backHome')}
      </TactileButton>
      <ServicesSegment value={section} onChange={setSection} />
      {section === 'helpdesk' ? (
        <HelpdeskResidentView active />
      ) : (
        <AmenitiesResidentView active />
      )}
    </AppShell>
  )
}
