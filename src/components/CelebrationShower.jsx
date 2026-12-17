import React, { useEffect, useMemo, useState } from 'react';

/**
 * Cơn mưa trái tim & bông tuyết vàng dịu nhẹ kéo dài ~3 giây rồi dừng hẳn,
 * kích hoạt khi mở bức thư tình hoặc đúng dịp Giáng sinh 24–25/12 vừa mở khóa.
 */
export default function CelebrationShower({ triggerId }) {
  const [isActive, setIsActive] = useState(false);

  const drops = useMemo(() => {
    if (!triggerId) return [];
    const symbols = [
      { symbol: '♥', kind: 'heart' },
      { symbol: '❄', kind: 'gold-snow' },
      { symbol: '✦', kind: 'gold-spark' },
    ];
    return Array.from({ length: 24 }, (_, idx) => {
      const pick = symbols[idx % symbols.length];
      return {
        id: `${triggerId}-${idx}`,
        symbol: pick.symbol,
        kind: pick.kind,
        left: `${4 + (idx / 24) * 92 + (Math.random() - 0.5) * 4}%`,
        delay: `${(Math.random() * 1.15).toFixed(2)}s`,
        duration: `${(1.9 + Math.random() * 0.95).toFixed(2)}s`,
        drift: `${Math.round((Math.random() - 0.5) * 46)}px`,
        size: `${12 + Math.round(Math.random() * 7)}px`,
      };
    });
  }, [triggerId]);

  useEffect(() => {
    if (!triggerId) return undefined;
    setIsActive(true);
    const timer = window.setTimeout(() => {
      setIsActive(false);
    }, 3200);
    return () => clearTimeout(timer);
  }, [triggerId]);

  if (!isActive || !drops.length) return null;

  return (
    <div className="celebration-shower-layer" aria-hidden="true">
      {drops.map((d) => (
        <span
          key={d.id}
          className={`shower-drop shower-drop--${d.kind}`}
          style={{
            left: d.left,
            animationDelay: d.delay,
            animationDuration: d.duration,
            fontSize: d.size,
            '--drift': d.drift,
          }}
        >
          {d.symbol}
        </span>
      ))}
    </div>
  );
}
