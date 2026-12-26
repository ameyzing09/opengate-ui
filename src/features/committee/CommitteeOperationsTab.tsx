import { useState } from 'react'
import { CommitteeAmenitiesSection } from '@src/features/committee/operations/CommitteeAmenitiesSection'
import { CommitteeHelpdeskSection } from '@src/features/committee/operations/CommitteeHelpdeskSection'
import {
  OperationsSegment,
  type OpsSection,
} from '@src/features/committee/operations/OperationsSegment'

type Props = { active: boolean }

export function CommitteeOperationsTab({ active }: Props) {
  const [section, setSection] = useState<OpsSection>('helpdesk')

  return (
    <div className="flex flex-col gap-4">
      <OperationsSegment value={section} onChange={setSection} />
      {section === 'helpdesk' ? (
        <CommitteeHelpdeskSection active={active && section === 'helpdesk'} />
      ) : (
        <CommitteeAmenitiesSection active={active && section === 'amenities'} />
      )}
    </div>
  )
}
