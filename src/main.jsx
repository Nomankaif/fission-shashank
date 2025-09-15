// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import '@styles/index.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

try {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
} catch {}

// Make GSAP globally accessible for components that rely on window.gsap
if (typeof window !== 'undefined') {
  // avoid double registration
  if (!window.gsap) {
    window.gsap = gsap;
  }
  if (!window.ScrollTrigger) {
    window.ScrollTrigger = ScrollTrigger;
  }
  if (!gsap.core?.globals?.().ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }
}

ReactDOM?.createRoot(document.getElementById('root'))?.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
