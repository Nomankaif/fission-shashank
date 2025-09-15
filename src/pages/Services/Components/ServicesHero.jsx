// File: src/pages/Services/Components/ServicesHero.jsx

import React, { useEffect, useRef, useState } from 'react';
import HeroSection from '@/components/common/HeroSection';
import Button from '@/components/ui/Button';

function PillCTA() {
  return (
    <Button
      variant="primary"
      size="medium"
      arrowColor="#fff"
      className="bg-white text-black px-[10px] sm:px-[35px] md:px-[50px] py-[4px] sm:py-[6px] md:py-[8px] rounded-[22px]"
    >
      Request a Free Consultation
    </Button>
  );
}

export default function ServicesHero() {
  const underlineRef = useRef(null);
  const [underlineInView, setUnderlineInView] = useState(false);

  useEffect(() => {
    const el = underlineRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setUnderlineInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setUnderlineInView(true),
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section>
      <HeroSection
        heroMinH={664}
        heroMinHDesktop={729}
        offset={24}
        subtitle="Our Services"
        title={
          <span className="inline-block relative text-[50px] md:text-[60px] lg:text-[100px]">
            WHAT{' '}
            <span className="relative inline-block align-baseline">
              <span className="relative inline-block">
                WE DO
                <img
                  ref={underlineRef}
                  src={`${import.meta.env.BASE_URL}images/scribble-3.svg`}
                  alt=""
                  aria-hidden="true"
                  className="absolute left-0 -bottom-2 w-full h-auto pointer-events-none select-none"
                />
              </span>
            </span>
          </span>
        }
        description={
          <div className="mt-8 sm:mt-16 md:mt-24 ml-0 sm:ml-6 md:ml-8 max-w-full sm:max-w-[520px] md:max-w-[480px]">
            <p className="leading-relaxed text-global-4 normal-case text-[16px] sm:text-[18px] md:text-[20px]">
              End-to-End IT Solutions: From advisory consulting to creative design and emerging
              tech, Fission provides a one-stop partnership for all your digital needs.
            </p>

            <div className="mt-5 sm:mt-6 flex justify-start">
              <PillCTA />
            </div>
          </div>
        }
        taglineHighlight="15+ years"
      />
    </section>
  );
}
