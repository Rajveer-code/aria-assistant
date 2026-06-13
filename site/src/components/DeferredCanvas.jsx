import React, { Suspense, lazy, useEffect, useState } from 'react';
import ErrorBoundary from './ErrorBoundary.jsx';
import { prefersReducedMotion } from '../lib/reducedMotion.js';

// Lazy + deferred so the hero text paints before three.js loads. The heavy
// WebGL chunk is fetched on idle, after first paint.
const AuditCanvas = lazy(() => import('../three/AuditCanvas.jsx'));

export default function DeferredCanvas() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return; // never load the 3D under reduced motion
    let cancelled = false;
    const start = () => !cancelled && setReady(true);
    const ric = window.requestIdleCallback;
    const id = ric ? ric(start, { timeout: 1200 }) : setTimeout(start, 300);
    return () => {
      cancelled = true;
      if (ric && window.cancelIdleCallback) window.cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, []);

  if (!ready) return null;

  return (
    <ErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <AuditCanvas />
      </Suspense>
    </ErrorBoundary>
  );
}
