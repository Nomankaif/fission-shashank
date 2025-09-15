// src/components/common/TravelingDotsOverlay.jsx
import React, { useEffect, useRef } from 'react';

export default function TravelingDotsOverlay({
  zIndex = 10,
  opacity = 0.95,

  // purge-safe Tailwind classes
  dotSizeClass = 'w-3 h-3',
  gapClass = 'gap-2',
  colorClass = 'bg-[#A1F480]',

  variant = 'pulse', // 'pulse' | 'bounce'
  mode = 'waypoints', // 'waypoints' | 'auto'
  speed = 36, // auto mode loop seconds
  amplitude = 12, // auto mode vw
  vertical = 140, // auto mode vh

  waypointSelector = '[data-dot-waypoint]',

  // path styling
  curveOffset = 80, // px offset to curve toward a midpoint
  expandScale = 1.6, // how big the dots get mid-leg
  expandDuration = 0.22, // seconds for the expand half (auto yoyo)
}) {
  const clusterRef = useRef(null);
  const layerRef = useRef(null);

  const shapeClassFor = (shape) => {
    switch ((shape || '').toLowerCase()) {
      case 'pill':
        return 'shape-pill';
      case 'square':
        return 'shape-square';
      case 'rounded':
        return 'shape-rounded';
      case 'diamond':
        return 'shape-diamond';
      default:
        return 'shape-circle';
    }
  };

  const applyShape = (shape) => {
    const el = clusterRef.current;
    if (!el) return;
    const cls = shapeClassFor(shape);
    el.querySelectorAll('.dot').forEach((d) => {
      d.classList.remove(
        'shape-circle',
        'shape-pill',
        'shape-square',
        'shape-rounded',
        'shape-diamond'
      );
      d.classList.add(cls);
    });
  };

  const centerOf = (node) => {
    const r = node.getBoundingClientRect();
    return {
      x: Math.round(r.left + r.width / 2 + window.scrollX),
      y: Math.round(r.top + r.height / 2 + window.scrollY),
    };
  };

  useEffect(() => {
    const layer = layerRef.current;
    const cluster = clusterRef.current;
    if (!layer || !cluster) return;

    // initial shape from first waypoint if present
    const nodes = Array.from(document.querySelectorAll(waypointSelector));
    if (nodes.length === 0) return;

    applyShape(nodes[0].getAttribute('data-dot-shape') || 'circle');

    if (mode !== 'waypoints') return;

    const g = window?.gsap;
    const ST = window?.ScrollTrigger;
    if (!g || !ST) return; // fail quietly if gsap not present

    const points = nodes.map(centerOf);

    // helper: build curved legs with a simple mid-control point offset
    const legs = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;

      // perpendicular offset for a gentle curve
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      const mid = {
        x: a.x + dx * 0.5 + nx * curveOffset,
        y: a.y + dy * 0.5 + ny * curveOffset,
      };

      legs.push({ a, mid, b, index: i });
    }

    // place cluster at first point
    g.set(cluster, { x: points[0].x, y: points[0].y, scale: 1, transformOrigin: 'center center' });

    const tl = g.timeline({
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.1,
      },
      defaults: { ease: 'power2.inOut' },
    });

    legs.forEach((leg, i) => {
      const targetNode = nodes[i + 1];
      const shape = targetNode?.getAttribute('data-dot-shape') || 'circle';

      // curve to mid
      tl.to(cluster, { x: leg.mid.x, y: leg.mid.y, duration: 0.8 }, i);

      // expand mid-leg, then yoyo back down while still moving
      tl.to(
        cluster,
        { scale: expandScale, duration: expandDuration, yoyo: true, repeat: 1, ease: 'power3.out' },
        `>-=0.5` // start a bit after mid start
      );

      // curve to end
      tl.to(cluster, { x: leg.b.x, y: leg.b.y, duration: 0.8 }, '>-=0.2');

      // shape change right as we arrive
      tl.add(() => applyShape(shape), '>');
    });

    return () => {
      tl?.scrollTrigger?.kill();
      tl?.kill();
    };
  }, [mode, waypointSelector, curveOffset, expandScale, expandDuration]);

  const styleVars = {
    '--td-speed': `${speed}s`,
    '--td-amp': `${amplitude}vw`,
    '--td-vert': `${vertical}vh`,
  };

  return (
    <div
      ref={layerRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex, ...styleVars }}
      aria-hidden="true"
    >
      <div
        ref={clusterRef}
        className={['absolute td-cluster', mode === 'auto' ? 'td-auto' : 'td-waypoints'].join(' ')}
        style={{ left: '10vw', top: '15vh', opacity }}
      >
        <div className={`flex items-center ${gapClass}`}>
          <span
            className={`dot ${dotSizeClass} ${colorClass} ${variant === 'pulse' ? 'animate-pulse' : 'animate-bounce'}`}
          />
          <span
            className={`dot ${dotSizeClass} ${colorClass} ${variant === 'pulse' ? 'animate-pulse delay-150' : 'animate-bounce delay-150'}`}
          />
          <span
            className={`dot ${dotSizeClass} ${colorClass} ${variant === 'pulse' ? 'animate-pulse delay-300' : 'animate-bounce delay-300'}`}
          />
        </div>
      </div>

      {/* local CSS: shapes + auto drift with composed transforms */}
      <style>{`
        .td-cluster { will-change: transform, opacity; transform: translate(0,0); }

        /* Shapes */
        .dot { display:inline-block; border-radius: 9999px; transition: border-radius 260ms ease, transform 260ms ease; }
        .shape-circle  { border-radius: 9999px; transform: rotate(0deg) scale(1); }
        .shape-pill    { border-radius: 9999px; transform: scaleX(1.9); }
        .shape-square  { border-radius: 6px;    transform: scale(1); }
        .shape-rounded { border-radius: 12px;   transform: scale(1.05); }
        .shape-diamond { border-radius: 6px;    transform: rotate(45deg) scale(0.95); }

        /* AUTO drift; composes X/Y via CSS vars to avoid clobbering transforms */
        .td-auto {
          --td-tx: 0px;
          --td-ty: 0px;
          transform: translate(var(--td-tx), var(--td-ty));
          animation:
            td-vert var(--td-speed) linear infinite,
            td-horz calc(var(--td-speed) * 0.9) ease-in-out infinite alternate,
            td-puff calc(var(--td-speed) * 0.18) ease-in-out infinite;
        }
        @keyframes td-vert { 0% { --td-ty: 0; } 100% { --td-ty: var(--td-vert); } }
        @keyframes td-horz { 0% { --td-tx: 0; } 100% { --td-tx: var(--td-amp); } }
        @keyframes td-puff { 0%,100% { transform: translate(var(--td-tx), var(--td-ty)) scale(1); }
                              50%    { transform: translate(var(--td-tx), var(--td-ty)) scale(1.6); } }

        .td-waypoints { animation: none; }
        @media (prefers-reduced-motion: reduce) {
          .td-auto { animation: none; }
        }
      `}</style>
    </div>
  );
}
