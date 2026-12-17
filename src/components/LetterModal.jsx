import React, { useEffect, useMemo, useRef, useState } from 'react';
import CONFIG from '../config';

export default function LetterModal({ isOpen, onClose, onSelectPhoto }) {
  const { letter, images } = CONFIG;

  // Ghép toàn bộ nội dung bức thư thành 1 chuỗi có ngắt đoạn rõ ràng để chạy hiệu ứng typewriter
  const fullText = useMemo(() => {
    const parts = [];
    if (letter.greeting) parts.push(letter.greeting);
    if (Array.isArray(letter.paragraphs)) {
      parts.push(...letter.paragraphs);
    }
    if (letter.signature) parts.push(letter.signature);
    return parts.join('\n\n');
  }, [letter]);

  const [charCount, setCharCount] = useState(0);
  const bodyScrollRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setCharCount(0);
      return undefined;
    }

    setCharCount(0);
    const speed = letter.typewriterSpeedMs || 28;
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

  // Cuộn mượt xuống theo dòng chữ đang chạy
  useEffect(() => {
    const el = bodyScrollRef.current;
    if (el && charCount < fullText.length) {
      el.scrollTop = el.scrollHeight;
    }
  }, [charCount, fullText.length]);

  // Nhấn ESC để đóng thư
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isTyping = charCount < fullText.length;
  const displayedText = fullText.slice(0, charCount);
  const renderedBlocks = displayedText.split('\n\n');

  const handleSkipTypewriter = () => {
    if (isTyping) {
      setCharCount(fullText.length);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="letter-modal-title"
      onClick={onClose}
    >
      <div className="parchment-card letter-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Đóng bức thư"
        >
          ✕
        </button>

        <header className="parchment-header">
          <h2 id="letter-modal-title" className="parchment-title">
            <span className="parchment-star">★</span>
            <span>{letter.title || CONFIG.title}</span>
            <span className="parchment-star">★</span>
          </h2>
        </header>

        <div
          ref={bodyScrollRef}
          className="letter-body"
          onClick={handleSkipTypewriter}
          title={isTyping ? 'Bấm để hiện toàn bộ lời chúc' : undefined}
        >
          {renderedBlocks.map((block, idx) => {
            const isLast = idx === renderedBlocks.length - 1;
            const isGreeting = idx === 0 && Boolean(letter.greeting);
            const isSignature =
              !isTyping &&
              idx === renderedBlocks.length - 1 &&
              Boolean(letter.signature);

            return (
              <p
                key={idx}
                className={`letter-paragraph ${isGreeting ? 'is-greeting' : ''} ${
                  isSignature ? 'is-signature' : ''
                }`}
              >
                {block}
                {isLast && isTyping && <span className="typewriter-cursor">|</span>}
              </p>
            );
          })}
        </div>

        {/* Dải ảnh thu nhỏ (thumbnail) phía dưới */}
        <div className="letter-footer">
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
