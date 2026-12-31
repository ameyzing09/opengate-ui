import { useTranslation } from 'react-i18next'
import type {
  DailyHelpSlip,
  ResidentSlip,
} from '@src/core/api/onboardingSchemas'
import { OfflineSvgQr } from '@src/features/onboarding/OfflineSvgQr'

type Props = {
  kind: 'residents' | 'dailyHelp'
  residentSlips?: ResidentSlip[]
  helpSlips?: DailyHelpSlip[]
}

export function ImportSlipsPrintView({
  kind,
  residentSlips = [],
  helpSlips = [],
}: Props) {
  const { t } = useTranslation()
  const slips = kind === 'residents' ? residentSlips : helpSlips
  if (slips.length === 0) return null

  return (
    <section className="flex flex-col gap-4 print:gap-0">
      <p role="alert" className="text-sm font-semibold text-[var(--warning)]">
        {t('onboarding.import.slipsOnceWarning')}
      </p>
      <TactilePrintHeader label={t('onboarding.import.printSlips')} />
      <ul className="import-slip-grid grid gap-3 print:grid-cols-2 print:gap-4">
        {kind === 'residents'
          ? residentSlips.map((slip) => (
              <li
                key={`${slip.wing}-${slip.flatNumber}-${slip.rawCode}`}
                className="rounded-2xl border border-[var(--border-subtle)] p-4 print:break-inside-avoid"
              >
                <p className="font-semibold tabular-nums">
                  {slip.wing}-{slip.flatNumber}
                </p>
                <p className="text-sm">{slip.targetName}</p>
                <p className="mt-2 font-mono text-lg tabular-nums">
                  {slip.rawCode}
                </p>
                <OfflineSvgQr
                  payload={slip.activateQrPayload}
                  sizeClass="mt-2 h-28 w-28"
                />
              </li>
            ))
          : helpSlips.map((slip) => (
              <li
                key={`${slip.fullName}-${slip.pinCode}`}
                className="rounded-2xl border border-[var(--border-subtle)] p-4 print:break-inside-avoid"
              >
                <p className="font-semibold">{slip.fullName}</p>
                <p className="font-mono text-lg tabular-nums">{slip.pinCode}</p>
                <OfflineSvgQr
                  payload={slip.qrPayload}
                  sizeClass="mt-2 h-28 w-28"
                />
              </li>
            ))}
      </ul>
    </section>
  )
}

function TactilePrintHeader({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="min-h-[var(--touch-target)] rounded-full bg-[var(--bg-glass)] px-4 text-sm font-semibold print:hidden"
      onClick={() => window.print()}
    >
      {label}
    </button>
  )
}
