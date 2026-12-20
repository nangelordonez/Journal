import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State {
  error: Error | null
}

/** Shows a readable message instead of a blank page if something throws while rendering. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App crashed:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <main className="main-inner">
        <div className="empty-state">
          <p className="empty-title">Something went wrong</p>
          <p className="empty-text">Your entries are safe; they're stored on this device.</p>
          <pre className="error-detail">{error.message}</pre>
          <button type="button" className="btn btn-filled" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      </main>
    )
  }
}
