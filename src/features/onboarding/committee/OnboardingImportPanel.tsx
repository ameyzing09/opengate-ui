import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '@src/app/services/useAppServices'
import type {
  DailyHelpSlip,
  ImportPreview,
  ResidentSlip,
} from '@src/core/api/onboardingSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import {
  DAILY_HELP_CSV_TEMPLATE,
  RESIDENTS_CSV_TEMPLATE,
  VEHICLES_CSV_TEMPLATE,
  downloadCsvTemplate,
} from '@src/features/onboarding/csvTemplates'
import { ImportPreviewBlock } from '@src/features/onboarding/committee/ImportPreviewBlock'
import { ImportSlipsPrintView } from '@src/features/onboarding/committee/ImportSlipsPrintView'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Importer = 'residents' | 'dailyHelp' | 'vehicles'

type Props = { onCommitted: () => void }

export function OnboardingImportPanel({ onCommitted }: Props) {
  const { t } = useTranslation()
  const { onboarding } = useAppServices()
  const [kind, setKind] = useState<Importer>('residents')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<ImportPreview | null>(null)
  const [residentSlips, setResidentSlips] = useState<ResidentSlip[]>([])
  const [helpSlips, setHelpSlips] = useState<DailyHelpSlip[]>([])
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const templateFor = () => {
    if (kind === 'residents')
      return ['residents-template.csv', RESIDENTS_CSV_TEMPLATE] as const
    if (kind === 'dailyHelp')
      return ['daily-help-template.csv', DAILY_HELP_CSV_TEMPLATE] as const
    return ['vehicles-template.csv', VEHICLES_CSV_TEMPLATE] as const
  }

  const runPreview = async () => {
    if (!file) return
    setPending(true)
    setError(null)
    setNotice(null)
    try {
      const fn =
        kind === 'residents'
          ? onboarding.previewResidentsImport.bind(onboarding)
          : kind === 'dailyHelp'
            ? onboarding.previewDailyHelpImport.bind(onboarding)
            : onboarding.previewVehiclesImport.bind(onboarding)
      setPreview(await fn(file))
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  const commit = async () => {
    if (!file) return
    setPending(true)
    setError(null)
    try {
      if (kind === 'residents') {
        const out = await onboarding.commitResidentsImport(file)
        setResidentSlips(out.slips)
        setNotice(
          t('onboarding.import.residentsCommitted', {
            count: out.createdInvitesCount,
          }),
        )
      } else if (kind === 'dailyHelp') {
        const out = await onboarding.commitDailyHelpImport(file)
        setHelpSlips(out.slips)
        setNotice(
          t('onboarding.import.helpCommitted', { count: out.createdCount }),
        )
      } else {
        const out = await onboarding.commitVehiclesImport(file)
        setNotice(
          t('onboarding.import.vehiclesCommitted', {
            created: out.createdCount,
            skipped: out.skippedCount,
          }),
        )
      }
      setPreview(null)
      setFile(null)
      onCommitted()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  const [tplName, tplBody] = templateFor()

  return (
    <div className="flex flex-col gap-3">
      <SegmentedControl
        value={kind}
        options={[
          { id: 'residents', label: t('onboarding.import.residents') },
          { id: 'dailyHelp', label: t('onboarding.import.dailyHelp') },
          { id: 'vehicles', label: t('onboarding.import.vehicles') },
        ]}
        onChange={setKind}
        aria-label={t('onboarding.import.title')}
      />
      {error ? <InlineAlert message={error} /> : null}
      {notice ? (
        <p role="status" className="text-sm text-[var(--success)]">
          {notice}
        </p>
      ) : null}
      <TactileButton
        type="button"
        variant="ghost"
        onClick={() => downloadCsvTemplate(tplName, tplBody)}
      >
        {t('onboarding.import.downloadTemplate')}
      </TactileButton>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.import.fileLabel')}</span>
        <input
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null)
            setPreview(null)
          }}
        />
      </label>
      <TactileButton
        type="button"
        variant="ghost"
        disabled={!file || pending}
        onClick={runPreview}
      >
        {t('onboarding.import.preview')}
      </TactileButton>
      {preview ? (
        <ImportPreviewBlock
          preview={preview}
          onCommit={commit}
          pending={pending}
        />
      ) : null}
      <ImportSlipsPrintView kind="residents" residentSlips={residentSlips} />
      <ImportSlipsPrintView kind="dailyHelp" helpSlips={helpSlips} />
    </div>
  )
}
