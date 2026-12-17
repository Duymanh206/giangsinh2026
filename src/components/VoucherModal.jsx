import React, { useEffect, useState } from 'react';
import CONFIG from '../config';

export default function VoucherModal({ activeIndex, onClose, onChangeIndex }) {
  const vouchers = CONFIG.loveVouchers || [];
  const isOpen = activeIndex !== null && activeIndex >= 0 && vouchers.length > 0;

  const [isRendered, setIsRendered] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      setIsClosing(false);
      setDisplayIndex(activeIndex % vouchers.length);
      setIsSaved(false);
      return undefined;
    }
    if (!isRendered) return undefined;

    setIsClosing(true);
    const t = window.setTimeout(() => {
      setIsRendered(false);
      setIsClosing(false);
    }, 240);
    return () => clearTimeout(t);
  }, [isOpen, activeIndex, vouchers.length, isRendered]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isRendered || !vouchers.length) return null;

  const current = vouchers[displayIndex % vouchers.length];

  const handleNextVoucher = () => {
    setIsSaved(false);
    onChangeIndex((displayIndex + 1) % vouchers.length);
  };

  return (
    <div
      className={`modal-backdrop ${isClosing ? 'is-closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="voucher-modal-title"
      onClick={onClose}
    >
      <div
        className={`parchment-card voucher-ticket ${isClosing ? 'is-closing' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Đóng phiếu quà tặng"
        >
          ✕
        </button>

        <div className="voucher-perforation" aria-hidden="true" />

        <div className="voucher-badge-pill">{current.badge}</div>

        <div className="voucher-icon-circle" aria-hidden="true">
          <span>{current.icon || '🎁'}</span>
        </div>

        <h2 id="voucher-modal-title" className="voucher-title">
          {current.title}
        </h2>

        <p className="voucher-desc">{current.description}</p>

        <div className="voucher-divider" aria-hidden="true">
          <span>★ ✦ ★</span>
        </div>

        <p className="voucher-note">{current.note}</p>

        <div className="voucher-actions">
          <button
            type="button"
            className={`voucher-btn voucher-btn--claim ${isSaved ? 'is-claimed' : ''}`}
            onClick={() => setIsSaved(true)}
          >
            {isSaved ? 'Đã nhận phiếu ♥ ✓' : 'Nhận phiếu ngay ♥'}
          </button>

          {vouchers.length > 1 && (
            <button
              type="button"
              className="voucher-btn voucher-btn--next"
              onClick={handleNextVoucher}
            >
              Đổi phiếu khác ✨
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
