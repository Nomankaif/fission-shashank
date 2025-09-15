// src/pages/Contact/Components/ContactCards.jsx
import React, { useEffect, useRef, useState, useLayoutEffect } from 'react';
import TiltCard from '@/components/effects/TiltCard'; // Add this import

/* =========================
   LINES CONFIG (PIXEL CRISP)
   ========================= */
const LINE_WIDTH = '1px'; // hairline for sharp pixels
const LINE_OPACITY = 0.45;
const COLOR_START = '#A1F480';
const COLOR_END = '#E3E3E3';
const GREEN_OPACITY = 0.35;

/* gap between card edge and its "border" line */
const BORDER_GAP = 20;

/* how far verticals extend */
const OUTER_VERTICAL_EXTRA = 18; // outer (far left / far right)
const MIDDLE_VERTICAL_EXTRA = 72; // <<< taller middle (both sides of middle card)

/* subtle extra wrapper padding so longer middle lines aren't clipped */
const WRAP_PAD_FUDGE = 2; // extra px

/* animations (unchanged) */
const lineDrawMs = 900;
const colorSwapDelay = 350;
const fadeMs = 400;
const greenFadeOut = (d) =>
  `opacity ${fadeMs}ms cubic-bezier(0.4,0,0.2,1) ${d + lineDrawMs + colorSwapDelay}ms`;
const greyFadeIn = (d) =>
  `opacity ${fadeMs}ms cubic-bezier(0.4,0,0.2,1) ${d + lineDrawMs + colorSwapDelay}ms`;

/* arrow button for non-address cards */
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
      <svg className="arrow front" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 18 L18 6 M18 6 V14 M18 6 H10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2" // ↓ was 3
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <svg className="arrow back" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 18 L18 6 M18 6 V14 M18 6 H10"
          fill="none"
          stroke="currentColor"
          strokeWidth="2" // ↓ was 3
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function ContactCards({ boxes = [] }) {
  const sectionRef = useRef(null);
  const wrapperRef = useRef(null);

  /* visibility for drawing animation */
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setIsVisible(true), {
      threshold: 0.3,
      rootMargin: '-50px 0px -50px 0px',
    });
    const el = sectionRef.current;
    if (el) io.observe(el);
    return () => el && io.unobserve(el);
  }, []);

  const [isDesktop, setIsDesktop] = useState(false);

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639.98px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener ? mq.addEventListener('change', update) : mq.addListener(update);
    return () =>
      mq.removeEventListener ? mq.removeEventListener('change', update) : mq.removeListener(update);
  }, []);

  const [openSlideIndex, setOpenSlideIndex] = useState(null);

  /* simulate hover on touch */
  const [touchHover, setTouchHover] = useState({});
  const touchTimersRef = useRef({});
  useEffect(() => {
    return () => Object.values(touchTimersRef.current).forEach(clearTimeout);
  }, []);

  /* refs for layout */
  const cardRefs = useRef([]);
  const contentRefs = useRef([]);
  const buttonRefs = useRef([]);
  const titleRefs = useRef([]);
  const gridRef = useRef(null);

  /* CSS vars for line positions */
  const [lineVars, setLineVars] = useState(null);

  useLayoutEffect(() => {
    const px = (n) => `${Math.round(n)}px`;

    const compute = () => {
      if (!window.matchMedia('(min-width: 1024px)').matches) {
        setLineVars(null);
        return;
      }

      const wrap = wrapperRef.current;
      const cards = cardRefs.current.filter(Boolean);
      if (!wrap || cards.length < 3) return;

      const wrapRect = wrap.getBoundingClientRect();

      // rects for the first 3 cards (left → right)
      const cols = cards.slice(0, 3).map((el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - wrapRect.left,
          top: r.top - wrapRect.top,
          right: r.right - wrapRect.left,
          bottom: r.bottom - wrapRect.top,
          width: r.width,
        };
      });

      // line anchors around each card
      const top1 = cols[0].top - BORDER_GAP;
      const top2 = cols[1].top - BORDER_GAP; // middle card
      const top3 = cols[2].top - BORDER_GAP;
      const bot1 = cols[0].bottom + BORDER_GAP;
      const bot2 = cols[1].bottom + BORDER_GAP; // middle card
      const bot3 = cols[2].bottom + BORDER_GAP;

      // OUTER verticals (span block)
      const vtOuter = Math.min(top1, top2, top3) - OUTER_VERTICAL_EXTRA;
      const vbOuter = Math.max(bot1, bot2, bot3) + OUTER_VERTICAL_EXTRA;

      // MIDDLE verticals (taller than the middle card)
      const vtMid = top2 - MIDDLE_VERTICAL_EXTRA;
      const vbMid = bot2 + MIDDLE_VERTICAL_EXTRA;

      // vertical x positions
      const vL = cols[0].left - BORDER_GAP; // outer left
      const g1 = (cols[0].right + cols[1].left) / 2; // gutter between col1 & col2 (left of middle)
      const g2 = (cols[1].right + cols[2].left) / 2; // gutter between col2 & col3 (right of middle)
      const vR = cols[2].right + BORDER_GAP; // outer right

      setLineVars({
        // columns for horizontals
        '--c1t': px(top1),
        '--c1b': px(bot1),
        '--c2t': px(top2),
        '--c2b': px(bot2),
        '--c3t': px(top3),
        '--c3b': px(bot3),

        // vertical x positions
        '--vL': px(vL),
        '--v1': px(g1),
        '--v2': px(g2),
        '--vR': px(vR),

        // OUTER span
        '--vt-outer': px(vtOuter),
        '--vh-outer': px(vbOuter - vtOuter),

        // MIDDLE span (taller)
        '--vt-mid': px(vtMid),
        '--vh-mid': px(vbMid - vtMid),
      });
    };

    let raf = requestAnimationFrame(function wait() {
      if (!wrapperRef.current || cardRefs.current.filter(Boolean).length < 3) {
        raf = requestAnimationFrame(wait);
        return;
      }
      compute();
    });

    const onResize = () => requestAnimationFrame(compute);
    window.addEventListener('resize', onResize);
    document.fonts?.ready?.then(() => requestAnimationFrame(compute));

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [boxes]);

  /* fade/height for address card */
  const [fading, setFading] = useState({});
  const fadeTimersRef = useRef({});
  const FADE_MS = 260;
  const HEIGHT_MS = 320;

  /* icon rotation state */
  const [iconRotated, setIconRotated] = useState({});

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener ? mq.addEventListener('change', update) : mq.addListener(update);
    return () =>
      mq.removeEventListener ? mq.removeEventListener('change', update) : mq.removeListener(update);
  }, []);

  // center the toggle button on the visible address block
  useEffect(() => {
    const positionButtonAtContentCenter = (i) => {
      const card = cardRefs.current[i];
      const content = contentRefs.current[i];
      const btn = buttonRefs.current[i];
      if (!card || !content || !btn) return;

      const cardRect = card.getBoundingClientRect();
      const contentRect = content.getBoundingClientRect();
      const relMidY = contentRect.top - cardRect.top + contentRect.height / 2;

      const isMobile = window.matchMedia('(max-width: 639.98px)').matches;
      const titleEl = titleRefs.current[i];
      if (isMobile && titleEl) {
        const titleW = titleEl.getBoundingClientRect().width;
        content.style.maxWidth = `${titleW}px`;
      } else {
        content.style.maxWidth = '';
      }

      btn.style.top = `${Math.round(relMidY)}px`;
    };

    const repositionAll = () => {
      boxes.forEach((box, i) => box?.revealContent && positionButtonAtContentCenter(i));
    };

    const raf = requestAnimationFrame(repositionAll);
    const onResize = () => requestAnimationFrame(repositionAll);
    window.addEventListener('resize', onResize);
    document.fonts?.ready?.then(() => requestAnimationFrame(repositionAll));

    const ros = [];
    boxes.forEach((box, i) => {
      if (!box?.revealContent) return;
      const el = contentRefs.current[i];
      const titleEl = titleRefs.current[i];
      if (!el || !('ResizeObserver' in window)) return;
      const ro = new ResizeObserver(() =>
        requestAnimationFrame(() => positionButtonAtContentCenter(i))
      );
      ro.observe(el);
      if (titleEl) ro.observe(titleEl);
      ros.push(ro);
    });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      ros.forEach((ro) => ro.disconnect());
    };
  }, [boxes, openSlideIndex]);

  const handleToggle = (index, isOpen) => {
    setIconRotated((prev) => ({ ...prev, [index]: !prev[index] }));

    const timers = fadeTimersRef.current[index] || [];
    timers.forEach(clearTimeout);
    fadeTimersRef.current[index] = [];

    const el = contentRefs.current[index];
    if (el) {
      el.style.height = `${el.scrollHeight}px`;
      el.classList.add('height-anim');
    }

    setFading((prev) => ({ ...prev, [index]: true }));

    const t1 = setTimeout(() => {
      setOpenSlideIndex(isOpen ? null : index);

      const t2 = setTimeout(() => {
        const elAfter = contentRefs.current[index];
        if (elAfter) {
          const nextH = elAfter.scrollHeight;
          elAfter.style.height = `${nextH}px`;
        }
        setFading((prev) => ({ ...prev, [index]: false }));

        const t3 = setTimeout(() => {
          const elDone = contentRefs.current[index];
          if (elDone) elDone.style.height = '';
        }, HEIGHT_MS + 40);
        fadeTimersRef.current[index].push(t3);
      }, 30);

      fadeTimersRef.current[index].push(t2);
    }, FADE_MS);

    fadeTimersRef.current[index].push(t1);
  };

  useEffect(() => () => Object.values(fadeTimersRef.current).flat().forEach(clearTimeout), []);

  const triggerTouchHover = (i) => {
    if (!window.matchMedia('(hover: none)').matches) return;
    if (touchTimersRef.current[i]) clearTimeout(touchTimersRef.current[i]);
    setTouchHover((p) => ({ ...p, [i]: true }));
    touchTimersRef.current[i] = setTimeout(() => {
      setTouchHover((p) => ({ ...p, [i]: false }));
    }, 800);
  };

  // give wrapper extra room so taller middle lines are visible but keep layout intact
  const wrapPadY = isDesktop
    ? `${Math.max(0, MIDDLE_VERTICAL_EXTRA - OUTER_VERTICAL_EXTRA) + WRAP_PAD_FUDGE}px`
    : '0px';

  return (
    <div ref={sectionRef} className="w-full bg-global-10 overflow-hidden">
      <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-6 lg:px-8">
        <div className="py-[40px] sm:py-[56px] md:py-[80px]">
          <div
            ref={wrapperRef}
            className="relative md:mt-12 lg:mt-16 overflow-hidden" /* keep hidden; we expand with padding */
            style={{ paddingTop: wrapPadY, paddingBottom: wrapPadY }}
          >
            {/* === LINES (desktop only) === */}
            {lineVars && (
              <div
                className="hidden lg:block pointer-events-none absolute inset-0 z-0"
                aria-hidden="true"
                style={lineVars}
              >
                {/* All existing line drawing code remains unchanged */}
                {/* VERTICALS: outer left, middle-left, middle-right, outer right */}
                {['vL', 'v1', 'v2', 'vR'].map((xKey, i) => {
                  const isMid = xKey === 'v1' || xKey === 'v2';
                  const topVar = isMid ? '--vt-mid' : '--vt-outer';
                  const hVar = isMid ? '--vh-mid' : '--vh-outer';
                  const delay = 950 + i * 50;
                  return (
                    <React.Fragment key={`v-${xKey}`}>
                      {/* green draw then fade */}
                      <span
                        className="absolute"
                        style={{
                          top: `var(${topVar})`,
                          left: `var(--${xKey})`,
                          height: `var(${hVar})`,
                          width: LINE_WIDTH,
                          background: COLOR_START,
                          transform: isVisible ? 'scaleY(1)' : 'scaleY(0)',
                          transformOrigin: i % 2 ? 'bottom' : 'top',
                          transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) ${delay}ms, ${greenFadeOut(
                            delay
                          )}`,
                          opacity: isVisible ? 0 : GREEN_OPACITY,
                          borderRadius: '0.5px',
                        }}
                      />
                      {/* final grey line */}
                      <span
                        className="absolute"
                        style={{
                          top: `var(${topVar})`,
                          left: `var(--${xKey})`,
                          height: `var(${hVar})`,
                          width: LINE_WIDTH,
                          background: COLOR_END,
                          opacity: isVisible ? LINE_OPACITY : 0,
                          transition: greyFadeIn(delay),
                          borderRadius: '0.5px',
                        }}
                      />
                    </React.Fragment>
                  );
                })}

                {/* TOP HORIZONTALS — left → middle, middle → right */}
                {[
                  {
                    topVar: '--c1t',
                    leftVar: '--vL',
                    width: 'calc(var(--v1) - var(--vL))',
                    d: 1050,
                  },
                  {
                    topVar: '--c2t',
                    leftVar: '--v1',
                    width: 'calc(var(--v2) - var(--v1))',
                    d: 1065,
                  },
                  {
                    topVar: '--c3t',
                    leftVar: '--v2',
                    width: 'calc(var(--vR) - var(--v2))',
                    d: 1080,
                  },
                ].map((row, i) => (
                  <React.Fragment key={`t-${i}`}>
                    <span
                      className="absolute"
                      style={{
                        top: `var(${row.topVar})`,
                        left: `var(${row.leftVar})`,
                        width: row.width,
                        height: LINE_WIDTH,
                        background: COLOR_START,
                        transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                        transformOrigin: 'left',
                        transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) ${row.d}ms, ${greenFadeOut(
                          row.d
                        )}`,
                        opacity: isVisible ? 0 : GREEN_OPACITY,
                        borderRadius: '0.5px',
                      }}
                    />
                    <span
                      className="absolute"
                      style={{
                        top: `var(${row.topVar})`,
                        left: `var(${row.leftVar})`,
                        width: row.width,
                        height: LINE_WIDTH,
                        background: COLOR_END,
                        opacity: isVisible ? LINE_OPACITY : 0,
                        transition: greyFadeIn(row.d),
                        borderRadius: '0.5px',
                      }}
                    />
                  </React.Fragment>
                ))}

                {/* BOTTOM HORIZONTALS — left → middle, middle → right */}
                {[
                  {
                    topVar: '--c1b',
                    leftVar: '--vL',
                    width: 'calc(var(--v1) - var(--vL))',
                    d: 1125,
                  },
                  {
                    topVar: '--c2b',
                    leftVar: '--v1',
                    width: 'calc(var(--v2) - var(--v1))',
                    d: 1140,
                  },
                  {
                    topVar: '--c3b',
                    leftVar: '--v2',
                    width: 'calc(var(--vR) - var(--v2))',
                    d: 1155,
                  },
                ].map((row, i) => (
                  <React.Fragment key={`b-${i}`}>
                    <span
                      className="absolute"
                      style={{
                        top: `var(${row.topVar})`,
                        left: `var(${row.leftVar})`,
                        width: row.width,
                        height: LINE_WIDTH,
                        background: COLOR_START,
                        transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                        transformOrigin: 'right',
                        transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) ${row.d}ms, ${greenFadeOut(
                          row.d
                        )}`,
                        opacity: isVisible ? 0 : GREEN_OPACITY,
                        borderRadius: '0.5px',
                      }}
                    />
                    <span
                      className="absolute"
                      style={{
                        top: `var(${row.topVar})`,
                        left: `var(${row.leftVar})`,
                        width: row.width,
                        height: LINE_WIDTH,
                        background: COLOR_END,
                        opacity: isVisible ? LINE_OPACITY : 0,
                        transition: greyFadeIn(row.d),
                        borderRadius: '0.5px',
                      }}
                    />
                  </React.Fragment>
                ))}

                {/* CAPS — horizontal lines at BOTH ENDS of the MIDDLE card */}
                {[
                  { top: 'var(--vt-mid)', d: 1185 }, // top cap
                  { top: 'calc(var(--vt-mid) + var(--vh-mid))', d: 1200 }, // bottom cap
                ].map((row, i) => (
                  <React.Fragment key={`cap-${i}`}>
                    <span
                      className="absolute"
                      style={{
                        top: row.top,
                        left: 'var(--v1)',
                        width: 'calc(var(--v2) - var(--v1))',
                        height: LINE_WIDTH,
                        background: COLOR_START,
                        transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                        transformOrigin: i === 0 ? 'left' : 'right',
                        transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) ${row.d}ms, ${greenFadeOut(
                          row.d
                        )}`,
                        opacity: isVisible ? 0 : GREEN_OPACITY,
                        borderRadius: '0.5px',
                      }}
                    />
                    <span
                      className="absolute"
                      style={{
                        top: row.top,
                        left: 'var(--v1)',
                        width: 'calc(var(--v2) - var(--v1))',
                        height: LINE_WIDTH,
                        background: COLOR_END,
                        opacity: isVisible ? LINE_OPACITY : 0,
                        transition: greyFadeIn(row.d),
                        borderRadius: '0.5px',
                      }}
                    />
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* === GRID === */}
            <div
              ref={gridRef}
              className="cards-grid relative z-10 grid grid-cols-1 gap-y-[28px] sm:grid-cols-2 sm:gap-[20px] md:gap-[40px] lg:grid-cols-3 lg:gap-x-[56px] items-start"
            >
              {boxes.map((box, index) => {
                const isAddress = Boolean(box.revealContent);
                const isOpen = openSlideIndex === index;
                const arrowContrast = box.textColor === 'text-white' ? 'light' : 'dark';

                return (
                  <div key={index} className={['card-wrap group', box.layoutClass || ''].join(' ')}>
                    {/* Wrap with TiltCard for 3D effect */}
                    <TiltCard
                      className="block h-full w-full"
                      hoverSelector=".js-contact-tilt"
                      maxTilt={8}
                      perspective={3000}
                      glare={false}
                    >
                      <div
                        ref={(el) => (cardRefs.current[index] = el)}
                        className={[
                          box.bgColor || 'bg-white',
                          box.textColor || 'text-black',
                          box.height || '',
                          // was: pl-[34px] pr-[26px] pt-[26px] pb-[20px] md:p-[28px]
                          'pl-[38px] pr-[36px] pt-[30px] pb-[24px]', // mobile: a bit more inside
                          'sm:pl-[34px] sm:pr-[26px] sm:pt-[26px] sm:pb-[20px]', // tablet restores previous
                          'md:p-[28px]', // desktop unchanged
                          'js-contact-tilt service-card relative rounded-[40px] sm:rounded-[40px] md:rounded-[30px] overflow-hidden flex flex-col',
                          touchHover[index] ? 'touch-hover' : '',

                          // --- pixel placements (desktop) ---
                          index === 0
                            ? 'lg:!h-[288px] lg:translate-y-[12px] will-change-transform'
                            : '',
                          index === 1
                            ? 'lg:!h-[400px] lg:-translate-y-[6px]  will-change-transform'
                            : '',
                          index === 2
                            ? 'lg:!h-[288px] lg:translate-y-[12px] will-change-transform'
                            : '',
                        ].join(' ')}
                        style={{ 
                          transformStyle: 'preserve-3d', 
                          willChange: 'transform' 
                        }}
                        data-service-card
                        onPointerDown={() => triggerTouchHover(index)}
                      >
                        {/* Card content wrapped with 3D pop effect */}
                        <div
                          data-pop
                          className={[
                            'card-inner relative z-10 flex flex-col h-full pr-[24px] sm:pr-0',
                            !isAddress ? 'pb-[76px] lg:pb-0' : '',
                            box.innerClass || '',
                            index === 1 ? 'lg:!h-auto' : '',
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
                                  className="w-[48px] h-[48px] sm:w-[40px] sm:h-[40px] md:w-[56px] md:h-[56px] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                                />
                              </div>
                            )}
                            <div className="transition-transform duration-300 ease-in-out group-hover:translate-x-2">
                              <h3
                                ref={(el) => (titleRefs.current[index] = el)}
                                className={[
                                  'text-[44px] md:text-[44px] lg:text-[44px] font-anton uppercase',
                                  box.textColor || '',
                                  isAddress ? 'leading-[1.15]' : '',
                                  'w-fit self-start sm:w-auto',
                                ].join(' ')}
                              >
                                {isAddress ? (
                                  <>
                                    <span className="hidden sm:inline">{box.title}</span>
                                    <span className="sm:hidden">
                                      Visit our
                                      <br />
                                      office
                                    </span>
                                  </>
                                ) : (
                                  box.title
                                )}
                              </h3>
                            </div>
                          </div>

                          {/* Inline address/description swap */}
                          {isAddress ? (
                            <div
                              ref={(el) => (contentRefs.current[index] = el)}
                              className={[
                                'mt-2 font-dm-sans whitespace-pre-line opacity-90 transition-transform duration-300 ease-in-out group-hover:translate-x-1',
                                'text-[15px] sm:text-[16px] md:text-[18px]',
                                'leading-[1.28]',
                                'content-swap height-anim',
                                'font-[275]', // arbitrary value → font-weight: 275;
                                fading[index] ? 'content-hidden' : '',
                              ].join(' ')}
                            >
                              {isOpen ? box.revealContent : box.description}
                            </div>
                          ) : (
                            box.description && (
                              <p
                                className={[
                                  'mt-2 text-[15px] sm:text-[16px] md:text-[18px] font-dm-sans leading-relaxed transition-transform duration-300 ease-in-out group-hover:translate-x-1',
                                  box.textColor === 'text-white' ? 'text-white/80' : 'text-black/60',
                                ].join(' ')}
                              >
                                {box.description}
                              </p>
                            )
                          )}
                        </div>

                        {/* Toggle / Arrow */}
                        {isAddress ? (
                          <button
                            ref={(el) => (buttonRefs.current[index] = el)}
                            type="button"
                            onClick={() => handleToggle(index, isOpen)}
                            aria-label={isOpen ? 'Hide address' : 'Show full address'}
                            className={`absolute ${index === 1 ? 'right-[30px]' : 'right-[22px]'} sm:right-[20px] lg:right-[24px] top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full text-black border border-black/10 grid place-items-center shadow-sm hover:shadow transition`}
                          >
                            <svg
                              className={`toggle-icon ${iconRotated[index] ? 'rotated' : ''}`}
                              width="30"
                              height="30"
                              viewBox="0 0 30 30"
                              xmlns="http://www.w3.org/2000/svg"
                              aria-hidden="true"
                            >
                              <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M15 0C11.0218 0 7.20644 1.58035 4.3934 4.3934C1.58035 7.20644 0 11.0218 0 15C0 18.9782 1.58035 22.7936 4.3934 25.6066C7.20644 28.4196 11.0218 30 15 30C18.9782 30 22.7936 28.4196 25.6066 25.6066C28.4196 22.7936 30 18.9782 30 15C30 11.0218 28.4196 7.20644 25.6066 4.3934C22.7936 1.58035 18.9782 0 15 0ZM13.8 9.6L19.2 14.9976L13.2072 21.1037C12.9752 21.3401 12.5955 21.3439 12.3587 21.1121C12.1216 20.88 12.1178 20.4994 12.3503 20.2626L17.5176 14.9976L12.3397 9.72629C12.1124 9.49494 12.116 9.12309 12.3478 8.89624C12.5866 8.66245 12.9721 8.67516 13.195 8.92416L13.8 9.6Z"
                                fill="#E3E3E3"
                              />
                            </svg>
                          </button>
                        ) : (
                          <div 
                            className="absolute bottom-5 right-8 sm:bottom-4 sm:right-5 lg:bottom-5 lg:right-6 z-30"
                            style={{
                              transform: 'translateZ(25px)',
                              transition: 'transform 220ms ease-out'
                            }}
                          >
                            <ArrowButton
                              contrast={arrowContrast}
                              size={isDesktop ? 54 : isMobile ? 52 : 50}
                            />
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

      {/* styles */}
      <style>{`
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
        .arrow-contrast-light,
        .arrow-contrast-dark {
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

        .content-swap {
          opacity: 1;
          transition:
            opacity ${FADE_MS}ms cubic-bezier(0.22, 0.61, 0.36, 1),
            height ${HEIGHT_MS}ms cubic-bezier(0.22, 0.61, 0.36, 1);
          will-change: opacity, height;
        }
        .content-hidden {
          opacity: 0;
        }
        .height-anim {
          overflow: hidden;
        }

        .toggle-icon {
          transition: transform 220ms cubic-bezier(0.4, 0, 0.2, 1);
          transform: rotate(0deg);
          width: 30px;
          height: 30px;
          pointer-events: none;
        }
        .toggle-icon.rotated {
          transform: rotate(-180deg);
        }

        @media (hover: none) {
          .service-card.touch-hover .arrow.front {
            transform: translate(var(--tx), var(--ty));
            opacity: 0;
          }
          .service-card.touch-hover .arrow.back {
            transform: translate(0, 0);
            opacity: 1;
          }
          .service-card.touch-hover .card-inner {
            transform: scale(1.02);
          }
        }
      `}</style>
    </div>
  );
}
