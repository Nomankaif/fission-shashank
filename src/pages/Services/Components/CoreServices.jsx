// File: src/pages/Services/Components/CoreServices.jsx

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export default function CoreServices() {
  const coreServices = [
    {
      title: 'Software Development',
      desc: 'Build custom software and applications tailored to your requirements.',
    },
    {
      title: 'IT Consulting & Strategy',
      desc: 'Align technology with business goals through expert advice and roadmaps.',
    },
    {
      title: 'IT Staff Augmentation',
      desc: 'Quickly scale your team with our vetted IT professionals and specialists.',
    },
    {
      title: 'DevOps & Automation',
      desc: 'Streamline development pipelines and operations with CI/CD, automation, and best practices.',
    },
    {
      title: 'Cybersecurity Services',
      desc: 'Protect systems and data with robust security assessments, implementations, and monitoring.',
    },
    {
      title: 'Cloud Services',
      desc: 'Enable scalability and flexibility with cloud migration, management, and optimization.',
    },
    {
      title: 'IT Support & Help Desk',
      desc: 'Ensure business continuity with 24/7 support, troubleshooting, and maintenance.',
    },
    {
      title: 'Data Services',
      desc: 'Leverage data analytics, warehousing, and management to unlock insights and drive decisions.',
    },
    {
      title: 'Networking & Infrastructure',
      desc: 'Design and manage reliable IT infrastructure and networks for peak performance.',
    },
  ];

  return (
    <section className="relative w-full max-w-[1102px] mx-auto px-8 pt-8 sm:pt-12 mt-6 mb-12 sm:mb-16 bg-white">
      {/* Heading */}
      <h2 className="font-anton uppercase mb-6 md:mb-10 tracking-tight text-[44px] md:text-[80px] md:leading-none text-[#1D1D1D]">
        CORE IT <br className="md:hidden" />
        <span className="md:ml-3">SERVICES</span>
      </h2>

      {/* Grid wrapper */}
      <div className="relative isolate">
        <MobileCoreServicesCarousel items={coreServices} />

        <div className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 items-stretch relative z-10">
          {coreServices.map((service, idx) => (
            <div key={idx} className="h-full">
              <div
                className="group relative z-10 h-full rounded-xl p-5 transition-all duration-500 flex flex-col bg-global-7
                  hover:bg-[#A1F480] hover:shadow-[0_12px_28px_rgba(0,0,0,0.10)]"
              >
                <div className="relative z-10">
                  <h3 className="text-lg font-anton uppercase tracking-tight relative inline-block text-black">
                    {service.title}
                    <span className="absolute left-0 -bottom-1 h-[2px] w-6 bg-black" />
                  </h3>
                  <p className="mt-2 text-sm font-dm-sans leading-relaxed text-[#1D1D1D]">
                    {service.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Mobile carousel
function MobileCoreServicesCarousel({ items }) {
  const pages = [];
  for (let i = 0; i < items.length; i += 3) pages.push(items.slice(i, i + 3));
  const [[page, direction], setPage] = useState([0, 0]);
  const [activeCard, setActiveCard] = useState(null);

  const prev = () => {
    if (page > 0) setPage([page - 1, -1]);
  };
  const next = () => {
    if (page < pages.length - 1) setPage([page + 1, 1]);
  };
  React.useEffect(() => setActiveCard(null), [page]);
  if (pages.length === 0) return null;

  const pageVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15, staggerDirection: 1 } },
    exit: { opacity: 0, transition: { staggerChildren: 0.15, staggerDirection: -1 } },
  };
  const cardVariants = {
    hidden: (direction) => ({ opacity: 0, x: direction > 0 ? -50 : 50 }),
    visible: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 260, damping: 25 } },
    exit: (direction) => ({
      opacity: 0,
      x: direction < 0 ? 50 : -50,
      transition: { duration: 0.3 },
    }),
  };

  return (
    <div className="md:hidden relative">
      <div className="relative min-h-[560px] pb-16 overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={page}
            custom={direction}
            variants={pageVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute top-0 left-0 w-full space-y-4"
          >
            {pages[page].map((s, i) => (
              <motion.div key={`${s.title}-${i}`} variants={cardVariants}>
                <div
                  onClick={() => setActiveCard(`${page}-${i}`)}
                  className={`rounded-[20px] p-5 cursor-pointer ${activeCard === `${page}-${i}` ? 'bg-[#A1F480] shadow-[0_12px_28px_rgba(0,0,0,0.10)]' : 'bg-global-7'}`}
                >
                  <h3 className="font-anton text-[22px] leading-tight uppercase text-black">
                    {s.title}
                  </h3>
                  <span className="block h-[3px] w-[22px] bg-black mt-2 mb-3" />
                  <p className="text-[14px] italic font-dm-sans text-[#1D1D1D]/80">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="sticky bottom-4 z-50 flex w-full items-center justify-center gap-4 pointer-events-none">
        <button
          onClick={prev}
          aria-label="Previous"
          className={`pointer-events-auto w-12 h-12 rounded-full bg-[#1D1D1D] flex items-center justify-center shadow-md active:scale-95 transition ${page === 0 ? 'opacity-40 pointer-events-none' : ''}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 6L9 12L15 18"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          onClick={next}
          aria-label="Next"
          className={`pointer-events-auto w-12 h-12 rounded-full bg-[#1D1D1D] flex items-center justify-center shadow-md active:scale-95 transition ${page === pages.length - 1 ? 'opacity-40 pointer-events-none' : ''}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 6L15 12L9 18"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
