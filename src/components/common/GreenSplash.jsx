// src/components/common/GreenSplash.jsx
import { useEffect, useRef, useCallback, useState } from 'react';
import { MoveDown } from 'lucide-react';

/* viewport helper (for scroll sensitivity only) */
const getViewport = () => {
  const vv = window.visualViewport;
  if (vv) return { w: Math.round(vv.width), h: Math.round(vv.height) };
  const de = document.documentElement;
  return {
    w: de?.clientWidth || window.innerWidth || 1024,
    h: de?.clientHeight || window.innerHeight,
  };
};

export default function GreenSplash() {
  const splashRef = useRef(null);

  /* ---------------- scroll-to-reveal ---------------- */
  const [splashDone, setSplashDone] = useState(false);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const rafRef = useRef(0);
  const lockRef = useRef(true);
  const touchStartY = useRef(0);
  const sensitivityRef = useRef(500);
  const preventedDeltaYRef = useRef(0);
  const cleanupInterceptors = useRef(() => { });

  const updateSensitivity = useCallback(() => {
    sensitivityRef.current = Math.max(
      260,
      Math.min(getViewport().h * 0.6, 560)
    );
  }, []);

  const setSplashProgress = useCallback((p) => {
    splashRef.current?.style.setProperty(
      '--p',
      String(Math.max(0, Math.min(1, p)))
    );
  }, []);

  const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);

  useEffect(() => {
    targetRef.current = 0;
    currentRef.current = 0;
    setSplashProgress(0);
    updateSensitivity();

    const drive = (delta) => {
      targetRef.current = Math.max(
        0,
        Math.min(1, targetRef.current + delta / sensitivityRef.current)
      );
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
    };

    const onWheel = (e) => {
      if (!lockRef.current) return;
      e.preventDefault();
      preventedDeltaYRef.current += e.deltaY;
      drive(e.deltaY);
    };

    const onTouchStart = (e) => {
      if (!lockRef.current) return;
      if (!e.touches?.length) return;
      touchStartY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (!lockRef.current) return;
      if (!e.touches?.length) return;
      const y = e.touches[0].clientY;
      e.preventDefault();
      const dy = touchStartY.current - y;
      preventedDeltaYRef.current += dy;
      drive(dy);
      touchStartY.current = y;
    };

    const optsNP = { passive: false };
    const optsP = { passive: true };

    window.addEventListener('wheel', onWheel, optsNP);
    window.addEventListener('touchstart', onTouchStart, optsP);
    window.addEventListener('touchmove', onTouchMove, optsNP);
    window.addEventListener('resize', updateSensitivity, optsP);
    window.addEventListener('orientationchange', updateSensitivity, optsP);

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateSensitivity, optsP);
      window.visualViewport.addEventListener('scroll', updateSensitivity, optsP);
    }

    cleanupInterceptors.current = () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', updateSensitivity);
      window.removeEventListener('orientationchange', updateSensitivity);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateSensitivity);
        window.visualViewport.removeEventListener('scroll', updateSensitivity);
      }
    };

    const applyBlockedDelta = () => {
      preventedDeltaYRef.current = 0; // discard to prevent jump
    };

    const unlockNow = () => {
      if (!lockRef.current) return;
      lockRef.current = false;
      setSplashProgress(1);
      setSplashDone(true);
      cleanupInterceptors.current?.();
      requestAnimationFrame(applyBlockedDelta);
    };

    const tick = () => {
      const c = currentRef.current;
      const t = targetRef.current;
      const next = c + (t - c) * 0.18;
      currentRef.current = next;
      setSplashProgress(easeOutQuint(next));

      if (t >= 1 && lockRef.current) {
        unlockNow();
      }

      rafRef.current =
        lockRef.current || Math.abs(t - next) > 0.0005
          ? requestAnimationFrame(tick)
          : 0;
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cleanupInterceptors.current?.();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [setSplashProgress, updateSensitivity]);

  /* --------- pixel-match loader --------- */
  const rootRef = useRef(null);
  const wordRef = useRef(null);
  const slotRef = useRef(null);
  const roRef = useRef(null);

  const measureAndPin = useCallback(() => {
    const root = rootRef.current,
      word = wordRef.current;
    if (!root || !word) return;

    const w = Math.round(word.getBoundingClientRect().width || 0);
    root.style.setProperty('--ev-w', `${w}px`);
    root.style.setProperty('--ev-w-locked', `${w}px`);
  }, []);

  useEffect(() => {
    measureAndPin();

    const ro = new ResizeObserver(measureAndPin);
    roRef.current = ro;
    if (wordRef.current) ro.observe(wordRef.current);

    const onResize = () => measureAndPin();
    window.addEventListener('resize', onResize);

    const done = () => requestAnimationFrame(measureAndPin);
    if ('fonts' in document && document.fonts?.ready) {
      document.fonts.ready.then(done).catch(done);
    } else {
      done();
    }

    // safety recheck after delay
    const timeout = setTimeout(measureAndPin, 120);

    return () => {
      window.removeEventListener('resize', onResize);
      try {
        ro.disconnect();
      } catch { }
      clearTimeout(timeout);
    };
  }, [measureAndPin]);

  // CHANGED: Updated the image source
  const scribbleUrl = `${import.meta.env.BASE_URL}images/scribble-black.svg`;

  return (
    <section
      ref={splashRef}
      className="splash fixed inset-0 z-[1100] flex items-center justify-center pointer-events-none"
      style={{ '--p': 0, '--splash-bg': '#A1F480' }}
      aria-hidden={splashDone ? 'true' : 'false'}
    >
      <h1
        ref={rootRef}
        className="font-anton uppercase text-black text-center leading-[0.95] tracking-normal text-[36px] sm:text-[56px] md:text-[72px] lg:text-[96px]"
      >
        {/* Animation wrapper */}
        <div className="splash-text-wrapper">
          <span className="block w-fit mx-auto">
            <span className="block">
              Eventually,
              <span>
                <img
                  src={`${import.meta.env.BASE_URL}images/scribble-black.svg`}
                  alt="Scribble underline"
                  className="ml-[24%] w-[150px] sm:w-3/4 md:w-2/3 lg:w-1/2"
                />

              </span>
            </span>

            {/* Everything connects + underline */}
            <span className="block ">
              <span
                ref={slotRef}
                className="relative inline-block overflow-visible  lg:mt-4"
                style={{ width: 'fit-content' }}
              >
                <span ref={wordRef} className="block">
                  Everything connects!
                </span>
              </span>
            </span>
          </span>
        </div>
      </h1>

      {/* HINT */}
      <div
        className="splash-hint cursor-pointer pointer-events-auto fixed left-1/2 -translate-x-1/2 bottom-10 text-black/80 pointer-events-none select-none text-lg sm:text-xl md:text-2xl tracking-wide opacity-0 text-center"
        aria-hidden="true"
      >
        <a href="#section08" className="scroll-down">
          <span></span>
          <span></span>
          <span></span>
        </a>
        <span className="block mt-6 font-dm-sans ">
          scroll
        </span>

      </div>



      <style>{`
      
        .splash {
          --p: 0;
          background: var(--splash-bg, #A1F480);
          -webkit-mask-image: radial-gradient(circle at 50% 100%, transparent calc(var(--p) * 120vmax), #000 calc(var(--p) * 120vmax));
          mask-image: radial-gradient(circle at 50% 100%, transparent calc(var(--p) * 120vmax), #000 calc(var(--p) * 120vmax));
          -webkit-mask-size: 100% 100%;
          mask-size: 100% 100%;
          -webkit-mask-repeat: no-repeat;
          mask-repeat: no-repeat;
          transition: opacity 0.4s ease-out;
        }
        .splash::after {
          content: "";
          position: fixed;
          top: 0; left: 0; right: 0;
          height: var(--header-h, 72px);
          background: inherit;
          pointer-events: none;
        }
        .splash[aria-hidden="true"] {
          opacity: 0;
          pointer-events: none;
        }

        /* Bounce loop */
        @keyframes splash-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .animate-splash-bounce {
          animation: splash-bounce 1.2s ease-in-out infinite;
          will-change: transform;
        }

        /* Entrance: slide up */
        @keyframes splash-hint-up {
          0% {
            transform: translate(-50%, 100%);
            opacity: 0;
          }
          100% {
            transform: translate(-50%, 0);
            opacity: 1;
          }
        }
        .splash-hint {
          animation: splash-hint-up 0.8s ease-out 0.6s forwards;
        }

        /* Reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .animate-splash-bounce { animation: none; }
          .splash-hint { animation: none; opacity: 1; transform: translate(-50%, 0); }
        }

        /* Pop animation */
        @keyframes splash-pop {
          0% {
            transform: scale(0.2);
            opacity: 0;
          }
          60% {
            transform: scale(1.15);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .splash-text-wrapper {
          display: inline-block;
          animation: splash-pop 1s ease-out forwards;
          transform-origin: center;
        }
          /* Scroll Down Arrow Animation */
.scroll-down {
  position: relative;
  display: block;
  width: 24px;
  height: 48px;
  margin: 0 auto;
  text-indent: -9999px; /* hide "scroll" text */
}

.scroll-down span {
  position: absolute;
  top: 0;
  left: 50%;
  width: 24px;
  height: 24px;
  margin-left: -12px;
  border-left: 2px solid #000;
  border-bottom: 2px solid #000;
  transform: rotate(-45deg);
  animation: arrowFade 2s infinite;
  opacity: 0;
  box-sizing: border-box;
}

.scroll-down span:nth-of-type(1) {
  animation-delay: 0s;
}
.scroll-down span:nth-of-type(2) {
  top: 16px;
  animation-delay: .15s;
}
.scroll-down span:nth-of-type(3) {
  top: 32px;
  animation-delay: .3s;
}

@keyframes arrowFade {
  0% { opacity: 0; }
  50% { opacity: 1; }
  100% { opacity: 0; }
}

      `}</style>
    </section>
  );
}