// src/pages/Home/index.jsx
import React, { lazy, Suspense } from 'react';
const TestimonialsSection = lazy(() => import('@/components/common/Testimonal'));
import { Banner } from '@/components/common/Banner';
import ServicesSection from '@/components/common/ServicesSection';
import { Companies } from '@/components/Landing_Components/Companies';
import { Industry } from '@/components/Landing_Components/Industryserve';
import { Process } from '@/components/Landing_Components/Process';
import { Stories } from '@/components/Landing_Components/Stories';
import GreenSplash from '@/components/common/GreenSplash';
import HeroSection from '@/components/common/HeroSection';
import TravelingDots from '@/components/common/TravelingDots';
import TiltCard from '@/components/effects/TiltCard'; // Add this import
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const Home = () => {
  const base = import.meta.env.BASE_URL || '/';

  return (
    <div className="relative">
      {/* Background traveling dots across page; visible over Services section */}
      <TravelingDots />

      {/* Fullscreen scroll-to-reveal splash (Home only) */}
      <GreenSplash />

      {/* Hero Section */}
      <section className="" data-dot-waypoint data-dot-shape="circle">
        <HeroSection
          subtitle="A Powerful Value Proposition"
          title="Empowering Your Business Through Reliable IT innovation"
          underlineImage={`${base}images/scribble-4.svg`}
          description="From IT consulting to cutting-edge development, we leverage technology to fuel your growth and efficiency."
          buttonText="Request a Free Consultation"
          taglineText="Delivering excellence in IT services for 15+ years"
          taglineHighlight="15+ years"
          inlineUnderlineTarget="IT innovation"
          heroMinH={770}
          heroMinHDesktop={893}
        />

        {/* Three-dots accents (Tailwind-powered) */}
        {/* A: subtle indicator near top-left of hero */}
        <div className="hidden">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#A1f480] animate-pulse" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#A1f480] animate-pulse delay-150" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#A1f480] animate-pulse delay-300" />
          </div>
        </div>

        {/* B: floating bottom-right accent using the reusable component */}
        <div className="hidden"></div>
      </section>

      {/* Trusted Companies Section */}
      <Companies />

      {/* What We Do Section */}
      <section id="services-section" data-dot-waypoint data-dot-shape="pill">
        <ServicesSection
          sectionLabel="Our Services"
          sectionTitle="What We Do"
          sectionDescription={
            <>
              <span className="font-semibold">End-to-End IT Solutions</span>: From advisory
              consulting to creative design and emerging tech, Fission provides a one-stop
              partnership for all your digital needs.
            </>
          }
          boxes={[
            {
              title: 'Core IT Services ',
              icon: `${import.meta.env.BASE_URL}images/img_code.svg`,
              bgColor: 'bg-global-4',
              height: 'md:h-[320px] h-[300px]',
              layoutClass: 'lg:w-[36%] lg:mt-[80px]',
              cardProps: { 'data-service-card': true },
            },
            {
              title: 'Specialized IT Services',
              icon: `${import.meta.env.BASE_URL}images/img_artificial_intelligence.svg`,
              bgColor: 'bg-global-3',
              textColor: 'text-white',
              height: 'md:h-[320px] h-[300px]',
              layoutClass: 'sm:w-[350px] h-[300px]',
              cardProps: { 'data-service-card': true },
            },
            {
              title: 'Design Experience Service',
              icon: `${import.meta.env.BASE_URL}images/img_ui_design.svg`,
              bgColor: 'bg-global-8',
              height: 'lg:h-[365px] md:h-[300px] h-[350px]',
              layoutClass: 'sm:w-[350px] lg:mt-[20px] h-[350px]',
              cardProps: { 'data-service-card': true },
            },
          ]}
        />
      </section>

      {/* Industries We Serve Section */}
      <section
        id="industry-section"
        data-dot-waypoint
        data-dot-shape="diamond"
        data-dot-stick-target="#process-section"
        data-dot-stick-side="right"
        data-dot-stick-offset="24"
      >
        <Industry />
      </section>

      {/* Our Approach & Process Section */}
      <section id="process-section" data-dot-waypoint data-dot-shape="square">
        <Process />
      </section>

      {/* Success Stories Section */}
      <section data-dot-waypoint data-dot-shape="rounded">
        <Stories />
      </section>

      <section className="w-full bg-global-10 relative" data-dot-waypoint data-dot-shape="circle">
        <Suspense fallback={null}>
          <TestimonialsSection />
        </Suspense>
      </section>

      <Banner />
    </div>
  );
};

export default Home;