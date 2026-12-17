import React, { useEffect, useRef, useState } from 'react';

const MAX_ACTIVE_SPARKLES = 28;

/**
 * Hiệu ứng chạm tay / click chuột: tỏa ra vài hạt sao vàng & trái tim nhỏ xíu nhẹ nhàng
 * tại đúng vị trí chạm, tối ưu siêu nhẹ cho điện thoại.
 */
export default function TouchSparkles() {
  const [sparkles, setSparkles] = useState([]);
  const idCounterRef = useRef(0);
  const timersRef = useRef([]);

  useEffect(() => {
    const handlePointerDown = (e) => {
      const x = e.clientX;
      const y = e.clientY;
      if (typeof x !== 'number' || typeof y !== 'number') return;

      const count = 6;
      const createdIds = [];
      const batch = [];

      for (let i = 0; i < count; i++) {
        const id = ++idCounterRef.current;
        createdIds.push(id);
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
        const dist = 20 + Math.random() * 26;
        const isHeart = i % 2 === 0;

        batch.push({
          id,
          x,
          y,
          tx: `${Math.cos(angle) * dist}px`,
          ty: `${Math.sin(angle) * dist - 10}px`,
          symbol: isHeart ? '♥' : '✦',
          kind: isHeart ? 'heart' : 'star',
          size: isHeart ? `${10 + Math.random() * 4}px` : `${9 + Math.random() * 4}px`,
        });
      }

      setSparkles((prev) => [...prev.slice(-(MAX_ACTIVE_SPARKLES - count)), ...batch]);

      const timer = window.setTimeout(() => {
        const removeSet = new Set(createdIds);
        setSparkles((prev) => prev.filter((item) => !removeSet.has(item.id)));
      }, 720);
      timersRef.current.push(timer);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  if (!sparkles.length) return null;

  return (
    <div className="touch-sparkles-layer" aria-hidden="true">
      {sparkles.map((s) => (
        <span
          key={s.id}
          className={`touch-sparkle touch-sparkle--${s.kind}`}
          style={{
            left: `${s.x}px`,
            top: `${s.y}px`,
            fontSize: s.size,
            '--tx': s.tx,
            '--ty': s.ty,
          }}
        >
          {s.symbol}
        </span>
      ))}
    </div>
  );
}
