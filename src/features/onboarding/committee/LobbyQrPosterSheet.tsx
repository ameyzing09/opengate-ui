import { useTranslation } from 'react-i18next'
import type { Readiness } from '@src/core/api/onboardingSchemas'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { OfflineSvgQr } from '@src/features/onboarding/OfflineSvgQr'
import { useState } from 'react'

type PosterLang = 'en' | 'mr' | 'hi'

type Props = {
  open: boolean
  readiness: Readiness | null
  onClose: () => void
}

export function LobbyQrPosterSheet({ open, readiness, onClose }: Props) {
  const { t } = useTranslation()
  const [lang, setLang] = useState<PosterLang>('en')
  if (!readiness) return null

  const instructionKey = `onboarding.poster.instruction${lang === 'en' ? 'En' : lang === 'mr' ? 'Mr' : 'Hi'}`

  return (
    <BottomSheet
      open={open}
      title={t('onboarding.poster.title')}
      onClose={onClose}
      footer={
        <TactileButton
          variant="primary"
          type="button"
          onClick={() => window.print()}
        >
          {t('onboarding.poster.print')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-4 print:block">
        <SegmentedControl
          value={lang}
          options={[
            { id: 'en', label: 'EN' },
            { id: 'mr', label: 'MR' },
            { id: 'hi', label: 'HI' },
          ]}
          onChange={setLang}
          aria-label={t('onboarding.poster.language')}
        />
        <article className="lobby-poster grid gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 text-center">
          <h2 className="text-xl font-bold tracking-tight">
            {readiness.societyName}
          </h2>
          <p className="text-sm tabular-nums text-[var(--text-muted)]">
            {readiness.societyCode}
          </p>
          <OfflineSvgQr
            payload={readiness.societyQrPayload}
            sizeClass="mx-auto h-52 w-52"
          />
          <p className="text-base leading-relaxed">{t(instructionKey)}</p>
        </article>
      </div>
    </BottomSheet>
  )
}
