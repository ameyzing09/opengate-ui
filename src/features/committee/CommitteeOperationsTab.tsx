import { useState } from 'react'
import type { MeResponse } from '@src/core/api/authSchemas'
import { StableTabPanels } from '@src/design-system/primitives/StableTabPanels'
import { CommitteeAmenitiesSection } from '@src/features/committee/operations/CommitteeAmenitiesSection'
import { CommitteeHandoverSection } from '@src/features/committee/operations/CommitteeHandoverSection'
import { CommitteeHelpdeskSection } from '@src/features/committee/operations/CommitteeHelpdeskSection'
import { CommitteeVendorsSection } from '@src/features/committee/operations/CommitteeVendorsSection'
import {
  OperationsSegment,
  type OpsSection,
} from '@src/features/committee/operations/OperationsSegment'

type Props = { active: boolean; role: MeResponse['role'] }

export function CommitteeOperationsTab({ active, role }: Props) {
  const [section, setSection] = useState<OpsSection>('helpdesk')

  return (
    <div className="flex flex-col gap-4">
      <OperationsSegment role={role} value={section} onChange={setSection} />
      <StableTabPanels
        active={section}
        panels={[
          {
            id: 'helpdesk',
            children: (
              <CommitteeHelpdeskSection
                active={active && section === 'helpdesk'}
              />
            ),
          },
          {
            id: 'amenities',
            children: (
              <CommitteeAmenitiesSection
                active={active && section === 'amenities'}
              />
            ),
          },
          {
            id: 'vendors',
            children: (
              <CommitteeVendorsSection
                active={active && section === 'vendors'}
              />
            ),
          },
          {
            id: 'handover',
            children: (
              <CommitteeHandoverSection
                active={active && section === 'handover'}
                role={role}
              />
            ),
          },
        ]}
      />
    </div>
  )
}
