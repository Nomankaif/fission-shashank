// src/components/common/TravelingDots.jsx
import React, { useEffect, useRef, useState } from 'react';

const TravelingDots = () => {
  const dotsContainerRef = useRef(null);
  const [isGsapReady, setIsGsapReady] = useState(false);
  const [greenLinePositions, setGreenLinePositions] = useState(null);
  // keep a stable reference to the scroll handler for cleanup
  const fastScrollHandlerRef = useRef(null);
  const scrollTimeoutRef = useRef(null);

  // 1. GSAP Loading and Initialization
  useEffect(() => {
    if (window.gsap && window.ScrollTrigger) {
      if (!window.gsap.plugins.ScrollTrigger) {
        window.gsap.registerPlugin(window.ScrollTrigger);
      }
      setIsGsapReady(true);
      return;
    }

    const loadScript = (src) =>
      new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
        document.head.appendChild(script);
      });

    if (!window.gsapLoadingPromise) {
      window.gsapLoadingPromise = loadScript(
        'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js'
      ).then(() =>
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js')
      );
    }

    window.gsapLoadingPromise
      .then(() => {
        if (window.gsap && window.ScrollTrigger) {
          window.gsap.registerPlugin(window.ScrollTrigger);
          setIsGsapReady(true);
        }
      })
      .catch((error) => console.error('Failed to load GSAP scripts:', error));
  }, []);

  // 2. Green Line Position Event Listener
  useEffect(() => {
    const handleGreenLinePositions = (event) => {
      setGreenLinePositions(event.detail);
      console.log('Received green line positions:', event.detail);
    };

    window.addEventListener('industryGreenLinePositions', handleGreenLinePositions);

    return () => {
      window.removeEventListener('industryGreenLinePositions', handleGreenLinePositions);
    };
  }, []);

  // 3. Main Animation Effect
  useEffect(() => {
    if (!isGsapReady) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const dotsContainer = dotsContainerRef.current;

    if (!dotsContainer) return;

    let killed = false;
    let mainTimeline;
    let splitBallLeft, splitBallRight;

    // 4. Element Check Function
    const checkElements = () => {
      if (killed) return;

      const servicesSection = document.querySelector('#services-section');
      const serviceCards = document.querySelectorAll('[data-service-card]');
      const industrySection = document.querySelector('#industry-section');

      if (servicesSection && serviceCards.length >= 3 && industrySection) {
        initializeDots(servicesSection, serviceCards, industrySection);
      } else {
        console.log('⏰ Elements not ready, retrying...', {
          servicesSection: !!servicesSection,
          serviceCards: serviceCards.length,
          industrySection: !!industrySection
        });
        setTimeout(checkElements, 100);
      }
    };

    // 5. Main Dots Initialization Function
    const initializeDots = (servicesSection, serviceCards, industrySection) => {
      console.log('🚀 Initializing dots animation...');

      // 5a. Get all dot elements
      const greenDot = dotsContainer.querySelector('.green-dot');
      const blackDot = dotsContainer.querySelector('.black-dot');
      const greyDot = dotsContainer.querySelector('.grey-dot');
      const allDots = [greenDot, blackDot, greyDot];

      const newGreenDot = dotsContainer.querySelector('.new-green-dot');
      const newBlackDot = dotsContainer.querySelector('.new-black-dot');
      const newGreyDot = dotsContainer.querySelector('.new-grey-dot');
      const newDots = [newGreenDot, newBlackDot, newGreyDot];

      const newGreenBall = dotsContainer.querySelector('.new-green-ball');

      // Get references to the split balls
      splitBallLeft = dotsContainer.querySelector('.split-green-ball-left');
      splitBallRight = dotsContainer.querySelector('.split-green-ball-right');

      console.log('✅ Found elements:', {
        allDots: allDots.filter(Boolean).length,
        newDots: newDots.filter(Boolean).length,
        newGreenBall: !!newGreenBall,
        splitBalls: !!(splitBallLeft && splitBallRight)
      });

      // 5b. Initial GSAP settings for all dots
      gsap.set(allDots, {
        position: 'fixed',
        top: '5vh',
        left: '50%',
        xPercent: -50,
        yPercent: -50,
        zIndex: 1000,
        scale: 1,
        opacity: 0,
      });

      gsap.set(newDots, {
        position: 'fixed',
        left: '50%',
        xPercent: -50,
        yPercent: -50,
        zIndex: 1000,
        opacity: 0,
      });

      gsap.set(newGreenBall, {
        position: 'fixed',
        left: '50%',
        xPercent: -50,
        yPercent: -50,
        zIndex: 1000,
        opacity: 0,
      });

      // Initial setup for split balls
      gsap.set([splitBallLeft, splitBallRight], {
        position: 'fixed',
        left: '50%',
        xPercent: -50,
        yPercent: -50,
        zIndex: 1001,
        opacity: 0,
        scale: 1,
      });

      gsap.set(greenDot, { x: -50 });
      gsap.set(blackDot, { x: 0 });
      gsap.set(greyDot, { x: 50 });

      // 6. Helper Functions for Positioning
      const getCardTargetPosition = (card) => {
        if (!card) return { x: 0, y: 0 };
        const rect = card.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 - window.innerWidth / 2,
          y: rect.top - window.innerHeight * 0.05,
        };
      };

      const getCardBottomPosition = (card) => {
        if (!card) return { x: 0, y: 0 };
        const rect = card.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 - window.innerWidth / 2,
          y: rect.bottom,
        };
      };

      const getIndustryTopPosition = () => {
        const rect = industrySection.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2 - window.innerWidth / 2,
          y: rect.top + rect.height * 0.15,
        };
      };

      // Helper function to check if we're within industry section bounds
      const isWithinIndustrySection = () => {
        const rect = industrySection.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        
        // Consider "within bounds" when industry section is at least partially visible
        return rect.bottom > 0 && rect.top < viewportHeight;
      };

      // FIXED: Clean horizontal split positioning
      const getSplitTargetPositions = () => {
        const industryRect = industrySection.getBoundingClientRect();
        const centerX = industryRect.left + industryRect.width / 2 - window.innerWidth / 2;
        // Use the same y position as the newGreenBall at the start of the split
        const centerY = getIndustryTopPosition().y; // Fixed to match starting y

        // Calculate horizontal offset based on screen size
        let horizontalOffset;
        if (window.innerWidth <= 1024) {
          horizontalOffset = window.innerWidth * 0.35;
        } else {
          horizontalOffset = Math.min(industryRect.width * 0.45, window.innerWidth * 0.35);
        }

        return {
          left: {
            x: centerX - horizontalOffset,
            y: centerY // Keep y constant for horizontal movement
          },
          right: {
            x: centerX + horizontalOffset,
            y: centerY // Keep y constant for horizontal movement
          }
        };
      };

      // 7. Initial Dots Fade-in Animation
      gsap.to(allDots, {
        opacity: 1,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: servicesSection,
          start: 'top 90%',
          toggleActions: 'play none none reverse',
        },
      });

      // 8. Main Timeline for Dot Movement
      mainTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: servicesSection,
          start: 'top 80%',
          end: 'bottom 80%',
          scrub: 0.3,
          onUpdate: (self) => {
            const progress = self.progress;

            // 8a. Flight phase: dots move to their cards until ~50% of section progress
            allDots.forEach((dot, i) => {
              const card = serviceCards[i];
              if (!card) return;

              const flightProgress = gsap.utils.mapRange(0, 0.5, 0, 1, progress, true);
              const endY = getCardTargetPosition(card).y;

              // 8b. Signal arrival to the card when the dot reaches the top
              const arrivedNow = flightProgress >= 0.999;
              const already = card.dataset.dotArrived === 'true';

              if (arrivedNow && !already) {
                card.dataset.dotArrived = 'true';
                card.dispatchEvent(new CustomEvent('dotArrival', { detail: { arrived: true } }));
              } else if (!arrivedNow && already) {
                card.dataset.dotArrived = 'false';
                card.dispatchEvent(new CustomEvent('dotArrival', { detail: { arrived: false } }));
              }

              // 8c. Animate dot movement with bobbing effect
              if (flightProgress < 1) {
                const trackingY = gsap.utils.interpolate(0, endY, flightProgress);

                let bobbingY = 0;
                if (progress > 0 && progress < 0.5) {
                  const v = Math.abs(self.getVelocity());
                  const amp = gsap.utils.clamp(6, 22, 8 + v / 120);
                  bobbingY = Math.sin(flightProgress * Math.PI * 2) * amp;
                }

                gsap.set(dot, { y: trackingY + bobbingY, opacity: 1, scale: 1 });
              } else {
                gsap.set(dot, { opacity: 0 });
              }
            });

            // 8d. Hand-off to newborn grey dot traveling to industry section
            const exitProgress = gsap.utils.mapRange(0.9, 1, 0, 1, progress, true);
            if (exitProgress > 0) {
              const greyDot = newDots[2];
              if (greyDot) {
                const grayCardRect = serviceCards[2].getBoundingClientRect();
                const startPos = {
                  x: grayCardRect.left + grayCardRect.width / 2 - window.innerWidth / 2,
                  y: grayCardRect.bottom - window.innerHeight / 80,
                };

                const fillStartTarget = {
                  x: industrySection.getBoundingClientRect().left +
                    industrySection.getBoundingClientRect().width * 0.5 -
                    window.innerWidth / 2,
                  y: industrySection.getBoundingClientRect().top +
                    industrySection.getBoundingClientRect().height * 0.04 -
                    window.innerHeight * 0.05,
                };

                const targetX = gsap.utils.interpolate(startPos.x, fillStartTarget.x, exitProgress);
                const targetY = gsap.utils.interpolate(startPos.y, fillStartTarget.y, exitProgress);
                const opacity = exitProgress > 0.99 ? 0 : 1;

                gsap.set(greyDot, { x: targetX, y: targetY, opacity: opacity, zIndex: exitProgress > 0.1 ? 1000 : 900 });
              }

              gsap.set([newGreenDot, newBlackDot], { opacity: 0 });
            } else {
              gsap.set(newDots, { opacity: 0 });
            }
          },

          onLeave: () => {
            gsap.set(allDots, { opacity: 0 });
            gsap.set(newDots, { opacity: 0 });

            // Reset dot positions
            gsap.set(allDots, {
              x: 0,
              y: 0,
              scale: 1
            });
            gsap.set(greenDot, { x: -50 });
            gsap.set(blackDot, { x: 0 });
            gsap.set(greyDot, { x: 50 });
          },

          onLeaveBack: () => {
            gsap.set(allDots, { opacity: 0 });
            gsap.set(newDots, { opacity: 0 });

            // Reset dot positions
            gsap.set(allDots, {
              x: 0,
              y: 0,
              scale: 1
            });
            gsap.set(greenDot, { x: -50 });
            gsap.set(blackDot, { x: 0 });
            gsap.set(greyDot, { x: 50 });
          }
        },
      });

      // 9. Horizontal Movement Timeline
      mainTimeline
        .to(
          greenDot,
          { duration: 0.5, ease: 'circ.out', x: () => getCardTargetPosition(serviceCards[0]).x },
          0
        )
        .to(
          blackDot,
          { duration: 0.5, ease: 'circ.out', x: () => getCardTargetPosition(serviceCards[1]).x },
          0.05
        )
        .to(
          greyDot,
          { duration: 0.5, ease: 'circ.out', x: () => getCardTargetPosition(serviceCards[2]).x },
          0.1
        );

      // 10. RESTRICTED HORIZONTAL SPLIT ANIMATION - ONLY IN INDUSTRY SECTION
      let splitTimeline = null;
      let isInIndustryBounds = false;

      const cleanupSplitAnimation = () => {
        gsap.killTweensOf([splitBallLeft, splitBallRight, newGreenBall]);
        gsap.set([newGreenBall, splitBallLeft, splitBallRight], {
          opacity: 0,
          scale: 1,
          x: 0,
          y: 0,
          rotation: 0
        });
        if (splitTimeline) {
          splitTimeline.kill();
          splitTimeline = null;
        }
        isInIndustryBounds = false;
      };

      // Debounced scroll listener for fast scroll cleanup (kept in refs)
      const handleFastScroll = () => {
        if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = setTimeout(() => {
          if (!isWithinIndustrySection() && isInIndustryBounds) {
            cleanupSplitAnimation();
          }
        }, 50);
      };

      fastScrollHandlerRef.current = handleFastScroll;
      window.addEventListener('scroll', fastScrollHandlerRef.current);

      ScrollTrigger.create({
        trigger: industrySection,
        start: 'top 90%',
        end: 'bottom 10%',
        scrub: 0.5, // Reduced scrub for faster response
        invalidateOnRefresh: true, // Recalculate positions on resize
        markers: false,
        onUpdate: (self) => {
          const progress = self.progress;
          const currentlyInBounds = isWithinIndustrySection();

          // Immediate cleanup if outside industry section
          if (!currentlyInBounds && isInIndustryBounds) {
            cleanupSplitAnimation();
            return;
          }

          // Only proceed if within industry section
          if (!currentlyInBounds) {
            return;
          }

          isInIndustryBounds = true;

          // Restrict animation to 20%-80% of industry section
          const adjustedStart = 0.2;
          const adjustedEnd = 0.8;

          if (progress >= 0 && progress <= adjustedStart) {
            // Phase 1: Main ball travels (0% to 20%)
            const travelProgress = gsap.utils.mapRange(0, adjustedStart, 0, 1, progress);
            const startPos = getCardBottomPosition(serviceCards[0]);
            const endPos = getIndustryTopPosition();

            const x = gsap.utils.interpolate(startPos.x, endPos.x, travelProgress);
            const y = gsap.utils.interpolate(startPos.y, endPos.y, travelProgress);

            gsap.set(newGreenBall, {
              x,
              y,
              opacity: 1,
              scale: 0.8 + (travelProgress * 0.2)
            });

            gsap.set([splitBallLeft, splitBallRight], { opacity: 0 });

            if (splitTimeline) {
              splitTimeline.kill();
              splitTimeline = null;
            }

          } else if (progress > adjustedStart && progress <= adjustedEnd) {
            // Phase 2: Split animation (20% to 80%)
            if (!splitTimeline) {
              const endPos = getIndustryTopPosition();
              const targets = getSplitTargetPositions();

              gsap.set(newGreenBall, { opacity: 0 });

              gsap.set([splitBallLeft, splitBallRight], {
                x: endPos.x,
                y: endPos.y,
                opacity: 1,
                scale: 1,
                rotation: 0
              });

              splitTimeline = gsap.timeline({
                paused: true,
                onComplete: () => {
                  console.log('✅ Split animation complete');
                  gsap.set([splitBallLeft, splitBallRight], { opacity: 0 });
                },
                onReverseComplete: () => {
                  console.log('🔄 Split animation reverse complete');
                  gsap.set([splitBallLeft, splitBallRight], { opacity: 0 });
                  gsap.set(newGreenBall, { opacity: 1 });
                  splitTimeline = null;
                }
              });

              splitTimeline
                .to(splitBallLeft, {
                  x: targets.left.x,
                  y: targets.left.y, // Use same y for horizontal movement
                  scale: 0.2,
                  opacity: 0,
                  rotation: -15,
                  duration: 1,
                  ease: 'power2.out'
                }, 0)
                .to(splitBallRight, {
                  x: targets.right.x,
                  y: targets.right.y, // Use same y for horizontal movement
                  scale: 0.2,
                  opacity: 0,
                  rotation: 15,
                  duration: 1,
                  ease: 'power2.out'
                }, 0);

              splitTimeline.progress(gsap.utils.mapRange(adjustedStart, adjustedEnd, 0, 1, progress));
            } else {
              // Update split animation progress
              splitTimeline.progress(gsap.utils.mapRange(adjustedStart, adjustedEnd, 0, 1, progress));
            }

          } else if (progress > adjustedEnd) {
            // Phase 3: Cleanup after animation zone (80% to 100%)
            cleanupSplitAnimation();
          }
        },
        onEnter: () => {
          isInIndustryBounds = true;
        },
        onLeave: () => {
          cleanupSplitAnimation();
        },
        onEnterBack: () => {
          isInIndustryBounds = true;
        },
        onLeaveBack: () => {
          cleanupSplitAnimation();
        }
      });

    };

    checkElements();

    // 12. Handle Dynamic Resizing
    const handleResize = () => {
      if (!killed) {
        ScrollTrigger.getAll().forEach((t) => t.kill());
        checkElements();
      }
    };

    window.addEventListener('resize', handleResize);

    // 13. Cleanup Function
    return () => {
      killed = true;
      window.removeEventListener('resize', handleResize);
      if (fastScrollHandlerRef.current) {
        window.removeEventListener('scroll', fastScrollHandlerRef.current);
      fastScrollHandlerRef.current = null;
    }
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = null;
    }


      if (mainTimeline) {
        mainTimeline.scrollTrigger?.kill();
        mainTimeline.kill();
      }

      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [isGsapReady]);

  // 14. Component JSX Return
  return (
    <div ref={dotsContainerRef} className="fixed inset-0 pointer-events-none z-[22]"
      style={{
        WebkitMaskImage:
          'linear-gradient(to bottom, rgba(0,0,0,0) 0, rgba(0,0,0,0) var(--mask-top), rgba(0,0,0,1) var(--mask-top), rgba(0,0,0,1) 100%)',
        maskImage:
          'linear-gradient(to bottom, rgba(0,0,0,0) 0, rgba(0,0,0,0) var(--mask-top), rgba(0,0,0,1) var(--mask-top), rgba(0,0,0,1) 100%)',
        ['--mask-top']: 'calc(var(--header-h, 80px) + 12px)',
      }}
    >
      {/* Original dots */}
      <div className="green-dot w-8 h-8 rounded-full bg-[#A1F480] shadow-lg opacity-0" />
      <div className="black-dot w-8 h-8 rounded-full bg-black shadow-lg opacity-0" />
      <div className="grey-dot w-8 h-8 rounded-full bg-[#e3e3e3] shadow-lg opacity-0" />

      {/* Newborn dots */}
      <div className="new-green-dot w-10 h-10 rounded-full bg-[#A1F480] shadow-lg opacity-0" />
      <div className="new-black-dot w-10 h-10 rounded-full bg-black shadow-lg opacity-0" />
      <div className="new-grey-dot w-10 h-10 rounded-full bg-[#e3e3e3] shadow-lg opacity-0" />

      {/* New green ball for traveling animation */}
      <div className="new-green-ball w-9 h-9 rounded-full bg-[#A1F480] shadow-lg opacity-0" />

      {/* Split green balls with clean styling */}
      <div className="split-green-ball-left w-8 h-8 rounded-full bg-[#A1F480] shadow-lg opacity-0" />
      <div className="split-green-ball-right w-8 h-8 rounded-full bg-[#A1F480] shadow-lg opacity-0" />
    </div>
  );
};

export default TravelingDots;