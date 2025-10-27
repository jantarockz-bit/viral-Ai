import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  // FIX: Replaced state class property with constructor initialization for wider toolchain compatibility, which can resolve incorrect type errors.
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
            <h1 className="text-3xl font-bold text-red-500 mb-4 font-orbitron">उफ़! कुछ गलत हो गया।</h1>
            <p className="text-lg text-gray-300 mb-6">
                एक अप्रत्याशित त्रुटि हुई। हमारी टीम को सूचित कर दिया गया है।
            </p>
            <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-yellow-600 text-black font-bold rounded-md hover:bg-yellow-500 transition-colors"
            >
                पेज फिर से लोड करें
            </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
