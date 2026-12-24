import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error('UETM ES UI Error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F3EA] text-black flex items-center justify-center p-6">
          <div className="glass-panel rounded-3xl max-w-md w-full p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-neutral-900 text-white flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="font-display text-xl font-bold mb-2">Something went wrong</h1>
            <p className="text-neutral-800 text-sm mb-6">
              Please reload the page to continue using Entrepreneurship Society | UET Mardan.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-gold inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
