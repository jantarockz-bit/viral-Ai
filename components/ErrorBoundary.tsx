import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  // FIX: The explicit `state: State;` declaration was removed. The `state` property is
  // already defined on the base `React.Component` class, and redeclaring it can
  // cause issues with some TypeScript configurations, leading to errors like
  // `this.props` not being recognized. Initializing state in the constructor is sufficient.
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError(_: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // You can also log the error to an error reporting service
    console.error('Uncaught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-white p-4">
            <h1 className="text-3xl font-bold text-red-500 mb-4 font-orbitron">Oops! Something Went Wrong.</h1>
            <p className="text-lg text-gray-300 mb-6">
                An unexpected error occurred. Our team has been notified.
            </p>
            <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-yellow-600 text-black font-bold rounded-md hover:bg-yellow-500 transition-colors"
            >
                Reload Page
            </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;