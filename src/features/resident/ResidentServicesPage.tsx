import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { ShellPageHeader } from '@src/design-system/primitives/ShellPageHeader'
import { AmenitiesResidentView } from '@src/features/amenities/AmenitiesResidentView'
import { HelpdeskResidentView } from '@src/features/helpdesk/HelpdeskResidentView'
import { ServicesSegment } from '@src/features/resident/ServicesSegment'

export default function ResidentServicesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [section, setSection] = useState<'helpdesk' | 'amenities'>('helpdesk')

  return (
    <AppShell
      header={
        <ShellPageHeader
          title={t('services.title')}
          backAriaLabel={t('services.backHome')}
          onBack={() => navigate('/home')}
          showVersion
        />
      }
    >
      <div className="flex flex-col gap-4">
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
