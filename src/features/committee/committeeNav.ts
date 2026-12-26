import type { MeResponse } from '@src/core/api/authSchemas'
import type { BottomNavItem } from '@src/design-system/primitives/BottomNav'
import {
  ClipboardList,
  LayoutDashboard,
  Megaphone,
  ScrollText,
  Users,
  Wrench,
} from 'lucide-react'

type TFn = (key: string) => string

export function committeeNavItems(
  role: MeResponse['role'],
  t: TFn,
): BottomNavItem[] {
  if (role === 'CHAIRMAN') {
    return [
      { id: 'audit', label: t('committee.nav.audit'), icon: ScrollText },
      { id: 'publish', label: t('committee.nav.publish'), icon: Megaphone },
      { id: 'directory', label: t('committee.nav.directory'), icon: Users },
      { id: 'operations', label: t('committee.nav.operations'), icon: Wrench },
    ]
  }
  if (role === 'SECRETARY') {
    return [
      { id: 'publish', label: t('committee.nav.publish'), icon: Megaphone },
      { id: 'directory', label: t('committee.nav.directory'), icon: Users },
      { id: 'operations', label: t('committee.nav.operations'), icon: Wrench },
      {
        id: 'overview',
        label: t('committee.nav.overview'),
        icon: ClipboardList,
      },
    ]
  }
  return [
    {
      id: 'overview',
      label: t('committee.nav.overview'),
      icon: LayoutDashboard,
    },
  ]
}
