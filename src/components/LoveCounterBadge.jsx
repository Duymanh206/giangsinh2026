import React, { useEffect, useState } from 'react';
import CONFIG from '../config';
import { getChristmasCountdownStatus, getLoveDaysInfo } from '../utils/vnDate';

export default function LoveCounterBadge() {
  const cfg = CONFIG.loveCounter;
  const dateStr = cfg?.anniversaryDate || cfg?.startDate;

  const [now, setNow] = useState(() => new Date());

  // Tự động cập nhật mỗi phút để chuyển mốc sang 24/12 hoặc 25/12 đúng 0h00 giờ Việt Nam
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  if (!cfg?.enabled) return null;

  const loveInfo = getLoveDaysInfo(dateStr, now);
  const xmasInfo = getChristmasCountdownStatus(now);

  return (
    <aside className="hud-love-counter" aria-label="Bộ đếm ngày kỷ niệm và Giáng sinh">
      <div className="love-counter-row love-counter-row--primary">
        <span className="love-counter-heart" aria-hidden="true">♥</span>
        {loveInfo.isFuture ? (
          <span>
            Còn <strong>{loveInfo.days}</strong> ngày kỷ niệm
          </span>
        ) : (
          <span>
            {cfg.label || 'Bên nhau'} <strong>{loveInfo.days}</strong> ngày
          </span>
        )}
      </div>

      {cfg.showChristmasCountdown && (
        <div
          className={`love-counter-row love-counter-row--xmas ${
            xmasInfo.isChristmasDay ? 'is-christmas-day-glow' : ''
          }`}
        >
          <span>{xmasInfo.text}</span>
        </div>
      )}
    </aside>
  );
}
