// src/Routes.jsx
import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';

import PageFallback from '@components/common/PageFallback';
import RouteErrorBoundary from '@components/common/RouteErrorBoundary';
import GreenSplash from '@components/common/GreenSplash';

import Header from '@components/common/Header';
import { Footer } from '@components/common/Footer';
import ScrollToTop from '@components/common/ScrollToTop';

const HomePage = lazy(() => import('./pages/Home'));
const LoadingPage = lazy(() => import('./pages/Loading_Page'));
const CaseStudies = lazy(() => import('./pages/CaseStudies'));
const Testimonials = lazy(() => import('./pages/Testimonial'));
const Teams = lazy(() => import('./pages/Team'));
const Contactus = lazy(() => import('./pages/Contact'));
const Services = lazy(() => import('./pages/Services'));
const About = lazy(() => import('./pages/About'));

function Shell() {
  const location = useLocation();
  const isHomeRoute = location.pathname.startsWith('/home');

  // Simple full-screen cover so header/footer are hidden while /home loads.
  const HomeCover = () => (
    <div className="fixed inset-0 z-[1100] bg-[#A1F480]" aria-hidden="true" />
  );

  return (
    <>
      <ScrollToTop />
      <Header />
      <main key={location.pathname} id="app-main" className="pt-[var(--header-h,72px)] overflow-x-hidden">
        <RouteErrorBoundary>
        <Suspense fallback={isHomeRoute ? <HomeCover /> : <PageFallback />}>
          <Routes location={location}>
            <Route path="/" element={<LoadingPage />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/about" element={<About />} />
            <Route path="/casestudies" element={<CaseStudies />} />
            <Route path="/testimonial" element={<Testimonials />} />
            <Route path="/team" element={<Teams />} />
            <Route path="/contact" element={<Contactus />} />
            <Route path="/service" element={<Services />} />
          </Routes>
        </Suspense>
        </RouteErrorBoundary>
      </main>
      <Footer />
    </>
  );
}

const AppRoutes = () => {
  // Normalize basename so Router doesn’t get "/new//" or trailing mess
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  return (
    <Router basename={base === '/' ? undefined : base}>
      <Shell />
    </Router>
  );
};

export default AppRoutes;
