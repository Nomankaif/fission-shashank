// src/components/common/ServicesSection.jsx
import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import TiltCard from '@/components/effects/TiltCard'; // Add this import

gsap.registerPlugin(ScrollTrigger);

// --- Lines config ---
const LINE_WIDTH = '1.5px';
const LINE_OPACITY = 0.45;
const COLOR_START = '#A1F480';
const COLOR_END = 'rgba(227, 227, 227, 0.6667)';
const GREEN_OPACITY = 0.35;

// Colors the dots deliver to the first three cards
const FILL_COLORS = ['#A1F480', '#000000', '#E3E3E3'];

/* Round arrow used by NON-address cards — animates on CARD hover */
function ArrowButton({ className = '', size = 54, dir = 'ne', contrast = 'light' }) {
  return (
    <div
      className={[
        'arrow-btn',
        `arrow-dir-${dir}`,
        contrast === 'light' ? 'arrow-contrast-light' : 'arrow-contrast-dark',
        className,
      ].join(' ')}
      style={{ '--size': `${size}px` }}
      aria-hidden="true"
    >
      {/* front arrow (leaves first) */}
      <svg className="arrow front" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 18 L18 6 M18 6 V14 M18 6 H10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {/* back arrow (enters from behind) */}
      <svg className="arrow back" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 18 L18 6 M18 6 V14 M18 6 H10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function ServicesSection({
  sectionLabel,
  sectionTitle,
  sectionDescription,
  boxes = [],
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [openSlideIndex, setOpenSlideIndex] = useState(null); // which card's inline slide is open

  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  // Detect desktop (lg: ≥1024px)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    if (mq.addEventListener) mq.addEventListener('change', update);
    else mq.addListener(update);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', update);
      else mq.removeListener(update);
    };
  }, []);

  // Reveal header
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setIsVisible(true),
      { threshold: 0.3, rootMargin: '-50px 0px -50px 0px' }
    );
    const el = sectionRef.current;
    if (el) observer.observe(el);
    return () => el && observer.unobserve(el);
  }, []);

  // === SIMPLE TOP→BOTTOM FILL (SCROLL-SCRUBBED) FOR FIRST 3 CARDS ===
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const START = 'top 85%';
    const END = 'bottom 90%';

    const cards = Array.from(grid.querySelectorAll('.service-card')).slice(0, 3);
    const triggers = [];
    const removeHandlers = [];

    cards.forEach((card, idx) => {
      const liquidWrap = card.querySelector('.card-fill .liquid-wrap');
      if (!liquidWrap) return;

      // reset
      liquidWrap.style.setProperty('--fill-h', '0%');

      let startProgressAtArrival = null; // normalized progress where fill begins

      const st = ScrollTrigger.create({
        trigger: card,
        start: START,
        end: END,
        scrub: true,
        invalidateOnRefresh: true,

        onUpdate: (self) => {
          const arrived = card.dataset.dotArrived === 'true';

          // Gate the fill until dot actually arrives
          if (!arrived) {
            startProgressAtArrival = null;
            liquidWrap.style.setProperty('--fill-h', '0%');
            return;
          }

          // Capture the exact scroll progress when arrival happens,
          // so the fill begins from 0% at that point and finishes by END.
          if (startProgressAtArrival === null) {
            startProgressAtArrival = self.progress;
          }

          const norm =
            (self.progress - startProgressAtArrival) / Math.max(1e-6, 1 - startProgressAtArrival);
          const pct = Math.round(gsap.utils.clamp(0, 1, norm) * 100);
          liquidWrap.style.setProperty('--fill-h', `${pct}%`);
        },

        onLeave: () => {
          liquidWrap.style.setProperty('--fill-h', '100%');
        },
        onLeaveBack: () => {
          startProgressAtArrival = null;
          liquidWrap.style.setProperty('--fill-h', '0%');
        },
        onRefresh: (self) => {
          // Keep behavior consistent across resizes/refresh
          const arrived = card.dataset.dotArrived === 'true';
          if (!arrived) {
            startProgressAtArrival = null;
            liquidWrap.style.setProperty('--fill-h', '0%');
            return;
          }
          if (startProgressAtArrival === null) startProgressAtArrival = self.progress;
          const norm =
            (self.progress - startProgressAtArrival) / Math.max(1e-6, 1 - startProgressAtArrival);
          const pct = Math.round(gsap.utils.clamp(0, 1, norm) * 100);
          liquidWrap.style.setProperty('--fill-h', `${pct}%`);
        },
      });

      // Listen for dot arrival toggles from TravelingDots (CustomEvent 'dotArrival')
      const onDotArrival = (e) => {
        if (e.detail?.arrived) {
          // Mark the moment fill should start
          startProgressAtArrival = st.progress;
          // Toggle readability class once fill begins (only for the black fill card)
          if (idx === 1) card.classList.add('is-filled', 'filled-dark');
          else card.classList.add('is-filled');
        } else {
          startProgressAtArrival = null;
          card.classList.remove('is-filled', 'filled-dark');
          liquidWrap.style.setProperty('--fill-h', '0%');
        }
      };
      card.addEventListener('dotArrival', onDotArrival);
      removeHandlers.push(() => card.removeEventListener('dotArrival', onDotArrival));

      triggers.push(st);
    });

    return () => {
      triggers.forEach((t) => t.kill());
      removeHandlers.forEach((fn) => fn());
    };
  }, [boxes]);

  // Snap ONLY on desktop, and only after all cards are fully visible once.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    if (!isDesktop) {
      grid.classList.remove('cards-snapped', 'cards-frozen');
      return;
    }

    const wraps = Array.from(grid.querySelectorAll('.card-wrap'));
    if (!wraps.length) return;

    const seen = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.intersectionRatio >= 0.95 && seen.add(e.target));
        if (seen.size === wraps.length) {
          grid.classList.add('cards-snapped');
          io.disconnect();
        }
      },
      { threshold: [0.5, 0.75, 0.95, 1], rootMargin: '0px' }
    );

    wraps.forEach((w) => io.observe(w));

    requestAnimationFrame(() => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      wraps.forEach((w) => {
        const r = w.getBoundingClientRect();
        if (r.top >= 0 && r.bottom <= vh) seen.add(w);
      });
      if (seen.size === wraps.length) {
        grid.classList.add('cards-snapped');
        io.disconnect();
      }
    });

    return () => io.disconnect();
  }, [isDesktop]);

  // Freeze AFTER it has been fully visible once, but DO NOT reset transforms.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || !isDesktop) return;

    let hasLocked = false;

    const stopIO = new IntersectionObserver(
      ([entry]) => {
        const ratio = entry.intersectionRatio;
        if (ratio >= 0.95 && !hasLocked) {
          grid.classList.add('cards-frozen');
          hasLocked = true;
          return;
        }
        if (!hasLocked) grid.classList.remove('cards-frozen');
      },
      { threshold: [0, 0.95, 1.0] }
    );

    stopIO.observe(grid);
    return () => stopIO.disconnect();
  }, [isDesktop]);

  // Lines timing
  const lineDrawMs = 900;
  const colorSwapDelay = 350;
  const fadeMs = 400;
  const greenFadeOut = (d) =>
    `opacity ${fadeMs}ms cubic-bezier(0.4,0,0.2,1) ${d + lineDrawMs + colorSwapDelay}ms`;
  const greyFadeIn = (d) =>
    `opacity ${fadeMs}ms cubic-bezier(0.4,0,0.2,1) ${d + lineDrawMs + colorSwapDelay}ms`;

  return (
    <div ref={sectionRef} className="w-full bg-global-10 overflow-hidden">
      <section id="services-section">
        <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-6 lg:px-8">
          <div className="py-[40px] sm:py-[56px] md:py-[112px]">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-end gap-[20px] sm:gap-[30px] lg:gap-[60px]">
              <div className="flex flex-col items-start w-full lg:w-auto">
                {sectionLabel && (
                  <div
                    className={`bg-global-4 rounded-[16px] px-[20px] py-[2px] mb-[8px] transform transition-all duration-1000 ease-out ${
                      isVisible ? 'translate-x-0 opacity-100' : '-translate-x-16 opacity-0'
                    }`}
                    style={{ transitionDelay: '0.2s' }}
                  >
                    <span className="text-[16px] sm:text-[18px] md:text-[20px] font-dm-sans font-bold uppercase text-global-2">
                      {sectionLabel}
                    </span>
                  </div>
                )}
                {sectionTitle && (
                  <h2
                    className={`text-[60px] sm:text-[60px] md:text-[65px] lg:text-[80px] font-anton leading-tight uppercase text-global-1 transform transition-all ease-out ${
                      isVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
                    }`}
                    style={{ transitionDuration: '1000ms', transitionDelay: '0.4s' }}
                  >
                    {sectionTitle}
                  </h2>
                )}
              </div>

              {sectionDescription && (
                <div
                  className={`w-full lg:w-[48%] transform transition-all duration-1000 ease-out ${
                    isVisible ? 'translate-x-0 opacity-100' : 'translate-x-16 opacity-0'
                  }`}
                  style={{ transitionDelay: '0.6s' }}
                >
                  <p className="text-[16px] sm:text-[16px] md:text-[18px] font-dm-sans text-global-4 leading-relaxed mt-[10px] lg:mt-[24px]">
                    {sectionDescription}
                  </p>
                </div>
              )}
            </div>

            {/* Cards + FRAME */}
            <div
              className="relative  md:mt-12 lg:mt-16 overflow-hidden rounded-[16px] sm:rounded-[20px] md:rounded-[24px]
                       px-4 sm:px-8 md:px-2  pt-10 sm:pt-28 md:pt-32 pb-10 sm:pb-12 md:pb-14"
            >
              {/* Lines (desktop-only) - keeping all existing line code */}
              <div
                className="hidden lg:block pointer-events-none absolute inset-0 z-20"
                aria-hidden="true"
              >
                {/* All existing line drawing code remains unchanged */}
                <>
                  <span
                    className="absolute top-0 h-full"
                    style={{
                      left: '33.3333%',
                      width: LINE_WIDTH,
                      background: COLOR_START,
                      transform: isVisible ? 'scaleY(1)' : 'scaleY(0)',
                      transformOrigin: 'top',
                      transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 950ms, ${greenFadeOut(950)}`,
                      opacity: isVisible ? 0 : GREEN_OPACITY,
                      borderRadius: '1px',
                    }}
                  />
                  <span
                    className="absolute top-0 h-full"
                    style={{
                      left: '33.3333%',
                      width: LINE_WIDTH,
                      background: COLOR_END,
                      opacity: isVisible ? LINE_OPACITY : 0,
                      transition: greyFadeIn(950),
                      borderRadius: '1px',
                    }}
                  />
                  <span
                    className="absolute top-0 h-full"
                    style={{
                      left: '66.6666%',
                      width: LINE_WIDTH,
                      background: COLOR_START,
                      transform: isVisible ? 'scaleY(1)' : 'scaleY(0)',
                      transformOrigin: 'bottom',
                      transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1000ms, ${greenFadeOut(1000)}`,
                      opacity: isVisible ? 0 : GREEN_OPACITY,
                      borderRadius: '1px',
                    }}
                  />
                  <span
                    className="absolute top-0 h-full"
                    style={{
                      left: '66.6666%',
                      width: LINE_WIDTH,
                      background: COLOR_END,
                      opacity: isVisible ? LINE_OPACITY : 0,
                      transition: greyFadeIn(1000),
                      borderRadius: '1px',
                    }}
                  />
                </>

                {/* All other line elements remain unchanged... */}
                <>
                  <span
                    className="absolute top-[8%]"
                    style={{
                      left: '0%',
                      width: '33.3333%',
                      height: LINE_WIDTH,
                      background: COLOR_START,
                      transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                      transformOrigin: 'left',
                      transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1050ms, ${greenFadeOut(1050)}`,
                      opacity: isVisible ? 0 : GREEN_OPACITY,
                      borderRadius: '1px',
                    }}
                  />
                  <span
                    className="absolute top-[8%]"
                    style={{
                      left: '0%',
                      width: '33.3333%',
                      height: LINE_WIDTH,
                      background: COLOR_END,
                      opacity: isVisible ? LINE_OPACITY : 0,
                      transition: greyFadeIn(1050),
                      borderRadius: '1px',
                    }}
                  />
                </>
                <>
                  <span
                    className="absolute top-[5%]"
                    style={{
                      left: '33.3333%',
                      width: '33.3334%',
                      height: LINE_WIDTH,
                      background: COLOR_START,
                      transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                      transformOrigin: 'left',
                      transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1065ms, ${greenFadeOut(1065)}`,
                      opacity: isVisible ? 0 : GREEN_OPACITY,
                      borderRadius: '1px',
                    }}
                  />
                  <span
                    className="absolute top-[5%]"
                    style={{
                      left: '33.3333%',
                      width: '33.3334%',
                      height: LINE_WIDTH,
                      background: COLOR_END,
                      opacity: isVisible ? LINE_OPACITY : 0,
                      transition: greyFadeIn(1065),
                      borderRadius: '1px',
                    }}
                  />
                </>
                <>
                  <span
                    className="absolute top-[9%]"
                    style={{
                      left: '66.6667%',
                      width: '33.3333%',
                      height: LINE_WIDTH,
                      background: COLOR_START,
                      transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                      transformOrigin: 'left',
                      transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1080ms, ${greenFadeOut(1080)}`,
                      opacity: isVisible ? 0 : GREEN_OPACITY,
                      borderRadius: '1px',
                    }}
                  />
                  <span
                    className="absolute top-[9%]"
                    style={{
                      left: '66.6667%',
                      width: '33.3333%',
                      height: LINE_WIDTH,
                      background: COLOR_END,
                      opacity: isVisible ? LINE_OPACITY : 0,
                      transition: greyFadeIn(1080),
                      borderRadius: '1px',
                    }}
                  />
                </>

                <>
                  <span
                    className="absolute top-[95.5%]"
                    style={{
                      left: '0%',
                      width: '33.3333%',
                      height: LINE_WIDTH,
                      background: COLOR_START,
                      transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                      transformOrigin: 'right',
                      transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1125ms, ${greenFadeOut(1125)}`,
                      opacity: isVisible ? 0 : GREEN_OPACITY,
                      borderRadius: '1px',
                    }}
                  />
                  <span
                    className="absolute top-[95.5%]"
                    style={{
                      left: '0%',
                      width: '33.3333%',
                      height: LINE_WIDTH,
                      background: COLOR_END,
                      opacity: isVisible ? LINE_OPACITY : 0,
                      transition: greyFadeIn(1125),
                      borderRadius: '1px',
                    }}
                  />
                </>
                <>
                  <span
                    className="absolute top-[87%]"
                    style={{
                      left: '33.3333%',
                      width: '33.3334%',
                      height: LINE_WIDTH,
                      background: COLOR_START,
                      transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                      transformOrigin: 'right',
                      transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1140ms, ${greenFadeOut(1140)}`,
                      opacity: isVisible ? 0 : GREEN_OPACITY,
                      borderRadius: '1px',
                    }}
                  />
                  <span
                    className="absolute top-[87%]"
                    style={{
                      left: '33.3333%',
                      width: '33.3334%',
                      height: LINE_WIDTH,
                      background: COLOR_END,
                      opacity: isVisible ? LINE_OPACITY : 0,
                      transition: greyFadeIn(1140),
                      borderRadius: '1px',
                    }}
                  />
                </>
                <>
                  <span
                    className="absolute top-[95.5%]"
                    style={{
                      left: '66.6667%',
                      width: '33.3333%',
                      height: LINE_WIDTH,
                      background: COLOR_START,
                      transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                      transformOrigin: 'right',
                      transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1155ms, ${greenFadeOut(1155)}`,
                      opacity: isVisible ? 0 : GREEN_OPACITY,
                      borderRadius: '1px',
                    }}
                  />
                  <span
                    className="absolute top-[95.5%]"
                    style={{
                      left: '66.6667%',
                      width: '33.3333%',
                      height: LINE_WIDTH,
                      background: COLOR_END,
                      opacity: isVisible ? LINE_OPACITY : 0,
                      transition: greyFadeIn(1155),
                      borderRadius: '1px',
                    }}
                  />
                </>
              </div>

              {/* Cards grid */}
              <div
                ref={gridRef}
                className="cards-grid relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[16px] sm:gap-[20px] md:gap-[40px]"
              >
                {boxes.map((box, index) => {
  const isAddress = Boolean(box.revealContent);
  const isOpen = openSlideIndex === index;
  const isFillCard = index < 3; // first three get dot fill

  const arrowContrast = box.textColor === 'text-white' ? 'light' : 'dark';

  return (
    <div
      key={index}
      className={`card-wrap group transform transition-opacity duration-700 ease-out ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        willChange: 'transform, opacity',
        transitionDelay: `${0.55 + index * 0.12}s`,
      }}
    >
      {/* Wrap with TiltCard for 3D effect - FIXED: Removed restrictive inset */}
      <TiltCard
        className="block h-full w-full"
        hoverSelector=".js-service-tilt"
        maxTilt={8}
        perspective={3000}
        glare={false}
      >
        <div
          className={[
            isFillCard ? 'bg-white' : box.bgColor || 'bg-white',
            box.textColor || 'text-black',
            box.height || '',
            'js-service-tilt service-card relative rounded-[40px] sm:rounded-[40px] md:rounded-[30px] p-[20px] md:p-[28px] overflow-hidden flex flex-col h-full',
          ].join(' ')}
          style={{ 
            transformStyle: 'preserve-3d', 
            willChange: 'transform' 
          }}
          data-service-card
          data-fill-idx={index}
        >
          {/* Background fill layer for first three cards */}
          {isFillCard && (
            <div
              className="card-fill absolute inset-0 z-[2] pointer-events-none"
              style={{
                background: 'transparent',
                color: FILL_COLORS[index],
                ['--fill-h']: '0%', // driven by scroll + dot arrival
              }}
              aria-hidden="true"
            >
              {/* Liquid wrapper grows from top using --fill-h */}
              <div className="liquid-wrap">
                <div className="liquid-base" />
                {/* waves hidden via CSS below for simple fill */}
                <svg
                  className="liquid-wave"
                  viewBox="0 0 1200 120"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    className="wave-path"
                    d="M0,40 C150,80 350,0 600,40 C850,80 1050,0 1200,40 L1200,120 L0,120 Z"
                  ></path>
                </svg>
                <svg
                  className="liquid-wave wave-2"
                  viewBox="0 0 1200 120"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    className="wave-path"
                    d="M0,45 C180,85 380,5 600,45 C820,85 1020,5 1200,45 L1200,120 L0,120 Z"
                  ></path>
                </svg>
              </div>
            </div>
          )}

          {/* Regular card content wrapped with 3D pop effect */}
          <div
            data-pop
            className={[
              'card-inner relative z-10 flex flex-col h-full',
              !isAddress ? 'pb-[76px] lg:pb-0' : '',
            ].join(' ')}
            style={{
              transform: 'translateZ(var(--pop,0px)) translateX(var(--px,0px)) translateY(var(--py,0px)) scale(var(--popScale,1))',
              transition: 'transform 220ms cubic-bezier(.2,.65,.3,1)',
            }}
          >
            <div className="flex flex-col items-start gap-[10px] md:gap-[16px]">
              {box.icon && (
                <div
                  style={{
                    transform: 'translateZ(15px)',
                    transition: 'transform 220ms ease-out'
                  }}
                >
                  <img
                    src={box.icon}
                    alt={box.title}
                    className={[
                      'w-[36px] h-[36px] md:w-[50px] md:h-[50px]',
                      'transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3',
                      index === 2 ? 'icon-visibility-fix' : '',
                    ].join(' ')}
                  />
                </div>
              )}
              <div className="transition-transform duration-300 ease-in-out group-hover:translate-x-2">
                <h3
                  className={`text-[44px] md:text-[44px] lg:text-[44px] font-anton uppercase ${box.textColor || ''}`}
                >
                  {box.title}
                </h3>
              </div>
            </div>

            {box.description && (
              <p
                className={[
                  'mt-2 text-[14px] sm:text-[16px] md:text-[18px] font-dm-sans leading-relaxed transition-transform duration-300 ease-in-out group-hover:translate-x-1',
                  box.textColor === 'text-white' ? 'text-white/80' : 'text-black/60',
                ].join(' ')}
              >
                {box.description}
              </p>
            )}
          </div>

          {/* Inline slide panel (ADDRESS ONLY) */}
          {isAddress && (
            <div
              className={[
                'absolute inset-y-0 left-0 right-[56px]',
                'z-20',
                box.bgColor || 'bg-white',
                box.textColor || 'text-black',
                'transform transition-transform duration-300 ease-out',
                isOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none',
              ].join(' ')}
              style={{ borderRadius: 'inherit' }}
            >
              <div className="h-full overflow-auto p-4 sm:p-5 md:p-6 pr-7 sm:pr-8">
                <h4 className="font-anton mb-2 text-lg sm:text-xl md:text-2xl">
                  {box.title}
                </h4>
                <div
                  className="font-dm-sans whitespace-pre-line opacity-90
                           text-[12px] sm:text-[13.5px] md:text-[15px] lg:text-[16px]
                           leading-[1.35] sm:leading-[1.4] md:leading-[1.5]"
                >
                  {box.revealContent}
                </div>
              </div>
            </div>
          )}

          {/* Toggle button / arrow */}
          {isAddress ? (
            <button
              type="button"
              onClick={() => setOpenSlideIndex(isOpen ? null : index)}
              aria-label={isOpen ? 'Hide address' : 'Show full address'}
              className="absolute right-[12px] top-1/2 -translate-y-1/2 z-30
                       w-9 h-9 rounded-full bg-white text-black border border-black/10
                       grid place-items-center shadow-sm hover:shadow transition"
            >
              <span className="text-base leading-none">{isOpen ? '<' : '>'}</span>
            </button>
          ) : (
            <div 
              className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 lg:bottom-5 lg:right-5 z-30"
              style={{
                transform: 'translateZ(25px)',
                transition: 'transform 220ms ease-out'
              }}
            >
              <ArrowButton contrast={arrowContrast} size={isDesktop ? 54 : 44} />
            </div>
          )}
        </div>
      </TiltCard>
    </div>
  );
})}

              </div>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes float {
            0%,
            100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-4px);
            }
          }
          @media (max-width: 1023.98px) {
            .group:hover {
              animation: float 3s ease-in-out infinite;
            }
          }

          .icon-visibility-fix {
            filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.35));
          }

          /* ===== Snap logic is DESKTOP-ONLY ===== */
          .cards-grid .card-wrap {
            transform: translateY(0);
            transition: none;
            will-change: auto;
          }

          @media (min-width: 1024px) {
            .cards-grid .card-wrap {
              transform: translateY(0);
              transition: transform 120ms ease-out;
              will-change: transform;
            }
            .cards-grid.cards-snapped .card-wrap:nth-child(1) {
              transform: translateY(-25px);
            }
            .cards-grid.cards-snapped .card-wrap:nth-child(2) {
              transform: translateY(-70px);
            }
            .cards-grid.cards-snapped .card-wrap:nth-child(3) {
              transform: translateY(-45px);
            }
            .cards-grid.cards-frozen .card-wrap {
              transition: none !important;
              will-change: auto;
            }
          }

          /* Arrow button (triggered by CARD hover, not the button) */
          .arrow-btn {
            position: relative;
            width: var(--size, 54px);
            height: var(--size, 54px);
            border-radius: 9999px;
            overflow: hidden;
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }
          .arrow-contrast-light {
            background: #fff;
            border: 1px solid rgba(255, 255, 255, 0.14);
            color: #111;
          }
          .arrow-contrast-dark {
            /* CHANGED: Swapped colors to match the light version */
            background: #fff;
            border: 1px solid rgba(0, 0, 0, 0.12);
            color: #111;
          }

          .arrow {
            position: absolute;
            width: 50%;
            height: 50%;
            will-change: transform, opacity;
            pointer-events: none;
            transition:
              transform 0.7s cubic-bezier(0.25, 0.8, 0.25, 1),
              opacity 0.7s cubic-bezier(0.25, 0.8, 0.25, 1);
          }

          /* direction: ↗ */
          .arrow-dir-ne {
            --tx: 160%;
            --ty: -160%;
            --itx: -160%;
            --ity: 160%;
          }

          .arrow.front {
            transform: translate(0, 0);
            opacity: 1;
          }
          .arrow.back {
            transform: translate(var(--itx), var(--ity));
            opacity: 0;
          }

          .service-card:hover .arrow.front {
            transform: translate(var(--tx), var(--ty));
            opacity: 0;
          }
          .service-card:hover .arrow.back {
            transform: translate(0, 0);
            opacity: 1;
          }

          .card-fill {
            overflow: hidden;
          }
          .card-fill .liquid-wrap {
            position: absolute;
            left: 0;
            right: 0;
            top: 0;
            height: var(--fill-h, 0%);
            will-change: height;
          }
          .card-fill .liquid-base {
            position: absolute;
            inset: 0;
            background: currentColor; /* uses .card-fill color */
            opacity: 0.95;
          }
          .card-fill .liquid-wave {
            position: absolute;
            left: 0;
            top: calc(100% - 12px); /* sit at the top of the liquid */
            width: 200%;
            height: 28px;
            animation: waveSlide 8s linear infinite;
            mix-blend-mode: multiply;
          }
          .card-fill .liquid-wave.wave-2 {
            top: calc(100% - 8px);
            opacity: 0.6;
            animation-duration: 12s;
            animation-direction: reverse;
          }
          .card-fill .wave-path {
            fill: currentColor;
          }
          @keyframes waveSlide {
            0% {
              transform: translateX(0%);
            }
            100% {
              transform: translateX(-50%);
            }
          }

          /* Persist open if JS marked it */
          .service-card.is-filled .card-fill {
            /* no transform trick anymore; driven by --fill-h */
          }

          /* Readability on black stays */
          .service-card.filled-dark .card-inner,
          .service-card.filled-dark .card-inner * {
            color: #fff !important;
          }
          .service-card.filled-dark .arrow-contrast-dark {
            background: #fff;
            border: 1px solid rgba(255, 255, 255, 0.14);
            color: #111;
          }

          /* === Simple fill: hide wave edge for a clean top→bottom fill === */
          .card-fill .liquid-wave {
            display: none;
          }
        `}</style>
      </section>
    </div>
  );
}

