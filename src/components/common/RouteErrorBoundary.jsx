// src/components/common/RouteErrorBoundary.jsx
import { Component } from 'react';

export default class RouteErrorBoundary extends Component {
  constructor(p) { super(p); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  handleRetry = () => location.reload();
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="min-h-[50vh] grid place-items-center p-6 text-center">
        <div>
          <p className="mb-2 font-medium">Something went wrong loading this page.</p>
          <code className="block text-xs opacity-70 max-w-[640px] mx-auto break-all">
            {String(error.message || error)}
          </code>
          <button
            onClick={this.handleRetry}
            className="mt-4 px-3 py-1.5 rounded bg-black text-white"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}
