import { Wallet } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { formatInrFromPaise } from '@src/core/ledger/formatInrFromPaise'
import { reveal } from '@src/design-system/motion'
import { AnimatedCheck } from '@src/design-system/primitives/AnimatedCheck'
import { IconBadge } from '@src/design-system/primitives/IconBadge'
import { duesPercent } from '@src/features/ledger/ledgerRatios'

type Props = { outstanding: number; paid: number; billed: number }

export function DuesHeroCard({ outstanding, paid, billed }: Props) {
  const { t } = useTranslation()
  const clear = outstanding <= 0
  const percent = duesPercent(paid, billed, outstanding)
  const caption = clear
    ? t('accounts.duesClear')
    : t('accounts.duesProgress', {
        paid: formatInrFromPaise(paid),
        billed: formatInrFromPaise(billed),
      })

  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-[var(--text-muted)]">
            {t('accounts.outstandingLabel')}
          </p>
          <p className="text-3xl font-extrabold tracking-tight break-words tabular-nums">
            {formatInrFromPaise(outstanding)}
          </p>
        </div>
        {clear ? (
          <AnimatedCheck className="size-11" />
        ) : (
          <IconBadge icon={Wallet} tone="peach" />
        )}
      </div>
      <div
        role="progressbar"
        aria-label={caption}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-track)]"
      >
        <motion.div
          className={`size-full rounded-full ${clear ? 'bg-[var(--accent)]' : 'bg-[var(--accent-warm)]'}`}
          initial={{ x: '-100%' }}
          animate={{ x: `${percent - 100}%` }}
          transition={reveal}
        />
      </div>
      <p className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
        {caption}
      </p>
    </article>
  )
}
