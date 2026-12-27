import { useTranslation } from 'react-i18next'
import type { KycDocType } from '@src/core/api/kycSchemas'
import { HelpdeskFormField } from '@src/features/helpdesk/HelpdeskFormField'
import { InlineAlert } from '@src/features/shared/InlineAlert'

export function LeaseFields(props: {
  error: string | null
  tenantName: string
  tenantPhone: string
  startDate: string
  endDate: string
  onName: (v: string) => void
  onPhone: (v: string) => void
  onStart: (v: string) => void
  onEnd: (v: string) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-3 pb-4">
      {props.error ? <InlineAlert message={props.error} /> : null}
      <HelpdeskFormField
        label={t('kyc.tenantName')}
        value={props.tenantName}
        onChange={props.onName}
      />
      <HelpdeskFormField
        label={t('kyc.tenantPhone')}
        value={props.tenantPhone}
        onChange={props.onPhone}
      />
      <HelpdeskFormField
        label={t('kyc.leaseStart')}
        value={props.startDate}
        onChange={props.onStart}
      />
      <HelpdeskFormField
        label={t('kyc.leaseEnd')}
        value={props.endDate}
        onChange={props.onEnd}
      />
    </div>
  )
}

export function DocumentFields(props: {
  error: string | null
  docType: KycDocType
  file: File | null
  docTypes: KycDocType[]
  onDocType: (v: KycDocType) => void
  onFile: (f: File | null) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-3 pb-4">
      {props.error ? <InlineAlert message={props.error} /> : null}
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-[var(--text-muted)]">
          {t('kyc.docTypeField')}
        </span>
        <select
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm"
          value={props.docType}
          onChange={(e) => props.onDocType(e.target.value as KycDocType)}
        >
          {props.docTypes.map((d) => (
            <option key={d} value={d}>
              {t(`kyc.docType.${d}`)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-[var(--text-muted)]">{t('kyc.filePick')}</span>
        <input
          type="file"
          accept="application/pdf,image/*"
          className="min-h-[var(--touch-target)] text-sm"
          onChange={(e) => props.onFile(e.target.files?.[0] ?? null)}
        />
      </label>
      {props.file ? (
        <p className="text-xs text-[var(--text-muted)]">{props.file.name}</p>
      ) : null}
      <p className="text-xs text-[var(--text-muted)]">{t('kyc.fileHint')}</p>
    </div>
  )
}
