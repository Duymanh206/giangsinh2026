import React, { useEffect, useState } from 'react';
import CONFIG from '../config';

/**
 * Màn hình tải (Preloader) mượt mà nền xanh đêm mùa đông,
 * tự ẩn đi êm ái khi ảnh đại diện & giao diện đã sẵn sàng.
 */
export default function Preloader() {
  const [isExiting, setIsExiting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const minDisplayMs = 650;
    const startTime = performance.now();

    const finishLoading = () => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      const waitMs = Math.max(0, minDisplayMs - elapsed);

      window.setTimeout(() => {
        if (cancelled) return;
        setIsExiting(true);
        window.setTimeout(() => {
          if (!cancelled) setIsDone(true);
        }, 560);
      }, waitMs);
    };

    // Chờ ảnh đại diện & ảnh nắm tay tải xong (tối đa 2.2s để không kẹt mạng chậm)
    const preloadUrls = [CONFIG.avatar, CONFIG.holdHands?.image].filter(Boolean);
    let remaining = preloadUrls.length;

    const fallbackTimer = window.setTimeout(finishLoading, 2200);

    if (remaining === 0) {
      finishLoading();
    } else {
      preloadUrls.forEach((url) => {
        const img = new Image();
        const doneOne = () => {
          remaining -= 1;
          if (remaining <= 0) {
            clearTimeout(fallbackTimer);
            finishLoading();
          }
        };
        img.onload = doneOne;
        img.onerror = doneOne;
        img.src = url;
      });
    }

    return () => {
      cancelled = true;
      clearTimeout(fallbackTimer);
    };
  }, []);

  if (isDone) return null;

  return (
    <div
      className={`preloader-overlay ${isExiting ? 'is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Đang chuẩn bị món quà Giáng sinh"
    >
      <div className="preloader-core">
        <div className="preloader-spinner-wrap" aria-hidden="true">
          <div className="preloader-ring" />
          <span className="preloader-star">✦</span>
        </div>
        <p className="preloader-text">Đang chuẩn bị bất ngờ cho em... ♥</p>
      </div>
    </div>
  );
}
