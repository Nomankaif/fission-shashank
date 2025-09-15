// src/components/common/ScrollToTop.jsx
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const prev = window.history.scrollRestoration;
    try {
      window.history.scrollRestoration = 'manual';
    } catch {}

    // Nuke stale triggers BEFORE we jump
    if (window.ScrollTrigger?.getAll) {
      window.ScrollTrigger.getAll().forEach((t) => t.kill(false));
    }

    const scrollTarget = () => {
      if (hash && document.querySelector(hash)) {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }
      (document.scrollingElement || document.documentElement).scrollTo({
        top: 0,
        left: 0,
        behavior: 'auto',
      });
    };

    requestAnimationFrame(() => {
      scrollTarget();
      // Recalculate after the jump
      if (window.ScrollTrigger?.refresh) {
        requestAnimationFrame(() => window.ScrollTrigger.refresh());
      }
    });

    return () => {
      try {
        window.history.scrollRestoration = prev;
      } catch {}
    };
  }, [pathname, hash]);

  return null;
}
