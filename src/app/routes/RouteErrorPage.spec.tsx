import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import '@src/i18n/config'
import { RouteErrorPage } from '@src/app/routes/RouteErrorPage'
import { clearChunkReloadFlag } from '@src/app/routes/chunkLoadRecovery'

function renderRouteError(error: unknown) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <div>ok</div>,
        errorElement: <RouteErrorPage />,
        loader: () => {
          throw error
        },
      },
    ],
    { initialEntries: ['/'] },
  )
  return render(<RouterProvider router={router} />)
}

describe('RouteErrorPage', () => {
  afterEach(() => {
    clearChunkReloadFlag()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('shows a recoverable alert for unexpected route errors', async () => {
    renderRouteError(new Error('boom'))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /something went wrong/i,
    )
    expect(screen.getByRole('button', { name: /reload/i })).toBeVisible()
  })

  it('reloads once when a lazy route chunk is missing', async () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { reload })
    renderRouteError(
      new TypeError(
        'Failed to fetch dynamically imported module: http://localhost:8080/assets/CommitteePage-BMEsh_-u.js',
      ),
    )
    await vi.waitFor(() => {
      expect(reload).toHaveBeenCalledTimes(1)
    })
  })
})
