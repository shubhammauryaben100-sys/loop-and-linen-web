import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error caught by boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-4">
            <h1 className="font-display text-3xl text-[#1F1D1B]">Something paused unexpectedly</h1>
            <p className="text-sm text-[#645E57] leading-relaxed">
              We hit a temporary snag while updating your view. Please reload the page to keep browsing Purl &amp; Cloud.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 text-sm font-medium rounded-full bg-[#3C3034] text-white hover:bg-[#2A2024] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
