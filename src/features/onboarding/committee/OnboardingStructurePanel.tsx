import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '@src/app/services/useAppServices'
import type { StructurePreview } from '@src/core/api/onboardingSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { PillInput } from '@src/design-system/primitives/PillInput'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = { onCommitted: () => void }

type Pattern = 'FLOOR_UNIT' | 'SEQUENTIAL'

export function OnboardingStructurePanel({ onCommitted }: Props) {
  const { t } = useTranslation()
  const { onboarding } = useAppServices()
  const [wings, setWings] = useState('A,B')
  const [floors, setFloors] = useState('0-10')
  const [flatsPerFloor, setFlatsPerFloor] = useState('4')
  const [pattern, setPattern] = useState<Pattern>('FLOOR_UNIT')
  const [skipFloors, setSkipFloors] = useState('')
  const [excludeFlats, setExcludeFlats] = useState('')
  const [preview, setPreview] = useState<StructurePreview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const buildPlan = () => {
    const [startRaw, endRaw] = floors.split('-').map((v) => v.trim())
    const startFloor = Number(startRaw ?? 0)
    const endFloor = Number(endRaw ?? startRaw ?? 0)
    return {
      wings: wings
        .split(',')
        .map((w) => w.trim().toUpperCase())
        .filter(Boolean),
      startFloor,
      endFloor,
      flatsPerFloor: Number(flatsPerFloor),
      pattern,
      skipFloors: skipFloors
        ? skipFloors
            .split(',')
            .map((v) => Number(v.trim()))
            .filter((n) => !Number.isNaN(n))
        : undefined,
      excludeFlats: excludeFlats
        ? excludeFlats
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean)
        : undefined,
    }
  }

  const runPreview = async (event: FormEvent) => {
    event.preventDefault()
    setPending(true)
    setError(null)
    setNotice(null)
    try {
      setPreview(await onboarding.previewStructure(buildPlan()))
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  const commit = async () => {
    setPending(true)
    setError(null)
    try {
      const result = await onboarding.commitStructure(buildPlan())
      setNotice(
        t('onboarding.structure.commitSuccess', {
          created: result.createdCount,
          skipped: result.skippedCount,
        }),
      )
      setPreview(null)
      onCommitted()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="flex flex-col gap-3" onSubmit={runPreview} noValidate>
      {error ? <InlineAlert message={error} /> : null}
      {notice ? (
        <p role="status" className="text-sm text-[var(--success)]">
          {notice}
        </p>
      ) : null}
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.structure.wings')}</span>
        <PillInput value={wings} onChange={(e) => setWings(e.target.value)} />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.structure.floors')}</span>
        <PillInput value={floors} onChange={(e) => setFloors(e.target.value)} />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.structure.flatsPerFloor')}</span>
        <PillInput
          inputMode="numeric"
          value={flatsPerFloor}
          onChange={(e) => setFlatsPerFloor(e.target.value)}
        />
      </label>
      <SegmentedControl
        value={pattern}
        options={[
          { id: 'FLOOR_UNIT', label: t('onboarding.structure.patternFloor') },
          { id: 'SEQUENTIAL', label: t('onboarding.structure.patternSeq') },
        ]}
        onChange={setPattern}
        aria-label={t('onboarding.structure.pattern')}
      />
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.structure.skipFloors')}</span>
        <PillInput
          value={skipFloors}
          onChange={(e) => setSkipFloors(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('onboarding.structure.excludeFlats')}</span>
        <PillInput
          value={excludeFlats}
          onChange={(e) => setExcludeFlats(e.target.value)}
        />
      </label>
      <TactileButton type="submit" variant="ghost" disabled={pending}>
        {t('onboarding.structure.preview')}
      </TactileButton>
      {preview ? (
        <StructurePreviewCard
          preview={preview}
          onCommit={commit}
          pending={pending}
        />
      ) : null}
    </form>
  )
}

function StructurePreviewCard({
  preview,
  onCommit,
  pending,
}: {
  preview: StructurePreview
  onCommit: () => void
  pending: boolean
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-glass)] p-3">
      <ul className="grid grid-cols-3 gap-2 text-center text-sm tabular-nums">
        <li>
          <p className="font-bold">{preview.totalCount}</p>
          <p className="text-[var(--text-muted)]">
            {t('onboarding.structure.total')}
          </p>
        </li>
        <li>
          <p className="font-bold">{preview.newCount}</p>
          <p className="text-[var(--text-muted)]">
            {t('onboarding.structure.new')}
          </p>
        </li>
        <li>
          <p className="font-bold">{preview.existingCount}</p>
          <p className="text-[var(--text-muted)]">
            {t('onboarding.structure.existing')}
          </p>
        </li>
      </ul>
      <TactileButton
        type="button"
        variant="primary"
        disabled={pending}
        onClick={onCommit}
      >
        {t('onboarding.structure.commit')}
      </TactileButton>
    </div>
  )
}
