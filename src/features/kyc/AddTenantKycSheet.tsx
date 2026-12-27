import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { KycDocType } from '@src/core/api/kycSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { StableTabPanels } from '@src/design-system/primitives/StableTabPanels'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import {
  DocumentFields,
  LeaseFields,
} from '@src/features/kyc/AddTenantKycFields'

const DOC_TYPES: KycDocType[] = [
  'RENT_AGREEMENT',
  'POLICE_VERIFICATION',
  'TENANT_ID_PROOF',
  'OWNER_ID_PROOF',
]

type Tab = 'lease' | 'document'
type Props = {
  open: boolean
  flatId?: string
  onClose: () => void
  onSaved: () => void
}

export function AddTenantKycSheet({ open, flatId, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { kyc } = useAppServices()
  const [tab, setTab] = useState<Tab>('lease')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [tenantName, setTenantName] = useState('')
  const [tenantPhone, setTenantPhone] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [docType, setDocType] = useState<KycDocType>('RENT_AGREEMENT')
  const [file, setFile] = useState<File | null>(null)

  const submitLease = async () => {
    setSaving(true)
    setError(null)
    try {
      await kyc.createLease({
        flatId,
        tenantFullName: tenantName.trim(),
        tenantPhone: tenantPhone.trim(),
        leaseStartDate: startDate,
        leaseEndDate: endDate,
      })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const submitDoc = async () => {
    if (!file) return
    setSaving(true)
    setError(null)
    try {
      await kyc.uploadDocument({ file, docType, flatId })
      onSaved()
      onClose()
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message === 'KYC_FILE_TOO_LARGE'
          ? t('kyc.fileTooLarge')
          : getApiErrorMessage(err)
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  const leaseOk = Boolean(
    tenantName.trim() && tenantPhone.trim() && startDate && endDate,
  )

  return (
    <BottomSheet
      open={open}
      title={t('kyc.addTitle')}
      onClose={onClose}
      headerAppend={
        <SegmentedControl
          value={tab}
          aria-label={t('kyc.addSegment')}
          options={[
            { id: 'lease', label: t('kyc.tabLease') },
            { id: 'document', label: t('kyc.tabDocument') },
          ]}
          onChange={setTab}
        />
      }
      footer={
        <TactileButton
          loading={saving}
          disabled={tab === 'lease' ? !leaseOk : !file}
          onClick={() => void (tab === 'lease' ? submitLease() : submitDoc())}
        >
          {t('flatKyc.save')}
        </TactileButton>
      }
    >
      <StableTabPanels
        active={tab}
        panels={[
          {
            id: 'lease',
            children: (
              <LeaseFields
                error={error}
                tenantName={tenantName}
                tenantPhone={tenantPhone}
                startDate={startDate}
                endDate={endDate}
                onName={setTenantName}
                onPhone={setTenantPhone}
                onStart={setStartDate}
                onEnd={setEndDate}
              />
            ),
          },
          {
            id: 'document',
            children: (
              <DocumentFields
                error={error}
                docType={docType}
                file={file}
                onDocType={setDocType}
                onFile={setFile}
                docTypes={DOC_TYPES}
              />
            ),
          },
        ]}
      />
    </BottomSheet>
  )
}
