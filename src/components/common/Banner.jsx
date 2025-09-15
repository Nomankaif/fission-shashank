import React, { useEffect, useState } from 'react';
import Button from '../ui/Button';
import { motion } from 'framer-motion';

/* ---------- Looping typewriter for a single word ---------- */
function TypewriterWord({
  text,
  speed = 120,
  deleteSpeed = 60,
  pause = 900,
  className = '',
}) {
  const [shown, setShown] = useState('');
  const [phase, setPhase] = useState('typing');

  useEffect(() => {
    let t;
    if (phase === 'typing') {
      if (shown.length < text.length) {
        t = setTimeout(() => setShown(text.slice(0, shown.length + 1)), speed);
      } else {
        t = setTimeout(() => setPhase('pausing'), pause);
      }
    } else if (phase === 'deleting') {
      if (shown.length > 0) {
        t = setTimeout(() => setShown(text.slice(0, shown.length - 1)), deleteSpeed);
      } else {
        t = setTimeout(() => setPhase('pausing'), pause / 2);
      }
    } else {
      t = setTimeout(() => {
        setPhase(shown.length === text.length ? 'deleting' : 'typing');
      }, pause);
    }
    return () => clearTimeout(t);
  }, [phase, shown, text, speed, deleteSpeed, pause]);

  useEffect(() => {
    if (shown.length === text.length && phase !== 'pausing') setPhase('pausing');
    if (shown.length === 0 && phase !== 'pausing' && phase !== 'typing') setPhase('pausing');
  }, [shown, text]);

  return <span className={className}>{shown}</span>;
}

/* ---------- Inline GlowWaves (SVG-based) ---------- */
function GlowWavesSVG({
  size = 44,
  color = '#A1F480',
  rings = 4,
  duration = 3,
  blur = 1.2,
  coreRatio = 0.22,
  halo = 0.55,
}) {
  const half = size / 2;
  const rCore = half * coreRatio;
  const rStart = rCore * 1.6;
  const rEnd = half * 0.95;
  const delays = Array.from({ length: rings }, (_, i) => (i * duration) / rings);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="pointer-events-none"
      style={{ display: 'block' }}
      aria-hidden
    >
      <defs>
        <radialGradient id="gw-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="1" />
          <stop offset={`${coreRatio * 100 * 2}%`} stopColor={color} stopOpacity="0.85" />
          <stop offset={`${halo * 100}%`} stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <filter id="gw-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} />
        </filter>
      </defs>

      <circle cx={half} cy={half} r={half} fill="url(#gw-core)" />
      <circle cx={half} cy={half} r={rCore} fill={color} filter="url(#gw-blur)" />

      {delays.map((d, i) => (
        <motion.circle
          key={i}
          cx={half}
          cy={half}
          r={rStart}
          stroke={color}
          strokeWidth="2"
          fill="none"
          filter="url(#gw-blur)"
          initial={{ r: rStart, opacity: 0.35 }}
          animate={{ r: rEnd, opacity: 0 }}
          transition={{
            duration,
            delay: d,
            repeat: Infinity,
            ease: [0.2, 0.9, 0.2, 1],
          }}
        />
      ))}
    </svg>
  );
}

export const Banner = () => {
  const [isPortrait, setIsPortrait] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(orientation: portrait)');

    const updateOrientation = () => setIsPortrait(mediaQuery.matches);

    updateOrientation();
    mediaQuery.addEventListener('change', updateOrientation);

    return () => mediaQuery.removeEventListener('change', updateOrientation);
  }, []);

  const bgAnimate = {
    animate: {
      rotate: [0, 3, -3, 0],
      scale: [1, 1.05, 1],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    },
  };

  return (
    <section className="w-full max-w-[1102px] mx-auto px-8 sm:px-8">
      <div>
        <div className="py-[35px] md:py-[70px]">
          <div className="bg-global-2 rounded-[40px] p-[30px] sm:p-[45px] md:p-[60px] relative overflow-hidden">
            <motion.div
              {...bgAnimate}
              className="absolute left-[3px] md:left-[0px] top-0 w-[101px] sm:w-[107px] md:w-[202px] h-[191px] sm:h-[207px] md:h-[202px] z-0"
            />

            <motion.div
              {...bgAnimate}
              className="absolute right-[3px] md:right-[0px] bottom-0 w-[101px] sm:w-[107px] md:w-[202px] h-[191px] sm:h-[207px] md:h-[202px] z-0"
            />

            <div className="flex flex-col items-center gap-[15px] md:gap-[30px] relative z-10">
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                viewport={{ once: true }}
                className="flex items-center gap-[10px] md:gap-[12px] border border-global-2 rounded-[24px] px-[12px] py-[6px]"
              >
                <GlowWavesSVG size={20} color="#A1F480" rings={5} duration={3.0} />
                <span className="text-[16px] sm:text-[18px] md:text-[20px] font-dm-sans font-bold uppercase text-global-5">
                  Let’s Talk
                </span>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, scale: 0.8, rotate: 2 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                viewport={{ once: true }}
                className="text-[50px] sm:text-[65px] md:text-[80px] font-anton font-normal
                                  leading-[55px] sm:leading-[70px] md:leading-[85px]
                                  text-center uppercase text-global-7 w-full"
              >
                <span>Ready to </span>
                {isPortrait ? (
                  <span className="text-global-5">Transform</span>
                ) : (
                  <TypewriterWord
                    text="Transform"
                    speed={110}
                    deleteSpeed={55}
                    pause={850}
                    className="text-global-5"
                  />
                )}
                <br />
                <span>Your IT Strategy?</span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
                viewport={{ once: true }}
                className="text-[14px] sm:text-[16px] md:text-[18px] font-dm-sans font-normal leading-[20px] sm:leading-[23px] md:leading-[26px] text-center text-global-4 w-full lg:w-[68%]"
              >
                Let's discuss how our experts can solve your IT challenges and drive your business
                forward. We offer a free, no-obligation consultation to assess your needs and chart
                a path to success.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.3 }}
                viewport={{ once: true }}
              >
                <Button
                  variant="primary"
                  size="medium"
                  rightImage={{
                    src: `${import.meta.env.BASE_URL}images/img_vector.svg`,
                    width: 30,
                    height: 30,
                  }}
                  className="bg-[#A1F480] text-sm sm:text-base whitespace-nowrap px-4 py-[4px] sm:py-[6px] md:py-[8px] rounded-[22px]"
                >
                  Get Your Free Consultation
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};