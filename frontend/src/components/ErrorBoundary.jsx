import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Application Error:", error);
    console.error("Error Details:", errorInfo);
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 text-ink">
          <div className="w-full max-w-md rounded-3xl border border-hairline bg-white p-8 text-center shadow-[var(--shadow-elevated)]">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-200">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900">
              Something went wrong
            </h1>

            <p className="mt-2.5 text-sm leading-6 text-ink-secondary">
              An unexpected error occurred in InternTrack. Please retry or reload
              the workspace.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-brand px-5 text-sm font-semibold text-white shadow-[var(--shadow-glow-violet)] transition hover:bg-violet-brand-hover"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-hairline bg-white px-4 text-sm font-semibold text-ink-secondary transition hover:bg-canvas hover:text-navy-900"
              >
                Reload Application
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
