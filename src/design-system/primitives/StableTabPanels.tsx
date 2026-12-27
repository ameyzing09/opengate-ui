import type { ReactNode } from 'react'

type StableTabPanel<T extends string> = {
  id: T
  children: ReactNode
}

type StableTabPanelsProps<T extends string> = {
  active: T
  panels: StableTabPanel<T>[]
}

export function StableTabPanels<T extends string>({
  active,
  panels,
}: StableTabPanelsProps<T>) {
  return (
    <div className="grid">
      {panels.map((panel) => {
        const isActive = panel.id === active
        return (
          <fieldset
            key={panel.id}
            disabled={!isActive}
            aria-hidden={!isActive}
            className={`col-start-1 row-start-1 m-0 min-w-0 border-0 p-0 ${
              isActive ? 'visible' : 'invisible pointer-events-none'
            }`}
          >
            {panel.children}
          </fieldset>
        )
      })}
    </div>
  )
}
