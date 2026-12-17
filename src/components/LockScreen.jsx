import React, { useEffect, useRef, useState, useCallback } from 'react';
import CONFIG from '../config';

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

export default function LockScreen({ onUnlock, isExiting }) {
  const [digits, setDigits] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const [isMatched, setIsMatched] = useState(false);
  const [activeKey, setActiveKey] = useState(null);
  const canvasRef = useRef(null);
  const targetCode = String(CONFIG.passcode || '2512');
  const maxLen = targetCode.length;

  // Hiệu ứng tuyết rơi nhẹ trên canvas nền xanh mùa đông
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId = 0;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = Math.min(90, Math.max(45, Math.floor(width / 16)));
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 3.4,
      vy: 0.45 + Math.random() * 1.15,
      vx: -0.35 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.4 + Math.random() * 0.55,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.phase += 0.014;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.35;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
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
            window.setTimeout(() => {
              onUnlock();
            }, 300);
          } else {
            setIsShaking(true);
            window.setTimeout(() => {
              setIsShaking(false);
              setDigits('');
            }, 520);
          }
        }
        return next;
      });
    },
    [flashKey, isExiting, isMatched, maxLen, onUnlock, targetCode]
  );

  // Hỗ trợ nhập bằng bàn phím máy tính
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
      <canvas ref={canvasRef} className="lock-snow-canvas" aria-hidden="true" />

      <div className="lock-content">
        <header className="lock-header">
          <h1 className="lock-title">
            <span className="lock-star" aria-hidden="true">★</span>
            <span>{CONFIG.title}</span>
            <span className="lock-star" aria-hidden="true">★</span>
          </h1>
        </header>

        <div className="lock-panel">
          {/* Bên trái: Khung ảnh đại diện bo góc */}
          <div className="lock-avatar-card">
            <div className="lock-avatar-inner">
              <img
                src={CONFIG.avatar}
                alt="Christmas Memory"
                className="lock-avatar-img"
                draggable={false}
              />
            </div>
          </div>

          {/* Bên phải: Bàn phím số nhập mật khẩu 4 chữ số */}
          <div
            className={`lock-keypad-card ${isShaking ? 'is-shaking' : ''} ${
              isMatched ? 'is-matched' : ''
            }`}
          >
            <div className="lock-display-frame">
              <div className="lock-display-screen" aria-live="polite">
                <span className="lock-display-badge" aria-hidden="true">❄</span>
                <div className="lock-digits">
                  {Array.from({ length: maxLen }).map((_, i) => {
                    const char = digits[i];
                    return (
                      <span
                        key={i}
                        className={`lock-digit-slot ${char ? 'is-filled' : ''}`}
                      >
                        {char || '·'}
                      </span>
                    );
                  })}
                </div>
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
          </div>
        </div>
      </div>
    </div>
  );
}
