import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[DC24H UI ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
          <div className="surface-card" style={{ maxWidth: 480, margin: '0 auto' }}>
            <h2>Unexpected interface error</h2>
            <p style={{ marginBottom: 20 }}>
              Something went wrong while rendering this view. Reload the page to recover.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload DC24H.EU
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
