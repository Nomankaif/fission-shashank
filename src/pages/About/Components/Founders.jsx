    import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
    import HeroSection from '@/components/common/HeroSection';
    import gsap from 'gsap';
    import { ScrollTrigger } from 'gsap/ScrollTrigger';
    gsap.registerPlugin(ScrollTrigger);

    // Static images to show after boxes draw
    import arrow from '/images/arrowdoted.webp'; // dotted arrow asset
    import leftarrow from '/images/dotedarrowleft.png'; // (import kept if you swap later)

    const usePRM = () => {
      const [prm, set] = useState(false);
      useEffect(() => {
        try {
          const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
          const onChange = () => set(!!mq.matches);
          onChange();
          mq.addEventListener?.('change', onChange);
          return () => mq.removeEventListener?.('change', onChange);
        } catch { }
      }, []);
      return prm;
    };

    const useMediaQuery = (query) => {
      const [matches, setMatches] = useState(false);
      useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return;
        const mql = window.matchMedia(query);
        const onChange = (e) => setMatches(e.matches);
        setMatches(mql.matches);
        mql.addEventListener ? mql.addEventListener('change', onChange) : mql.addListener(onChange);
        return () => {
          mql.removeEventListener
            ? mql.removeEventListener('change', onChange)
            : mql.removeListener(onChange);
        };
      }, [query]);
      return matches;
    };

    const useLayoutReady = (imgRefs = []) => {
      const [ready, setReady] = useState(false);
      useLayoutEffect(() => {
        let cancelled = false;
        const wait = async () => {
          try {
            if (document?.fonts?.ready) await document.fonts.ready;
            const decodes = imgRefs
              .map((r) => r?.current)
              .filter(Boolean)
              .map((img) => (img.decode ? img.decode().catch(() => { }) : Promise.resolve()));
            await Promise.all(decodes);
          } catch { }
          if (!cancelled) setReady(true);
        };
        wait();
        return () => {
          cancelled = true;
        };
      }, [imgRefs]);
      return ready;
    };

    /** Overlay draws underlines + boxes, then fades in static arrow images on each side */
    function FounderPathOverlay({ containerRef, heroRef, anchors }) {
      const svgRef = useRef(null);
      const overlayRef = useRef(null);

      // primitives
      const dotRef = useRef(null);

      const underlineARef = useRef(null);
      const boxAPathRef = useRef(null);

      const underlineBRef = useRef(null);
      const boxBPathRef = useRef(null);

      // static arrow images
      const arrowAImgRef = useRef(null); // CEO
      const arrowBImgRef = useRef(null); // CTO

      const tlRef = useRef(null);
      const enabledRef = useRef(false);
      const prm = usePRM();
      const CTO_ARROW_Y_SHIFT = 20;

      const measure = () => {
        const wrap = containerRef.current;
        const svg = svgRef.current;
        if (!wrap || !svg) return null;

        const wrapRect = wrap.getBoundingClientRect();
        const getRect = (el) =>
          el?.getBoundingClientRect?.() || { left: 0, top: 0, width: 0, height: 0 };

        const aTitle = getRect(anchors.a.titleRef.current);
        const aImg = getRect(anchors.a.imgRef.current);
        const bTitle = getRect(anchors.b.titleRef.current);
        const bImg = getRect(anchors.b.imgRef.current);

        const toLocal = (r) => ({
          x: r.left - wrapRect.left,
          y: r.top - wrapRect.top,
          w: r.width,
          h: r.height,
          cx: r.left - wrapRect.left + r.width / 2,
          cy: r.top - wrapRect.top + r.height / 2,
        });

        const A = toLocal(aTitle);
        const Aimg = toLocal(aImg);
        const B = toLocal(bTitle);
        const Bimg = toLocal(bImg);

        // underlines
        const padX = 6;
        const uA = { x: A.x - padX, y: A.y + A.h + 6, w: A.w + padX * 2, h: 2 };
        const uB = { x: B.x - padX, y: B.y + B.h + 6, w: B.w + padX * 2, h: 2 };

        // boxes
        const p = 8;
        const bA = { x: A.x - p, y: A.y - p, w: A.w + p * 2, h: A.h + p * 2 };
        const bB = { x: B.x - p, y: B.y - p, w: B.w + p * 2, h: B.h + p * 2 };

        // route
        const ARROW_RATIO_A = 0.36;
        const ARROW_RATIO_B = 0.4;
        const ARC_LIFT = 40;
        const ARC_EXTRA = 24;

        const arrowGeom = (box, img, side = 'right') => {
          const start = {
            x: side === 'left' ? box.x : box.x + box.w,
            y: box.y + box.h * 0.5,
          };
          const targetX = side === 'left' ? img.x + img.w : img.x;
          const targetY = img.cy;
          const ratio = side === 'left' ? ARROW_RATIO_B : ARROW_RATIO_A;
          const endX = start.x + (targetX - start.x) * ratio;
          const peakY = Math.min(start.y, targetY) - ARC_LIFT;
          const peakX = start.x + (endX - start.x) * 0.5;
          const cp = { x: (start.x + peakX) * 0.5, y: peakY - ARC_EXTRA };
          const d = `M ${start.x} ${start.y} Q ${cp.x} ${cp.y} ${peakX} ${peakY} L ${endX} ${peakY}`;
          const flatStartX = Math.min(peakX, endX);
          const flatEndX = Math.max(peakX, endX);
          return { d, flatStartX, flatEndX, flatY: peakY, dir: side };
        };

        const aGeom = arrowGeom(bA, Aimg, 'right'); // CEO route to right
        const bGeom = arrowGeom(bB, Bimg, 'left'); // CTO route to left

        // image bands
        const imgH_A = 22;
        const imgH_B = 22;

        const arrowAImgRect = {
          x: aGeom.flatStartX,
          y: aGeom.flatY - imgH_A / 2,
          w: Math.max(6, aGeom.flatEndX - aGeom.flatStartX),
          h: imgH_A,
          dir: aGeom.dir,
        };

        const arrowBImgRect = {
          x: bGeom.flatStartX,
          y: bGeom.flatY - imgH_B / 2 - CTO_ARROW_Y_SHIFT,
          w: Math.max(6, bGeom.flatEndX - bGeom.flatStartX),
          h: imgH_B,
          dir: bGeom.dir,
        };

        const size = { w: wrapRect.width, h: wrapRect.height };
        return { A, Aimg, B, Bimg, uA, uB, bA, bB, arrowAImgRect, arrowBImgRect, size };
      };

      const applyGeometry = (g) => {
        if (!g) return;
        const svg = svgRef.current;
        if (!svg) return;

        svg.setAttribute('width', `${g.size.w}`);
        svg.setAttribute('height', `${g.size.h}`);
        svg.setAttribute('viewBox', `0 0 ${g.size.w} ${g.size.h}`);

        if (underlineARef.current) {
          underlineARef.current.setAttribute('x', g.uA.x);
          underlineARef.current.setAttribute('y', g.uA.y);
          underlineARef.current.setAttribute('width', g.uA.w);
          underlineARef.current.setAttribute('height', g.uA.h);
        }
        if (underlineBRef.current) {
          underlineBRef.current.setAttribute('x', g.uB.x);
          underlineBRef.current.setAttribute('y', g.uB.y);
          underlineBRef.current.setAttribute('width', g.uB.w);
          underlineBRef.current.setAttribute('height', g.uB.h);
        }

        const setBoxPath = (ref, b) => {
          if (!ref.current) return;
          const d = `M ${b.x} ${b.y} h ${b.w} v ${b.h} h ${-b.w} Z`;
          ref.current.setAttribute('d', d);
        };
        setBoxPath(boxAPathRef, g.bA);
        setBoxPath(boxBPathRef, g.bB);

        // CEO image
        if (arrowAImgRef.current && g.arrowAImgRect) {
          const { x, y, w, h, dir } = g.arrowAImgRect;
          arrowAImgRef.current.setAttribute('x', x);
          arrowAImgRef.current.setAttribute('y', y);
          arrowAImgRef.current.setAttribute('width', w);
          arrowAImgRef.current.setAttribute('height', h);
          arrowAImgRef.current.style.transformBox = 'fill-box';
          arrowAImgRef.current.style.transformOrigin = 'center';
          arrowAImgRef.current.style.transform = dir === 'right' ? 'scaleX(-1)' : 'none';
        }

        // CTO image
        if (arrowBImgRef.current && g.arrowBImgRect) {
          const { x, y, w, h, dir } = g.arrowBImgRect;
          arrowBImgRef.current.setAttribute('x', x);
          arrowBImgRef.current.setAttribute('y', y);
          arrowBImgRef.current.setAttribute('width', w);
          arrowBImgRef.current.setAttribute('height', h);
          arrowBImgRef.current.style.transformBox = 'fill-box';
          arrowBImgRef.current.style.transformOrigin = 'center';
          arrowBImgRef.current.style.transform = dir === 'right' ? 'scaleX(-1)' : 'none';
        }
      };

      useLayoutEffect(() => {
        if (
          prm ||
          !containerRef.current ||
          !heroRef.current ||
          !anchors?.a?.titleRef?.current ||
          !anchors?.a?.imgRef?.current ||
          !anchors?.b?.titleRef?.current ||
          !anchors?.b?.imgRef?.current
        )
          return;

        const scopeEl = containerRef.current;
        let ro;
        let heroGate;

        const ctx = gsap.context(() => {
          const dot = dotRef.current;
          const boxA = boxAPathRef.current;
          const boxB = boxBPathRef.current;
          const imgA = arrowAImgRef.current;
          const imgB = arrowBImgRef.current;

          let g = measure();
          applyGeometry(g);

          const prepStroke = (el) => {
            if (!el) return 0;
            const len = el.getTotalLength?.() || 0;
            el.style.strokeDasharray = `${len}`;
            el.style.strokeDashoffset = `${len}`;
            return len;
          };

          const lenBoxA = prepStroke(boxA);
          const lenBoxB = prepStroke(boxB);

          gsap.set(dot, { attr: { cx: g?.size?.w ? g.size.w * 0.5 : 0, cy: -60, r: 6 }, opacity: 0 });
          gsap.set([underlineARef.current, underlineBRef.current], {
            scaleX: 0,
            transformOrigin: 'left center',
          });
          gsap.set([imgA, imgB], { opacity: 0 });

          const refreshInit = () => {
            const ng = measure();
            applyGeometry(ng);
            g = ng || g;
          };
          ScrollTrigger.addEventListener('refreshInit', refreshInit);

          const tl = gsap.timeline({
            paused: true,
            defaults: { ease: 'power2.out', overwrite: 'auto' },
            scrollTrigger: {
              trigger: scopeEl,
              start: 'top 78%',
              end: 'bottom 60%',
              scrub: 1.2,
              onRefresh: () => {
                const ng = measure();
                applyGeometry(ng);
                g = ng || g;
              },
            },
          });

          const seg = {
            appear: 0.06,
            moveToA: 0.16,
            underlineA: 0.08,
            boxA: 0.16,
            showAImg: 0.12,
            travelAB: 0.18,
            underlineB: 0.1,
            boxB: 0.16,
            showBImg: 0.12,
            fadeOut: 0.18,
          };
          const total = Object.values(seg).reduce((a, b) => a + b, 0);
          const unit = 1 / total;
          const dur = (k) => seg[k] * unit;

          // CEO sequence
          tl.to(dot, { opacity: 1, duration: dur('appear') });
          tl.to(dot, { attr: { cx: g.uA.x + g.uA.w * 0.5, cy: g.uA.y + 1 }, duration: dur('moveToA') });
          tl.to(underlineARef.current, { scaleX: 1, duration: dur('underlineA') });
          tl.to(boxA, { strokeDashoffset: 0, duration: dur('boxA'), ease: 'power1.out' });
          tl.to(imgA, { opacity: 1, duration: dur('showAImg') }, '<0.05');

          // travel to CTO
          tl.to(underlineARef.current, { scaleX: 0, duration: dur('travelAB') * 0.5 });
          tl.to(
            boxA,
            { strokeDashoffset: lenBoxA, duration: dur('travelAB') * 0.5, ease: 'power1.in' },
            '<'
          );
          tl.to(imgA, { opacity: 0, duration: dur('travelAB') * 0.5 }, '<');
          tl.to(
            dot,
            {
              attr: { cx: g.uB.x + g.uB.w * 0.5, cy: g.uB.y + 1 },
              duration: dur('travelAB'),
            },
            '<0.02'
          );

          // CTO sequence
          tl.to(underlineBRef.current, { scaleX: 1, duration: dur('underlineB') }, '>-0.04');
          tl.to(boxB, { strokeDashoffset: 0, duration: dur('boxB'), ease: 'power1.out' }, '<0.02');
          tl.to(imgB, { opacity: 1, duration: dur('showBImg') }, '<0.04');

          // fade away
          tl.to(underlineBRef.current, { scaleX: 0, duration: dur('fadeOut') * 0.45 });
          tl.to(
            boxB,
            { strokeDashoffset: lenBoxB, duration: dur('fadeOut') * 0.45, ease: 'power1.in' },
            '<'
          );
          tl.to([imgB, dot], { opacity: 0, duration: dur('fadeOut') * 0.55 }, '<');

          tlRef.current = tl;

          heroGate = ScrollTrigger.create({
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            onEnter: () => gsap.to(overlayRef.current, { autoAlpha: 1, duration: 0.25 }),
            onUpdate: (self) => {
              if (!enabledRef.current && self.progress >= 0.95) {
                enabledRef.current = true;
                gsap.to(overlayRef.current, { autoAlpha: 1, duration: 0.25 });
                tl.progress(0);
              }
            },
          });

          const onResize = () => {
            const ng = measure();
            applyGeometry(ng);
            if (tl && enabledRef.current) tl.progress(tl.progress());
            ScrollTrigger.refresh();
          };
          window.addEventListener('resize', onResize);

          if ('ResizeObserver' in window) {
            ro = new ResizeObserver(() => onResize());
            ro.observe(scopeEl);
          }

          const imgs = [anchors.a.imgRef.current, anchors.b.imgRef.current].filter(Boolean);
          const onImgLoad = () => onResize();
          imgs.forEach((img) => img.addEventListener?.('load', onImgLoad));

          return () => {
            imgs.forEach((img) => img.removeEventListener?.('load', onImgLoad));
            ro?.disconnect?.();
            window.removeEventListener('resize', onResize);
            ScrollTrigger.removeEventListener('refreshInit', refreshInit);
            heroGate?.kill?.();
            tl?.scrollTrigger?.kill();
            tl?.kill();
          };
        }, scopeEl);

        return () => ctx?.revert?.();
      }, [
        anchors?.a?.titleRef,
        anchors?.a?.imgRef,
        anchors?.b?.titleRef,
        anchors?.b?.imgRef,
        prm,
        containerRef,
        heroRef,
      ]);

      return (
        <div
          ref={overlayRef}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0 }}
        >
          <svg
            ref={svgRef}
            style={{ width: '100%', height: '100%', display: 'block' }}
            preserveAspectRatio="none"
            viewBox={`0 0 ${containerRef.current?.clientWidth || 100} ${containerRef.current?.clientHeight || 100}`}
          >
            {/* Underlines + Boxes */}
            <rect ref={underlineARef} x="0" y="0" width="0" height="2" fill="#1A1A1A" />
            <path ref={boxAPathRef} d="" fill="none" stroke="#1A1A1A" strokeWidth="2" />

            <rect ref={underlineBRef} x="0" y="0" width="0" height="2" fill="#1A1A1A" />
            <path ref={boxBPathRef} d="" fill="none" stroke="#1A1A1A" strokeWidth="2" />

            {/* CEO static arrow image */}
            <image
              ref={arrowAImgRef}
              href={arrow}
              x="0"
              y="0"
              className="w-[100px] h-[46px]"
              style={{ opacity: 0 }}
              preserveAspectRatio="none"
            />

            {/* CTO static arrow image */}
            <image
              ref={arrowBImgRef}
              href={arrow}
              x="0"
              y="0"
              className="w-[100px] h-[46px]"
              style={{ opacity: 0 }}
              preserveAspectRatio="none"
            />

            {/* Traveling dot */}
            <circle ref={dotRef} cx="0" cy="0" r="6" fill="#1A1A1A" />
          </svg>
        </div>
      );
    }

    export default function AboutFounders() {
      const heroRef = useRef(null);
      const foundersWrapRef = useRef(null);

      const ceoRoleRef = useRef(null);
      const ceoImgRef = useRef(null);
      const ctoRoleRef = useRef(null);
      const ctoImgRef = useRef(null);

      const underlineImage = `${import.meta.env.BASE_URL}images/img_vector_3.svg`;
      const founder = `${import.meta.env.BASE_URL}images/founder.svg`;

      const layoutReady = useLayoutReady([ceoImgRef, ctoImgRef]);

      const isDesktop = useMediaQuery('(min-width: 1024px)');

      const aboutDesc = [
        'Founded in Hyderabad in 2010, Fission is a self-funded tech conglomerate reflecting our belief: lasting impact is built, not bought.',
        "We've grown from a two-person startup into a global name with a team of 80+ and clients across more than 100 companies worldwide.",
        'Our mission? To create one million jobs.',
      ];

      return (
        <div>
          {/* Hero */}
          <section ref={heroRef}>
            <HeroSection
              heroMinH={664}
              heroMinHDesktop={729}
              size="sub"
              offset={24}
              subtitle="About Fission"
              title="Built on 15 Years of Grit & innovation "
              underlineImage={`${import.meta.env.BASE_URL}images/img_vector_4.svg`}
              inlineUnderlineTarget="innovation"
              description={aboutDesc}
            />
          </section>

          {/* Founders section */}
          <section
            ref={foundersWrapRef}
            className="w-full bg-white py-16 relative overflow-hidden flex flex-col items-center"
          >
            {layoutReady && isDesktop && (
              <FounderPathOverlay
                containerRef={foundersWrapRef}
                heroRef={heroRef}
                anchors={{
                  a: { titleRef: ceoRoleRef, imgRef: ceoImgRef },
                  b: { titleRef: ctoRoleRef, imgRef: ctoImgRef },
                }}
              />
            )}

            <div className="vertical-line lg:block hidden"></div>

            <div className="mb-16 flex flex-col items-start w-full px-4 lg:w-[80%] lg:ml-[10%] lg:mr-[10%] lg:pl-[27%] lg:rounded-[28px] sm:rounded-none custom-border center-between-700-1071">
              <h2 className="text-[60px] font-anton uppercase center-between-700-1071 text-black text-left w-full sm:pl-0 pl-4">
                Founders
              </h2>
              <img
                src={underlineImage}
                alt="Underline"
                className="mt-0 ml-4 sm:ml-0"
              />
              <h3 className="text-[40px] font-anton uppercase text-black mt-0 md:mt-2 text-right lg:text-left w-full leading-tight md:mb-12 lg:mb-12 lg:pl-20 -mr-1 md:mr-0 shift-subheading-right">
                Vision Meets <br className="block lg:hidden" /> Expertise
              </h3>
            </div>

            {/* CEO block */}
            <div className="flex flex-col lg:flex-row justify-center items-center gap-8 mb-20 px-8">
              <div className="relative flex flex-col lg:block items-center group">
                <img
                  ref={ceoImgRef}
                  src={founder}
                  alt="Sandeep Nukarapu"
                  width={300}
                  height={360}
                  loading="eager"
                  decoding="async"
                  className="w-[280px] sm:w-[320px] lg:w-[300px] h-auto object-cover rounded-xl"
                />

                <div
                  className="mt-4 lg:mt-0 lg:absolute lg:bottom-14 lg:right-[280px] 
                  bg-[#A1F480] text-black px-4 py-3 rounded-lg shadow-md uppercase font-anton 
                  text-[30px] sm:text-[30px] lg:text-[30px] text-center lg:text-left 
                  w-[300px] lg:w-[300px] xl:w-[330px]"
                >
                  <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-2">
                    Sandeep Nukarapu
                  </span>
                </div>

                <div className="mt-4 lg:mt-0 lg:absolute lg:bottom-[30px] lg:left-[320px] w-full lg:w-[280px] text-[#6D7769] text-left font-dm-sans italic font-light">
                  <div className="relative inline-block">
                    <span
                      ref={ceoRoleRef}
                      className="relative z-10 mt-2 inline-block leading-[22px] sm:leading-[24px] lg:leading-[26px] text-[16px] sm:text-[18px] lg:text-[20px] text-[#6D7769]"
                    >
                      Founder &amp; CEO
                    </span>
                    <span className="block lg:hidden h-[2px] w-10 bg-[#1A1A1A] mt-1 mx-0" />
                  </div>
                  <p className="mt-2 text-[20px] sm:text-[20px] lg:text-[20px] leading-[22px] sm:leading-[24px] lg:leading-[26px] text-[#6D7769]">
                    Spirited leader driving Fission&apos;s mission to create jobs and deliver impact.
                  </p>
                </div>
              </div>
            </div>

            <div className="vertical-linetwo lg:block hidden"></div>

            {/* CTO block */}
            <div className="mb-16 flex flex-col items-start md:items-center w-full px-4 sm:rounded-none custom-bordertwo">
              <div className="flex flex-col lg:flex-row lg:justify-center lg:items-start gap-8 px-8 lg:ml-0 test">
                <div className="relative flex flex-col lg:block items-center group">
                  <img
                    ref={ctoImgRef}
                    src={founder}
                    alt="Bhargav Kandimalla"
                    width={300}
                    height={360}
                    loading="eager"
                    decoding="async"
                    className="w-[280px] sm:w-[320px] lg:w-[300px] h-auto object-cover rounded-xl mt-24"
                  />
                  <div
                    className="mt-4 lg:mt-0 lg:absolute lg:top-28 lg:left-[280px] 
                    bg-[#A1F480] text-black px-6 py-3 rounded-lg shadow-md uppercase font-anton 
                    text-[30px] sm:text-[30px] lg:text-[30px] text-center lg:text-left 
                    w-[300px] lg:w-[300px] xl:w-[330px]"
                  >
                    <span className="inline-block transition-transform duration-300 ease-out group-hover:-translate-x-2">
                      Bhargav Kandimalla
                    </span>
                  </div>

                  <div className="italic mt-4 lg:mt-0 lg:absolute lg:bottom-[40px] lg:right-[320px] w-full lg:w-[280px] text-gray-700 font-dm-sans relative flex flex-col items-end text-right lg:items-end font-light lg:text-right">
                    <div className="relative inline-block w-full">
                      <span
                        ref={ctoRoleRef}
                        className="relative z-10 mt-2 inline-block leading-[22px] sm:leading-[24px] lg:leading-[26px] text-[16px] sm:text-[18px] lg:text-[20px] text-[#6D7769]"
                      >
                        Co-Founder &amp; CTO
                      </span>
                      <span className="block lg:hidden h-[2px] w-10 bg-[#1A1A1A] mt-1 ml-auto" />
                    </div>
                    <p className="mt-2 text-[20px] text-[#6D7769] sm:text-[18px] lg:text-[20px] lg:ml-8 leading-[22px] sm:leading-[24px] lg:leading-[26px]">
                      Oversees tech innovation, ensuring solutions are robust, scalable, and future-ready.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <style jsx>{`
          @media (min-width: 1024px) {

            .custom-border {
              border-left: 1px solid rgba(0, 0, 0, 0.1);
              border-right: 1px solid rgba(0, 0, 0, 0.1);
              border-bottom: 1px solid rgba(0, 0, 0, 0.1);
              border-radius: 32px;
            }
          

            .custom-bordertwo {
              position: relative;
              border-top: 1px solid rgba(0, 0, 0, 0.1);
              border-radius: 32px 32px 0 0;
              width: 100%;
              max-width: 1100px;
              margin: 0 auto;
              overflow: hidden;
            }

            .custom-bordertwo::before {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              width: 1px;
              height: 50%;
              background-color: rgba(0, 0, 0, 0.1);
              z-index: 1;
            }

            .custom-bordertwo::after {
              content: '';
              position: absolute;
              top: 0;
              right: 0;
              width: 1px;
              height: 50%;
              background-color: rgba(0, 0, 0, 0.1);
              z-index: 1;
            }

            .custom-bordertwo .test {
              position: relative;
              z-index: 2;
            }

            /* Vertical lines */
            .vertical-line,
            .vertical-linetwo {
              position: absolute;
              left: 50%;
              transform: translateX(-50%);
              width: 1px;
              background-color: rgba(0, 0, 0, 0.1);
            }

            .vertical-line {
              top: 22%;
              height: 70px;
            }

            .vertical-linetwo {
              top: 51%;
              height: 120px;
            }
          }

            @media (max-width: 1023px) {
              .vertical-line,
              .vertical-linetwo {
                display: none;
              }
            }

            @media (min-width: 700px) and (max-width: 1018px) {
              .center-between-700-1071 {
                display: flex;
                flex-direction: column;
                align-items: center;
                text-align: center;
              }
              .shift-subheading-right {  
                padding-right: 16rem;
              }
            }
          `}</style>
        </div>
      );
    }