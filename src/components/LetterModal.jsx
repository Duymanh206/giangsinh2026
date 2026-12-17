import React, { useEffect, useMemo, useRef, useState } from 'react';
import CONFIG from '../config';

// Các hạt trái tim & bông tuyết nhỏ bay lên nhẹ nhàng khi mở bức thư
const FLOATING_CHARMS = [
  { id: 1, symbol: '♥', kind: 'heart', left: '6%', delay: '0s', duration: '5.2s', size: '14px' },
  { id: 2, symbol: '❄', kind: 'snow', left: '14%', delay: '1.1s', duration: '6.4s', size: '13px' },
  { id: 3, symbol: '♥', kind: 'heart', left: '24%', delay: '2.3s', duration: '5.8s', size: '11px' },
  { id: 4, symbol: '✦', kind: 'spark', left: '34%', delay: '0.6s', duration: '6.0s', size: '12px' },
  { id: 5, symbol: '♥', kind: 'heart', left: '46%', delay: '1.8s', duration: '5.4s', size: '15px' },
  { id: 6, symbol: '❄', kind: 'snow', left: '58%', delay: '0.3s', duration: '6.8s', size: '14px' },
  { id: 7, symbol: '♥', kind: 'heart', left: '69%', delay: '2.6s', duration: '5.5s', size: '12px' },
  { id: 8, symbol: '✦', kind: 'spark', left: '78%', delay: '1.4s', duration: '6.2s', size: '11px' },
  { id: 9, symbol: '♥', kind: 'heart', left: '86%', delay: '0.9s', duration: '5.1s', size: '14px' },
  { id: 10, symbol: '❄', kind: 'snow', left: '93%', delay: '2.0s', duration: '6.5s', size: '13px' },
  { id: 11, symbol: '♥', kind: 'heart', left: '19%', delay: '3.4s', duration: '5.9s', size: '13px' },
  { id: 12, symbol: '♥', kind: 'heart', left: '74%', delay: '3.1s', duration: '5.3s', size: '16px' },
];

function HollyCorner({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 64" width="46" height="46" fill="none" aria-hidden="true">
      <path
        d="M6 34 C6 15 15 6 34 6"
        stroke="#c89d58"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M11 28 C11 16 16 11 28 11"
        stroke="#c89d58"
        strokeWidth="1"
        strokeDasharray="2 3"
        strokeLinecap="round"
        opacity="0.65"
      />
      <path
        d="M18 20 C24 10 34 11 38 17 C31 20 26 24 18 20 Z"
        fill="#2b7a4b"
        opacity="0.88"
      />
      <path
        d="M17 21 C10 27 11 37 17 41 C20 34 23 28 17 21 Z"
        fill="#1e613a"
        opacity="0.88"
      />
      <circle cx="19" cy="21" r="3.4" fill="#d42b3c" />
      <circle cx="24" cy="24" r="2.7" fill="#e6394b" />
      <circle cx="15" cy="25.5" r="2.5" fill="#b81d2d" />
      <circle cx="18.2" cy="20" r="0.9" fill="#ffd9de" />
    </svg>
  );
}

export default function LetterModal({ isOpen, onClose, onSelectPhoto }) {
  const { letter, images } = CONFIG;

  const paragraphs = useMemo(() => {
    const parts = [];
    if (letter.greeting) parts.push(letter.greeting);
    if (Array.isArray(letter.paragraphs)) {
      parts.push(...letter.paragraphs);
    }
    return parts;
  }, [letter]);

  const fullText = useMemo(() => paragraphs.join('\n\n'), [paragraphs]);
  const [charCount, setCharCount] = useState(0);
  const [isRendered, setIsRendered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const bodyScrollRef = useRef(null);

  // Giữ component trong 260ms khi đóng để chạy hiệu ứng trượt/mờ mượt mà
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      setIsClosing(false);
      return undefined;
    }
    if (!isRendered) return undefined;

    setIsClosing(true);
    const t = window.setTimeout(() => {
      setIsRendered(false);
      setIsClosing(false);
      setCharCount(0);
    }, 260);
    return () => clearTimeout(t);
  }, [isOpen, isRendered]);

  // Typewriter effect
  useEffect(() => {
    if (!isOpen) return undefined;

    setCharCount(0);
    const speed = letter.typewriterSpeedMs || 30;
    const timer = window.setInterval(() => {
      setCharCount((prev) => {
        if (prev >= fullText.length) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, speed);

    return () => clearInterval(timer);
  }, [isOpen, fullText, letter.typewriterSpeedMs]);

  useEffect(() => {
    const el = bodyScrollRef.current;
    if (el && charCount < fullText.length) {
      el.scrollTop = el.scrollHeight;
    }
  }, [charCount, fullText.length]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isRendered) return null;

  const isTyping = charCount < fullText.length;
  const displayedText = fullText.slice(0, charCount);
  const renderedBlocks = displayedText.split('\n\n');

  const handleRevealAll = () => {
    if (isTyping) {
      setCharCount(fullText.length);
    }
  };

  return (
    <div
      className={`modal-backdrop ${isClosing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="letter-modal-title"
      onClick={onClose}
    >
      <div className="letter-floating-layer" aria-hidden="true">
        {FLOATING_CHARMS.map((item) => (
          <span
            key={item.id}
            className={`floating-charm floating-charm--${item.kind}`}
            style={{
              left: item.left,
              animationDelay: item.delay,
              animationDuration: item.duration,
              fontSize: item.size,
            }}
          >
            {item.symbol}
          </span>
        ))}
      </div>

      <div
        className={`parchment-card letter-card love-letter-card ${isClosing ? 'is-closing' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <HollyCorner className="letter-corner letter-corner--tl" />
        <HollyCorner className="letter-corner letter-corner--tr" />
        <HollyCorner className="letter-corner letter-corner--bl" />
        <HollyCorner className="letter-corner letter-corner--br" />
        <div className="letter-inner-border" aria-hidden="true" />

        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Đóng bức thư"
        >
          ✕
        </button>

        <header className="parchment-header love-letter-header">
          <div className="love-letter-ribbon" aria-hidden="true">
            ❄ ✦ Merry Christmas ✦ ❄
          </div>
          <h2 id="letter-modal-title" className="parchment-title love-letter-title">
            {letter.title || 'Gửi người anh thương nhất ♥'}
          </h2>
          {isTyping && (
            <button
              type="button"
              className="letter-skip-btn"
              onClick={handleRevealAll}
            >
              Hiện hết ✨
            </button>
          )}
        </header>

        <div
          ref={bodyScrollRef}
          className="letter-body love-letter-body"
          onClick={handleRevealAll}
          title={isTyping ? 'Bấm để hiện toàn bộ bức thư' : undefined}
        >
          {/* Khung ảnh trái tim phát sáng "Anh & Em nắm tay" nổi bật phía trên cùng bức thư */}
          {CONFIG.holdHands?.image && (
            <div className="letter-couple-heart-wrap" onClick={(e) => e.stopPropagation()}>
              <div className="letter-couple-heart-frame">
                <img
                  src={CONFIG.holdHands.image}
                  alt={CONFIG.holdHands.caption || 'Anh & Em ♥'}
                  className="letter-couple-heart-img"
                />
                <span className="letter-mini-heart letter-mini-heart--1" aria-hidden="true">♥</span>
                <span className="letter-mini-heart letter-mini-heart--2" aria-hidden="true">♥</span>
                <span className="letter-mini-heart letter-mini-heart--3" aria-hidden="true">✦</span>
              </div>
              {CONFIG.holdHands.caption && (
                <p className="letter-couple-caption">{CONFIG.holdHands.caption}</p>
              )}
            </div>
          )}

          {renderedBlocks.map((block, idx) => {
            const isLastRendered = idx === renderedBlocks.length - 1;
            const isFinalClosingLine = idx === paragraphs.length - 1 && !isTyping;

            return (
              <p
                key={idx}
                className={`letter-paragraph ${isFinalClosingLine ? 'is-signature' : ''}`}
              >
                {block}
                {isLastRendered && isTyping && <span className="typewriter-cursor">|</span>}
              </p>
            );
          })}

          {!isTyping && letter.signature && (
            <p className="letter-final-sign">{letter.signature}</p>
          )}
        </div>

        <div className="letter-footer">
          <div className="letter-thumbs-wrap">
            <div className="letter-thumbs-label">Kỷ niệm của chúng mình ♥ (chạm ảnh để xem lớn)</div>
            <div className="letter-thumbs" aria-label="Ảnh kỷ niệm">
              {images.map((src, idx) => (
                <button
                  key={src}
                  type="button"
                  className="letter-thumb-btn"
                  onClick={() => onSelectPhoto(idx)}
                  title={`Xem ảnh ${idx + 1}`}
                >
                  <img src={src} alt={`Kỷ niệm ${idx + 1}`} loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          <div className="parchment-snowman-badge" aria-hidden="true">
            <svg viewBox="0 0 48 56" width="38" height="44" fill="none">
              <circle cx="24" cy="40" r="12" fill="#ffffff" stroke="#d5c2a3" strokeWidth="1.5" />
              <circle cx="24" cy="24" r="8.5" fill="#ffffff" stroke="#d5c2a3" strokeWidth="1.5" />
              <rect x="15" y="13" width="18" height="3" rx="1.5" fill="#2c2f36" />
              <rect x="18" y="4" width="12" height="10" rx="2" fill="#2c2f36" />
              <rect x="18" y="11" width="12" height="2.4" fill="#d93040" />
              <circle cx="21" cy="22.5" r="1.2" fill="#222" />
              <circle cx="27" cy="22.5" r="1.2" fill="#222" />
              <path d="M24 24.5 L30 25.5 L24 26.8 Z" fill="#ff7b1c" />
              <path d="M16.5 30.5 Q24 34 31.5 30.5" stroke="#d93040" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M27.5 31.5 L29.5 39" stroke="#d93040" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
