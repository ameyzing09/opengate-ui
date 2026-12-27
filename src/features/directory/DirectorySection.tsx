import type { ReactNode } from 'react'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type Props = {
  title: string
  addLabel: string
  empty: string
  onAdd: () => void
  hasItems: boolean
  children: ReactNode
}

export function DirectorySection({
  title,
  addLabel,
  empty,
  onAdd,
  hasItems,
  children,
}: Props) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <TactileButton
          variant="ghost"
          className="!min-w-0 px-3"
          onClick={onAdd}
        >
          {addLabel}
        </TactileButton>
      </div>
      {hasItems ? (
        children
      ) : (
        <p className="text-sm text-[var(--text-muted)]">{empty}</p>
      )}
    </section>
  )
}
