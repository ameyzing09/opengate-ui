import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { StableTabPanels } from '@src/design-system/primitives/StableTabPanels'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import type { GateEntry } from '@src/core/api/gateSchemas'
import type { components } from '@src/generated/api-types'
import { ChildExitQuickField } from '@src/features/gate/components/ChildExitQuickField'
import { DailyHelpQuickField } from '@src/features/gate/components/DailyHelpQuickField'
import { DeliveryChips } from '@src/features/gate/components/DeliveryChips'
import { EntryTypeSegment } from '@src/features/gate/components/EntryTypeSegment'
import { FlatPicker } from '@src/features/gate/components/FlatPicker'
import { QuickEntryPhotoBlock } from '@src/features/gate/components/QuickEntryPhotoBlock'
import { WingChips } from '@src/features/gate/components/WingChips'
import { useQuickEntrySheet } from '@src/features/gate/components/useQuickEntrySheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type EntryType = components['schemas']['CreateGateEntryDto']['entryType']
type Partner = components['schemas']['CreateGateEntryDto']['deliveryPartner']

type QuickEntrySheetProps = {
  open: boolean
  onClose: () => void
  onLogged: (entry: GateEntry) => void
}

const ENTRY_TYPES: EntryType[] = [
  'VISITOR',
  'DELIVERY',
  'DAILY_HELP',
  'CHILD_EXIT',
]

export function QuickEntrySheet(props: QuickEntrySheetProps) {
  const { t } = useTranslation()
  const sheet = useQuickEntrySheet(props.open, props.onClose, props.onLogged)

  return (
    <BottomSheet
      open={props.open}
      title={t('gate.quickEntryTitle')}
      onClose={props.onClose}
      headerAppend={
        <EntryTypeSegment
          value={sheet.entryType}
          onChange={sheet.setEntryType}
        />
      }
      footer={
        <TactileButton
          loading={sheet.loading}
          disabled={!sheet.flat}
          className="w-full"
          onClick={() => void sheet.submit()}
        >
          {t('gate.submitEntry')}
        </TactileButton>
      }
    >
      <QuickEntrySheetBody sheet={sheet} />
    </BottomSheet>
  )
}

function QuickEntrySheetBody({
  sheet,
}: {
  sheet: ReturnType<typeof useQuickEntrySheet>
}) {
  const { t } = useTranslation()
  const photoProps = {
    photoError: sheet.photoError,
    photoPreview: sheet.photoPreview,
    photoSkippedOffline: sheet.photoSkippedOffline,
    onBlob: sheet.setPhoto,
    onError: sheet.setPhotoError,
  }

  return (
    <div className="flex flex-col gap-4 pb-2">
      {sheet.syncError ? (
        <InlineAlert
          message={sheet.syncError}
          onRetry={() => void sheet.submit()}
        />
      ) : null}
      <WingChips
        wings={sheet.wings}
        active={sheet.wing}
        onSelect={sheet.setWing}
      />
      <FlatPicker
        wing={sheet.wing}
        value={sheet.flat?.flatId}
        onPick={sheet.setFlat}
      />
      <StableTabPanels
        active={sheet.entryType}
        panels={ENTRY_TYPES.map((type) => ({
          id: type,
          children: (
            <EntryTypePanel
              active={sheet.entryType === type}
              type={type}
              partner={sheet.partner}
              visitorName={sheet.visitorName}
              vehicle={sheet.vehicle}
              onPartner={sheet.setPartner}
              onVisitor={sheet.setVisitorName}
              onVehicle={sheet.setVehicle}
              photoProps={photoProps}
              visitorPlaceholder={t('gate.visitorName')}
              vehiclePlaceholder={t('gate.vehicle')}
            />
          ),
        }))}
      />
    </div>
  )
}

function EntryTypePanel({
  active,
  type,
  partner,
  visitorName,
  vehicle,
  onPartner,
  onVisitor,
  onVehicle,
  photoProps,
  visitorPlaceholder,
  vehiclePlaceholder,
}: {
  active: boolean
  type: EntryType
  partner?: Partner
  visitorName: string
  vehicle: string
  onPartner: (p: Partner) => void
  onVisitor: (v: string) => void
  onVehicle: (v: string) => void
  photoProps: ComponentProps<typeof QuickEntryPhotoBlock>
  visitorPlaceholder: string
  vehiclePlaceholder: string
}) {
  const showPhoto = type === 'VISITOR' || type === 'DELIVERY'
  return (
    <div className="flex flex-col gap-4">
      {type === 'DELIVERY' ? (
        <DeliveryChips value={partner} onPick={onPartner} />
      ) : null}
      {type === 'DAILY_HELP' ? (
        <DailyHelpQuickField value={visitorName} onChange={onVisitor} />
      ) : null}
      {type === 'CHILD_EXIT' ? (
        <ChildExitQuickField value={visitorName} onChange={onVisitor} />
      ) : null}
      {type === 'VISITOR' ? (
        <>
          <input
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm"
            placeholder={visitorPlaceholder}
            value={visitorName}
            onChange={(e) => onVisitor(e.target.value)}
          />
          <input
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm"
            placeholder={vehiclePlaceholder}
            value={vehicle}
            onChange={(e) => onVehicle(e.target.value)}
          />
        </>
      ) : null}
      {showPhoto ? (
        active ? (
          <QuickEntryPhotoBlock {...photoProps} />
        ) : (
          <QuickEntryPhotoHeightPlaceholder
            previewUrl={photoProps.photoPreview}
          />
        )
      ) : null}
    </div>
  )
}

function QuickEntryPhotoHeightPlaceholder({
  previewUrl,
}: {
  previewUrl: string | null
}) {
  return (
    <div aria-hidden className="invisible pointer-events-none">
      {previewUrl ? (
        <div className="flex items-center gap-3">
          <div className="size-16 shrink-0 rounded-xl" />
          <div className="min-h-[var(--touch-target)] flex-1" />
        </div>
      ) : (
        <div className="min-h-[var(--touch-target)] w-full" />
      )}
    </div>
  )
}
