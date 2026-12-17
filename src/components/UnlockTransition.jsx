import React from 'react';
import CONFIG from '../config';

export default function UnlockTransition({ phase }) {
  // phase: 'idle' | 'burst' | 'reveal' | 'done'
  if (phase === 'idle' || phase === 'done') return null;

  return (
    <div
      className={`unlock-transition unlock-transition--${phase}`}
      aria-hidden="true"
    >
      <div className="unlock-star-wrap">
        <div className="unlock-star-glow" />
        <svg className="unlock-star-svg" viewBox="0 0 100 100" fill="none">
          <path
            d="M50 4 L62 35 L95 38 L70 59 L78 92 L50 74 L22 92 L30 59 L5 38 L38 35 Z"
            fill="url(#goldStarGrad)"
          />
          <defs>
            <linearGradient id="goldStarGrad" x1="50" y1="4" x2="50" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff8d6" />
              <stop offset="50%" stopColor="#ffd75e" />
              <stop offset="100%" stopColor="#e5a01d" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="unlock-title">{CONFIG.title}</div>
      {CONFIG.subtitle && <div className="unlock-subtitle">{CONFIG.subtitle}</div>}
    </div>
  );
}
