import { Search } from 'lucide-react'
import { PillInput } from '@src/design-system/primitives/PillInput'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FlatRow } from '@src/core/gate/FlatsDirectoryDb'
import { useAppServices } from '@src/app/services/useAppServices'
import { formatFlatLabel } from '@src/features/shared/formatFlatLabel'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type FlatPickerProps = {
  wing?: string
  value?: string
  onPick: (flat: FlatRow) => void
}

export function FlatPicker({ wing, value, onPick }: FlatPickerProps) {
  const { t } = useTranslation()
  const { flats } = useAppServices()
  const [query, setQuery] = useState('')
  const [rows, setRows] = useState<FlatRow[]>([])

  useEffect(() => {
    void flats.searchFlats(query, wing).then(setRows)
  }, [flats, query, wing])

  return (
    <div className="flex flex-col gap-2">
      <PillInput
        icon={Search}
        className="og-input text-sm"
        placeholder={t('gate.flatSearch')}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        inputMode="search"
      />
      <ul className="flex max-h-40 flex-col gap-1 overflow-y-auto">
        {rows.map((row) => (
          <li key={row.flatId}>
            <TactileButton
              variant={value === row.flatId ? 'primary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => onPick(row)}
            >
              {formatFlatLabel(row.wing, row.flatNumber)}
            </TactileButton>
          </li>
        ))}
      </ul>
    </div>
  )
}
