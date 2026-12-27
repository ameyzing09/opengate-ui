import { useTranslation } from 'react-i18next'
import { ChildExitQuickField } from '@src/features/gate/components/ChildExitQuickField'
import { DailyHelpQuickField } from '@src/features/gate/components/DailyHelpQuickField'
import { DeliveryChips } from '@src/features/gate/components/DeliveryChips'
import type { components } from '@src/generated/api-types'

type EntryType = components['schemas']['CreateGateEntryDto']['entryType']
type Partner = components['schemas']['CreateGateEntryDto']['deliveryPartner']

type QuickFieldsProps = {
  entryType: EntryType
  partner?: Partner
  visitorName: string
  vehicle: string
  onPartner: (p: Partner) => void
  onVisitor: (v: string) => void
  onVehicle: (v: string) => void
}

export function QuickFields(props: QuickFieldsProps) {
  const { t } = useTranslation()
  if (props.entryType === 'DELIVERY') {
    return <DeliveryChips value={props.partner} onPick={props.onPartner} />
  }
  if (props.entryType === 'DAILY_HELP') {
    return (
      <DailyHelpQuickField
        value={props.visitorName}
        onChange={props.onVisitor}
      />
    )
  }
  if (props.entryType === 'CHILD_EXIT') {
    return (
      <ChildExitQuickField
        value={props.visitorName}
        onChange={props.onVisitor}
      />
    )
  }
  return (
    <>
      <input
        className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm"
        placeholder={t('gate.visitorName')}
        value={props.visitorName}
        onChange={(e) => props.onVisitor(e.target.value)}
      />
      <input
        className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm"
        placeholder={t('gate.vehicle')}
        value={props.vehicle}
        onChange={(e) => props.onVehicle(e.target.value)}
      />
    </>
  )
}
