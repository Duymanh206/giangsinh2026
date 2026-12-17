import React, { useEffect, useRef, useState, useCallback } from 'react';
import CONFIG from '../config';
import { playChimeSfx, triggerHaptic } from '../utils/sfx';

const KEYPAD_KEYS = [
  { label: '1', value: '1' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
  { label: '6', value: '6' },
  { label: '7', value: '7' },
  { label: '8', value: '8' },
  { label: '9', value: '9' },
  { label: 'C', value: 'clear', kind: 'action' },
  { label: '0', value: '0' },
  { label: '⌫', value: 'backspace', kind: 'action' },
];

// Những ngôi sao vàng nhỏ lấp lánh nhẹ trên nền trời màn hình khóa
const LOCK_STARS = [
  { left: '8%', top: '12%', size: 12, delay: '0s' },
  { left: '19%', top: '7%', size: 9, delay: '1.2s' },
  { left: '31%', top: '16%', size: 11, delay: '0.6s' },
  { left: '46%', top: '6%', size: 8, delay: '2.1s' },
  { left: '66%', top: '10%', size: 13, delay: '0.4s' },
  { left: '78%', top: '17%', size: 10, delay: '1.7s' },
  { left: '89%', top: '9%', size: 12, delay: '0.9s' },
  { left: '93%', top: '26%', size: 9, delay: '2.5s' },
  { left: '6%', top: '30%', size: 10, delay: '1.5s' },
];

export default function LockScreen({ onUnlock, isExiting }) {
  const [digits, setDigits] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [isMatched, setIsMatched] = useState(false);
  const [activeKey, setActiveKey] = useState(null);
  const [showHintGlow, setShowHintGlow] = useState(false);
  const canvasRef = useRef(null);

  const targetCode = String(CONFIG.passcode || '2512');
  const maxLen = targetCode.length;
  const avatarCaption =
    CONFIG.lockScreen?.avatarCaption || 'Mùa đông này thật ấm áp vì có em ♥';
  const hintText =
    CONFIG.lockScreen?.hintText || 'Gợi ý: Ngày Giáng sinh hoặc ngày kỷ niệm của hai đứa ♥';

  // Tuyết rơi đa lớp trên canvas: lớp hạt nhỏ rơi chậm + lớp tuyết Bokeh mờ lớn tạo chiều sâu
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId = 0;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const fineCount = Math.min(85, Math.max(48, Math.floor(width / 17)));
    const bokehCount = Math.min(24, Math.max(14, Math.floor(width / 62)));

    const fineFlakes = Array.from({ length: fineCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 2.5,
      vy: 0.32 + Math.random() * 0.72,
      vx: -0.25 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.4 + Math.random() * 0.52,
    }));

    const bokehFlakes = Array.from({ length: bokehCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 10 + Math.random() * 18,
      vy: 0.22 + Math.random() * 0.45,
      vx: -0.2 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.1 + Math.random() * 0.18,
      warm: Math.random() > 0.72,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Lớp 1: Tuyết mịn rơi chậm
      for (const f of fineFlakes) {
        f.phase += 0.012;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.28;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(242, 249, 255, ${f.opacity})`;
        ctx.fill();
      }

      // Lớp 2: Tuyết Bokeh mờ ảo ở gần tạo chiều sâu
      for (const b of bokehFlakes) {
        b.phase += 0.008;
        b.y += b.vy;
        b.x += b.vx + Math.sin(b.phase) * 0.45;

        if (b.y > height + b.r * 2) {
          b.y = -b.r * 2;
          b.x = Math.random() * width;
        }
        if (b.x > width + b.r * 2) b.x = -b.r * 2;
        if (b.x < -b.r * 2) b.x = width + b.r * 2;

        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        if (b.warm) {
          grad.addColorStop(0, `rgba(255, 232, 165, ${b.opacity * 1.15})`);
          grad.addColorStop(0.55, `rgba(255, 220, 140, ${b.opacity * 0.5})`);
          grad.addColorStop(1, 'rgba(255, 220, 140, 0)');
        } else {
          grad.addColorStop(0, `rgba(230, 246, 255, ${b.opacity})`);
          grad.addColorStop(0.6, `rgba(195, 228, 255, ${b.opacity * 0.45})`);
          grad.addColorStop(1, 'rgba(195, 228, 255, 0)');
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const flashKey = useCallback((val) => {
    setActiveKey(val);
    window.setTimeout(() => setActiveKey(null), 150);
  }, []);

  const handlePress = useCallback(
    (value) => {
      if (isMatched || isExiting) return;
      flashKey(value);
      triggerHaptic(25);

      if (value === 'clear') {
        setDigits('');
        setIsShaking(false);
        return;
      }

      if (value === 'backspace') {
        setDigits((prev) => prev.slice(0, -1));
        setIsShaking(false);
        return;
      }

      setDigits((prev) => {
        if (prev.length >= maxLen) return prev;
        const next = prev + value;

        if (next.length === maxLen) {
          if (next === targetCode) {
            setIsMatched(true);
            playChimeSfx();
            window.setTimeout(() => {
              onUnlock();
            }, 340);
          } else {
            setIsShaking(true);
            setShowHintGlow(true);
            window.setTimeout(() => {
              setIsShaking(false);
              setDigits('');
            }, 560);
          }
        }
        return next;
      });
    },
    [flashKey, isExiting, isMatched, maxLen, onUnlock, targetCode]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (isMatched || isExiting) return;
      if (e.key >= '0' && e.key <= '9') {
        handlePress(e.key);
      } else if (e.key === 'Backspace') {
        handlePress('backspace');
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        handlePress('clear');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePress, isExiting, isMatched]);

  return (
    <div className={`lock-screen ${isExiting ? 'lock-screen--exiting' : ''}`}>
      {/* Cực quang mờ dịu chuyển động phía trên nền trời mùa đông */}
      <div className="lock-aurora-layer" aria-hidden="true">
        <div className="lock-aurora lock-aurora--1" />
        <div className="lock-aurora lock-aurora--2" />
      </div>

      {/* Những ngôi sao vàng lấp lánh nhẹ */}
      <div className="lock-stars-layer" aria-hidden="true">
        {LOCK_STARS.map((s, idx) => (
          <span
            key={idx}
            className="lock-twinkle-star"
            style={{
              left: s.left,
              top: s.top,
              fontSize: `${s.size}px`,
              animationDelay: s.delay,
            }}
          >
            ✦
          </span>
        ))}
      </div>

      {/* Tuyết rơi đa lớp (tuyết mịn + tuyết bokeh) */}
      <canvas ref={canvasRef} className="lock-snow-canvas" aria-hidden="true" />

      <div className="lock-content">
        <header className="lock-header">
          <h1 className="lock-title">
            <span className="lock-star" aria-hidden="true">★</span>
            <span>{CONFIG.title}</span>
            <span className="lock-star" aria-hidden="true">★</span>
          </h1>
          <p className="lock-tagline">Nhập mật khẩu bí mật để mở món quà Giáng sinh 🎁</p>
        </header>

        <div className="lock-panel">
          {/* Bên trái: Thẻ kính mờ chứa ảnh đại diện viền sáng & dòng chữ ấm áp */}
          <div className="lock-glass-card lock-avatar-card">
            <div className="lock-avatar-frame">
              <div className="lock-avatar-inner">
                <img
                  src={CONFIG.avatar}
                  alt="Christmas Memory"
                  className="lock-avatar-img"
                  draggable={false}
                />
              </div>
            </div>
            <p className="lock-avatar-caption">{avatarCaption}</p>
          </div>

          {/* Bên phải: Thẻ kính mờ chứa bàn phím số & ô hiển thị trái tim/sao */}
          <div
            className={`lock-glass-card lock-keypad-card ${isShaking ? 'is-shaking' : ''} ${
              isMatched ? 'is-matched' : ''
            }`}
          >
            <div className="lock-display-screen" aria-live="polite">
              <span className="lock-display-badge" aria-hidden="true">❄</span>
              <div
                className={`lock-digits ${maxLen > 5 ? 'lock-digits--compact' : ''}`}
              >
                {Array.from({ length: maxLen }).map((_, i) => {
                  const isFilled = i < digits.length;
                  return (
                    <span
                      key={i}
                      className={`lock-digit-slot ${isFilled ? 'is-filled' : ''}`}
                    >
                      {isFilled ? '♥' : '✦'}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="lock-keys-grid" role="group" aria-label="Bàn phím nhập mật khẩu">
              {KEYPAD_KEYS.map((key) => (
                <button
                  key={key.value}
                  type="button"
                  className={`lock-key-btn ${key.kind === 'action' ? 'lock-key-btn--action' : ''} ${
                    activeKey === key.value ? 'is-pressed' : ''
                  }`}
                  onClick={() => handlePress(key.value)}
                  aria-label={
                    key.value === 'clear'
                      ? 'Xóa tất cả'
                      : key.value === 'backspace'
                        ? 'Xóa 1 số'
                        : `Số ${key.label}`
                  }
                >
                  {key.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`lock-hint-pill ${showHintGlow ? 'is-highlighted' : ''}`}
              onClick={() => setShowHintGlow((prev) => !prev)}
            >
              <span className="lock-hint-icon" aria-hidden="true">💡</span>
              <span>{hintText}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
