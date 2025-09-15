// src/pages/Services/index.jsx

import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Banner } from '@/components/common/Banner';
import ServicesHero from './Components/ServicesHero';
import CoreServices from './Components/CoreServices';
import SpecializedServices from './Components/SpecializedServices';
import DesignServices from './Components/DesignServices';

// Lazy-load anything DOM-hungry
const TestimonialsSection = lazy(() => import('@/components/common/Testimonal'));

/* ---------- ClientOnly & ErrorBoundary ---------- */
function ClientOnly({ children }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <>{children}</>;
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    // Optional: log error
    // console.error('Testimonials crash:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

export default function Services() {
  return (
    <div>
      <ServicesHero />
      <CoreServices />
      <SpecializedServices />
      <DesignServices />

      {/* Testimonials (lazy, client-only, safe fallback) */}
      <section className="w-full bg-global-10 relative pt-10 sm:pt-12 pb-16 sm:pb-20">
        <div className=" ">
          <ClientOnly>
            <ErrorBoundary fallback={<div className="h-40 rounded-xl bg-black/5 animate-pulse" />}>
              <Suspense fallback={<div className="h-40 rounded-xl bg-black/5 animate-pulse" />}>
                <TestimonialsSection />
              </Suspense>
            </ErrorBoundary>
          </ClientOnly>
        </div>
      </section>

      <Banner />
    </div>
  );
}
