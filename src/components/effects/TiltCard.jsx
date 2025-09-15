// src/components/effects/TildCard.jsx
import React, { useRef, useEffect } from 'react';

export default function TiltCard({
  children,
  className = '',
  glare = true,
  maxTilt = 6, // Minimal tilt
  scale = 1.05,
  perspective = 8000, // Minimal perspective
  disableOnTouch = true,
  hoverSelector = null,
  popSelector = '[data-pop]',
  popDepth = 220,
  popShift = 18,
  overshoot = 1.18,
  popEaseMs = 260,
}) {
  const rootRef = useRef(null);
  const cardRef = useRef(null);
  const rafRef = useRef(0);
  const stateRef = useRef({ rx: 0, ry: 0, hovering: false });

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const root = rootRef.current;
    const card = cardRef.current;
    if (!root || !card) return;

    const isTouch =
      'ontouchstart' in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;

    const disabled = prefersReduced || (disableOnTouch && isTouch);
    if (disabled) {
      card.style.transform = 'translateZ(0)';
      return;
    }

    const target = (hoverSelector && root.querySelector(hoverSelector)) || root;

    const updateCard = () => {
      const { rx, ry } = stateRef.current;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      rafRef.current = 0;
    };
    const schedule = () => {
      if (!rafRef.current) rafRef.current = requestAnimationFrame(updateCard);
    };

    const onPointerMove = (e) => {
      const rect = target.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const ry = (x - 0.5) * (maxTilt * 2);
      const rx = (0.5 - y) * (maxTilt * 2);
      stateRef.current.ry = clamp(ry, -maxTilt, maxTilt);
      stateRef.current.rx = clamp(rx, -maxTilt, maxTilt);
      card.style.setProperty('--mx', x);
      card.style.setProperty('--my', y);
      schedule();
    };

    const onEnter = () => {
      stateRef.current.hovering = true;
      schedule();
    };

    const onLeave = () => {
      stateRef.current.hovering = false;
      card.style.transition = 'transform 200ms ease';
      stateRef.current.rx = 0;
      stateRef.current.ry = 0;
      schedule();
      const t = setTimeout(() => {
        card.style.transition = 'transform 80ms ease';
        clearTimeout(t);
      }, 220);
    };

    target.addEventListener('pointermove', onPointerMove);
    target.addEventListener('pointerenter', onEnter);
    target.addEventListener('pointerleave', onLeave);
    return () => {
      target.removeEventListener('pointermove', onPointerMove);
      target.removeEventListener('pointerenter', onEnter);
      target.removeEventListener('pointerleave', onLeave);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [
    maxTilt,
    scale,
    perspective,
    disableOnTouch,
    prefersReduced,
    hoverSelector,
    popSelector,
    popDepth,
    popShift,
    overshoot,
    popEaseMs,
  ]);

  return (
    <div
      ref={rootRef}
      style={{ perspective: `${perspective}px` }}
      className={`relative ${className}`}
    >
      <div
        ref={cardRef}
        className="relative transform-gpu will-change-transform transition-transform duration-100 ease-out [transform-style:preserve-3d] overflow-visible"
      >
        {children}

        {glare && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(440px circle at calc(var(--mx,0.5)*100%) calc(var(--my,0.5)*100%), rgba(255,255,255,0.18), rgba(255,255,255,0) 60%)',
              mixBlendMode: 'screen',
            }}
          />
        )}
      </div>
    </div>
  );
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}
