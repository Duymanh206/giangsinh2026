import React, { useEffect, useRef } from 'react';
import CONFIG, { getPhotoCaption } from '../config';

export default function PhotoLightbox({ activeIndex, onClose, onChangeIndex }) {
  const images = CONFIG.images || [];
  const touchStartX = useRef(null);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < images.length;

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + images.length) % images.length);
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, images.length, isOpen, onChangeIndex, onClose]);

  if (!isOpen) return null;

  const currentCaption = getPhotoCaption(activeIndex);

  const handlePrev = () => {
    onChangeIndex((activeIndex - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    onChangeIndex((activeIndex + 1) % images.length);
  };

  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !e.changedTouches?.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 45) {
      if (dx > 0) handlePrev();
      else handleNext();
    }
  };

  return (
    <div
      className="modal-backdrop modal-backdrop--lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Xem ảnh kỷ niệm Giáng sinh"
      onClick={onClose}
    >
      <div
        className="parchment-card lightbox-card"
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
              key={images[activeIndex]}
              src={images[activeIndex]}
              alt={currentCaption}
              className="lightbox-photo-img"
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

        {/* Lời chúc riêng lãng mạn của đúng bức ảnh đang xem */}
        <div className="lightbox-caption-wrap">
          <p key={`cap-${activeIndex}`} className="lightbox-caption">
            “{currentCaption}”
          </p>
        </div>

        <footer className="lightbox-footer">
          <span className="lightbox-counter">
            {activeIndex + 1} / {images.length}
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
