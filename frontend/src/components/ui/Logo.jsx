import React from 'react';

/**
 * Logo Design based on User provided brand image.
 * Features: Skyscraper cluster, sparkle star, and curved arc base.
 * @param {number} size - The size of the logo icon.
 * @param {boolean} withText - Whether to show the 'SEARCH TO START' text.
 * @param {string} className - Additional CSS classes.
 * @param {boolean} iconOnly - Force hide text even if withText is true.
 */
export default function Logo({ size = 32, withText = false, className = "", iconOnly = false }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg 
          viewBox="0 0 100 100" 
          className="w-full h-full"
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#E0E0E0" />
              <stop offset="100%" stopColor="#A0A0B8" />
            </linearGradient>
          </defs>
          
          {/* Building Silhouette Cluster */}
          {/* Building 1 (Left) */}
          <path d="M32 70 V58 L40 54 V70 H32 Z" fill="url(#logoGrad)" />
          {/* Building 2 (Tallest) */}
          <path d="M42 70 V32 L58 22 V70 H42 Z" fill="url(#logoGrad)" opacity="0.95" />
          {/* Building 3 (Medium) */}
          <path d="M55 70 V42 L68 50 V70 H55 Z" fill="url(#logoGrad)" opacity="0.9" />
          {/* Building 4 (Right) */}
          <path d="M65 70 V55 L75 60 V70 H65 Z" fill="url(#logoGrad)" opacity="0.85" />

          {/* Sparkle Star / Diamond */}
          <path 
            d="M24 45 L27 42 L30 45 L27 48 Z" 
            fill="white" 
          />
          <path 
            d="M27 38 V52 M20 45 L34 45" 
            stroke="white" 
            strokeWidth="0.8" 
            strokeLinecap="round"
          />
          
          {/* Curved Arc Base Swoosh */}
          <path 
            d="M22 76 C32 83 68 83 78 76" 
            stroke="url(#logoGrad)" 
            strokeWidth="2" 
            strokeLinecap="round"
          />
        </svg>
      </div>

      {withText && !iconOnly && (
        <div className="flex flex-col flex-shrink-0">
          <span className="font-heading font-bold text-lg md:text-xl tracking-[0.12em] text-white uppercase leading-none">
            Search To Start
          </span>
        </div>
      )}
    </div>
  );
}
