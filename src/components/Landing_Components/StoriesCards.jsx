// src/components/Landing_Components/StoriesCards.jsx
import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules'; // Removed Pagination import
import 'swiper/css';
import 'swiper/css/navigation'; // Removed pagination css

export default function StoriesCards() {
  const base = import.meta.env.BASE_URL || '/';

  const caseStudies = [
    {
      title: 'FinTech Mobile App Development',
      desc: 'Enabled a secure, user-friendly banking app, resulting in 1M+ downloads.',
      imgThumb: `${base}images/home_stories.png`,
      imgFull: `${base}images/home_stories.png`,
      href: '/case-studies',
    },
    {
      title: 'E-commerce Website Overhaul',
      desc: 'Delivered robust platform enhancing user experience and sales.',
      imgThumb: `${base}images/home_stories.png`,
      imgFull: `${base}images/home_stories.png`,
      href: '/case-studies',
    },
    {
      title: 'AI-driven Analytics Platform for Retail',
      desc: 'Improved customer targeting and sales driving measurable revenue growth.',
      imgThumb: `${base}images/home_stories.png`,
      imgFull: `${base}images/home_stories.png`,
      href: '/case-studies',
    },
  ];

  const [mobileIdx, setMobileIdx] = useState(0);
  const total = caseStudies.length;
  const swiperRef = useRef(null);

  const next = () => {
    if (swiperRef.current) {
      swiperRef.current.slideNext();
    }
  };

  const prev = () => {
    if (swiperRef.current) {
      swiperRef.current.slidePrev();
    }
  };

  // --- Bump effect (mobile buttons only) ---
  const [bumpPrev, setBumpPrev] = useState(false);
  const [bumpNext, setBumpNext] = useState(false);
  const runBump = (setter) => {
    setter(true);
    setTimeout(() => setter(false), 300);
  };
  const bumpAnimate = (is) => (is ? { scale: [1, 0.88, 1.1, 1] } : { scale: 1 });
  const bumpTransition = { duration: 0.32, ease: [0.22, 0.68, 0.26, 1] };

  const Card = ({ item }) => (
    <div
      className="
        group relative block w-full overflow-hidden
        rounded-[24px] sm:rounded-[28px] md:rounded-[30px]
        outline-none focus-visible:ring-2 focus-visible:ring-white/60
        bg-transparent cursor-pointer
        min-h-[280px] sm:min-h-[360px] md:min-h-[380px]
      "
    >
      <div className="absolute inset-x-0 bottom-0 z-[1]">
        <div
          className="
            relative overflow-hidden
            rounded-[32px] lg:rounded-[40px]
            h-[120px] sm:h-[140px] md:h-[160px]
            transition-[height] duration-700 ease-out
            group-hover:h-[360px] sm:group-hover:h-[400px] md:group-hover:h-[440px]
            group-focus-visible:h-[360px] sm:group-focus-visible:h-[400px] md:group-focus-visible:h-[440px]
          "
        >
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={item.imgFull}
              alt={item.title}
              className="
                absolute inset-x-0 bottom-0 block mx-auto
                w-full max-w-full object-cover object-bottom grayscale
                aspect-ratio-[4/3]
                sm:h-[280px] md:h-[320px] lg:h-[380px] xl:h-[420px]
                transition-none
              "
            />
          </div>

          <div
            className="
              pointer-events-none absolute inset-x-0 bottom-0 mx-auto
              opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100
              transition-[opacity,height] duration-700 ease-out
              bg-gradient-to-t from-black/85 via-black/60 to-black/60
              w-full
              h-[200px] xs:h-[220px] sm:h-[280px] md:h-[320px] lg:h-[380px] xl:h-[420px]
              group-hover:h-[340px] group-hover:sm:h-[400px] group-hover:md:h-[440px] 
              group-hover:lg:h-[480px] group-hover:xl:h-[520px]
              group-focus-visible:h-[340px] group-focus-visible:sm:h-[400px] 
              group-focus-visible:md:h-[440px] group-focus-visible:lg:h-[480px] group-focus-visible:xl:h-[520px]
            "
          />
        </div>
      </div>

      <div
        className="
          absolute top-0 left-0 right-0 z-10
          h-[180px] sm:h-[190px] md:h-[200px]
          bg-transparent
          transition-[height,opacity] duration-700 ease-out
          group-hover:h-0 group-hover:opacity-0
        "
      />

      <div className="relative z-20 flex flex-col gap-1 md:gap-2 items-start pt-4 pl-4 sm:pt-4 sm:pl-4 md:pt-5 md:pl-5 pr-4 sm:pr-4 md:pr-5">
        <h4
          className="
            text-[24px] xs:text-[26px] sm:text-[28px] md:text-[24px] lg:text-[28px] xl:text-[30px]
            font-anton uppercase leading-tight
            transition-colors duration-300
            text-black group-hover:text-white
          "
        >
          {item.title}
        </h4>

        <div
          className="
            w-[14px] sm:w-[18px] md:w-[20px] lg:w-[24px] xl:w-[28px] h-[2px]
            transition-colors duration-300
            bg-black group-hover:bg-[#A1F480]
          "
        />

        <p
          className="
            text-[16px] xs:text-[17px] sm:text-[18px] md:text-[16px] lg:text-[17px] xl:text-[18px] 
            w-[90%] sm:w-[85%] md:w-[90%]
            font-dm-sans italic font-light leading-relaxed
            transition-colors duration-300
            text-black/80 group-hover:text-white/90
          "
        >
          {item.desc}
        </p>
      </div>

      <div
        className="
          pointer-events-none absolute top-0 bottom-3 left-4 right-4 z-20 
          opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100
          transition-opacity duration-300
        "
      >
        <div className="absolute bottom-0 left-0 right-0 p-3 xs:p-4 sm:p-5 md:p-4 lg:p-5 xl:p-6">
          <div className="flex justify-start">
            <a
              href={item.href}
              className="
                inline-flex items-center gap-2
                text-white font-bold
                text-[12px] xs:text-[13px] sm:text-[14px] md:text-[13px] lg:text-[14px] xl:text-[16px]
                underline underline-offset-4
                pointer-events-auto
              "
            >
              View Case Study
              <img
                src={`${base}images/arrow-small-right-white.svg`}
                alt="Arrow right"
                className="w-3 h-3 sm:w-4 sm:h-4"
              />
            </a>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="
        relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
        gap-4 sm:gap-5 md:gap-6 lg:gap-8 w-full items-stretch
        md:pl-1 lg:pl-3 xl:pl-4
        md:pr-1 lg:pr-3 xl:pr-4
      "
    >
      {/* Desktop dividers */}
      <div>
        <div className="hidden md:block absolute left-0 top-0 bottom-0 border-l-2 border-global-1 hide-on-ipad-mini" />
        <div className="hidden md:block absolute left-1/3 top-0 bottom-0 border-l-2 border-global-1 hide-on-ipad-mini" />
        <div className="hidden md:block absolute left-2/3 top-0 bottom-0 border-l-2 border-global-1 hide-on-ipad-mini" />
        <style>
          {`
          @media (min-width: 768px) and (max-width: 912px) and (orientation: portrait) {
            .hide-on-ipad-mini {
              display: none;
            }
          }
          `}
        </style>
      </div>

      {/* Mobile slider */}
      <div className="sm:hidden relative w-full px-3 xs:px-4">
        <div className="absolute inset-y-0 left-0 border-l-2 border-global-1 pointer-events-none z-0" />
        <div className="absolute inset-y-0 right-0 border-r-2 border-global-1 pointer-events-none z-0" />

        <Swiper
          spaceBetween={16}
          slidesPerView={1}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          onSlideChange={(swiper) => setMobileIdx(swiper.activeIndex)}
          modules={[Navigation]} // Removed Pagination
          navigation={false}
          className="w-full"
        >
          {caseStudies.map((item, idx) => (
            <SwiperSlide key={idx}>
              <div className="relative z-10 w-full">
                <Card item={item} />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="relative z-10 mt-3 flex items-center justify-end gap-2 pr-1">
          <motion.button
            type="button"
            onClick={() => {
              runBump(setBumpPrev);
              prev();
            }}
            aria-label="Previous case study"
            className="inline-flex h-9 w-9 xs:h-10 xs:w-10 items-center justify-center rounded-full bg-black text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
            style={{ willChange: 'transform', transformOrigin: '50% 50%' }}
            animate={bumpAnimate(bumpPrev)}
            transition={bumpTransition}
            whileTap={{ scale: 0.94 }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              className="w-4 h-4 xs:w-5 xs:h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </motion.button>

          <motion.button
            type="button"
            onClick={() => {
              runBump(setBumpNext);
              next();
            }}
            aria-label="Next case study"
            className="inline-flex h-9 w-9 xs:h-10 xs:w-10 items-center justify-center rounded-full bg-black text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
            style={{ willChange: 'transform', transformOrigin: '50% 50%' }}
            animate={bumpAnimate(bumpNext)}
            transition={bumpTransition}
            whileTap={{ scale: 0.94 }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              className="w-4 h-4 xs:w-5 xs:h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </motion.button>
        </div>
      </div>

      {/* Desktop grid */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:col-span-2 lg:col-span-3 gap-4 sm:gap-5 md:gap-6 lg:gap-8 w-full">
        {caseStudies.map((item, idx) => (
          <Card key={idx} item={item} />
        ))}
      </div>
    </div>
  );
}
