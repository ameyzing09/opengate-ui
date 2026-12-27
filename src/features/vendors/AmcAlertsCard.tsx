import { useTranslation } from 'react-i18next'
import type { AmcAlert } from '@src/core/api/vendorSchemas'
import { Badge } from '@src/design-system/primitives/Badge'

export function AmcAlertsCard({ alerts }: { alerts: AmcAlert[] }) {
  const { t } = useTranslation()
  if (alerts.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">
        {t('vendors.amcEmpty')}
      </p>
    )
  }
  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <h3 className="text-base font-semibold">{t('vendors.amcAlertsTitle')}</h3>
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <div>
            <p className="font-medium">{alert.vendorName}</p>
            <p className="text-sm text-[var(--text-muted)]">
              {alert.contractTitle} · {alert.endDate}
            </p>
          </div>
          <Badge
            tone={alert.alertSeverity === 'EXPIRED' ? 'danger' : 'warning'}
          >
            {t(`vendors.amcSeverity.${alert.alertSeverity}`)}
          </Badge>
        </div>
      ))}
    </article>
  )
}
