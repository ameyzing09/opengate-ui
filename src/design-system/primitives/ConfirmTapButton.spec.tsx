import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ConfirmTapButton } from '@src/design-system/primitives/ConfirmTapButton'

describe('ConfirmTapButton', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('arms on first click without confirming', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(
      <ConfirmTapButton
        label="Deny"
        confirmLabel="Tap again to deny"
        onConfirm={onConfirm}
      />,
    )
    await user.click(screen.getByRole('button', { name: /^deny$/i }))
    expect(onConfirm).not.toHaveBeenCalled()
    expect(
      screen.getByRole('button', { name: /tap again to deny/i }),
    ).toBeVisible()
  })

  it('confirms on second click while armed', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(
      <ConfirmTapButton
        label="Deny"
        confirmLabel="Tap again to deny"
        onConfirm={onConfirm}
      />,
    )
    const btn = screen.getByRole('button', { name: /^deny$/i })
    await user.click(btn)
    await user.click(screen.getByRole('button', { name: /tap again to deny/i }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('resets to idle after the arm window', async () => {
    const user = userEvent.setup()
    render(
      <ConfirmTapButton
        label="Deny"
        confirmLabel="Tap again to deny"
        onConfirm={vi.fn()}
      />,
    )
    await user.click(screen.getByRole('button', { name: /^deny$/i }))
    await act(async () => {
      vi.advanceTimersByTime(3600)
    })
    expect(screen.getByRole('button', { name: /^deny$/i })).toBeVisible()
  })
})
