// src/components/ui/Button.jsx
import React from 'react';
import PropTypes from 'prop-types';

/* Use 140% travel so the glyph fully clears the circle */
const dirClassMap = {
  right: {
    frontLeave: 'group-hover/btn:translate-x-[140%]',
    backFrom: '-translate-x-[140%]',
    backTo: 'group-hover/btn:translate-x-0',
  },
  left: {
    frontLeave: 'group-hover/btn:-translate-x-[140%]',
    backFrom: 'translate-x-[140%]',
    backTo: 'group-hover/btn:translate-x-0',
  },
  up: {
    frontLeave: 'group-hover/btn:-translate-y-[140%]',
    backFrom: 'translate-y-[140%]',
    backTo: 'group-hover/btn:translate-y-0',
  },
  down: {
    frontLeave: 'group-hover/btn:translate-y-[140%]',
    backFrom: '-translate-y-[140%]',
    backTo: 'group-hover/btn:translate-y-0',
  },
};

const Button = ({
  children,
  onClick,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  type = 'button',
  fullWidth = false,
  arrowDir = 'right',
  arrowSize = 36, // black circle diameter (px)
  arrowGlyphSize = 18, // > glyph size (px)
  arrowColor = '#A1F480', // arrow color
  className = '',
  transitionMs = 280, // <-- keep only once
  rightImage, // filtered out (don’t pass to DOM)
  ...rest
}) => {
  // keep transforms OFF the button itself
  const baseClasses =
    'font-dm-sans font-extrabold ] rounded-full inline-flex items-center justify-center gap-[10px] transition-[background-color,box-shadow] duration-200';

  const variants = {
    primary: 'bg-[#A1F480] text-black disabled:bg-[#DDEFD4] disabled:text-global-4',
    secondary:
      'bg-global-2 text-global-10 hover:bg-global-3 disabled:bg-global-6 disabled:text-global-4',
    outline:
      'border border-global-10 text-global-10 disabled:border-global-6 disabled:text-global-6',
  };

  const sizes = {
    small: 'h-9  pl-4 pr-2 text-sm', // 36px tall
    medium: 'h-11 pl-6 pr-2 text-base', // 44px tall → matches your screenshot vibe
    large: 'h-12 pl-7 pr-3 text-lg', // 48px tall
    capsule: 'h-12 pl-6 pr-2 text-[16px]', // exact preset for the screenshot
  };

  const buttonClasses = `
    ${baseClasses}
    ${variants?.[variant]}
    ${sizes?.[size]}
    ${fullWidth ? 'w-full' : 'w-auto'}
    ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
    ${className}
  `
    .trim()
    .replace(/\s+/g, ' ');

  const dir = dirClassMap[arrowDir] ?? dirClassMap.right;

  // Only allow safe DOM props to go through
  const domSafeProps = Object.fromEntries(
    Object.entries(rest).filter(
      ([k]) =>
        k.startsWith('aria-') ||
        k.startsWith('data-') ||
        ['id', 'title', 'name', 'tabIndex', 'role', 'style'].includes(k)
    )
  );

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`group/btn ${buttonClasses}`}
      {...domSafeProps}
    >
      {/* Label: slide-up without clipping */}
      <span className="text-[14px] sm:text-[16px] md:text-[18px] leading-none">
        <span className="relative block overflow-hidden align-middle leading-[1.1] h-[1.1em]">
          <span className="block transition-transform duration-300 ease-out group-hover/btn:-translate-y-full">
            {children}
          </span>
          <span className="block absolute left-0 top-full transition-transform duration-300 ease-out group-hover/btn:-translate-y-full">
            {children}
          </span>
        </span>
      </span>

      {/* Static black circle + moving ">" glyph in #A1F480 */}
      <span
        className="relative inline-flex items-center justify-center overflow-hidden pointer-events-none rounded-full bg-black"
        style={{ width: arrowSize, height: arrowSize, color: arrowColor }}
      >
        {/* front glyph (leaves + fades out) */}
        <svg
          viewBox="0 0 24 24"
          width={arrowGlyphSize}
          height={arrowGlyphSize}
          aria-hidden="true"
          className={`absolute transition-[transform,opacity] ease-out ${
            disabled ? '' : `${dir.frontLeave} group-hover/btn:opacity-0`
          }`}
          style={{ inset: 0, margin: 'auto', transitionDuration: `${transitionMs}ms` }}
        >
          <polyline
            points="8,5 16,12 8,19"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* back glyph (starts off-screen + fades in) */}
        <svg
          viewBox="0 0 24 24"
          width={arrowGlyphSize}
          height={arrowGlyphSize}
          aria-hidden="true"
          className={`absolute transition-[transform,opacity] ease-out ${
            disabled ? '' : `${dir.backFrom} ${dir.backTo} opacity-0 group-hover/btn:opacity-100`
          }`}
          style={{ inset: 0, margin: 'auto', transitionDuration: `${transitionMs}ms` }}
        >
          <polyline
            points="8,5 16,12 8,19"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  );
};

Button.propTypes = {
  children: PropTypes.node,
  onClick: PropTypes.func,
  variant: PropTypes.oneOf(['primary', 'secondary', 'outline']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  disabled: PropTypes.bool,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  fullWidth: PropTypes.bool,
  arrowDir: PropTypes.oneOf(['right', 'left', 'up', 'down']),
  arrowSize: PropTypes.number,
  arrowGlyphSize: PropTypes.number,
  arrowColor: PropTypes.string,
  className: PropTypes.string,
  transitionMs: PropTypes.number,
};

export default Button;
