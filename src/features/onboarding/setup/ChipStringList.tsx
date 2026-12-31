import { X } from 'lucide-react'
import type { KeyboardEvent, ReactNode } from 'react'
import { useState } from 'react'
import { PillInput } from '@src/design-system/primitives/PillInput'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type Props = {
  label: string
  items: string[]
  placeholder: string
  addLabel: string
  onChange: (next: string[]) => void
}

export function ChipStringList({
  label,
  items,
  placeholder,
  addLabel,
  onChange,
}: Props) {
  const [draft, setDraft] = useState('')

  const addChip = () => {
    const value = draft.trim()
    if (!value || items.includes(value)) return
    onChange([...items, value])
    setDraft('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === ',' || event.key === 'Enter') {
      event.preventDefault()
      addChip()
    }
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-semibold">{label}</legend>
      {items.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {items.map((chip) => (
            <li key={chip}>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-glass)] px-3 py-1 text-sm">
                {chip}
                <button
                  type="button"
                  className="min-h-[var(--touch-target)] min-w-[var(--touch-target)] rounded-full"
                  aria-label={chip}
                  onClick={() => onChange(items.filter((v) => v !== chip))}
                >
                  <X className="size-4" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <PillInput
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={addChip}
        />
        <TactileButton type="button" variant="ghost" onClick={addChip}>
          {addLabel}
        </TactileButton>
      </div>
    </fieldset>
  )
}

export function SetupFieldRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3">{children}</div>
}
