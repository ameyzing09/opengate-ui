import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { FormEvent } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SlideToSubmitButton } from '@src/design-system/primitives/SlideToSubmitButton'

class MockResizeObserver {
  observe = vi.fn()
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
})
