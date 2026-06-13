import React from 'react';

// Keeps a WebGL/runtime failure in the decorative canvas from taking down the
// whole page — the DOM experience carries the argument on its own.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    if (import.meta.env.DEV) console.warn('Canvas disabled:', err);
  }
  render() {
    if (this.state.failed) return this.props.fallback ?? null;
    return this.props.children;
  }
}
