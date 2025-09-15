// src/components/Landing_Components/Process.jsx
import React, { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import Button from '../ui/Button';

/** Plus/minus icon — rotates the plus into a minus on click */
function PlusMinusIcon({ open, onClick, duration = 300, className = "" }) {
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    // Forward rotation when opening, reverse rotation when closing
    setRotation((prev) => prev + (open ? 360 : -360));
  }, [open]);

  return (
    <span
      onClick={onClick}
      className={`relative inline-flex items-center justify-center rounded-full border border-global-10 text-global-10 hover:bg-global-10 hover:text-global-1 transition-colors w-9 h-9 sm:w-11 sm:h-11 cursor-pointer ${className}`}
    >
      <span
        style={{
          transition: `transform ${duration}ms ease`,
          transform: `rotate(${rotation}deg)`,
        }}
        className="block relative w-full h-full"
      >
        {/* Horizontal line (always visible) */}
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-current rounded w-[14px] h-[2px] sm:w-[18px] sm:h-[2px]" />

        {/* Vertical line (fades out when open, visible when closed) */}
        <span
          style={{
            transition: `opacity ${duration}ms ease`,
            opacity: open ? 0 : 1, // Hide when open, show when closed
          }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-current rounded w-[14px] h-[2px] sm:w-[18px] sm:h-[2px] rotate-90"
        />
      </span>
    </span>
  );
}

export const Process = () => {
  const base = import.meta.env.BASE_URL || '/';
  const sectionRef = useRef(null);

  const stepsData = [
    {
      id: 1,
      number: '01.',
      title: 'Discover & Strategize',
      description:
        'Understand client goals, analyze requirements, and create a strategic project roadmap.',
    },
    {
      id: 2,
      number: '02.',
      title: 'Design & Prototype',
      description:
        'Translate ideas into wireframes, prototypes, or system designs with iterative feedback loops.',
    },
    {
      id: 3,
      number: '03.',
      title: 'Develop & Implement',
      description: 'Convert designs into functional products with clean and scalable code.',
    },
    {
      id: 4,
      number: '04.',
      title: 'Test & Refine',
      description:
        'Thoroughly test for bugs, optimize performance, and refine for the best user experience.',
    },
    {
      id: 5,
      number: '05.',
      title: 'Launch & Support',
      description: 'Deploy to production, monitor performance, and provide long-term support.',
    },
  ];

  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const [openSteps, setOpenSteps] = useState(stepsData.map(() => false));

  // Intersection Observer for detecting when section is in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        setIsSectionVisible(entry.isIntersecting);
      },
      { threshold: 0 } // Trigger when the section enters or leaves the viewport completely
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  // GSAP animation on section visibility
  useEffect(() => {
    if (isSectionVisible) {
      // Animate header parts with stagger
      gsap.fromTo(
        '.header-label',
        { opacity: 0, x: -100 },
        { opacity: 1, x: 0, duration: 1, ease: 'power2.out' }
      );
      gsap.fromTo(
        '.header-title1',
        { opacity: 0, x: -100 },
        { opacity: 1, x: 0, duration: 1, ease: 'power2.out', delay: 0.2 }
      );
      gsap.fromTo(
        '.header-title2',
        { opacity: 0, x: -100 },
        { opacity: 1, x: 0, duration: 1, ease: 'power2.out', delay: 0.4 }
      );
      gsap.fromTo(
        '.header-underline',
        { opacity: 0, x: -100 },
        { opacity: 1, x: 0, duration: 1, ease: 'power2.out', delay: 0.6 }
      );
      gsap.fromTo(
        '.header-desc',
        { opacity: 0, x: -100 },
        { opacity: 1, x: 0, duration: 1, ease: 'power2.out', delay: 0.8 }
      );

      stepsData.forEach((step) => {
        // Animate the number, title, and icon all at once (left-to-right transition)
        gsap.fromTo(
          `.step-${step.id} .step-number, .step-${step.id} .step-title, .step-${step.id} .step-icon`,
          { opacity: 0, x: -100 }, // Start off-screen to the left
          {
            opacity: 1,
            x: 0, // Move to normal position
            duration: 1,
            ease: 'power2.out', // Smooth easing
          }
        );

        // Animate the divider with scaleX for left-to-right growth
        gsap.fromTo(
          `.step-${step.id} .step-divider`,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 1,
            ease: 'power2.out',
          }
        );
      });
    } else {
      // Animate out to initial states when out of view
      gsap.to('.header-label', { opacity: 0, x: -100, duration: 1, ease: 'power2.in' });
      gsap.to('.header-title1', {
        opacity: 0,
        x: -100,
        duration: 1,
        ease: 'power2.in',
        delay: 0.2,
      });
      gsap.to('.header-title2', {
        opacity: 0,
        x: -100,
        duration: 1,
        ease: 'power2.in',
        delay: 0.4,
      });
      gsap.to('.header-underline', {
        opacity: 0,
        x: -100,
        duration: 1,
        ease: 'power2.in',
        delay: 0.6,
      });
      gsap.to('.header-desc', { opacity: 0, x: -100, duration: 1, ease: 'power2.in', delay: 0.8 });

      stepsData.forEach((step) => {
        gsap.to(
          `.step-${step.id} .step-number, .step-${step.id} .step-title, .step-${step.id} .step-icon`,
          { opacity: 0, x: -100, duration: 1, ease: 'power2.in' }
        );
        gsap.to(`.step-${step.id} .step-divider`, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1,
          ease: 'power2.in',
        });
      });
    }
  }, [isSectionVisible]);

  return (
    <section ref={sectionRef} className="w-full bg-global-1 relative">
      {/* right decoration */}
      <div className="absolute right-0 hidden md:block top-0 w-[156px] md:w-[208px] h-[375px] md:h-[500px]">
       <img
  src={`${base}images/img_mask_group.png`}
  alt=""
  className="w-full h-full object-cover rotate-180" // Added rotate-180
/>
      </div>

      <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 relative z-10">
        <div className="py-[38px] md:py-[50px]">
          <div className="flex flex-col">
            {/* label */}
            <div className="bg-global-4 rounded-[16px] px-[20px] py-[2px] mb-[20px] w-[132px] header-label">
              <span className="text-[18px] font-dm-sans font-bold text-center uppercase text-global-2">
                process
              </span>
            </div>

            {/* header */}
            <div className="flex flex-col lg:flex-row justify-center items-center gap-[30px] lg:gap-[60px] w-full mb-[48px]">
              <div className="flex flex-col items-start w-full lg:w-auto">
                <h2 className="text-[60px] md:text-[80px] font-anton uppercase text-global-8 leading-none header-title1">
                  Our Approach
                </h2>
                <h2 className="text-[65px] md:text-[80px] font-anton uppercase text-global-8 leading-none header-title2">
                  & Process
                </h2>
                <img
                  src={`${import.meta.env.BASE_URL}images/process_underline.svg`}
                  alt=""
                  className="w-[168px] md:w-[224px] h-[38px] md:h-[50px] -mt-[12px] ml-[90px] header-underline"
                />
              </div>
              <div className="w-full lg:w-[46%] lg:self-end mr-12">
                <p className="text-[14px] md:text-[16px] font-dm-sans text-left text-global-4 mb-[38px] ml-6 header-desc">
                  At Fission, our process is both innovative and transparent. We believe in working
                  closely with our clients at every step to ensure solutions are perfectly aligned
                  with business goals.
                </p>
              </div>
            </div>

            {/* steps */}
            <div className="w-full max-w-[1102px]">
              {stepsData.map((step) => {
                const isOpen = openSteps[step.id - 1];
                return (
                  <div
                    key={step.id}
                    className={`relative overflow-visible mb-[18px] step-${step.id}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between sm:h-[90px]">
                      {/* number + title + icon */}
                      <div className="flex w-full items-center justify-between">
                        <div className="flex items-center gap-[10px]">
                          {/* number */}
                          <span className="text-[11px] sm:text-[12px] md:text-[13px] font-dm-sans italic text-global-5 step-number">
                            {step.number}
                          </span>

                          <h3 className="text-[28px] sm:text-[34px] md:text-[42px] font-anton uppercase text-global-8 whitespace-nowrap step-title">
                            {step.title}
                          </h3>
                        </div>
                        <PlusMinusIcon
                          open={isOpen}
                          onClick={() => {
                            setOpenSteps((prev) =>
                              prev.map((v, i) => (i === step.id - 1 ? !v : false))
                            );
                          }}
                          className="step-icon shrink-0 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* floating description (desktop) */}
                    <div
                      className={`hidden sm:block absolute top-1/2 -translate-y-1/2 text-global-4 w-1/3 transition-all duration-300 ${isOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}
                      style={{ right: 60, maxWidth: '360px' }}
                    >
                      <p className="text-[15px] md:text-[17px] leading-[22px] text-left max-w-[560px] line-clamp-3">
                        {step.description}
                      </p>
                    </div>

                    {/* mobile description */}
                    <p
                      className={`sm:hidden overflow-hidden transition-all duration-300 text-[13px] text-global-4 ml-8 line-clamp-3 ${isOpen ? 'max-h-32 opacity-100' : 'max-h-0 opacity-0'}`}
                    >
                      {step.description}
                    </p>

                    {/* divider */}
                    <div
                      className="w-full h-[1px] bg-global-7 mt-[8px] step-divider"
                      style={{
                        transformOrigin: 'left center',
                        transform: 'scaleX(0)',
                        willChange: 'transform',
                      }}
                    />
                  </div>
                );
              })}

              {/* CTA */}
              <div className="flex justify-end mt-[48px]">
                <Button
                  variant="outline"
                  size="medium"
                  arrowColor="#fff"
                  rightImage={null}
                  className="border border-global-10 text-global-10 px-[35px] py-[6px] rounded-[24px]"
                >
                  Start a Project Now
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* left decoration */}
      <div className="absolute left-0 bottom-0 md:block hidden">
        <img
          src={`${base}images/img_mask_group.png`}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>
    </section>
  );
};
