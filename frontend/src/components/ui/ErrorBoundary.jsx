import { Component } from 'react';
import Button from './Button';

// Catches unexpected render errors so users see a clean recovery message
// instead of a blank screen, working in both light and dark themes.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('[ErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-bg px-4">
          <div className="max-w-md border border-line bg-surface p-6 text-center">
            <h1 className="font-display text-2xl font-bold text-fg">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted">
              An unexpected error occurred while rendering this page. Reloading usually resolves it.
            </p>
            <Button className="mt-5" onClick={() => window.location.reload()}>
              Reload page
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
