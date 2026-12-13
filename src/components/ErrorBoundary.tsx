import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FBF9F5] px-6 py-12 text-[#1A1A1A]">
          <div className="max-w-md rounded-2xl border border-[#1A1A1A]/12 bg-white p-6 sm:p-8 shadow-sm">
            <p className="font-mono text-xs uppercase tracking-wider text-[#8B6B2E]">
              DLLE Portal Notice
            </p>
            <h1 className="mt-2 font-serif text-2xl font-semibold text-[#0F1E36]">
              Something interrupted the page
            </h1>
            <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
              Please reload the page to restore the live K.P.B. Hinduja College DLLE portal.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0F1E36] px-5 text-sm font-medium text-[#FBF9F5] hover:bg-[#1A3154] cursor-pointer"
            >
              Reload Portal
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
