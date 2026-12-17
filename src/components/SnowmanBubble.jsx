import React, { useEffect, useState } from 'react';
import CONFIG from '../config';

export default function SnowmanBubble({ bubbleRef, isVisible, onOpenLetter }) {
  const messages = CONFIG.snowmanMessages || ['Merry Christmas!'];
  const [index, setIndex] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    if (!isVisible || messages.length <= 1) return undefined;
    const interval = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
      setAnimKey((prev) => prev + 1);
    }, CONFIG.snowmanMessageIntervalMs || 3600);
    return () => clearInterval(interval);
  }, [isVisible, messages.length]);

  return (
    <button
      ref={bubbleRef}
      type="button"
      className={`snowman-bubble ${isVisible ? 'is-ready' : ''}`}
      onClick={onOpenLetter}
      aria-label="Mở bức thư Giáng sinh từ người tuyết"
    >
      <span key={animKey} className="snowman-bubble-text">
        {messages[index]}
      </span>
      <span className="snowman-bubble-tail" aria-hidden="true" />
    </button>
  );
}
