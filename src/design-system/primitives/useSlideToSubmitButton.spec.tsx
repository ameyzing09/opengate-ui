import { act, render, waitFor } from '@testing-library/react'
import { motion } from 'motion/react'
import { useEffect } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSlideToSubmitButton } from '@src/design-system/primitives/useSlideToSubmitButton'

class MockResizeObserver {
  private readonly cb: ResizeObserverCallback
  constructor(cb: ResizeObserverCallback) {
    this.cb = cb
  }
  observe = vi.fn((el: Element) => {
    Object.defineProperty(el, 'clientWidth', {
      configurable: true,
      value: 320,
    })
    const puck = el.querySelector('.touch-none') as HTMLElement | null
    if (puck) {
      Object.defineProperty(puck, 'offsetWidth', {
        configurable: true,
        value: 44,
      })
    }
    this.cb([], this as unknown as ResizeObserver)
  })
  unobserve = vi.fn()
  disconnect = vi.fn()
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', MockResizeObserver)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

type SlideHookDragApi = {
  x: ReturnType<typeof useSlideToSubmitButton>['x']
  maxX: number
  onDrag: ReturnType<typeof useSlideToSubmitButton>['onDrag']
  onDragEnd: ReturnType<typeof useSlideToSubmitButton>['onDragEnd']
}

function SlideHookProbe({
  onTrigger,
  onReady,
}: {
  onTrigger: () => void
  onReady: (api: SlideHookDragApi) => void
}) {
  const { trackRef, puckRef, x, maxX, onDrag, onDragEnd } =
    useSlideToSubmitButton({
      loading: false,
      disabled: false,
      requireSlide: true,
      onTrigger,
    })
  useEffect(() => {
    onReady({ x, maxX, onDrag, onDragEnd })
  }, [maxX, onDrag, onDragEnd, onReady, x])

  return (
    <div ref={trackRef} className="relative w-80">
      <motion.div ref={puckRef} className="touch-none absolute size-11" />
    </div>
  )
}

describe('useSlideToSubmitButton requireSlide', () => {
  it('invokes onTrigger after drag passes threshold', async () => {
    const onTrigger = vi.fn()
    let api!: SlideHookDragApi
    render(
      <SlideHookProbe
        onTrigger={onTrigger}
        onReady={(next) => {
          api = next
        }}
      />,
    )
    await waitFor(() => expect(api.maxX).toBeGreaterThan(0))
    act(() => {
      api.x.set(api.maxX * 0.75)
      api.onDrag({} as never, { offset: { x: 200, y: 0 } } as never)
      api.onDragEnd({} as never, { offset: { x: 200, y: 0 } } as never)
    })
    await waitFor(() => expect(onTrigger).toHaveBeenCalledTimes(1))
  })
})
