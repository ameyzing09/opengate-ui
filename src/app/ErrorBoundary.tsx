import i18n from 'i18next'
import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { hasError: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          role="alert"
          className="flex min-h-dvh items-center justify-center bg-[var(--bg-canvas)] px-6 text-center text-[var(--text-primary)]"
        >
          {i18n.t('app.error')}
        </main>
      )
    }
    return this.props.children
  }
}
