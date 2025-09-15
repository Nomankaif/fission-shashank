// src/pages/CaseStudies/index.jsx
import React, { Suspense, lazy, useState } from 'react';
import { motion } from 'framer-motion';

// Safe lazy helper
const lazySafe = (loader) =>
  lazy(async () => {
    const m = await loader();
    const C = m?.default || m?.Banner || m?.HeroSection; // add other known names if needed
    // If nothing matched, return a harmless empty component instead of crashing
    return { default: C || (() => null) };
  });

// Lazy the heavy/DOM-touchy components
const HeroSection = lazySafe(() => import('@/components/common/HeroSection'));
const Banner = lazySafe(() => import('@/components/common/Banner'));

const casestudies = `${import.meta.env.BASE_URL}images/casestudies.svg`;
const casemobile = `${import.meta.env.BASE_URL}images/casemobile.svg`;

/** Render children only on client to avoid first-load crashes */
function ClientOnly({ children }) {
  const [mounted, setMounted] = useState(false);
  React.useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <>{children}</>;
}

/** Don’t let one component nuke the whole page */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

// Animation variants
const titleVariant = {
  hidden: { x: -100, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.8, ease: 'easeOut' },
  },
};

const descVariant = {
  hidden: { x: 100, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.8, ease: 'easeOut' },
  },
};

const imgVariant = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 1, ease: 'easeOut' },
  },
};

export default function CaseStudies() {
  return (
    <div className="overflow-x-hidden">
      {/* HERO — lazy + client-only so GSAP or window refs don’t crash first load */}
      <section className="relative overflow-x-hidden">
        <ClientOnly>
          <ErrorBoundary
            fallback={
              <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 py-8">
                <div className="h-24 rounded-xl bg-black/5 animate-pulse" />
              </div>
            }
          >
            <Suspense
              fallback={
                <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 py-8">
                  <div className="h-24 rounded-xl bg-black/5 animate-pulse" />
                </div>
              }
            >
              <HeroSection
                heroMinH={664}
                heroMinHDesktop={729}
                offset={24}
                subtitle="Case Studies"
                title={
                  <span className="block max-w-[95vw] break-words whitespace-normal leading-[1.05] text-white text-[42px] sm:text-[50px] md:text-[100px]">
                    case study <span className="text-[#A1F480]">heading</span> comes here..
                  </span>
                }
              />
            </Suspense>
          </ErrorBoundary>
        </ClientOnly>
      </section>

      {/* BODY */}
      <section>
        <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 py-8 font-sans text-gray-900">
          {/* INTRODUCTION */}
          <motion.section
            className="mb-10"
            initial="hidden"
            whileInView="visible"
            exit="hidden"
            viewport={{ once: false, amount: 0.3 }}
          >
            <motion.h2
              className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]"
              variants={titleVariant}
            >
              Introduction
            </motion.h2>
            <motion.p
              className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed"
              variants={descVariant}
            >
              The digital marketing landscape is ever-evolving, driven by rapid advancements in
              technology and changing consumer behaviors. In 2024, marketers must adapt swiftly and
              leverage tools to remain relevant in the competitive digital realm. From AI-driven
              strategies to hyper-personalization, this blog explores the key developments shaping
              the future of digital marketing and the actionable insights to help businesses thrive
              in this dynamic environment.
            </motion.p>
          </motion.section>

          {/* 1. AI-POWERED REVOLUTION */}
          <motion.section
            className="mb-10"
            initial="hidden"
            whileInView="visible"
            exit="hidden"
            viewport={{ once: false, amount: 0.3 }}
          >
            <motion.h3
              className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]"
              variants={titleVariant}
            >
              1. AI-Powered Revolution
            </motion.h3>
            <motion.p
              className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed"
              variants={descVariant}
            >
              Artificial Intelligence (AI) continues to transform the digital marketing landscape in
              unprecedented ways in 2024. AI is expected to enhance customer targeting, streamline
              campaign creation, and provide more comprehensive data analysis for precise
              decision-making. By automating routine tasks and delivering predictive insights, AI
              allows marketers to focus on creative and strategic endeavors. Businesses leveraging
              AI in their marketing will gain a significant competitive edge in the years ahead.
            </motion.p>
          </motion.section>

          {/* IMAGE SECTION */}
          <motion.section
            className="mb-10"
            initial="hidden"
            whileInView="visible"
            exit="hidden"
            viewport={{ once: false, amount: 0.3 }}
          >
            <motion.h3
              className="uppercase mb-3 font-anton text-[22px] sm:text-[40px]"
              variants={titleVariant}
            >
              Maximized Efficiency Through Retargeting and High-Performing Keywords.
            </motion.h3>
            <motion.div className="rounded-xl overflow-hidden shadow-lg" variants={imgVariant}>
              {/* Mobile */}
              <img
                src={casemobile}
                alt="Marketing Team (mobile)"
                className="w-full object-cover block sm:hidden"
                loading="lazy"
                width={800}
                height={600}
              />
              {/* Tablet/Laptop */}
              <img
                src={casestudies}
                alt="Marketing Team (desktop)"
                className="w-full object-cover hidden sm:block"
                loading="lazy"
                width={1280}
                height={720}
              />
            </motion.div>
          </motion.section>

          {/* 2. THE RISE OF HYPER-PERSONALIZATION */}
          <motion.section
            className="mb-10"
            initial="hidden"
            whileInView="visible"
            exit="hidden"
            viewport={{ once: false, amount: 0.3 }}
          >
            <motion.h3
              className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]"
              variants={titleVariant}
            >
              2. The Rise of Hyper-Personalization
            </motion.h3>
            <motion.p
              className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed"
              variants={descVariant}
            >
              In an online ecosystem oversaturated with content, personalization has become a key
              differentiator. Hyper-personalization goes beyond addressing customers by name,
              providing individualized recommendations and interactive experiences based on
              real-time behavior. By leveraging browsing history and location-based targeting,
              brands can foster stronger emotional connections and drive customer loyalty.
            </motion.p>
          </motion.section>

          {/* 3. THE GROWTH OF VOICE AND VISUAL SEARCH */}
          <motion.section
            className="mb-10"
            initial="hidden"
            whileInView="visible"
            exit="hidden"
            viewport={{ once: false, amount: 0.3 }}
          >
            <motion.h3
              className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]"
              variants={titleVariant}
            >
              3. The Growth of Voice and Visual Search
            </motion.h3>
            <motion.p
              className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed"
              variants={descVariant}
            >
              As technology evolves, voice and visual search capabilities are reshaping how users
              find and interact with content. Marketers must optimize for conversational keywords
              and image recognition algorithms to capture this growing audience.
            </motion.p>
          </motion.section>

          {/* 4. INTERACTIVE AND IMMERSIVE CONTENT */}
          <motion.section
            className="mb-10"
            initial="hidden"
            whileInView="visible"
            exit="hidden"
            viewport={{ once: false, amount: 0.3 }}
          >
            <motion.h3
              className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]"
              variants={titleVariant}
            >
              4. Interactive and Immersive Content
            </motion.h3>
            <motion.p
              className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed"
              variants={descVariant}
            >
              Static content is no longer enough to keep audiences engaged. In the fast-paced
              digital world of 2024, interactive and immersive content formats—such as gamification,
              augmented reality (AR), and virtual reality (VR)—are dominating brand engagement
              strategies.
            </motion.p>
          </motion.section>

          {/* 5. SUSTAINABILITY AND ETHICAL MARKETING */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            exit="hidden"
            viewport={{ once: false, amount: 0.3 }}
          >
            <motion.h3
              className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]"
              variants={titleVariant}
            >
              5. Sustainability and Ethical Marketing
            </motion.h3>
            <motion.p
              className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed"
              variants={descVariant}
            >
              Modern consumers increasingly base their purchasing decisions on ethical values,
              making sustainability and ethics critical to brand perception. Companies that
              transparently communicate their corporate responsibility efforts are building trust
              and long-term loyalty.
            </motion.p>
          </motion.section>
        </div>
      </section>

      {/* BANNER — lazy + client-only as well */}
      <section>
        <ClientOnly>
          <ErrorBoundary fallback={<div className="h-24" />}>
            <Suspense fallback={<div className="h-24" />}>
              <Banner />
            </Suspense>
          </ErrorBoundary>
        </ClientOnly>
      </section>
    </div>
  );
}
