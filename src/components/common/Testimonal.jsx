// src/components/common/Testimonal.jsx
import { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import { motion } from 'framer-motion';
import 'swiper/css';
import 'swiper/css/autoplay';

// ✅ GSAP (for green travelling lines)
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export default function TestimonialsSection() {
  const swiperRef = useRef(null);

  const [bumpPrev, setBumpPrev] = useState(false);
  const [bumpNext, setBumpNext] = useState(false);
  const runBump = (setter) => {
    setter(true);
    setTimeout(() => setter(false), 300);
  };

  const base = [
    {
      title: "Fission's team felt like an extension of our own.",
      description:
        'They delivered our project ahead of schedule and above expectations - truly the gold standard of partnership.',
      author: 'Amanda Smith',
      role: 'IT Director at Instacart',
      logo: `${import.meta.env.BASE_URL}images/comma.svg`,
    },
    {
      title: 'We were impressed by how quickly Fission understood our industry.',
      description: 'Their expertise and agile process helped us increase productivity by 50%.',
      author: 'Keith Messick',
      role: 'CTO of Redis',
      logo: `${import.meta.env.BASE_URL}images/comma.svg`,
    },
    {
      title: 'They exceeded expectations on every metric.',
      description: 'From communication to delivery, everything was seamless and professional.',
      author: 'Sarah Johnson',
      role: 'CEO of TechNova',
      logo: `${import.meta.env.BASE_URL}images/comma.svg`,
    },
  ];

  const testimonials = [...base, ...base]; // doubled for looping

  const goPrev = () => {
    runBump(setBumpPrev);
    swiperRef.current?.slidePrev();
  };
  const goNext = () => {
    runBump(setBumpNext);
    swiperRef.current?.slideNext();
  };

  // Stronger bump
  const bumpAnimate = (isBumping) => (isBumping ? { scale: [1, 0.85, 1.12, 1] } : { scale: 1 });
  const bumpTransition = { duration: 0.34, ease: [0.22, 0.68, 0.26, 1] };

  // ====== Refs for green travelling lines (DESKTOP ONLY) ======
  const sectionRef = useRef(null);
  const desktopGreenContainer = useRef(null);
  const desktopGreenLineLeft = useRef(null);
  const desktopGreenLineRight = useRef(null);
  const desktopGreenLineInwardLeft = useRef(null);
  const desktopGreenLineInwardRight = useRef(null);
  const desktopCornerLeft = useRef(null);
  const desktopCornerRight = useRef(null);
  const desktopGreenLineCenterVertical = useRef(null);
  const overlayBoxRef = useRef(null); // gray rounded border box
  const grayCenterRef = useRef(null); // gray center vertical line

  // ====== GSAP animation — desktop only (timing only) ======
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const container = desktopGreenContainer.current;
    if (!container) return; // only runs on md+ (container is hidden on mobile)

    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

    // Anchor for the vertical rails block
    tl.add('vRails');

    // Vertical rails grow downward (duration 8s)
    gsap.set([desktopGreenLineLeft.current, desktopGreenLineRight.current], {
      opacity: 1,
      height: '100%',
      yPercent: -100,
    });

    // 1) Vertical move (keep duration as you like)
    const V_DURATION = 6.8; // slightly faster
    const vTween = tl.to(
      [desktopGreenLineLeft.current, desktopGreenLineRight.current],
      { yPercent: 0, duration: V_DURATION },
      'vRails'
    );
    // 2) Compute the *exact* end time of the vertical move
    const vEnd = vTween.endTime();

    // 3) Fade overlaps the tail of the move (keeps your aesthetic)
    tl.to(
      [desktopGreenLineLeft.current, desktopGreenLineRight.current],
      { opacity: 0.6, duration: 2 },
      vEnd - 0.3
    );

    // 4) Corners: start at the precise end tick of the vertical move
    gsap.set([desktopCornerLeft.current, desktopCornerRight.current], { opacity: 0, scale: 0.8 });

    // how much earlier (in seconds) than vEnd to start corners
    const CORNER_LEAD = 0.9; // start a bit earlier than before
    // clamp so we never start before the vertical tween actually begins
    const vStart = vTween.startTime();
    const cornerStart = Math.max(vStart + 0.01, vEnd - CORNER_LEAD);

    // quick 0.2s “pop” so they feel like they travel/fill faster
    tl.to(
      [desktopCornerLeft.current, desktopCornerRight.current],
      { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out' },
      cornerStart
    );
    tl.add('cornersDone', cornerStart + 0.21); // after the short pop

    // ✅ Bottom rails expand inward — start a little earlier after corners
    gsap.set([desktopGreenLineInwardLeft.current, desktopGreenLineInwardRight.current], {
      width: '0%',
    });
    tl.to(
      desktopGreenLineInwardLeft.current,
      { width: 'calc(50% - var(--railThickness))', duration: 1.5 },
      'cornersDone+=0.05'
    ).to(
      desktopGreenLineInwardRight.current,
      { width: 'calc(50% - var(--railThickness))', duration: 1.5 },
      'cornersDone+=0.05'
    );
    // mark when horizontal rails are fully filled (exactly after those tweens)
    tl.add('hRailsDone', '>');

    // Center vertical connector — start ONLY after horizontal rails finish
    gsap.set(desktopGreenLineCenterVertical.current, { height: 0, opacity: 1 });
    tl.to(desktopGreenLineCenterVertical.current, { height: 70, duration: 1 }, 'hRailsDone').to(
      desktopGreenLineCenterVertical.current,
      { opacity: 0.6, duration: 1 },
      '>-0.2'
    );

    // ScrollTrigger to scrub the sequence with scroll, aligned to this section
    const st = ScrollTrigger.create({
      animation: tl,
      trigger: sectionRef.current,
      start: 'top 85%',
      end: 'bottom 10%',
      scrub: true, // ← follows scroll speed exactly (no smoothing)
    });

    return () => {
      st.kill();
      tl.kill();
    };
  }, []);

  return (
    /* NOTE: unchanged except for the green line elements & timing above */
    <section ref={sectionRef} className="w-full bg-global-10 relative overflow-visible">
      {/* local CSS vars for the green line — width kept at 2px */}
      <style>{`
        :root {
          --railThickness: 1px;
        }
      `}</style>

      {/* Container width matches other sections */}
      <div className="relative w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 z-10">
        {/* Outer relative wrapper */}
        <div
          className="relative my-6 md:my-10"
          style={{ margin: '0.75rem 0', padding: 0, overflow: 'visible' }}
        >
          {/* ===== Overlay Elements (unchanged) ===== */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute block md:hidden"
            style={{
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
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute hidden md:block"
            style={{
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
              zIndex: 5,
            }}
          />

          {/* ✅ Green travelling line container (DESKTOP ONLY). Mirrors Industry sizing/masking. */}
          <div
            ref={desktopGreenContainer}
            aria-hidden
            className="pointer-events-none absolute hidden md:block"
            style={{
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
            {/* Vertical green lines */}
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
                willChange: 'transform',
                transform: 'translateZ(0)',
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
                willChange: 'transform',
                transform: 'translateZ(0)',
              }}
            />
            {/* Bottom rails expand inward */}
            <div
              ref={desktopGreenLineInwardLeft}
              className="absolute"
              style={{
                left: 'var(--railThickness)',
                bottom: 0,
                height: 'var(--railThickness)',
                width: '0%',
                background: '#9ff382',
                willChange: 'width',
                transform: 'translateZ(0)',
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
                willChange: 'width',
                transform: 'translateZ(0)',
              }}
            />
            {/* Bottom corners */}
            <div
              ref={desktopCornerLeft}
              className="absolute bottom-0 left-0"
              style={{
                width: '36px',
                height: '36px',
                borderBottomLeftRadius: '36px',
                border: 'var(--railThickness) solid #9ff382',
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
                border: 'var(--railThickness) solid #9ff382',
                borderTop: 'none',
                borderLeft: 'none',
                opacity: 0,
              }}
            />
          </div>

          {/* ✅ Center vertical green connector below the box (DESKTOP ONLY) */}
          <div
            ref={desktopGreenLineCenterVertical}
            className="absolute hidden md:block"
            style={{
              top: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 'var(--railThickness)',
              height: 0,
              background: '#9ff382',
              transformOrigin: 'top center',
              opacity: 1,
              zIndex: 20,
            }}
          />

          {/* Existing gray center connector (unchanged) */}
          <div
            aria-hidden
            className="pointer-events-none absolute hidden md:block"
            style={{
              left: '50%',
              transform: 'translateX(-50%)',
              width: '1px',
              backgroundColor: 'rgba(0,0,0,0.10)',
              top: '100%',
              height: 'max(50vh, 520px)',
              zIndex: 4,
            }}
          />

          {/* ================== CONTENT ================== */}
          <div className="h-full flex flex-col pl-0 pr-0 py-12 sm:py-16 md:py-20">
            <div className="flex flex-col items-start flex-1">
              <div className="inline-flex items-center bg-global-4 rounded-[16px] px-[20px] py-[2px] mb-4 sm:mb-6 md:mb-8">
                <span className="text-[18px] font-dm-sans font-bold uppercase text-global-2 whitespace-nowrap">
                  Testimonials
                </span>
              </div>

              <div className="relative w-full inline-block">
                <h2 className="text-[60px] md:text-[80px] font-anton uppercase text-global-1 leading-none tracking-tight">
                  What Our{' '}
                  <span className="relative inline-block align-baseline pb-[12px] sm:pb-[13px] md:pb-[14px]">
                    Clients
                    <img
                      src={`${import.meta.env.BASE_URL}images/scribble-2.svg`}
                      alt="Decorative underline"
                      className="absolute left-0 bottom-0 w-full min-w-full h-auto pointer-events-none select-none block"
                    />
                  </span>{' '}
                  Say
                </h2>
              </div>

              <div className="relative w-full mt-[24px] sm:mt-[32px] overflow-hidden flex-1">
                <div className="relative w-full h-full">
                  <Swiper
                    modules={[Autoplay]}
                    onSwiper={(s) => (swiperRef.current = s)}
                    slidesPerView={1}
                    centeredSlides={false}
                    spaceBetween={80}
                    breakpoints={{
                      640: { slidesPerView: 2, spaceBetween: 30 },
                      768: { slidesPerView: 2, spaceBetween: 40 },
                      1024: { slidesPerView: 2.3, spaceBetween: 50 },
                      1180: { slidesPerView: 2.5, spaceBetween: -40 },
                      1400: { slidesPerView: 3, spaceBetween: 100 },
                    }}
                    loop
                    autoplay={{ delay: 4500, disableOnInteraction: false }}
                    speed={800}
                    initialSlide={0}
                    className="w-full h-full"
                  >
                    {testimonials.map((t, i) => (
                      <SwiperSlide key={`${t.author}-${i}`}>
                        <motion.div
                          initial={{ opacity: 0, scale: 0.98, y: 12 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ duration: 0.5, ease: 'easeOut' }}
                          className="transform-gpu will-change-transform rounded-[20px] p-[30px] flex flex-col justify-between gap-5 bg-[#E3E3E3] w-[75%] mx-auto sm:w-[240px] md:w-[300px] h-auto min-h-[320px]"
                        >
                          <div className="flex flex-col gap-5 flex-grow">
                            <div className="flex flex-col gap-3 items-start">
                              <div className="w-[16px] h-[2px] bg-gray-500/80" />
                              <h3 className="font-anton text-[25px] md:text-[28px] leading-[30px] font-normal text-[#1D1D1D] uppercase">
                                {t.title}
                              </h3>
                              <p className="font-dm-sans font-light italic text-[16px] md:text-[18px] leading-[20px] text-[#6D7769]">
                                {t.description}
                              </p>
                            </div>
                          </div>
                          <div className="flex w-full sm:justify-end justify-start">
                            <p className="sm:text-right text-left sm:mr-4 mr-0 text-[12px] sm:text-[13px] md:text-[14px] font-dm-sans italic text-gray-600">
                              - <span className="font-semibold text-gray-800">{t.author}</span>,{' '}
                              <span className="font-light text-gray-600">{t.role}</span>
                            </p>
                          </div>
                          <div className="flex justify-between items-end">
                            <img
                              src={t.logo}
                              alt="Company Logo"
                              className="w-[72px] h-[50px] opacity-80"
                            />
                          </div>
                        </motion.div>
                      </SwiperSlide>
                    ))}
                  </Swiper>

                  {/* Right edge shade */}
                  <div className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-[64px] bg-gradient-to-l from-[#ffffff] via-[#ffffff]/80 to-transparent z-10" />

                  {/* Desktop Arrows */}
                  <div className="hidden md:flex absolute inset-y-0 left-0 items-center z-20">
                    <motion.button
                      onClick={goPrev}
                      className="w-10 h-10 rounded-full flex items-center justify-center bg-black/80 hover:bg-black text-white transition"
                      aria-label="Previous testimonials"
                      style={{ willChange: 'transform', transformOrigin: '50% 50%' }}
                      animate={bumpAnimate(bumpPrev)}
                      transition={bumpTransition}
                      whileTap={{ scale: 0.94 }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                      </svg>
                    </motion.button>
                  </div>
                  <div className="hidden md:flex absolute inset-y-0 right-0 items-center z-20">
                    <motion.button
                      onClick={goNext}
                      className="w-10 h-10 rounded-full flex items-center justify-center bg-black/80 hover:bg-black text-white transition"
                      aria-label="Next testimonials"
                      style={{ willChange: 'transform', transformOrigin: '50% 50%' }}
                      animate={bumpAnimate(bumpNext)}
                      transition={bumpTransition}
                      whileTap={{ scale: 0.94 }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </motion.button>
                  </div>
                </div>

                {/* Mobile Arrows */}
                <div className="flex sm:hidden justify-end gap-3 mt-4">
                  <motion.button
                    onClick={goPrev}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/80 hover:bg-black text-white transition"
                    aria-label="Previous testimonials"
                    style={{ willChange: 'transform', transformOrigin: '50% 50%' }}
                    animate={bumpAnimate(bumpPrev)}
                    transition={bumpTransition}
                    whileTap={{ scale: 0.94 }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </motion.button>
                  <motion.button
                    onClick={goNext}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/80 hover:bg-black text-white transition"
                    aria-label="Next testimonials"
                    style={{ willChange: 'transform', transformOrigin: '50% 50%' }}
                    animate={bumpAnimate(bumpNext)}
                    transition={bumpTransition}
                    whileTap={{ scale: 0.94 }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
