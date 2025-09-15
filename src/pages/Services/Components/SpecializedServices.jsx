import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';

export default function SpecializedServices() {
  const [activeIT, setActiveIT] = useState(null);
  const itemRefs = useRef([]);

  const itServices = [
    {
      title: 'AI & MACHINE LEARNING',
      desc: 'Implement AI/ML solutions for automation, insights, and intelligent systems.',
    },
    {
      title: 'IOT SETUP & MANAGEMENT',
      desc: 'Deploy and manage IoT devices, connectivity, and analytics.',
    },
    {
      title: 'RPA (ROBOTIC PROCESS AUTOMATION)',
      desc: 'Automate repetitive tasks and processes using RPA tools.',
    },
    {
      title: 'BLOCKCHAIN & SMART CONTRACTS',
      desc: 'Build secure blockchain solutions and smart contract systems.',
    },
  ];

  const img = `${import.meta.env.BASE_URL}images/service_1.png`;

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
    setActiveIT((current) => (current === idx ? null : idx));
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
    .desc-wrapper { transition: max-height 0.4s ease-in-out, opacity 0.4s ease-in-out; overflow: hidden; }

    .toggle-btn { appearance: none; -webkit-appearance: none; border: 0; background: transparent; padding: 0; margin: 0; }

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
    <>
      <style>{animationStyles}</style>
      <section className="w-full" style={{ backgroundColor: '#1D1D1D' }}>
        <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 py-16 lg:py-24">
          <div className="grid md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr] gap-x-6 sm:gap-x-10 gap-y-10 items-center md:min-h-[560px] md:content-center">
            <div className="flex flex-col md:h-[560px] lg:h-[680px]">
              <h2
                className="font-anton uppercase mb-6 sm:mb-8 tracking-tight text-[40px] sm:text-[56px] md:text-[72px] lg:text-[80px] leading-[0.98] sm:leading-[0.95]"
                style={{ color: '#E3E3E3' }}
              >
                SPECIALIZED
                <br />
                IT SERVICES
              </h2>

              <div className="min-h-0 flex-1 md:max-h-[400px] lg:max-h-[500px] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pr-1">
                <div className="w-full max-w-full sm:max-w-[620px]">
                  <div className="flex flex-col gap-3">
                    {itServices.map((s, idx) => {
                      const isActive = activeIT === idx;
                      return (
                        <div
                          key={idx}
                          ref={(el) => (itemRefs.current[idx] = el)}
                          className={`service-item w-full rounded-[16px] px-5 md:px-6 py-4 md:py-5 transition-all duration-300 bg-[rgba(227,227,227,0.05)] ${isActive ? 'active' : ''}`}
                        >
                          <div className="flex items-center justify-between relative z-10">
                            <h3
                              className="font-anton text-[20px] sm:text-[22px] md:text-[24px] transition-colors duration-300"
                              style={{ color: isActive ? '#1D1D1D' : '#E3E3E3' }}
                            >
                              {s.title}
                            </h3>

                            <span
                              className={`toggle-icon w-[30px] h-[30px] rounded-full flex items-center justify-center text-[20px] font-bold transition-all duration-300 relative ${
                                isActive ? 'bg-[#1D1D1D] text-white' : 'bg-[#E3E3E3] text-black'
                              }`}
                            >
                              <span
                                className={`rotate-icon ${isActive ? 'animate-plus' : 'animate-minus'}`}
                              >
                                {isActive ? '−' : '+'}
                              </span>

                              <button
                                type="button"
                                aria-expanded={isActive}
                                aria-controls={`svc-desc-${idx}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggle(idx);
                                }}
                                className="absolute inset-0 opacity-0 cursor-pointer focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                              >
                                <span className="sr-only">{isActive ? 'Collapse' : 'Expand'}</span>
                              </button>
                            </span>
                          </div>

                          {s.desc && (
                            <div
                              id={`svc-desc-${idx}`}
                              className="desc-wrapper mt-2"
                              style={{
                                maxHeight: isActive ? '200px' : '0px',
                                opacity: isActive ? 1 : 0,
                              }}
                            >
                              <p className="text-[14px] sm:text-[16px] md:text-[18px] font-dm-sans text-global-4">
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

            <div className="flex justify-center md:justify-end items-center">
              <div className="overflow-hidden rounded-[24px] sm:rounded-[32px] w-[300px] h-[300px] md:w-full md:max-w-[520px] md:h-[360px] lg:max-w-[361px] lg:h-[784px] shadow-[0_12px_30px_rgba(0,0,0,0.20)]">
                <img
                  src={img}
                  alt="Service"
                  className="block w-full h-full object-cover object-center"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
