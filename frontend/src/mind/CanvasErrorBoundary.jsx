import React from 'react';

// If the WebGL context or a postprocessing effect fails (old GPU, headless,
// driver quirk), degrade to the static aperture instead of crashing the app.
export default class CanvasErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    // eslint-disable-next-line no-console
    console.warn('Mind canvas failed; falling back to static core:', err?.message || err);
  }
  render() {
    if (this.state.failed) return this.props.fallback ?? null;
    return this.props.children;
  }
}
