// src/components/common/HeroSection.jsx
import { useEffect, useLayoutEffect, useRef, useCallback, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Button from '../ui/Button';
import HeroGridCanvas from '../common/HeroGridCanvas';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection({
  size = 'full',
  offset = 24,
  subtitle,
  title,
  underlineImage,
  description,
  buttonText,
  buttonLink,
  leftImage,
  rightImage,
  taglineText,
  taglineHighlight,
  inlineUnderlineTarget,
  heroMinH,
  heroMinHMobile,
  heroMinHDesktop,
}) {
  const heroRef = useRef(null);
  const contentRef = useRef(null);
  const subtitleRef = useRef(null);
  const titleRef = useRef(null);
  const descriptionRef = useRef(null);
  const taglineRef = useRef(null);

  const { pathname } = useLocation();
  const isHome = pathname === '/' || pathname.startsWith('/home');
  const WINDOWED_HOME_BIAS = 42;
  const WINDOWED_OTHER_BIAS = -32;

  // Show underline only when we reveal paragraph/button
  const [showUnderline, setShowUnderline] = useState(false);

  /* inline underline parsing */
  const { hasInline, preTitle, inlinePhrase, postTitle } = useMemo(() => {
    if (!inlineUnderlineTarget || typeof title !== 'string') {
      return { hasInline: false, preTitle: title, inlinePhrase: '', postTitle: '' };
    }
    const idx = title.lastIndexOf(inlineUnderlineTarget);
    if (idx === -1) {
      return { hasInline: false, preTitle: title, inlinePhrase: '', postTitle: '' };
    }
    return {
      hasInline: true,
      preTitle: title.slice(0, idx),
      inlinePhrase: inlineUnderlineTarget,
      postTitle: title.slice(idx + inlineUnderlineTarget.length),
    };
  }, [title, inlineUnderlineTarget]);

  const isAboutTitle = useMemo(
    () => typeof title === 'string' && /built on 15 years of grit/i.test(title),
    [title]
  );

  const inlineWordDisplay = useMemo(() => {
    if (!inlineUnderlineTarget) return '';
    return inlineUnderlineTarget.slice(0, 1).toUpperCase() + inlineUnderlineTarget.slice(1);
  }, [inlineUnderlineTarget]);

  /* ----------------------------- CUSTOM HEIGHT VARS ----------------------------- */
  const toCssLen = (v) => {
    if (v == null) return undefined;
    return typeof v === 'number' ? `${v}px` : String(v);
  };
  const useCustomH = !!(heroMinH || heroMinHMobile || heroMinHDesktop);
  const sectionStyleVars = {
    '--hero-min-h': toCssLen(heroMinH),
    '--hero-min-h-sm': toCssLen(heroMinHMobile),
    '--hero-min-h-lg': toCssLen(heroMinHDesktop),
  };

  /* ----------------------------- WINDOW FIT ----------------------------- */
  const heroRefSetVH = useCallback(() => {
    const root = heroRef.current;
    if (!root) return;
    const viewportH =
      (window.visualViewport && Math.round(window.visualViewport.height)) || window.innerHeight;
    root.style.setProperty('--vh', `${viewportH}px`);
  }, []);

  // typewriter control
  const [startTyping, setStartTyping] = useState(false);
  const typewriterTriggered = useRef(false);

  /* ----------------------------- GSAP ----------------------------- */
  useLayoutEffect(() => {
    const hero = heroRef.current;
    const subtitle = subtitleRef.current;
    const titleEl = titleRef.current;
    const descriptionEl = descriptionRef.current;

    if (!hero || !subtitle || !titleEl) return;

    let revealed = false;

    const ctx = gsap.context(() => {
      // Initial states
      gsap.set(subtitle, { xPercent: -100, opacity: 0 });
      gsap.set(titleEl, { xPercent: 100, opacity: 0 });
      if (descriptionEl) gsap.set(descriptionEl, { opacity: 0 });

      const headingsTl = gsap.timeline({ paused: true });
      headingsTl
        .to(subtitle, { xPercent: 0, opacity: 1, ease: 'power2.inOut', duration: 0.5 })
        .to(titleEl, { xPercent: 0, opacity: 1, ease: 'power2.inOut', duration: 0.5 }, '<');

      const revealNow = () => {
        if (revealed) return;
        revealed = true;
        if (descriptionEl)
          gsap.to(descriptionEl, { opacity: 1, duration: 0.2, ease: 'power1.out' });
        setShowUnderline(true); // mount the SVG now so its own animation starts now
        if (!typewriterTriggered.current) {
          setStartTyping(true);
          typewriterTriggered.current = true;
        }
      };

      let maxProgress = 0;
      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: '+=250',
        pin: true,
        onUpdate: (self) => {
          if (self.progress > maxProgress) {
            maxProgress = self.progress;
            gsap.to(headingsTl, { progress: maxProgress, duration: 0.2, ease: 'power1.out' });
            if (maxProgress >= 0.95) revealNow();
          }
        },
        onLeave: revealNow,
        onEnterBack: revealNow,
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  /* ----------------------------- TYPEWRITER ----------------------------- */
  const allSegments = useMemo(
    () => [
      { text: 'Delivering excellence in ', className: 'font-light' },
      { text: 'IT services', className: 'font-extrabold' },
      { type: 'break' },
      { text: '\u00A0for\u00A0', className: 'font-light' },
      { text: '15+ years', className: 'font-extrabold text-[#A1F480]' },
    ],
    []
  );

  const fullTagline = useMemo(
    () =>
      allSegments
        .filter((s) => s.text)
        .map((s) => s.text)
        .join(''),
    [allSegments]
  );
  const TOTAL = fullTagline.length;
  const [count, setCount] = useState(0);

  const getSpeed = useCallback(() => {
    const w = (window.visualViewport && window.visualViewport.width) || window.innerWidth || 1024;
    if (w < 480) return 85;
    if (w < 768) return 75;
    if (w < 1024) return 65;
    if (w < 1440) return 55;
    return 45;
  }, []);

  useEffect(() => {
    if (!startTyping || count >= TOTAL) return;
    const typingSpeed = getSpeed();
    const id = setTimeout(() => setCount((c) => c + 1), typingSpeed);
    return () => clearTimeout(id);
  }, [count, TOTAL, getSpeed, startTyping]);

  const renderTypedTagline = (limit) => {
    let remaining = Math.max(0, Math.min(limit, TOTAL));
    const out = [];
    let charsProcessed = 0;

    for (let i = 0; i < allSegments.length; i += 1) {
      const segment = allSegments[i];

      if (segment.type === 'break') {
        if (limit > charsProcessed) {
          out.push(<span key={`seg-${i}-break`} className="basis-full w-full md:hidden" />);
        }
        continue;
      }

      const { text, className } = segment;
      if (!text) continue;

      const textLength = text.length;
      if (remaining > 0) {
        const sliceEnd = Math.min(remaining, textLength);
        out.push(
          <span key={`seg-${i}`} className={className}>
            {text.slice(0, sliceEnd)}
          </span>
        );
        remaining -= sliceEnd;
      }
      charsProcessed += textLength;
    }
    return out;
  };

  /* ----------------------------- EXACT VERTICAL CENTER ----------------------------- */
  const isFullscreenLike = () => {
    const docFS = !!document.fullscreenElement;
    const mediaFS = window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches;
    const vpH =
      (window.visualViewport && Math.round(window.visualViewport.height)) || window.innerHeight;
    const scrH = window.screen?.height || 0;
    const closeToScreen = scrH ? Math.abs(vpH - scrH) <= 2 : false;
    return docFS || mediaFS || closeToScreen;
  };

  const recenter = useCallback(() => {
    const section = heroRef.current;
    const content = contentRef.current;
    if (!section || !content) return;

    content.style.setProperty('--hero-offset', '0px');

    requestAnimationFrame(() => {
      const sectionRect = section.getBoundingClientRect();
      const sectionH = sectionRect.height || 0;

      const headerH =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;

      const fullscreen = isFullscreenLike();
      const basisH = fullscreen ? sectionH : Math.max(0, sectionH - headerH);

      const baseRect = content.getBoundingClientRect();
      let top = baseRect.top;
      let bottom = baseRect.bottom;
      content.querySelectorAll('*').forEach((node) => {
        const r = node.getBoundingClientRect?.();
        if (r && Number.isFinite(r.top) && Number.isFinite(r.bottom)) {
          top = Math.min(top, r.top);
          bottom = Math.max(bottom, r.bottom);
        }
      });

      const contentH = Math.max(0, bottom - top);
      let offsetPx = Math.floor((basisH - contentH) / 2);

      if (!fullscreen) {
        offsetPx += isHome ? WINDOWED_HOME_BIAS : WINDOWED_OTHER_BIAS;
      }

      content.style.setProperty('--hero-offset', `${offsetPx}px`);
    });
  }, [isHome]);

  useEffect(() => {
    heroRefSetVH();
    const onResize = () => heroRefSetVH();
    const onScroll = () => heroRefSetVH();
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onResize);
      window.visualViewport.addEventListener('scroll', onResize);
    }
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', onResize);
        window.visualViewport.removeEventListener('scroll', onResize);
      }
    };
  }, [heroRefSetVH]);

  useEffect(() => {
    recenter();

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => recenter()).catch(() => { });
    }

    const onR = () => requestAnimationFrame(() => recenter());
    const ro = new ResizeObserver(onR);
    if (heroRef.current) ro.observe(heroRef.current);
    if (contentRef.current) ro.observe(contentRef.current);
    let ticking = false;
    const throttledRecenter = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          onR();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('resize', throttledRecenter);
    window.addEventListener('load', throttledRecenter);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', throttledRecenter);
    document.addEventListener('fullscreenchange', throttledRecenter);
    window.addEventListener('orientationchange', throttledRecenter);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', throttledRecenter);
      window.removeEventListener('load', throttledRecenter);
      if (window.visualViewport)
        window.visualViewport.removeEventListener('resize', throttledRecenter);
      document.removeEventListener('fullscreenchange', throttledRecenter);
      window.removeEventListener('orientationchange', throttledRecenter);
    };
  }, [recenter]);

  const handleUnderlineLoad = () => recenter();

  return (
    <>
      <section
        ref={heroRef}
        className={`w-full  bg-[#1D1D1D]   overflow-hidden hero-fit hero-grid-skin ${size === 'full' ? 'size-full' : 'size-sub'
          } overlap-header ${useCustomH ? 'use-custom-h' : ''}`}
        style={useCustomH ? sectionStyleVars : undefined}
      >
        <HeroGridCanvas attachRef={heroRef} />

        <div className="w-full h-full ">
          <div
            ref={contentRef}
            className="w-full h-full max-w=[1102px] max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 relative z-10 flex flex-col md:pt-[25%] lg:pt-[5%] justify-center hero-content"
            style={{ '--hero-offset': typeof offset === 'number' ? `${offset}px` : offset }}
          >
            <p
              ref={subtitleRef}
              className="hero-no-fouc text-[20px] sm:text-[25px] md:text-[30px] font-dm-sans text-global-5 mb-[17px] md:mb-[20px]"
            >
              {subtitle}
            </p>

            <h1
              ref={titleRef}
              className="hero-no-fouc font-anton uppercase text-global-8 text-[40px] sm:text-[75px] md:text-[90px] leading-[55px] sm:leading-[83px] md:leading-[110px] max-w-[1102px] relative"
            >
              <span className="relative inline-block">
                {!hasInline ? (
                  <>
                    {title}
                    {underlineImage && showUnderline && (
                      <img
                        src={underlineImage}
                        alt=""
                        aria-hidden="true"
                        className="scribble scribble-on"
                        onLoad={handleUnderlineLoad}
                      />
                    )}
                  </>
                ) : (
                  <>
                    {isAboutTitle ? (
                      <span>
                        <span className="block md:inline">
                          Built on <span className="text-[#A1F480]">15</span>
                        </span>
                        <span className="block md:inline md:ml-2">
                          <span className="text-[#A1F480]">Years</span> of grit
                        </span>
                        <br className="hidden md:block" />
                        <span className="block md:inline md:ml-0">
                          &{' '}
                          <span className="relative inline-block align-baseline md:whitespace-nowrap">
                            {inlineWordDisplay || inlinePhrase}
                            {underlineImage && showUnderline && (
                              <img
                                src={underlineImage}
                                alt=""
                                aria-hidden="true"
                                className="scribble scribble-on"
                                onLoad={handleUnderlineLoad}
                              />
                            )}
                          </span>
                        </span>
                      </span>
                    ) : (
                      <span>
                        {preTitle.split(/(15\s*Years)/i).map((chunk, i) =>
                          /15\s*Years/i.test(chunk) ? (
                            <span key={i} className="text-[#A1F480]">
                              {chunk}
                            </span>
                          ) : (
                            <span key={i}>{chunk}</span>
                          )
                        )}
                        <span className="relative inline-block align-baseline md:whitespace-nowrap">
                          {inlinePhrase}
                          {underlineImage && showUnderline && (
                            <img
                              src={underlineImage}
                              alt=""
                              aria-hidden="true"
                              className="scribble scribble-on"
                              onLoad={handleUnderlineLoad}
                            />
                          )}
                        </span>
                        {postTitle}
                      </span>
                    )}
                  </>
                )}
                {description && (
                  <span
                    ref={descriptionRef}
                    className="hero-no-fouc align-top inline-flex flex-col items-start max-w-[520px] mt-8 md:ml-8"
                  >
                    <div className="text-[16px] sm:text-[18px] font-dm-sans font-normal leading-[1.3] text-global-4 normal-case space-y-1.5">
                      {Array.isArray(description)
                        ? description.map((p, i) => <p key={i}>{p}</p>)
                        : description}
                    </div>
                    {buttonText && (
                      <Button
                        variant="primary"
                        size="capsule"
                        rightImage={{
                          src: `${import.meta.env.BASE_URL}images/img_vector.svg`,
                          width: 30,
                          height: 30,
                        }}
                        className="mt-4 bg-[#A1F480] w-[330px] text-black px-[15px] sm:px-[25px] md:px-[20px] py-[6px] sm:py-[8px] md:py-[10px] rounded-[22px] transition-all duration-200 hover:brightness-95 active:scale-[0.99]"
                      >
                        {buttonText}
                      </Button>
                    )}
                  </span>
                )}
              </span>
            </h1>

            {taglineText && (
              <div ref={taglineRef} className="text-center mt-[40px] md:mt-[80px] ">
                <p className="text-[18px] sm:text-[21px] md:text-[24px] font-dm-sans text-[#6D7769] inline-flex flex-wrap items-center justify-center">
                  <span className="typewriter inline-flex flex-wrap items-baseline justify-center">
                    {renderTypedTagline(count)}
                    {count < TOTAL && <span className="caret" aria-hidden="true" />}
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Scoped CSS */}
        <style>{`
            /* Prevent initial flash before GSAP sets start state (no layout impact) */
            .hero-no-fouc { opacity: 0; }

            .hero-fit { overflow: visible; touch-action: pan-y; }
            .overlap-header { margin-top: calc(-1 * var(--header-h, 0px)); }
  
            @supports (height: 100dvh) {
              .hero-fit.size-full { min-height: 100dvh; }
            }
            @supports not (height: 100dvh) {
              .hero-fit.size-full { min-height: var(--vh, 100vh); }
            }
  
            @supports (height: 100dvh) {
              .hero-fit.size-sub { min-height: 100dvh; }
              @media (min-width: 768px) {
                .hero-fit.size-sub { min-height: max(860px, 100dvh); }
              }
            }
            @supports not (height: 100dvh) {
              .hero-fit.size-sub { min-height: var(--vh, 100vh); }
              @media (min-width: 768px) {
                .hero-fit.size-sub { min-height: max(860px, var(--vh, 100vh)); }
              }
            }
  
            .hero-fit > .w-full.h-full { min-height: 100%; }
            .hero-grid-skin {
              --grid-gap: 56px;
              --line-w: 1px;
              --grid-line: rgba(255, 255, 255, 0.08);
              --grid-accent: #a1f480;
            }
            @media (max-width: 1024px) { .hero-grid-skin { --grid-gap: 44px; } }
            @media (max-width: 640px)  { .hero-grid-skin { --grid-gap: 34px; } }
  
            .typewriter, .typewriter span { white-space: pre; }
            .typewriter .caret {
              display: inline-block; width: 1px; height: 1em; margin-left: 2px; background: currentColor;
              animation: caret-blink 1s steps(1, end) infinite; transform: translateY(2px);
            }
            @keyframes caret-blink { 0%,49%{opacity:1} 50%,100%{opacity:0} }
  
            .hero-content {
              transform: translate3d(0, var(--hero-offset, 0px), 0);
              will-change: transform;
              transition: transform 0.3s ease-out; /* smooths the jump */
            }
            @media (max-width: 767px) { .hero-content { --hero-offset: 12px; } }

            /* ------------------ Custom min-height overrides (opt-in) ------------------ */
            .hero-fit.use-custom-h { min-height: var(--hero-min-h, auto); }
            @media (max-width: 767px) {
              .hero-fit.use-custom-h { min-height: var(--hero-min-h-sm, var(--hero-min-h, auto)); }
            }
            @media (min-width: 768px) and (max-width: 1023px) {
              .hero-fit.use-custom-h { min-height: var(--hero-min-h-md, var(--hero-min-h, auto)); }
            }
            @media (min-width: 1024px) {
              .hero-fit.use-custom-h { min-height: var(--hero-min-h-lg, var(--hero-min-h, auto)); }
            }

            /* Hero scribble underline: same look as header, visibility controlled by mount time */
            
          `}</style>
      </section>
    </>
  );
}
