// File: src/pages/Services/Components/DesignServices.jsx
import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';

export default function DesignServices() {
  const [activeDesign, setActiveDesign] = useState(null);
  const itemRefs = useRef([]);

  const designServices = [
    {
      title: 'UI/UX DESIGN',
      desc: 'Craft intuitive user interfaces and experiences that delight customers.',
    },
    {
      title: 'PRODUCT DESIGN',
      desc: 'Create functional, market-ready product designs that engage users.',
    },
    {
      title: 'BRANDING & VISUAL DESIGN',
      desc: 'Develop a strong visual identity for your business.',
    },
    {
      title: 'DESIGN SYSTEMS & PROTOTYPING',
      desc: 'Standardize design with reusable systems and rapid prototypes.',
    },
  ];

  const img = `${import.meta.env.BASE_URL}images/service_2.png`;

  useLayoutEffect(() => {
    itemRefs.current.forEach((item) => {
      if (!item) return;
      const icon = item.querySelector('.toggle-icon');
      if (!icon) return;
      const itemRect = item.getBoundingClientRect();
      const iconRect = icon.getBoundingClientRect();
      const x = iconRect.left + iconRect.width / 2 - itemRect.left;
      const y = iconRect.top + iconRect.height / 2 - itemRect.top;
      item.style.setProperty('--x', `${x}px`);
      item.style.setProperty('--y', `${y}px`);
    });
  }, []);

  useEffect(() => {
    const onResize = () => {
      itemRefs.current.forEach((item) => {
        if (!item) return;
        const icon = item.querySelector('.toggle-icon');
        if (!icon) return;
        const itemRect = item.getBoundingClientRect();
        const iconRect = icon.getBoundingClientRect();
        const x = iconRect.left + iconRect.width / 2 - itemRect.left;
        const y = iconRect.top + iconRect.height / 2 - itemRect.top;
        item.style.setProperty('--x', `${x}px`);
        item.style.setProperty('--y', `${y}px`);
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleToggle = (idx) => {
    const item = itemRefs.current[idx];
    if (item) {
      const icon = item.querySelector('.toggle-icon');
      if (icon) {
        const itemRect = item.getBoundingClientRect();
        const iconRect = icon.getBoundingClientRect();
        const x = iconRect.left + iconRect.width / 2 - itemRect.left;
        const y = iconRect.top + iconRect.height / 2 - itemRect.top;
        item.style.setProperty('--x', `${x}px`);
        item.style.setProperty('--y', `${y}px`);
      }
    }
    setActiveDesign((cur) => (cur === idx ? null : idx));
  };

  // icon keyboard support
  const onIconKey = (idx) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggle(idx);
    }
  };

  const animationStyles = `
    .service-item {
      position: relative;
      overflow: hidden;
      z-index: 1;
      --x: 100%;
      --y: 50%;
    }

    .service-item::before {
      content: '';
      position: absolute;
      inset: 0;
      background-color: #A1F480;
      clip-path: circle(0% at var(--x) var(--y));
      transition: clip-path 0.5s cubic-bezier(0.4,0,0.2,1);
      z-index: -1;
    }

    .service-item.active::before {
      clip-path: circle(150% at var(--x) var(--y));
    }

    .desc-wrapper {
      opacity: 0;
      max-height: 0;
      overflow: hidden;
      transition: opacity 0.5s ease-in-out 0s, max-height 0.5s ease-in-out 0s;
    }

    .service-item.active .desc-wrapper {
      opacity: 1;
      max-height: 200px;
      transition: opacity 0.5s ease-in-out 0.5s, max-height 0.5s ease-in-out 0.5s;
    }

    .toggle-icon {
      transform-origin: 50% 50%;
    }

    @keyframes rotate360 {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @keyframes rotateMinus360 {
      from { transform: rotate(0deg); }
      to { transform: rotate(-360deg); }
    }

    .rotate-icon {
      display: inline-block;
      transition: transform 0.5s ease-in-out;
    }

    .rotate-icon.animate-plus {
      animation: rotate360 0.5s forwards;
    }

    .rotate-icon.animate-minus {
      animation: rotateMinus360 0.5s forwards;
    }
  `;

  return (
    <section className="w-full bg-white">
      <style>{animationStyles}</style>
      <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid md:grid-cols-2 gap-x-8 sm:gap-x-12 items-center md:min-h-[560px] md:content-center">
          <div className="order-2 md:order-1 flex justify-center md:justify-start pt-[25px] md:pt-0">
            <div
              className="rounded-[24px] sm:rounded-[32px] overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.20)]
                         w-[300px] h-[300px]
                         md:w-full md:max-w=[520px] md:h-[360px]
                         lg:max-w-[361px] lg:h-[784px]"
            >
              <img
                src={img}
                alt="Design Services"
                loading="lazy"
                className="block w-full h-full object-cover object-center"
              />
            </div>
          </div>

          <div className="order-1 md:order-2 md:pl-6 lg:pl-8 flex flex-col md:h-[560px] lg:h-[640px]">
            <h2
              className="font-anton uppercase tracking-tight
                         text-[40px] sm:text-[56px] md:text-[72px] lg:text-[76px]
                         leading-[0.98] sm:leading-[0.95] mb-6 sm:mb-8
                         md:-ml-[40px] lg:-ml-[120px]"
              style={{ color: '#1D1D1D' }}
            >
              DESIGN & EXPERIENCE
              <br />
              SERVICES
            </h2>

            <div className="min-h-0 flex-1 overflow-visible pr-1 md:-ml-[40px] lg:-ml-[120px]">
              <div className="w-full">
                <div className="flex flex-col gap-3">
                  {designServices.map((s, idx) => {
                    const isActive = activeDesign === idx;
                    return (
                      <div
                        key={idx}
                        ref={(el) => (itemRefs.current[idx] = el)}
                        className={`service-item w-full rounded-[16px] px-5 md:px-6 py-4 md:py-5 ${
                          isActive ? 'active' : ''
                        } bg-[#E3E3E3]/30 cursor-default`}
                      >
                        <div className="flex items-center justify-between">
                          <h3
                            className="font-anton text-[20px] sm:text-[22px] md:text-[24px]"
                            style={{ color: '#1D1D1D' }}
                          >
                            {s.title}
                          </h3>

                          {/* Only the icon behaves like a button */}
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={() => handleToggle(idx)}
                            onKeyDown={onIconKey(idx)}
                            aria-label={isActive ? 'Collapse item' : 'Expand item'}
                            className={`toggle-icon w-[30px] h-[30px] rounded-full flex items-center justify-center text-[20px] font-bold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 cursor-pointer ${
                              isActive ? 'bg-[#1D1D1D] text-white' : 'bg-[#E3E3E3] text-black'
                            }`}
                          >
                            <span
                              className={`rotate-icon ${isActive ? 'animate-plus' : 'animate-minus'}`}
                            >
                              {isActive ? '−' : '+'}
                            </span>
                          </span>
                        </div>

                        {s.desc && (
                          <div className="desc-wrapper mt-2">
                            <p
                              className="text-[14px] sm:text-[16px] md:text-[18px] font-dm-sans"
                              style={{ color: '#1D1D1D' }}
                            >
                              {s.desc}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
