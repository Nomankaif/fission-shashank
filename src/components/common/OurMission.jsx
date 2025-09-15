// src/components/common/OurMission.jsx
import React from 'react';

const ourMissionStyles = `
/* ---------- Base ---------- */
.our-mission-section{
  display:flex; flex-direction:column; align-items:center; gap:0; margin-top:50px; padding:0; text-align:center;
  position: relative; /* anchor overlays */
}
.our-mission-heading{ font-size:50px; font-weight:500; letter-spacing:-1px; line-height:1.1; margin:0; color:#292525; text-align:left; padding-right:10px; }
.our-mission-heading-context{ color:grey; margin-top:10px; font-size:18px; }
.mission-image{ width:100%; max-width:420px; height:auto; display:block; margin:0 auto; }
.mission-logo, .mission-image{ height:auto; }

/* mobile-only line break for "BEYOND PROFITS" */
.bp-beyond, .bp-profits { display:inline; }
@media (max-width:767px){
  .bp-beyond, .bp-profits { display:block; }
}

/* ---------- Mobile (<=767px) ---------- */
@media (max-width:767px){
  .our-mission-heading{ padding-left:20px; font-size:56px; padding-top:45px; }
  .our-mission-content{ display:grid !important; gap:8px !important; padding:0 20px !important; gap:0; }
  .our-mission-content > *{ margin:0 !important; }
  .mission-logo{ display:none !important; width:0 !important; height:0 !important; margin:0 !important; padding:0 !important; }
  .our-mission-heading-context{ padding:0 20px !important; margin:0 !important; text-align:left !important; font-size:16px !important; }
  .mission-image-wrapper{ padding:0 20px !important; margin:22px 0 0 0 !important; }
  .mission-image{ max-width:290px !important; border-radius:12px; }
  .our-mission-section{ margin-top:24px !important; }
}

/* ---------- Tablet (768px–1024px) ---------- */
@media (min-width:768px) and (max-width:1024px){
  .our-mission-section{ display:grid; grid-template-columns:1fr 1fr; column-gap:24px; row-gap:0; padding:28px; margin-top:48px; margin-bottom:36px;
    align-items:start; justify-items:start; text-align:left; max-width:1100px; margin-left:auto; margin-right:auto; }
  .our-mission-content{ padding-left:24px; }
  .our-mission-heading{ font-size:48px; line-height:1.05; letter-spacing:1px; padding-top:0; }
  .our-mission-heading-context{ font-size:16.5px; max-width:48ch; margin-top:10px; }
  .mission-logo{ display:block; max-width:260px; height:auto; margin-top:8px; }
  .mission-image-wrapper{ display:block; align-self:start; justify-self:start; padding-left:0; margin-top:6px; }
  .mission-image{ max-width:360px; border-radius:16px; margin:0; }
}

/* ---------- Desktop (>=1025px) ---------- */
@media (min-width:1025px){
  .our-mission-section{ display:grid; grid-template-columns:1fr 1fr; gap:20px; padding:40px;
    margin-top:30px; margin-bottom:10px; align-items:center; justify-content:center; max-width:1200px; margin-left:auto; margin-right:auto; text-align:left; }
  .our-mission-content{ align-items:flex-start; padding-left:60px; }
  .mission-image-wrapper{ display:flex; justify-content:center; align-items:center; padding-left:60px; margin-top:0; }
  .mission-image{ max-width:420px; margin:0 auto 20px auto; }
  .our-mission-heading{ font-size:72px; padding-top:100px; text-align:left; }
}
`;

const OurMission = () => {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: ourMissionStyles }} />
      <section className="our-mission-section">
        {/* ===== Only Desktop border-box overlay + vertical line ===== */}
        <div
          aria-hidden
          className="pointer-events-none absolute hidden md:block"
          style={{
            top: '5%',
            bottom: '0%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'min(calc(100% + 12%), calc(100vw - 8vw))',
            border: '1px solid rgba(0,0,0,0.10)',
            borderRadius: '36px',
            maskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
            zIndex: 1,
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute hidden md:block"
          style={{
            left: '50%',
            transform: 'translateX(-50%)',
            width: '1px',
            backgroundColor: 'rgba(0,0,0,0.10)',
            top: '100%',
            height: 'max(50vh, 520px)',
            zIndex: 1,
          }}
        />
        {/* ===== End desktop-only overlays ===== */}

        <div className="our-mission-content">
          <h1 className="our-mission-heading font-anton">
            OUR MISSION: <br />
            <span className="bp-beyond">BEYOND</span> <span className="bp-profits">PROFITS</span>
          </h1>

          <p className="our-mission-heading-context">
            Fission isn’t here to chase unicorn valuations—it’s here to empower one million people
            with meaningful work. We’ve built every venture and product with that intention,
            preserving independence and prioritizing mission over margins.
          </p>

          <svg
            viewBox="0 0 474 151"
            fill="none"
            className="mission-logo"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Mission Logo"
          >
            <path d="M17.4531 70.625 C11.9583 70.625 ...[your SVG path data]..." fill="#1D1D1D" />
          </svg>
        </div>

        <div className="mission-image-wrapper grayscale hover:grayscale-0">
          <img
            src={`${import.meta.env.BASE_URL}images/4.png`}
            alt="Beyond Profits"
            className="mission-image"
            onError={() => console.error('Failed to load Beyond Profits image')}
          />
        </div>
      </section>
    </>
  );
};

export default OurMission;
