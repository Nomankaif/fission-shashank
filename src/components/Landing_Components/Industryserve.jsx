// src/components/Landing_Components/Industryserve.jsx (timing patch v4)
// Goals:
// 1) Start green border animation even earlier on scroll.
// 2) Once gray lines appear, green lines never reappear (no flicker on scroll back/resize).
// 3) Ensure the bottom center GREEN vertical visibly animates, then gray takes over.

import React, { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// === Tunables ===
const RAIL_DURATION = 1.8; // 1.6–2.2 is a nice range (horizontal inward rails)
const RAIL_OFFSET = 0.25; // 0.20–0.35 works well (rails start after corners)

const START_DELAY = 0.35; // seconds; delays the whole green sequence a bit
const CENTER_V_LEAD = 0.35; // seconds the center vertical starts BEFORE rails fully finish

// Center vertical (the short green line below the rails)
const CENTER_VERTICAL_DURATION = 1; // was 2.4; try 1.6–2.4 for slower/faster
const CENTER_VERTICAL_HEIGHT = 40; // px; was 48 (increase a bit so it’s clearly visible)

export const Industry = () => {
  const base = import.meta.env.BASE_URL || '/';

  const [activeIndex, setActiveIndex] = useState(0);
  const [dir, setDir] = useState('next');
  const [bumpPrev, setBumpPrev] = useState(false);
  const [bumpNext, setBumpNext] = useState(false);

  // Animation state
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const contentRef = useRef(null);
  const masterTimeline = useRef(null);
  const scrollTriggerInstance = useRef(null);
  const [phase, setPhase] = useState(0);

  // Containers to explicitly hide after the gray gate
  const mobileGreenContainer = useRef(null);
  const desktopGreenContainer = useRef(null);

  // Green rails/lines
  const mobileGreenLineInwardLeft = useRef(null);
  const mobileGreenLineInwardRight = useRef(null);
  const desktopGreenLineInwardLeft = useRef(null);
  const desktopGreenLineInwardRight = useRef(null);

  const mobileGreenLineLeft = useRef(null);
  const mobileGreenLineRight = useRef(null);
  const desktopGreenLineLeft = useRef(null);
  const desktopGreenLineRight = useRef(null);

  // Corners
  const mobileCornerLeft = useRef(null);
  const mobileCornerRight = useRef(null);
  const desktopCornerLeft = useRef(null);
  const desktopCornerRight = useRef(null);

  // Center vertical
  const mobileGreenLineCenterVertical = useRef(null);
  const desktopGreenLineCenterVertical = useRef(null);

  // Gray borders + center lines
  const mobileGrayBorder = useRef(null);
  const desktopGrayBorder = useRef(null);
  const mobileCenterLine = useRef(null);
  const desktopCenterLine = useRef(null);

  // Persistence gate so gray stays once revealed
  const gateEver = useRef(false);

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cards = [
    {
      img: `${base}images/1.png`,
      title: (
        <>
          Information Technology <br />
          &amp; SaaS
        </>
      ),
      number_img: `${base}images/01_num.png`,
      badgeScale: 1,
      badgeRight: '-5%',
      badgeBottom: '-3.5%',
    },
    {
      img: `${base}images/3.png`,
      title: (
        <>
          Healthcare &amp; Life <br />
          Sciences
        </>
      ),
      number_img: `${base}images/02_num.png`,
      badgeScale: 1.12,
      badgeRight: '-9%',
      badgeBottom: '-3.2%',
    },
    {
      img: `${base}images/2.png`,
      title: (
        <>
          Financial Services <br />
          &amp; FinTech
        </>
      ),
      number_img: `${base}images/03_num.png`,
      badgeScale: 1.12,
      badgeRight: '-10%',
      badgeBottom: '-3%',
    },
  ];

  // Vertical borders
  const animateVerticalBorders = (gsap) => {
    const isMobile = window.innerWidth < 768;
    const left = isMobile ? mobileGreenLineLeft.current : desktopGreenLineLeft.current;
    const right = isMobile ? mobileGreenLineRight.current : desktopGreenLineRight.current;
    if (!left || !right) return;

    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

    gsap.set([left, right], { opacity: 1, height: '100%', yPercent: -100 });

    tl.to([left, right], { yPercent: 0, duration: 4.2 }) // faster fill
      .to([left, right], { opacity: 0.75, duration: 0.5 }, '>-0.15');

    return tl;
  };

  // Bottom inward rails
  const animateBottomRails = (gsap) => {
    const isMobile = window.innerWidth < 768;
    const left = isMobile ? mobileGreenLineInwardLeft.current : desktopGreenLineInwardLeft.current;
    const right = isMobile
      ? mobileGreenLineInwardRight.current
      : desktopGreenLineInwardRight.current;
    if (!left || !right) return;

    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

    gsap.set([left, right], { width: '0%' });

    tl.to(left, { width: 'calc(50% - var(--railThickness))', duration: RAIL_DURATION }).to(
      right,
      { width: 'calc(50% - var(--railThickness))', duration: RAIL_DURATION },
      '<'
    );

    return tl;
  };

  // Center vertical line (the little green line under the rails)
  const animateCenterVerticalLine = (gsap) => {
    const isMobile = window.innerWidth < 768;
    const centerVertical = isMobile
      ? mobileGreenLineCenterVertical.current
      : desktopGreenLineCenterVertical.current;
    if (!centerVertical) return;

    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

    gsap.set(centerVertical, { opacity: 1, height: '0px' });

    tl.to(centerVertical, {
      height: `${CENTER_VERTICAL_HEIGHT}px`,
      duration: CENTER_VERTICAL_DURATION,
    }).to(
      centerVertical,
      {
        opacity: 0.6,
        duration: Math.max(0.4, CENTER_VERTICAL_DURATION * 0.38),
      },
      '>-0.12'
    );

    return tl;
  };

  // Gray center lines fade-in
  const animateGrayCenterLines = (gsap) => {
    const mobileCenter = mobileCenterLine?.current;
    const desktopCenter = desktopCenterLine?.current;
    if (!mobileCenter || !desktopCenter) return;

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

    gsap.set([mobileCenter, desktopCenter], {
      opacity: 0,
      scaleY: 0.9,
      transformOrigin: 'center top',
    });

    tl.to([mobileCenter, desktopCenter], { opacity: 1, scaleY: 1, duration: 0.85, delay: 0.12 });

    return tl;
  };

  // Corners
  const animateCorners = (gsap) => {
    const isMobile = window.innerWidth < 768;
    const left = isMobile ? mobileCornerLeft.current : desktopCornerLeft.current;
    const right = isMobile ? mobileCornerRight.current : desktopCornerRight.current;
    if (!left || !right) return;

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    gsap.set([left, right], { opacity: 0, scale: 0.9 });

    tl.to(left, { opacity: 1, scale: 1, duration: 0.42 }).to(
      right,
      { opacity: 1, scale: 1, duration: 0.42 },
      '<'
    );

    return tl;
  };

  // Helper to hard-hide green forever once gated
  const hideGreenForever = (gsapRef) => {
    const greens = [
      mobileGreenLineLeft.current,
      mobileGreenLineRight.current,
      mobileGreenLineInwardLeft.current,
      mobileGreenLineInwardRight.current,
      mobileGreenLineCenterVertical.current,
      desktopGreenLineLeft.current,
      desktopGreenLineRight.current,
      desktopGreenLineInwardLeft.current,
      desktopGreenLineInwardRight.current,
      desktopGreenLineCenterVertical.current,
      mobileCornerLeft.current,
      mobileCornerRight.current,
      desktopCornerLeft.current,
      desktopCornerRight.current,
    ].filter(Boolean);

    gsapRef.set(greens, { opacity: 0, display: 'none' });
    if (mobileGreenContainer.current)
      gsapRef.set(mobileGreenContainer.current, { opacity: 0, display: 'none' });
    if (desktopGreenContainer.current)
      gsapRef.set(desktopGreenContainer.current, { opacity: 0, display: 'none' });
  };

  useEffect(() => {
    if (prefersReduced || !window.gsap || !window.ScrollTrigger) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    const bgElement = bgRef.current;
    const sectionElement = sectionRef.current;
    if (!bgElement || !sectionElement) return;

    const grayBorders = [mobileGrayBorder.current, desktopGrayBorder.current].filter(Boolean);
    const grayGated = [...grayBorders, mobileCenterLine.current, desktopCenterLine.current].filter(
      Boolean
    );

    const greenElems = [
      mobileGreenLineLeft.current,
      mobileGreenLineRight.current,
      mobileGreenLineInwardLeft.current,
      mobileGreenLineInwardRight.current,
      mobileGreenLineCenterVertical.current,
      desktopGreenLineLeft.current,
      desktopGreenLineRight.current,
      desktopGreenLineInwardLeft.current,
      desktopGreenLineInwardRight.current,
      desktopGreenLineCenterVertical.current,
      mobileCornerLeft.current,
      mobileCornerRight.current,
      desktopCornerLeft.current,
      desktopCornerRight.current,
    ].filter(Boolean);

    // Init states — slightly bigger so motion feels earlier
    gsap.set(bgElement, { clipPath: 'circle(12% at 50% 0%)' });
    gsap.set(grayGated, { opacity: 0 });
    if (gateEver.current) hideGreenForever(gsap);
    else gsap.set(greenElems, { opacity: 1, display: 'block' });

    // Sub timelines
    const vLines = animateVerticalBorders(gsap);
    const corners = animateCorners(gsap);
    const rails = animateBottomRails(gsap);
    const centerV = animateCenterVerticalLine(gsap);
    const grayLines = animateGrayCenterLines(gsap);

    const vDur = vLines ? vLines.duration() : 0;
    const cVDur = centerV ? centerV.duration() : 0;

    masterTimeline.current = gsap
      .timeline({ paused: true })
      .to(bgElement, { clipPath: 'circle(150% at 50% 50%)', duration: 6.4, ease: 'power2.out' }, 0)

      // delay the green vertical borders slightly
      .add(vLines, START_DELAY)
      .add('vNearEnd', Math.max(START_DELAY, vDur - 0.65 + START_DELAY))
      .add('vEnd', vDur + START_DELAY)

      // corners + rails still tied to vNearEnd
      .add(corners, 'vNearEnd')
      .add(rails, `vNearEnd+=${RAIL_OFFSET}`)
      .add('hRailsDone', '>')

      // delay the small bottom center green vertical a touch more
      .add(centerV, `hRailsDone-=${CENTER_V_LEAD}`)           // begin a touch earlier
      .add('centerVDone', `hRailsDone+=${cVDur - CENTER_V_LEAD}`) // maintain correct end label

      // gray takeover and hide green
      .add(grayLines, 'centerVDone+=0.02')
      .to(greenElems, { opacity: 0, duration: 0.7, ease: 'power2.inOut' }, '>');

    const tl = masterTimeline.current;
    const tlDuration = tl.duration();
    // Gate after the center vertical is done — ensures you SEE the green pass
    const centerVDoneTime = tl.labels?.centerVDone ?? tlDuration * 0.72;
    const gateProgress = centerVDoneTime / tlDuration;

    // Start even earlier on approach (lower number => earlier). Try 140 if you want it earlier still.
    scrollTriggerInstance.current = ScrollTrigger.create({
      animation: masterTimeline.current,
      trigger: sectionElement,
      start: 'top+=180 bottom', // was 300; earlier start (fires sooner)
      end: 'bottom 10%',
      scrub: 1.0,
      onRefreshInit: () => {
        if (gateEver.current) hideGreenForever(gsap);
      },
      onRefresh: (self) => {
        if (gateEver.current) hideGreenForever(gsap);
        self.update();
      },
      onUpdate: (self) => {
        const p = self.progress;
        if (p >= gateProgress) gateEver.current = true;

        if (gateEver.current) {
          gsap.set(grayGated, { opacity: 1 });
          hideGreenForever(gsap);
          setPhase(2);
        } else {
          gsap.set(grayGated, { opacity: 0 });
          setPhase(p < 0.05 ? 0 : 1);
          if (mobileGreenContainer.current) gsap.set(mobileGreenContainer.current, { opacity: 1 });
          if (desktopGreenContainer.current)
            gsap.set(desktopGreenContainer.current, { opacity: 1 });
        }
      },
      onEnter: () => {
        if (gateEver.current) {
          gsap.set(grayGated, { opacity: 1 });
          hideGreenForever(gsap);
          setPhase(2);
        } else {
          setPhase(1);
        }
      },
      onEnterBack: () => {
        if (gateEver.current) {
          gsap.set(grayGated, { opacity: 1 });
          hideGreenForever(gsap);
          setPhase(2);
        } else {
          setPhase(1);
        }
      },
      onLeave: () => {
        if (gateEver.current) gsap.set(grayGated, { opacity: 1 });
        else gsap.set(grayGated, { opacity: 0 });
        hideGreenForever(gsap);
        setPhase(gateEver.current ? 2 : 0);
      },
      onLeaveBack: () => {
        if (gateEver.current) {
          gsap.set(grayGated, { opacity: 1 });
          hideGreenForever(gsap);
          setPhase(2);
        } else {
          gsap.set(grayGated, { opacity: 0 });
          setPhase(0);
        }
      },
    });

    // Guard against manual refreshes/resize
    const onRefreshInit = () => {
      if (gateEver.current) hideGreenForever(gsap);
    };
    ScrollTrigger.addEventListener('refreshInit', onRefreshInit);

    return () => {
      if (scrollTriggerInstance.current) scrollTriggerInstance.current.kill();
      if (masterTimeline.current) masterTimeline.current.kill();
      ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced) {
      setPhase(2);
      if (bgRef.current) {
        const gsap = window.gsap;
        if (gsap) gsap.set(bgRef.current, { clipPath: 'circle(150% at 4% 4%)' });
      }
      const grayBorders = [mobileGrayBorder.current, desktopGrayBorder.current].filter(Boolean);
      const grayGated = [
        ...grayBorders,
        mobileCenterLine.current,
        desktopCenterLine.current,
      ].filter(Boolean);
      if (grayGated.length && window.gsap) window.gsap.set(grayGated, { opacity: 1 });
      hideGreenForever(window.gsap);
      gateEver.current = true;
    }
  }, [prefersReduced]);

  const runBump = (setter) => {
    setter(true);
    setTimeout(() => setter(false), 260);
  };
  const prevCard = () => {
    runBump(setBumpPrev);
    setDir('prev');
    setActiveIndex((p) => (p === 0 ? cards.length - 1 : p - 1));
  };
  const nextCard = () => {
    runBump(setBumpNext);
    setDir('next');
    setActiveIndex((p) => (p === cards.length - 1 ? 0 : p + 1));
  };

  return (
    <section
      ref={sectionRef}
      id="industry-section"
      className="w-full relative overflow-hidden"
      style={{ backgroundColor: phase >= 1 ? 'transparent' : '#ffffff' }}
    >
      <style>{`
        :root { --railSegH: 20%; --railThickness: 2px; }
        @keyframes enterFromRight { from { opacity: 0; transform: translateX(28px) scale(0.985); filter: blur(1px); } to { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); } }
        @keyframes enterFromLeft  { from { opacity: 0; transform: translateX(-28px) scale(0.985); filter: blur(1px); } to { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); } }
        .anim-enter-right { animation: enterFromRight 420ms cubic-bezier(.22,.61,.36,1); will-change: transform, opacity, filter; }
        .anim-enter-left  { animation: enterFromLeft  420ms cubic-bezier(.22,.61,.36,1);  will-change: transform, opacity, filter; }
        @keyframes btnBump { 0% { transform: scale(1); } 35% { transform: scale(0.92); } 70% { transform: scale(1.12); } 100% { transform: scale(1); } }
        .btn-shell { position: relative; display: inline-flex; align-items: center; justify-content: center; will-change: transform; transform-origin: 50% 50%; backface-visibility: hidden; }
        .btn-bump { animation: btnBump 280ms cubic-bezier(.2,.7,.3,1) both; }
        .industry-card-box { transition: transform 0.3s ease; }
        .industry-card-box:hover { transform: scale(1.05); }
        @media (min-width: 768px) and (max-width: 1023px) {
          .industry-card-box { max-width: 190px !important; transform-origin: center; }
          .industry-card-box:hover { transform: scale(1.03); }
          #industry-section .py-[38px] { padding-top: 24px; padding-bottom: 24px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .anim-enter-right, .anim-enter-left, .btn-bump, .btn-bump > img { animation-duration: 1ms !important; }
        }
      `}</style>

      <div
        ref={bgRef}
        className="absolute inset-0 w-full h-full z-0"
        style={{ backgroundColor: '#fbfbfb', clipPath: 'circle(0% at 4% 4%)' }}
      />

      <div ref={contentRef} className="w-full" style={{ opacity: 1, transform: 'none' }}>
        <div className="w-full max-w-[1102px] mx-auto px-6 sm:px-8 lg:px-8 relative z-10">
          <div className="py-[28px] md:py-[38px] lg:py-[50px]">
            <div
              className="relative"
              style={{ margin: '0.75rem 0', padding: '0', overflow: 'visible' }}
            >
              {/* MOBILE - Green Animation Container */}
              <div
                ref={mobileGreenContainer}
                aria-hidden
                className="pointer-events-none absolute block md:hidden"
                style={{
                  opacity: 0,
                  top: '5%',
                  bottom: '0%',
                  left: 'clamp(12px, 5vw, 1rem)',
                  right: 'clamp(12px, 5vw, 1rem)',
                  borderRadius: '36px',
                  maskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                  zIndex: 5,
                  overflow: 'hidden',
                }}
              >
                <div
                  ref={mobileGreenLineLeft}
                  className="absolute"
                  style={{
                    left: 'var(--railThickness)',
                    bottom: 0,
                    width: 'var(--railThickness)',
                    height: 'var(--railSegH)',
                    background: '#9ff382',
                    transformOrigin: 'top center',
                    opacity: 1,
                  }}
                />
                <div
                  ref={mobileGreenLineRight}
                  className="absolute"
                  style={{
                    right: 'var(--railThickness)',
                    bottom: 0,
                    width: 'var(--railThickness)',
                    height: 'var(--railSegH)',
                    background: '#9ff382',
                    transformOrigin: 'top center',
                    opacity: 1,
                  }}
                />
                <div
                  ref={mobileGreenLineInwardLeft}
                  className="absolute"
                  style={{
                    left: 'var(--railThickness)',
                    bottom: 0,
                    height: 'var(--railThickness)',
                    width: '0%',
                    background: '#9ff382',
                  }}
                />
                <div
                  ref={mobileGreenLineInwardRight}
                  className="absolute"
                  style={{
                    right: 'var(--railThickness)',
                    bottom: 0,
                    height: 'var(--railThickness)',
                    width: '0%',
                    background: '#9ff382',
                  }}
                />
                <div
                  ref={mobileCornerLeft}
                  className="absolute bottom-0 left-0"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderBottomLeftRadius: '36px',
                    border: '1px solid #9ff382',
                    borderTop: 'none',
                    borderRight: 'none',
                    opacity: 0,
                  }}
                />
                <div
                  ref={mobileCornerRight}
                  className="absolute bottom-0 right-0"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderBottomRightRadius: '36px',
                    border: '1px solid #9ff382',
                    borderTop: 'none',
                    borderLeft: 'none',
                    opacity: 0,
                  }}
                />
              </div>

              {/* Center vertical - MOBILE */}
              <div
                ref={mobileGreenLineCenterVertical}
                className="absolute block md:hidden"
                style={{
                  top: '100%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 'var(--railThickness)',
                  height: '0px',
                  background: '#9ff382',
                  transformOrigin: 'bottom center',
                  opacity: 1,
                  zIndex: 6,
                }}
              />

              {/* MOBILE - Gray Border */}
              <div
                ref={mobileGrayBorder}
                aria-hidden
                className="pointer-events-none absolute block md:hidden"
                style={{
                  opacity: 0,
                  top: '5%',
                  bottom: '0%',
                  left: 'clamp(12px, 5vw, 1rem)',
                  right: 'clamp(12px, 5vw, 1rem)',
                  border: '1px solid rgba(0,0,0,0.10)',
                  borderRadius: '36px',
                  maskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                  zIndex: 4,
                }}
              />

              {/* DESKTOP - Green Animation Container */}
              <div
                ref={desktopGreenContainer}
                aria-hidden
                className="pointer-events-none absolute hidden md:block"
                style={{
                  opacity: 1,
                  top: '5%',
                  bottom: '0%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 'min(calc(100% + 12%), calc(100vw - 8vw))',
                  borderRadius: '36px',
                  maskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                  zIndex: 5,
                  overflow: 'hidden',
                }}
              >
                <div
                  ref={desktopGreenLineLeft}
                  className="absolute"
                  style={{
                    left: 'var(--railThickness)',
                    bottom: 0,
                    width: 'var(--railThickness)',
                    height: 0,
                    background: '#9ff382',
                    transformOrigin: 'top center',
                    opacity: 1,
                  }}
                />
                <div
                  ref={desktopGreenLineRight}
                  className="absolute"
                  style={{
                    right: 'var(--railThickness)',
                    bottom: 0,
                    width: 'var(--railThickness)',
                    height: 0,
                    background: '#9ff382',
                    transformOrigin: 'top center',
                    opacity: 1,
                  }}
                />
                <div
                  ref={desktopGreenLineInwardLeft}
                  className="absolute"
                  style={{
                    left: 'var(--railThickness)',
                    bottom: 0,
                    height: 'var(--railThickness)',
                    width: '0%',
                    background: '#9ff382',
                  }}
                />
                <div
                  ref={desktopGreenLineInwardRight}
                  className="absolute"
                  style={{
                    right: 'var(--railThickness)',
                    bottom: 0,
                    height: 'var(--railThickness)',
                    width: '0%',
                    background: '#9ff382',
                  }}
                />
                <div
                  ref={desktopCornerLeft}
                  className="absolute bottom-0 left-0"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderBottomLeftRadius: '36px',
                    border: '2px solid #9ff382',
                    borderTop: 'none',
                    borderRight: 'none',
                    opacity: 0,
                  }}
                />
                <div
                  ref={desktopCornerRight}
                  className="absolute bottom-0 right-0"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderBottomRightRadius: '36px',
                    border: '2px solid #9ff382',
                    borderTop: 'none',
                    borderLeft: 'none',
                    opacity: 0,
                  }}
                />
              </div>

              {/* Center vertical - DESKTOP */}
              <div
                ref={desktopGreenLineCenterVertical}
                className="absolute hidden md:block"
                style={{
                  top: 'calc(100.2% - 3px)',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 'var(--railThickness)',
                  height: '0px',
                  background: '#9ff382',
                  transformOrigin: 'top center',
                  opacity: 1,
                  zIndex: 20,
                }}
              />

              {/* DESKTOP - Gray Border */}
              <div
                ref={desktopGrayBorder}
                aria-hidden
                className="pointer-events-none absolute hidden md:block"
                style={{
                  opacity: 0,
                  top: '5%',
                  bottom: '0%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 'min(calc(100% + 12%), calc(100vw - 8vw))',
                  border: '1px solid rgba(0,0,0,0.10)',
                  borderRadius: '36px',
                  maskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                  zIndex: 4,
                }}
              />

              {/* Gray center lines */}
              <div
                ref={mobileCenterLine}
                aria-hidden
                className="pointer-events-none absolute block md:hidden"
                style={{
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '1px',
                  backgroundColor: 'rgba(0,0,0,0.10)',
                  top: '100%',
                  bottom: '-12%',
                  opacity: 0,
                  transformOrigin: 'center top',
                  zIndex: 4,
                }}
              />
              <div
                ref={desktopCenterLine}
                aria-hidden
                className="pointer-events-none absolute hidden md:block"
                style={{
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '1px',
                  backgroundColor: 'rgba(0,0,0,0.10)',
                  top: '100%',
                  bottom: '-12%',
                  opacity: 0,
                  transformOrigin: 'center top',
                  zIndex: 4,
                }}
              />

              <div className="inline-flex items-center bg-global-4 rounded-[16px] px-[20px] py-[2px] mb-[20px]">
                <span className="text-[18px] font-dm-sans font-bold uppercase text-global-2 whitespace-nowrap">
                  Industry Expertise
                </span>
              </div>

              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-[24px] lg:gap-[40px] w-full mb-[20px]">
                <div className="flex flex-col items-start w-full lg:w-auto">
                  <h2 className="font-anton uppercase text-global-1 leading-none tracking-tight text-[50px] md:text-[65px] lg:text-[80px]">
                    Industries
                  </h2>
                  <h2 className="font-anton uppercase text-global-1 leading-none tracking-tight whitespace-nowrap text-[50px] md:text-[65px] lg:text-[80px]">
                    We&nbsp;Serve
                  </h2>
                </div>

                <div className="w-full lg:w-[46%] lg:self-end mr-0 lg:mr-8">
                  <p className="text-[14px] md:text-[15px] lg:text-[16px] font-dm-sans text-left text-global-4 mb-[18px] sm:ml-6">
                    We've driven innovation and solved complex challenges across a range of
                    industries.
                  </p>
                </div>
              </div>

              <div
                className="w-full flex items-center justify-end mt-[6px] pr-6 sm:pr-8 md:pr-10 lg:pr-12"
                style={{ gap: 'clamp(8px, 1.2vw, 20px)', overflow: 'visible' }}
              >
                <span
                  onClick={() => {
                    setDir('prev');
                    setActiveIndex((p) => (p === 0 ? cards.length - 1 : p - 1));
                    runBump(setBumpPrev);
                  }}
                  className={`btn-shell shrink-0 cursor-pointer hover:opacity-70 transition-opacity ${bumpPrev ? 'btn-bump' : ''} w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12`}
                >
                  <img
                    src={`${base}images/img_vector_gray_900.svg`}
                    alt="Previous"
                    className="w-full h-full"
                    draggable="false"
                  />
                </span>
                <span
                  onClick={() => {
                    setDir('next');
                    setActiveIndex((p) => (p === cards.length - 1 ? 0 : p + 1));
                    runBump(setBumpNext);
                  }}
                  className={`btn-shell shrink-0 cursor-pointer hover:opacity-70 transition-opacity ${bumpNext ? 'btn-bump' : ''} w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12`}
                >
                  <img
                    src={`${base}images/img_vector.svg`}
                    alt="Next"
                    className="w-full h-full"
                    draggable="false"
                  />
                </span>
              </div>

              <div className="block md:hidden mt-3">
                <div
                  key={`${activeIndex}-${dir}`}
                  className={dir === 'next' ? 'anim-enter-right' : 'anim-enter-left'}
                >
                  <Card card={cards[activeIndex]} />
                </div>
              </div>

              <div className="hidden md:flex md:flex-row md:flex-nowrap items-start gap-4 md:gap-5 lg:gap-[60px] mt-5">
                {cards.map((card, i) => (
                  <div key={i} className="w-full md:w-1/3">
                    <Card card={card} />
                  </div>
                ))}
              </div>

              <div className="w-full flex justify-center">
                <p
                  className="italic text-global-4 text-center mt-4 md:mt-6 lg:mt-10 px-6 sm:px-4 md:px-6 max-w-[520px] md:max-w-[580px] lg:max-w-[780px]"
                  style={{ fontSize: 'clamp(12px, 1.4vw, 18px)', lineHeight: 1.4 }}
                >
                  Our diverse industry expertise means we ramp up fast on your challenges and
                  deliver solutions that fit your world.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Card
function Card({ card, isTablet = false }) {
  const cardSize = isTablet ? 'clamp(180px, 28vw, 220px)' : 'clamp(200px, 32vw, 300px)';
  const titleSize = isTablet ? 'clamp(16px, 2vw, 20px)' : 'clamp(18px, 2.2vw, 24px)';
  const badgeSize = isTablet ? 'clamp(65px, 24%, 90px)' : 'clamp(80px, 28%, 120px)';

  return (
    <div className="flex flex-col items-center w-full" data-industry-card>
      <div
        className="relative aspect-square mb-3 md:mb-4 rounded-[32px] md:rounded-[36px] lg:rounded-[40px] overflow-visible"
        style={{ width: '100%', maxWidth: cardSize }}
      >
        <img
          src={card.img}
          alt={typeof card.title === 'string' ? card.title : 'Card Image'}
          className="absolute inset-0 w-full h-full object-cover rounded-[32px] md:rounded-[36px] lg:rounded-[40px] filter grayscale hover:grayscale-0 transition duration-500"
          loading="lazy"
          decoding="async"
          style={{ zIndex: 0 }}
        />
        <div
          className="absolute inset-0 pointer-events-none rounded-[32px] md:rounded-[36px] lg:rounded-[40px]"
          style={{
            zIndex: 1,
            background:
              'linear-gradient(to top, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.25) 30%, transparent 70%)',
          }}
        />
        <img
          src={card.number_img}
          alt="Number badge"
          className="absolute h-auto pointer-events-none select-none"
          style={{
            zIndex: 2,
            width: badgeSize,
            height: 'auto',
            right: `clamp(-12px, ${card.badgeRight}, -36px)`,
            bottom: `clamp(-8px, ${card.badgeBottom}, -28px)`,
            transform: `scale(${card.badgeScale * (isTablet ? 0.85 : 1)})`,
            transformOrigin: '100% 100%',
          }}
          loading="lazy"
          decoding="async"
        />
      </div>
      <h3
        className="font-anton uppercase text-global-1 text-center px-1 md:px-2"
        style={{
          fontSize: titleSize,
          minHeight: isTablet ? 'clamp(2.2rem, 3.2vw, 2.8rem)' : 'clamp(2.8rem, 4vw, 3.75rem)',
        }}
      >
        {card.title}
      </h3>
    </div>
  );
}
