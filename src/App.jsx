import React, { useCallback, useEffect, useRef, useState } from 'react';
import CONFIG from './config';
import audioPlayer from './utils/audioPlayer';
import LockScreen from './components/LockScreen';
import UnlockTransition from './components/UnlockTransition';
import ChristmasCanvas from './components/ChristmasCanvas';
import SnowmanBubble from './components/SnowmanBubble';
import LoveCounterBadge from './components/LoveCounterBadge';
import LetterModal from './components/LetterModal';
import PhotoLightbox from './components/PhotoLightbox';

export default function App() {
  // 'locked' | 'unlocking' | 'unlocked'
  const [stage, setStage] = useState('locked');
  // 'idle' | 'burst' | 'reveal' | 'done'
  const [transitionPhase, setTransitionPhase] = useState('idle');

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);
  const [isBubbleReady, setIsBubbleReady] = useState(false);

  const bubbleElRef = useRef(null);
  const sceneApiRef = useRef(null);

  useEffect(() => {
    audioPlayer.configure(CONFIG.music);
    return () => audioPlayer.pause();
  }, []);

  const handleUnlock = useCallback(async () => {
    setStage('unlocking');
    setTransitionPhase('burst');

    // Bắt đầu phát nhạc nền ngay sau thao tác mở khóa
    const started = await audioPlayer.play();
    setIsMusicPlaying(started);

    // Chuyển cảnh mượt từ màn ngôi sao vàng lóe sáng sang không gian 3D
    window.setTimeout(() => {
      setStage('unlocked');
      setTransitionPhase('reveal');
    }, 950);

    window.setTimeout(() => {
      setTransitionPhase('done');
      setIsBubbleReady(true);
    }, 2400);
  }, []);

  const handleToggleMusic = useCallback(async () => {
    const playing = await audioPlayer.toggle();
    setIsMusicPlaying(playing);
  }, []);

  const handleBubblePosition = useCallback(({ x, y, visible }) => {
    const el = bubbleElRef.current;
    if (!el) return;
    if (!visible) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      return;
    }
    const marginX = window.innerWidth < 680 ? 78 : 96;
    const clampedX = Math.max(marginX, Math.min(window.innerWidth - marginX, x));
    const clampedY = Math.max(76, Math.min(window.innerHeight - 76, y));
    el.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -100%)`;
    el.style.opacity = '';
    el.style.pointerEvents = '';
  }, []);

  const handleOpenLetter = useCallback(() => {
    setActivePhotoIndex(null);
    setIsLetterOpen(true);
  }, []);

  const handleSelectPhoto = useCallback((idx) => {
    setIsLetterOpen(false);
    setActivePhotoIndex(idx);
  }, []);

  const isAnyModalOpen = isLetterOpen || activePhotoIndex !== null;
  const shouldMountScene = stage === 'unlocking' || stage === 'unlocked';

  return (
    <main className="app-root">
      {/* Không gian 3D chính */}
      {shouldMountScene && (
        <section
          className={`scene-shell ${stage === 'unlocked' ? 'is-visible' : ''}`}
          aria-label="Không gian cây thông Giáng sinh 3D"
        >
          <ChristmasCanvas
            isPaused={isAnyModalOpen}
            onSelectPhoto={handleSelectPhoto}
            onOpenLetter={handleOpenLetter}
            onBubblePosition={handleBubblePosition}
            sceneApiRef={sceneApiRef}
          />

          {/* Bong bóng chat phía trên đầu người tuyết */}
          {!isAnyModalOpen && (
            <SnowmanBubble
              bubbleRef={bubbleElRef}
              isVisible={isBubbleReady}
              onOpenLetter={handleOpenLetter}
            />
          )}

          {/* Bộ đếm ngày yêu nhau & đếm ngược Giáng sinh dạng kính mờ ở góc trên bên trái */}
          <LoveCounterBadge />

          {/* Thanh điều khiển nổi gọn gàng ở góc màn hình */}
          <div className="hud-top-right">
            <button
              type="button"
              className={`hud-icon-btn ${isMusicPlaying ? 'is-playing' : ''}`}
              onClick={handleToggleMusic}
              aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              title={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            >
              {isMusicPlaying ? (
                <span className="music-bars" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className="hud-icon-btn"
              onClick={handleOpenLetter}
              aria-label="Đọc thư Giáng sinh"
              title="Đọc thư Giáng sinh"
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </button>

            <button
              type="button"
              className="hud-icon-btn"
              onClick={() => sceneApiRef.current?.resetCamera()}
              aria-label="Đặt lại góc nhìn"
              title="Đặt lại góc nhìn"
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
          </div>

          <div className="hud-bottom-hint">
            <span>Kéo để xoay 360° • Chạm vào khung ảnh hoặc người tuyết</span>
          </div>
        </section>
      )}

      {/* Màn hình khóa mật khẩu 2512 */}
      {stage !== 'unlocked' && (
        <LockScreen onUnlock={handleUnlock} isExiting={stage === 'unlocking'} />
      )}

      {/* Hiệu ứng chuyển cảnh ngôi sao vàng lóe sáng */}
      <UnlockTransition phase={transitionPhase} />

      {/* Hộp thoại bức thư Giáng sinh với hiệu ứng typewriter */}
      <LetterModal
        isOpen={isLetterOpen}
        onClose={() => setIsLetterOpen(false)}
        onSelectPhoto={handleSelectPhoto}
      />

      {/* Modal xem ảnh lớn (Lightbox) */}
      <PhotoLightbox
        activeIndex={activePhotoIndex}
        onClose={() => setActivePhotoIndex(null)}
        onChangeIndex={setActivePhotoIndex}
      />
    </main>
  );
}
