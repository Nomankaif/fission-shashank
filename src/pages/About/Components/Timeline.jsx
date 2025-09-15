// src/pages/About/Components/Timeline.jsx
import React, { useEffect, useMemo, useRef, useState, useLayoutEffect } from 'react';
import { Banner } from '@/components/common/Banner';
import OurMission from '@/components/common/OurMission';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export default function AboutTimeline() {
  const underlineImage = `${import.meta.env.BASE_URL}images/img_vector_4.svg`;

  const milestones = useMemo(
    () => [
      { year: '2010', text: 'Began delivering IT services from Hyderabad', text1: 'with U.S. clients.' },
      { year: '2018-2021', text: 'Launched Neodrafts and PixelRevs' },
      { year: '2020-2023', text: 'Deployed 9 SaaS platforms.' },
      { year: '2025', text: 'Global tech hub, 80+ experts, offices', text1:' in Hyderabad & Las Vegas.' },
    ],
    []
  );

  const [animationKey, setAnimationKey] = useState(0);

  const pinContainerRef = useRef(null);
  const progressBarRef = useRef(null);
  const dotRefs = useRef([]);
  const itemRefs = useRef([]);
  const headerBorderRef = useRef(null);
  const pulseRingRefs = useRef([]);
  const rippleRingRefs = useRef([]);
  const svgRef = useRef(null);
  const vLeftRef = useRef(null);
  const vRightRef = useRef(null);
  const bLeftRef = useRef(null);
  const bRightRef = useRef(null);

  const RADIUS = 20;
  const GREEN = '#A1F480';
  const BW = 2;
  const STROKE = 2;

  function doFullLayoutRefresh() {
    layoutOverlay();
    setTimeout(() => ScrollTrigger.refresh(), 60);
  }

  // Keep your device/visibility listeners as-is; they only bump a key
  useEffect(() => {
    const handleDeviceChange = () => setAnimationKey((prev) => prev + 1);
    window.addEventListener('resize', handleDeviceChange);
    window.addEventListener('orientationchange', handleDeviceChange);
    document.addEventListener('visibilitychange', handleDeviceChange);

    return () => {
      window.removeEventListener('resize', handleDeviceChange);
      window.removeEventListener('orientationchange', handleDeviceChange);
      document.removeEventListener('visibilitychange', handleDeviceChange);
    };
  }, []);

  useLayoutEffect(() => {
    let killed = false;
    let ctx;

    // Wait for fonts + a paint so measurements are stable; no visual changes
    const waitForLayout = async () => {
      try {
        if (document?.fonts?.ready) await document.fonts.ready;
      } catch {}
      await new Promise((r) => requestAnimationFrame(r));
    };

    const init = async () => {
      await waitForLayout();
      if (killed) return;

      ScrollTrigger.addEventListener('refreshInit', layoutOverlay);

      ctx = gsap.context(() => {
        const steps = Math.max(milestones.length - 1, 1);
        const endDistance = Math.max(2000, steps * 700);

        const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

        // Draw verticals first
        tl.fromTo(
          [vLeftRef.current, vRightRef.current],
          { strokeDashoffset: (i, target) => target.getTotalLength() },
          { strokeDashoffset: 0, duration: 1, ease: 'power2.out', immediateRender: false },
          0
        );
        // Then bottoms
        tl.fromTo(
          [bLeftRef.current, bRightRef.current],
          { strokeDashoffset: (i, target) => target.getTotalLength() },
          { strokeDashoffset: 0, duration: 1, ease: 'power2.out', immediateRender: false },
          0.7
        );

        const timelineStart = 1.8;
        const timelineDuration = 0.8 * steps;

        tl.to(
          progressBarRef.current,
          { height: '100%', duration: timelineDuration, ease: 'none', immediateRender: false },
          timelineStart
        );

        milestones.forEach((_, i) => {
          const at = timelineStart + i * 0.7;
          const dot = dotRefs.current[i];
          const item = itemRefs.current[i];
          const pulseRing = pulseRingRefs.current[i];
          const rippleRing = rippleRingRefs.current[i];

          tl.to(
            dot,
            {
              scale: 1.75,
              backgroundColor: GREEN,
              duration: 0.16,
              ease: 'power1.out',
              immediateRender: false,
            },
            at + 0.1
          );
          tl.to(
            dot,
            { scale: 1, duration: 0.22, ease: 'power1.out', immediateRender: false },
            at + 0.26
          );

          tl.fromTo(
            pulseRing,
            { scale: 1, opacity: 1, borderWidth: 0.5 },
            {
              scale: 2,
              opacity: 0,
              borderWidth: 0,
              duration: 2,
              ease: 'power2.out',
              immediateRender: false,
            },
            at + 0.26
          );

          tl.to(
            item,
            {
              autoAlpha: 1,
              y: 0,
              filter: 'blur(0px)',
              duration: 0.45,
              ease: 'power2.out',
              immediateRender: false,
            },
            at + 0.15
          );

          tl.call(
            () => {
              gsap.to(dot, {
                scale: 1.2,
                repeat: -1,
                yoyo: true,
                duration: 1.2,
                ease: 'power1.inOut',
              });
              gsap.fromTo(
                rippleRing,
                { scale: 1, opacity: 0.6 },
                {
                  scale: 3,
                  opacity: 0,
                  duration: 2.5,
                  repeat: -1,
                  ease: 'power2.out',
                }
              );
            },
            null,
            at + 0.3
          );
        });

        ScrollTrigger.create({
          trigger: pinContainerRef.current,
          pin: true,
          pinSpacing: true,
          start: 'top top',
          end: `+=${endDistance}`,
          scrub: true,
          animation: tl,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          fastScrollEnd: true,
          onUpdate: (self) => {
            const el = headerBorderRef.current;
            if (el) {
              el.style.setProperty('--disappear-pos', `${Math.round(self.progress * 100)}%`);
              const alpha = 0.18 * (1 - self.progress);
              el.style.setProperty('--shadow-color', `rgba(161,244,128,${alpha.toFixed(3)})`);
              el.style.setProperty('--border-radius-val', `${RADIUS}px`);
            }
          },
        });

        // Initial states exactly as you had them
        gsap.set(itemRefs.current, { autoAlpha: 0.12, y: 32, filter: 'blur(1px)' });
        gsap.set(progressBarRef.current, { height: 0 });

        layoutOverlay();
        requestAnimationFrame(() => ScrollTrigger.refresh());
      }, pinContainerRef);
    };

    init();

    return () => {
      killed = true;
      ScrollTrigger.removeEventListener('refreshInit', layoutOverlay);
      ctx?.revert?.();
    };
  }, [animationKey, milestones.length]);

  function layoutOverlay() {
    const card = headerBorderRef.current;
    const svg = svgRef.current;
    const vL = vLeftRef.current,
      vR = vRightRef.current,
      bL = bLeftRef.current,
      bR = bRightRef.current;
    const spine = progressBarRef.current;
    if (!card || !svg || !vL || !vR || !bL || !bR || !spine) return;

    const cardRect = card.getBoundingClientRect();
    const spineRect = spine.getBoundingClientRect();

    const W = Math.round(cardRect.width);
    const H = Math.round(cardRect.height);

    const isMobile = window.innerWidth < 640;
    const dynamicOffset = isMobile ? 0 : Math.max(20, Math.min(60, Math.round(W * 0.07)));

    card.style.setProperty('--border-offset', `${dynamicOffset}px`);

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.width = `${W}px`;
    svg.style.height = `${H}px`;

    const xLeft = dynamicOffset + BW / 2;
    const xRight = W - dynamicOffset - BW / 2;
    const yTop = BW / 2;
    const yBase = H - BW / 2;

    const joinXViewport = spineRect.left + spineRect.width / 2;
    const joinX = Math.max(
      RADIUS + BW / 2,
      Math.min(W - RADIUS - BW / 2, joinXViewport - cardRect.left)
    );

    const vBottomY = yBase - RADIUS;
    const vMidY = Math.round((yTop + vBottomY) / 2) + 0.5;

    vL.setAttribute('d', `M ${xLeft}  ${vMidY} L ${xLeft}  ${vBottomY}`);
    vR.setAttribute('d', `M ${xRight} ${vMidY} L ${xRight} ${vBottomY}`);

    const dBL = [
      `M ${xLeft} ${vBottomY}`,
      `A ${RADIUS} ${RADIUS} 0 0 0 ${xLeft + RADIUS} ${yBase}`,
      `H ${joinX.toFixed(1)}`,
    ].join(' ');
    bL.setAttribute('d', dBL);

    const dBR = [
      `M ${xRight} ${vBottomY}`,
      `A ${RADIUS} ${RADIUS} 0 0 1 ${xRight - RADIUS} ${yBase}`,
      `H ${joinX.toFixed(1)}`,
    ].join(' ');
    bR.setAttribute('d', dBR);

    [vL, vR, bL, bR].forEach((p) => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = `${L}`;
      p.style.strokeDashoffset = `${L}`;
      p.style.fill = 'none';
      p.style.vectorEffect = 'non-scaling-stroke';
      p.style.shapeRendering = 'geometricPrecision';
      p.style.stroke = GREEN;
      p.style.strokeWidth = STROKE;
      p.removeAttribute('filter');
      p.style.opacity = '1';
    });
  }

  const SIDE_LEG = 50;
  const SPINE_PULLUP = SIDE_LEG - 1;

  return (
    <>
      {/* Mobile AND Tablet specific spacing */}
        <style>
          {`
            /* Mobile view styling (up to 767px) - UPDATED */
            @media screen and (width: 414px) and (height: 896px),screen and (device-width: 414px) and (device-height: 896px),
            screen and (width: 390px) and (height: 844px),screen and (device-width: 390px) and (device-height: 844px),
            screen and (width: 430px) and (height: 932px),screen and (device-width: 430px) and (device-height: 932px),
            screen and (width: 412px) and (height: 915px),screen and (device-width: 412px) and (device-height: 915px),
            screen and (width: 344px) and (height: 882px),screen and (device-width: 344px) and (device-height: 882px),
            screen and (width: 412px) and (height: 914px),screen and (device-width: 412px) and (device-height: 914px)
            
            {
              .timeline-mobile-extended {
                min-height: 95vh !important;
                padding-top: 1.5rem !important;
                padding-bottom: 2.5rem !important;
              }
              
              .timeline-mobile-content {
                margin-top: 1rem !important;
                margin-bottom: 1rem !important;
              }
              
              .timeline-mobile-items {
                gap: 0.75rem !important;              /* Reduced from 1.25rem - less gap between items */
                padding: 0.5rem 0 !important;         /* Reduced padding */
              }
              
              .timeline-mobile-item {
                margin: 0.5rem 0 !important;          /* Reduced from 0.75rem - tighter item spacing */
                padding: 0.25rem 0 !important;        /* Reduced from 0.5rem */
              }
              
              .timeline-mobile-text {
                padding: 0.1rem 2rem !important;      /* Increased horizontal padding from 1rem to 2rem - more space from balls */
                margin: 0.25rem 0 !important;         /* Reduced from 0.5rem - tighter text margins */
              }
              
              .timeline-mobile-year {
                margin: 0.5rem 0 !important;          /* Reduced from 0.75rem */
                padding: 0.25rem 0 !important;        /* Reduced from 0.5rem */
              }
              
              .timeline-mobile-progress-container {
                height: calc(100% + 2.5rem) !important;
                top: -1.25rem !important;
              }
              
              /* Additional mobile-specific spacing for text containers */
              .timeline-mobile-text.w-\\[47\\%\\].pr-4 {
                padding-right: 2.5rem !important;     /* More space from center ball */
              }
              
              .timeline-mobile-text.w-\\[47\\%\\].pl-4 {
                padding-left: 2.5rem !important;      /* More space from center ball */
              }
            }

          /* Tablet view styling (768px - 1024px) */
          @media screen and (min-width: 768px) and (max-width: 1024px) {
            .timeline-tablet-extended {
              min-height: 100vh !important;
              padding-top: 2rem !important;
              padding-bottom: 3rem !important;
            }
            
            .timeline-tablet-content {
              margin-top: 1rem !important;
              margin-bottom: 1rem !important;
            }
            
            .timeline-tablet-items {
              gap: 1.5rem !important;
              padding: 0.5rem 0 !important;
            }
            
            .timeline-tablet-item {
              margin: 1rem 0 !important;
              padding: 0.75rem 0 !important;
            }
            
            .timeline-tablet-text {
              padding: 0.25rem 1.5rem !important;
              margin: 0.5rem 0 !important;
            }
            
            .timeline-tablet-year {
              margin: 1rem 0 !important;
              padding: 0.75rem 0 !important;
            }
            
            .timeline-tablet-progress-container {
              height: calc(100% + 3rem) !important;
              top: -1.5rem !important;
            }
          }
        `}
      </style>

      <section
        ref={pinContainerRef}
        className="timeline-mobile-extended timeline-tablet-extended bg-[#1D1D1D] flex flex-col items-center justify-start px-8 pt-8 pb-7"
      >
        <div className="timeline-mobile-content timeline-tablet-content relative w-full max-w-[1100px] mx-auto z-20">
          <div
            ref={headerBorderRef}
            className={[
              'relative mx-auto w-full px-4 sm:px-10 pt-6 sm:pt-8 pb-6',
              'bg-[#1D1D1D]',
              'after:content-[""] after:absolute after:inset-y-0 after:left-0 after:right-0 sm:after:[left:var(--border-offset)] sm:after:[right:var(--border-offset)] after:z-0 after:pointer-events-none',
              'after:border after:border-transparent',
              'after:[border-radius:var(--border-radius-val,20px)]',
              'after:[background:linear-gradient(#1D1D1D,#1D1D1D)_padding-box,linear-gradient(rgba(235,235,235,0.24),rgba(235,235,235,0.24))_border-box]',
              'after:[mask-image:linear-gradient(to_bottom,transparent_0%,transparent_48%,black_52%,black_100%)]',
              'after:[-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,transparent_48%,black_52%,black_100%)]',
              'before:content-[""] before:absolute before:inset-y-0 before:left-0 before:right-0 sm:before:[left:var(--border-offset)] sm:before:[right:var(--border-offset)] before:z-0 before:pointer-events-none',
              'before:border-[2px] before:border-transparent',
              'before:[border-radius:var(--border-radius-val,20px)]',
              'before:[background:linear-gradient(#1D1D1D,#1D1D1D)_padding-box,transparent_border-box]',
              'before:[box-shadow:0_0_24px_var(--shadow-color,rgba(161,244,128,0.18))]',
              'before:[mask-image:linear-gradient(to_bottom,black_var(--disappear-pos,0%),transparent_var(--disappear-pos,0%))]',
              'before:[-webkit-mask-image:linear-gradient(to_bottom,black_var(--disappear-pos,0%),transparent_var(--disappear-pos,0%))]',
            ].join(' ')}
          >
            <div className="relative z-30 tablet-fix">
              <h1 className="headline text-[#EBEBEB] font-anton text-[50px] sm:text-[50px] lg:text-[60px] font-bold tracking-normal pr-2 text-center sm:pr-60 leading-tight">
                {/* Mobile Heading */}
                <span className="sm:hidden relative inline-block align-baseline">
                  OUR&nbsp;JOURNEY
                  <img
                    src={underlineImage}
                    alt=""
                    aria-hidden="true"
                    className="absolute left-0 pointer-events-none select-none"
                    style={{
                      bottom: '-0.3em',
                      width: '100%',
                      height: 'auto',
                      transform: 'translateZ(0)',
                    }}
                  />
                </span>

                {/* Desktop Heading */}
                <span className="hidden sm:inline">
                  OUR&nbsp;
                  <span className="relative inline-block align-baseline">
                    JOURNEY
                    <img
                      src={underlineImage}
                      alt=""
                      aria-hidden="true"
                      className="absolute left-0 pointer-events-none select-none"
                      style={{
                        bottom: '0',
                        width: 'clamp(96%, calc(100% + 2vw), 120%)',
                        height: 'auto',
                        transform: 'translateZ(0)',
                      }}
                    />
                  </span>
                </span>
              </h1>
              <p className="subline text-[#EBEBEB] font-anton text-[30px] sm:text-[30px] lg:text-[40px] mt-2 tracking-normal pt-[1rem] lg:mb-4 w-fit ml-auto text-right leading-[1] pb-6 lg:ml-[-0rem] sm:ml-[-7rem] sm:text-right sm:pl-[28rem]">
                <span className="block sm:inline">& GROWTH </span>
                <span className="block sm:inline">TIMELINE</span>
              </p>
            </div>
            <svg
              ref={svgRef}
              className="pointer-events-none absolute inset-0"
              style={{ display: 'block', width: '100%', height: '100%' }}
            >
              <path ref={vLeftRef} />
              <path ref={vRightRef} />
              <path ref={bLeftRef} />
              <path ref={bRightRef} />
            </svg>
          </div>
        </div>
        <div className="timeline-mobile-progress-container timeline-tablet-progress-container relative font-anton w-full max-w-6xl flex-grow mt-8 flex flex-col z-10">
          <div
            className="absolute left-1/2 -translate-x-1/2 w-px bg-[#414141] z-0"
            style={{ top: -SPINE_PULLUP, height: `calc(100% + ${SPINE_PULLUP}px)` }}
          />
          <div
            ref={progressBarRef}
            className="absolute left-1/2 -translate-x-1/2 w-[2px] bg-[#A1F480] z-0 "
            style={{ top: -SPINE_PULLUP - 8, height: `calc(100% + ${SPINE_PULLUP + 8}px)` }}
          />
          <div className="timeline-mobile-items timeline-tablet-items flex flex-col justify-between h-full gap-10">
            {milestones.map((item, index) => (
              <div
                key={index}
                ref={(el) => {
                  if (el && !itemRefs.current.includes(el)) itemRefs.current.push(el);
                }}
                className="timeline-mobile-item timeline-tablet-item relative flex items-center justify-between w-full"
              >
                {index % 2 === 0 ? (
                  <div className="timeline-mobile-text timeline-mobile-year timeline-tablet-text timeline-tablet-year w-[47%] pr-4 text-right">
                    <h2 className="whitespace-nowrap pb-3 sm:pb-3 lg:pb-3 pt-2 sm:pt-2 lg:pt-2 text-white text-[22px] sm:text-[30px] lg:text-[42px] mb-2">
                      {item.year}
                    </h2>
                  </div>
                ) : (
                  <div className="timeline-mobile-text timeline-tablet-text w-[47%] pr-4 font-dm-sans text-right">
                    <p className="text-[#6D7769] text-[12px] sm:text-[16px] lg:text-[20px] sm:text-right leading-relaxed">
                      {item.text}<br/>
                      {item.text1}
                    </p>
                  </div>
                )}
                <div
                  ref={(el) => {
                    if (el && !dotRefs.current.includes(el)) dotRefs.current.push(el);
                  }}
                  className="absolute left-1/2 transform -translate-x-1/2 z-20 w-5 h-5 rounded-full bg-[#D9D9D9]"
                />
                <div
                  ref={(el) => {
                    if (el && !pulseRingRefs.current.includes(el)) pulseRingRefs.current.push(el);
                  }}
                  className="absolute left-1/2 transform -translate-x-1/2 z-10 w-5 h-5 rounded-full border border-[#A1F480]"
                />
                <div
                  ref={(el) => {
                    if (el && !rippleRingRefs.current.includes(el)) rippleRingRefs.current.push(el);
                  }}
                  className="absolute left-1/2 transform -translate-x-1/2 z-0 w-5 h-5 rounded-full border border-[#A1F480] opacity-0"
                />
                {index % 2 === 0 ? (
                  <div className="timeline-mobile-text timeline-tablet-text w-[47%] pl-4 font-dm-sans">
                    <p className="text-[#6D7769] text-[12px] sm:text-[16px] lg:text-[20px] leading-relaxed">
                      {item.text}<br/>
                      {item.text1}
                    </p>
                  </div>
                ) : (
                  <div className="timeline-mobile-text timeline-mobile-year timeline-tablet-text timeline-tablet-year w-[47%] pl-4">
                    <h2 className="whitespace-nowrap pb-3 sm:pb-3 lg:pb-3 pt-2 sm:pt-2 lg:pt-2 text-white text-[22px] sm:text-[30px] lg:text-[42px] font mb-2">
                      {item.year}
                    </h2>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      <OurMission />
      <Banner />
    </>
  );
}
