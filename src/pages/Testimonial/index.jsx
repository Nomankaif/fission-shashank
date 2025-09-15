// src/pages/Testimonial/index.jsx
import { Banner } from '@/components/common/Banner';
import HeroSection from '@/components/common/HeroSection';
import React, { useEffect, useRef, useState } from 'react';

export default function Testimonials() {
  const testimonialsData = [
    {
      quote: "FISSION'S TEAM FELT LIKE AN EXTENSION OF OUR OWN.",
      description:
        'They delivered our project ahead of schedule and above expectations — truly the gold standard of partnership.',
      author: 'Amanda Smith',
      title: 'IT Director at Instacart',
      imageSrc: `${import.meta.env.BASE_URL}images/human.png`,
    },
    {
      quote: 'WE WERE IMPRESSED BY HOW QUICKLY FISSION UNDERSTOOD OUR INDUSTRY.',
      description: 'Their expertise and agile process helped us increase productivity by 50%.',
      author: 'Keith Messick',
      title: 'CTO of Redis',
      imageSrc: `${import.meta.env.BASE_URL}images/human.png`,
    },
    {
      quote: 'THE PARTNERSHIP HAS BEEN A GAME-CHANGER.',
      description:
        'Fission enabled us to streamline workflows and focus on innovation. Their dedication is unmatched.',
      author: 'Sophia Turner',
      title: 'VP of Engineering at Dropbox',
      imageSrc: `${import.meta.env.BASE_URL}images/human.png`,
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const cardRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.dataset.index);
            setActiveIndex(index);
          }
        });
      },
      {
        threshold: 0.5, // Adjusted to trigger when 50% of the testimonial is visible
        rootMargin: '0px 0px -20% 0px', // Trigger slightly before the testimonial is fully in view
      }
    );

    cardRefs.current.forEach((card) => card && observer.observe(card));
    return () => cardRefs.current.forEach((card) => card && observer.unobserve(card));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <HeroSection
        heroMinH={664}
        heroMinHDesktop={729}
        offset={24}
        subtitle="Testimonials"
        title={
          <span className="inline-block text-white text-[50px] md:text-[60px] lg:text-[100px]">
            WHAT OUR{' '}
            <span className="relative inline-block">
              CLIENTS
              <img
                src={`${import.meta.env.BASE_URL}images/scribble-3.svg`}
                alt=""
                aria-hidden="true"
                className="absolute left-0 -bottom-2 w-full h-auto pointer-events-none select-none"
              />
            </span>{' '}
            SAY
          </span>
        }
      />

      {/* Testimonials Section */}
      <section className="relative">
        <div className="w-full max-w-[1280px] mx-auto px-8 lg:px-8 py-12 md:py-18 font-sans text-gray-900">
          <div className="flex flex-col md:flex-row md:gap-12 items-start">
            {/* Left: BIG testimonials */}
            <div className="flex-1 flex flex-col items-center space-y-12 md:space-y-16">
              {testimonialsData.map((t, i) => (
                <div key={i} className="w-full">
                  <div
                    data-index={i}
                    ref={(el) => (cardRefs.current[i] = el)}
                    className="testimonial-card relative rounded-2xl bg-white px-6 py-8 md:px-10 md:py-12 lg:px-12 lg:py-14 transition-all duration-300 md:max-w-[1000px] lg:max-w-[1080px] mx-auto"
                  >
                    <div className="flex flex-col gap-4 md:gap-5">
                      <div className="flex flex-col md:grid md:grid-cols-[72px_minmax(0,1fr)] md:gap-x-4">
                        <div className="mb-2 md:mb-0 md:pt-1 md:justify-self-start">
                          <img
                            src={`${import.meta.env.BASE_URL}images/comma.svg`}
                            alt=""
                            aria-hidden="true"
                            className="w-10 sm:w-12 md:w-12 lg:w-14 select-none"
                          />
                        </div>
                        <h3 className="md:col-start-2 font-anton uppercase text-3xl sm:text-4xl md:text-5xl leading-tight tracking-tight">
                          {t.quote}
                        </h3>
                        <p className="md:col-start-2 text-lg md:text-xl text-[#1D1D1D] font-dm-sans max-w-3xl mt-3 md:mt-4">
                          {t.description}
                        </p>
                        <div className="md:col-start-2 mt-2">
                          <p className="font-semibold font-dm-sans text-lg">{t.author}</p>
                          <p className="text-[#6b7280] font-dm-sans text-base">{t.title}</p>
                        </div>
                      </div>

                      <div className="mt-3 md:hidden flex justify-center">
                        <img
                          src={t.imageSrc}
                          alt={t.author}
                          className="w-24 h-24 rounded-full object-cover grayscale"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Responsive Divider line except after last testimonial */}
                  {(i < testimonialsData.length - 1 || i === testimonialsData.length - 1) && (
                    <div className="h-[1px] w-[90%] md:w-[900px] bg-[#E3E3E3] rounded-full my-6 md:my-10 mx-auto"></div>
                  )}
                </div>
              ))}
            </div>

            {/* Right: stacked avatars (desktop only) */}
            <div className="hidden md:flex flex-col items-center gap-8 sticky top-0 h-[100vh] justify-center">
              {testimonialsData.map((t, i) => (
                <img
                  key={i}
                  src={t.imageSrc}
                  alt={t.author}
                  className={`rounded-full object-cover transition-all duration-300 ${
                    i === activeIndex
                      ? 'w-32 h-32 grayscale-0 scale-110 ring-4 ring-[#A1F480]'
                      : 'w-24 h-24 grayscale opacity-60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* Banner Section */}
      <Banner />
    </div>
  );
}
