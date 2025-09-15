// src/components/common/MovingDots.jsx
import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const MovingDots = () => {
  const dotRefs = useRef([]);

  useEffect(() => {
    const targetSection = document.querySelector('#services-section');
    if (!targetSection) return;

    const cards = targetSection.querySelectorAll('[data-service-card]');
    const dots = dotRefs.current;

    dots.forEach((dot, i) => {
      gsap.set(dot, { xPercent: -50, yPercent: -50 });

      gsap.to(dot, {
        scrollTrigger: {
          trigger: targetSection,
          start: 'top 80%', // when services section enters
          end: 'top 20%', // when services section is centered
          scrub: 1,
        },
        x: () => {
          // position dots behind each card
          if (cards[i]) {
            const rect = cards[i].getBoundingClientRect();
            return rect.left + rect.width / 2;
          }
          return window.innerWidth / 2;
        },
        y: () => {
          if (cards[i]) {
            const rect = cards[i].getBoundingClientRect();
            return window.scrollY + rect.top + rect.height / 2;
          }
          return window.innerHeight / 2;
        },
        scale: 6, // expand into background bubbles
        opacity: 0.15, // soft background look
        ease: 'power3.out',
      });
    });
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
      {[0, 1, 2].map((_, i) => (
        <div
          key={i}
          ref={(el) => (dotRefs.current[i] = el)}
          className="absolute w-8 h-8 rounded-full bg-[#A1F480]"
          style={{ top: '0%', left: '50%' }}
        />
      ))}
    </div>
  );
};

export default MovingDots;
