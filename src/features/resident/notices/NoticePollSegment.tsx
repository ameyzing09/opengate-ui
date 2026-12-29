import { useTranslation } from 'react-i18next'
import { SegmentedControl } from '@src/design-system/primitives/SegmentedControl'

export type NoticeSection = 'circulars' | 'polls'

type NoticePollSegmentProps = {
  value: NoticeSection
  onChange: (value: NoticeSection) => void
}

export function NoticePollSegment({ value, onChange }: NoticePollSegmentProps) {
  const { t } = useTranslation()
  return (
    <SegmentedControl
      value={value}
      onChange={onChange}
      options={[
        { id: 'circulars', label: t('notices.circulars') },
        { id: 'polls', label: t('notices.polls') },
      ]}
    />
  )
}
