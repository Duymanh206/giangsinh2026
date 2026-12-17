import React from 'react';
import CONFIG from '../config';

// Làn sóng bụi sao vàng & trái tim tỏa ra từ tâm màn hình khi mở khóa
const BURST_PARTICLES = [
  { symbol: '♥', kind: 'heart', tx: '-190px', ty: '-140px', delay: '0.02s', size: '20px' },
  { symbol: '❄', kind: 'snow', tx: '195px', ty: '-130px', delay: '0.05s', size: '22px' },
  { symbol: '♥', kind: 'heart', tx: '-230px', ty: '25px', delay: '0.08s', size: '18px' },
  { symbol: '✦', kind: 'star', tx: '235px', ty: '30px', delay: '0.04s', size: '20px' },
  { symbol: '❄', kind: 'snow', tx: '-155px', ty: '165px', delay: '0.1s', size: '19px' },
  { symbol: '♥', kind: 'heart', tx: '165px', ty: '160px', delay: '0.06s', size: '22px' },
  { symbol: '✦', kind: 'star', tx: '-60px', ty: '-210px', delay: '0.03s', size: '18px' },
  { symbol: '♥', kind: 'heart', tx: '75px', ty: '-205px', delay: '0.09s', size: '19px' },
  { symbol: '❄', kind: 'snow', tx: '-10px', ty: '205px', delay: '0.11s', size: '20px' },
  { symbol: '♥', kind: 'heart', tx: '-120px', ty: '-60px', delay: '0.07s', size: '15px' },
  { symbol: '♥', kind: 'heart', tx: '125px', ty: '-55px', delay: '0.04s', size: '16px' },
  { symbol: '❄', kind: 'snow', tx: '-125px', ty: '95px', delay: '0.12s', size: '17px' },
  { symbol: '✦', kind: 'star', tx: '130px', ty: '95px', delay: '0.05s', size: '16px' },
  { symbol: '♥', kind: 'heart', tx: '15px', ty: '-145px', delay: '0.1s', size: '17px' },
  { symbol: '✦', kind: 'star', tx: '-175px', ty: '-25px', delay: '0.14s', size: '14px' },
  { symbol: '✦', kind: 'star', tx: '180px', ty: '-20px', delay: '0.13s', size: '14px' },
];

export default function UnlockTransition({ phase }) {
  // phase: 'idle' | 'burst' | 'reveal' | 'done'
  if (phase === 'idle' || phase === 'done') return null;

  return (
    <div
      className={`unlock-transition unlock-transition--${phase}`}
      aria-hidden="true"
    >
      <div className="unlock-flash-ring" />
      <div className="unlock-burst-layer">
        {BURST_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`unlock-burst-particle unlock-burst-particle--${p.kind}`}
            style={{
              '--tx': p.tx,
              '--ty': p.ty,
              animationDelay: p.delay,
              fontSize: p.size,
            }}
          >
            {p.symbol}
          </span>
        ))}
      </div>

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

      <div className="unlock-heart-badge">
        <div className="unlock-heart-glow" />
        <img
          src={CONFIG.holdHands?.image || CONFIG.avatar}
          alt="Anh & Em"
          className="unlock-heart-img"
        />
        <span className="unlock-heart-mini unlock-heart-mini--1">♥</span>
        <span className="unlock-heart-mini unlock-heart-mini--2">♥</span>
      </div>

      <div className="unlock-message">Đang mở món quà Giáng sinh của em... ♥</div>
      <div className="unlock-title">{CONFIG.title}</div>
      <div className="unlock-subtitle">
        {CONFIG.subtitle || 'Chào mừng em đến với mùa đông của anh ✨'}
      </div>
    </div>
  );
}
