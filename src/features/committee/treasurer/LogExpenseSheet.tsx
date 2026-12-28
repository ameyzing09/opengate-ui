import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { LogExpenseForm } from '@src/features/committee/treasurer/LogExpenseForm'

type Props = { open: boolean; onClose: () => void; onSaved: () => void }

export function LogExpenseSheet({ open, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const formId = useId()
  const [pending, setPending] = useState(false)

  return (
    <BottomSheet
      open={open}
      title={t('treasurer.expenseTitle')}
      onClose={onClose}
      footer={
        open ? (
          <TactileButton
            variant="primary"
            type="submit"
            form={formId}
            loading={pending}
            disabled={pending}
          >
            {t('treasurer.expenseConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {open ? (
        <LogExpenseForm
          formId={formId}
          pending={pending}
          setPending={setPending}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </BottomSheet>
  )
}
