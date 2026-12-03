'use client';

import { Component } from 'react';

export default class VivaErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800"><strong>Demo error caught.</strong><p className="mt-1">The surrounding DevLab is still available.</p><button className="mt-3 rounded-lg bg-white px-3 py-2 font-semibold" onClick={() => this.setState({ hasError: false })}>Reset boundary</button></div>;
    }
    return this.props.children;
  }
}
