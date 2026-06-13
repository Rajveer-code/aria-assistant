// prefers-reduced-motion detection, safe in SSR/jsdom.

const QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(QUERY).matches;
}

// Subscribe to changes. Returns an unsubscribe fn.
export function onReducedMotionChange(cb) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia(QUERY);
  const handler = (e) => cb(e.matches);
  // addEventListener is the modern API; fall back to addListener for old Safari.
  if (mql.addEventListener) mql.addEventListener('change', handler);
  else mql.addListener(handler);
  return () => {
    if (mql.removeEventListener) mql.removeEventListener('change', handler);
    else mql.removeListener(handler);
  };
}
