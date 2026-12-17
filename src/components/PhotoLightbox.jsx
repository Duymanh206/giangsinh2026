import React, { useCallback, useEffect, useRef, useState } from 'react';
import CONFIG, { getPhotoCaption } from '../config';

export default function PhotoLightbox({ activeIndex, onClose, onChangeIndex }) {
  const images = CONFIG.images || [];
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < images.length;
  const [isRendered, setIsRendered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [slideDir, setSlideDir] = useState('fade'); // 'fade' | 'next' | 'prev'

  // Giữ modal 240ms khi đóng để phát hiệu ứng thu nhỏ + mờ dần mượt mà
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      setIsClosing(false);
      setDisplayIndex(activeIndex);
      return undefined;
    }
    if (!isRendered) return undefined;

    setIsClosing(true);
    const t = window.setTimeout(() => {
      setIsRendered(false);
      setIsClosing(false);
      setSlideDir('fade');
    }, 240);
    return () => clearTimeout(t);
  }, [isOpen, activeIndex, isRendered]);

  const handlePrev = useCallback(() => {
    if (!images.length) return;
    setSlideDir('prev');
    onChangeIndex((displayIndex - 1 + images.length) % images.length);
  }, [displayIndex, images.length, onChangeIndex]);

  const handleNext = useCallback(() => {
    if (!images.length) return;
    setSlideDir('next');
    onChangeIndex((displayIndex + 1) % images.length);
  }, [displayIndex, images.length, onChangeIndex]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleNext, handlePrev, onClose]);

  if (!isRendered || !images.length) return null;

  const safeIdx = Math.min(Math.max(displayIndex, 0), images.length - 1);
  const currentCaption = getPhotoCaption(safeIdx);

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
    }
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !e.changedTouches?.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - (touchStartY.current ?? e.changedTouches[0].clientY);
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      if (dx > 0) handlePrev();
      else handleNext();
    }
  };

  return (
    <div
      className={`modal-backdrop modal-backdrop--lightbox ${isClosing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Xem ảnh kỷ niệm Giáng sinh"
      onClick={onClose}
    >
      <div
        className={`parchment-card lightbox-card ${isClosing ? 'is-closing' : ''}`}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Đóng khung ảnh"
        >
          ✕
        </button>

        <header className="parchment-header lightbox-header">
          <h2 className="parchment-title">
            <span className="parchment-star">★</span>
            <span>{CONFIG.title}</span>
            <span className="parchment-star">★</span>
          </h2>
        </header>

        <div className="lightbox-stage">
          {images.length > 1 && (
            <button
              type="button"
              className="lightbox-nav-btn lightbox-nav-btn--prev"
              onClick={handlePrev}
              aria-label="Ảnh trước"
            >
              ‹
            </button>
          )}

          <div className="lightbox-photo-frame">
            <img
              key={`${safeIdx}-${slideDir}`}
              src={images[safeIdx]}
              alt={currentCaption}
              className={`lightbox-photo-img lightbox-slide--${slideDir}`}
              draggable={false}
            />
          </div>

          {images.length > 1 && (
            <button
              type="button"
              className="lightbox-nav-btn lightbox-nav-btn--next"
              onClick={handleNext}
              aria-label="Ảnh tiếp theo"
            >
              ›
            </button>
          )}
        </div>

        {/* Lời chúc riêng trượt/fade mượt theo chiều chuyển ảnh */}
        <div className="lightbox-caption-wrap">
          <p
            key={`cap-${safeIdx}-${slideDir}`}
            className={`lightbox-caption lightbox-slide--${slideDir}`}
          >
            “{currentCaption}”
          </p>
        </div>

        <footer className="lightbox-footer">
          <span className="lightbox-counter">
            {safeIdx + 1} / {images.length}
          </span>
          <div className="parchment-snowman-badge parchment-snowman-badge--sm" aria-hidden="true">
            <svg viewBox="0 0 48 56" width="32" height="38" fill="none">
              <circle cx="24" cy="40" r="12" fill="#ffffff" stroke="#d5c2a3" strokeWidth="1.5" />
              <circle cx="24" cy="24" r="8.5" fill="#ffffff" stroke="#d5c2a3" strokeWidth="1.5" />
              <rect x="15" y="13" width="18" height="3" rx="1.5" fill="#2c2f36" />
              <rect x="18" y="4" width="12" height="10" rx="2" fill="#2c2f36" />
              <rect x="18" y="11" width="12" height="2.4" fill="#d93040" />
              <circle cx="21" cy="22.5" r="1.2" fill="#222" />
              <circle cx="27" cy="22.5" r="1.2" fill="#222" />
              <path d="M24 24.5 L30 25.5 L24 26.8 Z" fill="#ff7b1c" />
              <path d="M16.5 30.5 Q24 34 31.5 30.5" stroke="#d93040" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
          </div>
        </footer>
      </div>
    </div>
  );
}
