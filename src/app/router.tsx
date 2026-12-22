/* eslint-disable react-refresh/only-export-components -- route table, not components */
import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'

const PlaygroundPage = lazy(() => import('@src/app/routes/PlaygroundPage'))
const ProductionStub = lazy(() => import('@src/app/routes/ProductionStub'))

export const router = createBrowserRouter(
  import.meta.env.DEV
    ? [
        { path: '/playground', element: <PlaygroundPage /> },
        { path: '*', element: <Navigate to="/playground" replace /> },
      ]
    : [{ path: '*', element: <ProductionStub /> }],
)
