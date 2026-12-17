import React, { useMemo } from 'react';
import CONFIG from '../config';

function computeDatesInfo(startDateStr) {
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Tính số ngày yêu nhau (từ ngày bắt đầu -> hôm nay, tính cả ngày đầu tiên)
  let loveDays = 1;
  let isFutureStart = false;
  if (startDateStr) {
    const [y, m, d] = startDateStr.split('-').map(Number);
    if (y && m && d) {
      const startMidnight = new Date(y, m - 1, d);
      const diffMs = todayMidnight.getTime() - startMidnight.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays >= 0) {
        loveDays = diffDays + 1;
      } else {
        isFutureStart = true;
        loveDays = Math.abs(diffDays);
      }
    }
  }

  // Đếm ngược đến ngày Giáng sinh 25/12 gần nhất
  let targetXmas = new Date(now.getFullYear(), 11, 25);
  if (todayMidnight.getTime() > targetXmas.getTime()) {
    targetXmas = new Date(now.getFullYear() + 1, 11, 25);
  }
  const daysUntilXmas = Math.round(
    (targetXmas.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24)
  );

  return { loveDays, isFutureStart, daysUntilXmas };
}

export default function LoveCounterBadge() {
  const cfg = CONFIG.loveCounter;
  const info = useMemo(
    () => computeDatesInfo(cfg?.startDate),
    [cfg?.startDate]
  );

  if (!cfg?.enabled) return null;

  return (
    <aside className="hud-love-counter" aria-label="Bộ đếm ngày kỷ niệm và Giáng sinh">
      <div className="love-counter-row love-counter-row--primary">
        <span className="love-counter-heart" aria-hidden="true">♥</span>
        {info.isFutureStart ? (
          <span>
            Còn <strong>{info.loveDays}</strong> ngày kỷ niệm
          </span>
        ) : (
          <span>
            {cfg.label || 'Bên nhau'} <strong>{info.loveDays}</strong> ngày
          </span>
        )}
      </div>

      {cfg.showChristmasCountdown && (
        <div className="love-counter-row love-counter-row--xmas">
          <span aria-hidden="true">🎄</span>
          {info.daysUntilXmas === 0 ? (
            <span>Giáng sinh an lành! ♥</span>
          ) : (
            <span>
              Còn <strong>{info.daysUntilXmas}</strong> ngày đến Noel
            </span>
          )}
        </div>
      )}
    </aside>
  );
}
