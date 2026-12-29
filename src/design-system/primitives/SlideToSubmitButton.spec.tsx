import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { FormEvent } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SlideToSubmitButton } from '@src/design-system/primitives/SlideToSubmitButton'

function sizeSlideTrack(container: HTMLElement): void {
  const track = container.firstElementChild as HTMLElement | null
  const puck = track?.querySelector('.touch-none') as HTMLElement | null
  if (!track || !puck) return
  Object.defineProperty(track, 'clientWidth', {
    configurable: true,
    value: 320,
  })
  Object.defineProperty(puck, 'offsetWidth', { configurable: true, value: 44 })
  window.dispatchEvent(new Event('resize'))
}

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

describe('SlideToSubmitButton', () => {
  it('clicking the submit control triggers the form', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <SlideToSubmitButton label="Sign in" />
      </form>,
    )
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('does not submit while disabled', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <SlideToSubmitButton label="Sign in" disabled />
      </form>,
    )
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('springs idle after loading finishes', () => {
    const { rerender } = render(<SlideToSubmitButton label="Sign in" loading />)
    rerender(<SlideToSubmitButton label="Sign in" loading={false} />)
    expect(screen.getByRole('button', { name: /sign in/i })).toBeEnabled()
  })

  it('requireSlide blocks pointer tap from onTrigger', async () => {
    const user = userEvent.setup()
    const onTrigger = vi.fn()
    const { container } = render(
      <SlideToSubmitButton
        type="button"
        requireSlide
        label="Slide to approve"
        onTrigger={onTrigger}
      />,
    )
    sizeSlideTrack(container)
    await user.click(screen.getByRole('button', { name: /slide to approve/i }))
    expect(onTrigger).not.toHaveBeenCalled()
  })

  it('requireSlide fires onTrigger on keyboard Enter', async () => {
    const user = userEvent.setup()
    const onTrigger = vi.fn()
    const { container } = render(
      <SlideToSubmitButton
        type="button"
        requireSlide
        label="Slide to approve"
        onTrigger={onTrigger}
      />,
    )
    sizeSlideTrack(container)
    const control = screen.getByRole('button', { name: /slide to approve/i })
    control.focus()
    await user.keyboard('{Enter}')
    await waitFor(() => expect(onTrigger).toHaveBeenCalledTimes(1))
  })

  it('requireSlide fires onTrigger on keyboard Space', async () => {
    const user = userEvent.setup()
    const onTrigger = vi.fn()
    const { container } = render(
      <SlideToSubmitButton
        type="button"
        requireSlide
        label="Slide to approve"
        onTrigger={onTrigger}
      />,
    )
    sizeSlideTrack(container)
    screen.getByRole('button', { name: /slide to approve/i }).focus()
    await user.keyboard(' ')
    await waitFor(() => expect(onTrigger).toHaveBeenCalledTimes(1))
  })
})
