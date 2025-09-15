import React, { useLayoutEffect, useRef, useState, useEffect } from 'react';

export const Companies = () => {
  const companies = ['Lorem Ipsum1', 'Lorem Ipsum2', 'Lorem Ipsum3', 'Lorem Ipsum4'];

  // ===== Behavior config (from BELOW) =====
  const SPEED = { desktop: 60, mobile: 30 };

  // ===== Refs for the marquee engine (from BELOW) =====
  const viewportRef = useRef(null);
  const stripRef = useRef(null);
  const halfRef = useRef(null);
  const rafRef = useRef(null);

  // NEW: Ref for the entire section to detect when it's in view
  const sectionRef = useRef(null);

  const offsetRef = useRef(0);
  const lastTsRef = useRef(0);
  const speedRef = useRef(SPEED.desktop);
  const baseWidthRef = useRef(1);

  // UI: mobile bump feedback (from BELOW)
  const [bumpLeft, setBumpLeft] = useState(false);
  const [bumpRight, setBumpRight] = useState(false);

  // NEW: State to track if the component is visible for the animation
  const [isVisible, setIsVisible] = useState(false);

  const runBump = (setter) => {
    setter(true);
    setTimeout(() => setter(false), 220);
  };

  // Dragging (from BELOW)
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);

  const stopAuto = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };

  const splitTwo = (label) => {
    const parts = label.trim().split(/\s+/);
    const first = parts.shift() || '';
    const second = parts.join(' ') || '';
    return { first, second };
  };

  const getGapPx = () => {
    const half = halfRef.current;
    if (!half) return 100;
    const val = getComputedStyle(half).getPropertyValue('--chip-gap') || '100';
    const n = parseFloat(val);
    return Number.isFinite(n) ? n : 100;
  };

  // One “chip” step for the buttons (from BELOW)
  const getFirstChipStep = () => {
    const half = halfRef.current;
    if (!half) return 120;
    const first = half.firstElementChild;
    if (!first) return 120;
    return first.getBoundingClientRect().width + getGapPx();
  };

  const applyTransform = () => {
    const strip = stripRef.current;
    let base = baseWidthRef.current || 1;
    if (!Number.isFinite(base) || base <= 0) base = 1;

    const raw = offsetRef.current % base;
    const mod = raw < 0 ? raw + base : raw;
    const x = -mod;

    if (strip) strip.style.transform = `translate3d(${x}px,0,0)`;

    if (offsetRef.current > base * 8 || offsetRef.current < -base * 8) {
      offsetRef.current = mod;
    }
  };

  const loop = (ts) => {
    if (!lastTsRef.current) lastTsRef.current = ts;
    const dt = Math.min(48, Math.max(0, ts - lastTsRef.current));
    lastTsRef.current = ts;

    offsetRef.current += (speedRef.current * dt) / 1000;

    const base = baseWidthRef.current;
    if (Number.isFinite(base) && base > 0) {
      if (offsetRef.current > base * 8 || offsetRef.current < -base * 8) {
        const raw = offsetRef.current % base;
        offsetRef.current = raw < 0 ? raw + base : raw;
      }
    }

    applyTransform();
    rafRef.current = requestAnimationFrame(loop);
  };

  const startAuto = () => {
    stopAuto();
    const isMobile = window.matchMedia('(max-width: 640px)').matches;
    speedRef.current = isMobile ? SPEED.mobile : SPEED.desktop;
    lastTsRef.current = 0;
    rafRef.current = requestAnimationFrame(loop);
  };

  // Manual buttons (from BELOW)
  const scrollRight = () => {
    runBump(setBumpRight);
    stopAuto();
    offsetRef.current += getFirstChipStep();
    applyTransform();
    setTimeout(startAuto, 280);
  };

  const scrollLeft = () => {
    runBump(setBumpLeft);
    stopAuto();
    offsetRef.current -= getFirstChipStep();
    const base = baseWidthRef.current || 1;
    if (offsetRef.current < 0) offsetRef.current = ((offsetRef.current % base) + base) % base;
    applyTransform();
    setTimeout(startAuto, 280);
  };

  // Touch handlers (from BELOW)
  const onTouchStart = (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    draggingRef.current = true;
    startXRef.current = e.touches[0].clientX;
    startOffsetRef.current = offsetRef.current;
    stopAuto();
  };
  const onTouchMove = (e) => {
    if (!draggingRef.current || !e.touches || e.touches.length !== 1) return;
    e.preventDefault();
    const dx = startXRef.current - e.touches[0].clientX;
    offsetRef.current = startOffsetRef.current + dx;
    applyTransform();
  };
  const onTouchEnd = () => {
    draggingRef.current = false;
    startAuto();
  };
  const onTouchCancel = () => {
    draggingRef.current = false;
    startAuto();
  };

  // Intersection Observer to trigger animation on scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(sectionRef.current); // Stop observing after animation triggers
        }
      },
      {
        threshold: 0.8,
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  // Mount lifecycle (from BELOW, minus any “above” extras)
  useLayoutEffect(() => {
    const ready = 'fonts' in document ? document.fonts.ready : Promise.resolve();
    let ro;

    ready.then(() => {
      const measure = () => {
        if (halfRef.current) {
          const halfW = halfRef.current.getBoundingClientRect().width;
          baseWidthRef.current = halfW + getGapPx();
        }
        applyTransform();
      };

      measure();
      startAuto();

      if ('ResizeObserver' in window) {
        ro = new ResizeObserver(() => {
          measure();
          applyTransform();
        });
        if (halfRef.current) ro.observe(halfRef.current);
        if (viewportRef.current) ro.observe(viewportRef.current);
      }

      const onResize = () => {
        measure();
        startAuto();
      };
      const onVis = () => (document.hidden ? stopAuto() : startAuto());
      window.addEventListener('resize', onResize, { passive: true });
      document.addEventListener('visibilitychange', onVis);

      return () => {
        stopAuto();
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        ro && ro.disconnect();
      };
    });

    return () => stopAuto();
  }, []);

  return (
    <section
      ref={sectionRef} // Attach ref to the section
      // Add classes to control the animation state
      className={`w-full bg-global-9 company-section-container ${isVisible ? 'is-visible' : ''}`}
    >
      <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8">
        <div className="py-[57px] sm:py-[86px] md:py-[114px]">
          <div className="flex flex-col items-center gap-[22px] md:gap-[44px]">
            {/* HEADING FROM THE ABOVE CODE (exact block) */}
            <div className="relative w-full max-w-[820px] text-center reveal">
              <h2 className="text-[30px] sm:text-[40px] md:text-[50px] font-anton leading-[45px] sm:leading-[50px] md:leading-[60px] text-center uppercase text-global-1 mb-2">
                <span className="text-[30px] sm:text-[40px] md:text-[40px]">
                  Trusted by Leading{' '}
                  <span className="relative inline-block align-baseline">
                    Companies
                    <img
                      src={`${import.meta.env.BASE_URL}images/img_vector_3.svg`}
                      alt=""
                      aria-hidden="true"
                      className="absolute left-0 -bottom-1 w-full h-auto pointer-events-none select-none block"
                    />
                  </span>
                </span>
              </h2>

              <p className="text-[24px] sm:text-[30px] md:text-[30px] font-dm-sans font-light italic leading-[28px] sm:leading-[35px] md:leading-[40px] text-center text-global-4">
                in Technology, Healthcare, Finance, and more...
              </p>
            </div>

            {/* EVERYTHING BELOW HERE IS FROM THE BELOW CODE */}
            <div
              className="w-full pt-6 md:pt-8 relative"
              onMouseEnter={stopAuto}
              onMouseLeave={startAuto}
            >
              {/* Mobile-only Left Button */}
              <button
                className={`marquee-btn marquee-btn-left circle-btn ${bumpRight ? 'bump' : ''}`}
                onClick={scrollRight}
                aria-label="Scroll marquee right"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M15 6 L9 12 L15 18" />
                </svg>
              </button>

              {/* Mobile-only Right Button */}
              <button
                className={`marquee-btn marquee-btn-right circle-btn ${bumpLeft ? 'bump' : ''}`}
                onClick={scrollLeft}
                aria-label="Scroll marquee left"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 6 L15 12 L9 18" />
                </svg>
              </button>

              <div
                ref={viewportRef}
                className="marquee-viewport relative mx-auto max-w-[820px] overflow-hidden"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onTouchCancel={onTouchCancel}
              >
                <div className="marquee-strip" ref={stripRef} style={{ willChange: 'transform' }}>
                  <div className="marquee-half" ref={halfRef}>
                    {companies.map((label, i) => {
                      const { first, second } = splitTwo(label);
                      return (
                        <span
                          key={`a-${i}`}
                          className="marquee-item company-chip text-[18px] md:text-[22px] font-francois-one uppercase"
                        >
                          <span className="chip-anim">
                            <span className="chip-first">{first}</span>
                            {second && <span className="chip-second">&nbsp;{second}</span>}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                  <div className="marquee-half clone">
                    {companies.map((label, i) => {
                      const { first, second } = splitTwo(label);
                      return (
                        <span
                          key={`b-${i}`}
                          className="marquee-item company-chip text-[18px] md:text-[22px] font-francois-one uppercase"
                        >
                          <span className="chip-anim">
                            <span className="chip-first">{first}</span>
                            {second && <span className="chip-second">&nbsp;{second}</span>}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Styles from BELOW (only). Heading uses utility classes so it’s fine. */}
        <style>{`
          /* NEW: Styles for the scroll-in animation */
          .company-section-container {
            opacity: 0;
            transform: translateY(50px);
            transition: opacity 0.8s ease-out, transform 0.6s ease-out;
          }
          .company-section-container.is-visible {
            opacity: 1;
            transform: translateY(0);
          }
          
          /* chip gap variable */
          .marquee-viewport { --chip-gap: 100px; }
          @media (max-width: 640px) { .marquee-viewport { --chip-gap: 56px; } }

          .marquee-strip { display: inline-flex; align-items: center; gap: 0; }
          .marquee-half { display: inline-flex; align-items: center; gap: var(--chip-gap); width: max-content; }
          .marquee-half.clone { margin-left: var(--chip-gap); }

          .marquee-item {
            display: inline-flex; align-items: center;
            height: 2.25em; white-space: nowrap;
            color: var(--color-global-6, #9aa29a);
          }

          /* hover two-tone */
          .company-chip .chip-first, .company-chip .chip-second { transition: color 180ms ease; }
          .company-chip:hover .chip-first { color: var(--color-global-1, #121212); }
          .company-chip:hover .chip-second { color: #f0a259; }

          .chip-anim { display: inline-block; transition: transform 180ms ease; }
          .company-chip:hover .chip-anim { transform: rotate(1.5deg) scale(1.05); }

          /* round arrow buttons (mobile only) */
          .circle-btn {
            background: #1a1a1a;
            border: none;
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
            width: 25px;   /* reduced size */
            height: 25px;  /* reduced size */
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            padding: 0;
          }
          .circle-btn:hover { background: #333; }
          .circle-btn:focus { outline: none; box-shadow: 0 0 0 3px rgba(255,255,255,0.4); }

          .marquee-btn-left {
            position: absolute;
            left: -10px;
            top: 70%;
            transform: translateY(-50%);
            z-index: 10; /* Lifts the button above other elements */
          }
          .marquee-btn-right {
            position: absolute;
            right: -10px;
            top: 70%;
            transform: translateY(-50%);
            z-index: 10; /* Lifts the button above other elements */
          }

          .marquee-btn.bump {
            transform: translateY(-50%) scale(1.1);
            transition: transform 0.2s ease;
          }

          /* show buttons ONLY on phones; hide on tablet & desktop */
          @media (max-width: 640px) {
            .marquee-btn { display: flex; }
          }
          @media (min-width: 641px) {
            .marquee-btn { display: none !important; }
          }
        `}</style>
      </div>
    </section>
  );
};
