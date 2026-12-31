import { useTranslation } from 'react-i18next'
import type { ImportPreview } from '@src/core/api/onboardingSchemas'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type Props = {
  preview: ImportPreview
  onCommit: () => void
  pending: boolean
}

export function ImportPreviewBlock({ preview, onCommit, pending }: Props) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-glass)] p-3">
      <ul className="flex gap-4 text-sm tabular-nums">
        <li>{t('onboarding.import.valid', { count: preview.validCount })}</li>
        <li>{t('onboarding.import.errors', { count: preview.errorCount })}</li>
      </ul>
      {preview.warnings.map((w) => (
        <p key={w} className="text-xs text-[var(--warning)]">
          {w}
        </p>
      ))}
      {preview.rowErrors.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead>
              <tr>
                <th>{t('onboarding.import.colRow')}</th>
                <th>{t('onboarding.import.colField')}</th>
                <th>{t('onboarding.import.colReason')}</th>
              </tr>
            </thead>
            <tbody>
              {preview.rowErrors.map((row) => (
                <tr key={`${row.row}-${row.reason}`}>
                  <td>{row.row}</td>
                  <td>{row.field}</td>
                  <td>{row.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <TactileButton
        type="button"
        variant="primary"
        disabled={pending || preview.validCount === 0}
        onClick={onCommit}
      >
        {t('onboarding.import.commit')}
      </TactileButton>
    </div>
  )
}
