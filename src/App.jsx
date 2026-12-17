import React, { useCallback, useEffect, useRef, useState } from 'react';
import CONFIG, { getPhotoCaption } from './config';
import audioPlayer from './utils/audioPlayer';
import { playChimeSfx, playFireworkSfx, triggerHaptic } from './utils/sfx';
import { isVietnamChristmasEveOrDay } from './utils/vnDate';
import Preloader from './components/Preloader';
import LockScreen from './components/LockScreen';
import UnlockTransition from './components/UnlockTransition';
import ChristmasCanvas from './components/ChristmasCanvas';
import SnowmanBubble from './components/SnowmanBubble';
import LoveCounterBadge from './components/LoveCounterBadge';
import LetterModal from './components/LetterModal';
import PhotoLightbox from './components/PhotoLightbox';
import VoucherModal from './components/VoucherModal';
import TouchSparkles from './components/TouchSparkles';
import CelebrationShower from './components/CelebrationShower';

export default function App() {
  // 'locked' | 'unlocking' | 'unlocked'
  const [stage, setStage] = useState('locked');
  // 'idle' | 'burst' | 'reveal' | 'done'
  const [transitionPhase, setTransitionPhase] = useState('idle');

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);
  const [activeVoucherIndex, setActiveVoucherIndex] = useState(null);
  const [tourState, setTourState] = useState({ active: false, photoIndex: 0 });
  const [isBubbleReady, setIsBubbleReady] = useState(false);
  const [showBottomHint, setShowBottomHint] = useState(false);
  const hintTimerRef = useRef(null);

  // Cơn mưa trái tim & bông tuyết vàng 3 giây (khi mở thư hoặc đúng dịp 24-25/12 vừa mở khóa)
  const [showerTriggerId, setShowerTriggerId] = useState(0);

  // Dòng lời chúc ngẫu nhiên khi bấm nút "Thả điều ước / Pháo hoa tuyết"
  const [wishToast, setWishToast] = useState(null);
  const wishTimerRef = useRef(null);
  const lastWishIdxRef = useRef(-1);

  const bubbleElRef = useRef(null);
  const sceneApiRef = useRef(null);

  useEffect(() => {
    audioPlayer.configure(CONFIG.music);

    // Tải ngầm toàn bộ ảnh cây thông & mặt ông già Noel ngay từ lúc ở màn hình khóa
    // để khi mở khóa xong là mọi khung ảnh hiện lên ngay lập tức
    let cancelled = false;
    const urls = [...(CONFIG.images || []), CONFIG.santaSleigh?.faceImage].filter(Boolean);
    let cursor = 0;
    const preloadNextBatch = () => {
      if (cancelled || cursor >= urls.length) return;
      const url = urls[cursor++];
      const img = new Image();
      img.onload = preloadNextBatch;
      img.onerror = preloadNextBatch;
      img.src = url;
    };
    for (let w = 0; w < 4; w++) preloadNextBatch();

    return () => {
      cancelled = true;
      audioPlayer.pause();
      if (wishTimerRef.current) clearTimeout(wishTimerRef.current);
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    };
  }, []);

  const hideHintNow = useCallback(() => {
    setShowBottomHint(false);
    if (hintTimerRef.current) {
      clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  }, []);

  const triggerCelebrationShower = useCallback(() => {
    setShowerTriggerId((prev) => prev + 1);
  }, []);

  const handleUnlock = useCallback(async () => {
    setStage('unlocking');
    setTransitionPhase('burst');

    const started = await audioPlayer.play();
    setIsMusicPlaying(started);

    // Giai đoạn 2 -> 3: Hiện cảnh 3D & Camera bay lướt mượt từ trên cao vào góc chính diện (2 giây)
    window.setTimeout(() => {
      setStage('unlocked');
      setTransitionPhase('reveal');
      sceneApiRef.current?.startIntroFlyIn();
    }, 1050);

    window.setTimeout(() => {
      setTransitionPhase('done');
      setIsBubbleReady(true);
      setShowBottomHint(true);
      hintTimerRef.current = window.setTimeout(() => {
        setShowBottomHint(false);
      }, 5500);

      // Nếu mở đúng dịp đêm 24/12 hoặc ngày 25/12 (giờ Việt Nam) -> thả nhẹ cơn mưa tim & tuyết vàng 3 giây!
      if (isVietnamChristmasEveOrDay()) {
        triggerCelebrationShower();
      }
    }, 2650);
  }, [triggerCelebrationShower]);

  const handleToggleMusic = useCallback(async () => {
    const playing = await audioPlayer.toggle();
    setIsMusicPlaying(playing);
  }, []);

  const handleWishFireworks = useCallback(() => {
    playFireworkSfx();
    sceneApiRef.current?.triggerWishFireworks();

    const wishes = CONFIG.wishMessages || [
      'Ước cho mọi mùa đông sau này, chúng ta vẫn luôn có nhau ♥',
    ];
    let nextIdx = Math.floor(Math.random() * wishes.length);
    if (wishes.length > 1 && nextIdx === lastWishIdxRef.current) {
      nextIdx = (nextIdx + 1) % wishes.length;
    }
    lastWishIdxRef.current = nextIdx;

    setWishToast({ id: Date.now(), text: wishes[nextIdx] });
    if (wishTimerRef.current) clearTimeout(wishTimerRef.current);
    wishTimerRef.current = window.setTimeout(() => {
      setWishToast(null);
    }, 3600);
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
    setActiveVoucherIndex(null);
    setIsLetterOpen(true);
    triggerCelebrationShower();
  }, [triggerCelebrationShower]);

  const handleOpenVoucher = useCallback((vIdx = 0) => {
    triggerHaptic(25);
    playChimeSfx();
    setIsLetterOpen(false);
    setActivePhotoIndex(null);
    setActiveVoucherIndex(vIdx);
  }, []);

  const handleSelectPhoto = useCallback((idx) => {
    setIsLetterOpen(false);
    setActiveVoucherIndex(null);
    setActivePhotoIndex(idx);
  }, []);

  const handleToggleTour = useCallback(() => {
    hideHintNow();
    if (tourState.active) {
      sceneApiRef.current?.stopMemoryTour();
    } else {
      sceneApiRef.current?.startMemoryTour();
    }
  }, [hideHintNow, tourState.active]);

  const isAnyModalOpen =
    isLetterOpen || activePhotoIndex !== null || activeVoucherIndex !== null;
  const shouldMountScene = stage === 'unlocking' || stage === 'unlocked';

  return (
    <main className="app-root">
      {/* Màn hình tải mượt mà trong lúc chuẩn bị ảnh & giao diện */}
      <Preloader />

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
            onOpenVoucher={handleOpenVoucher}
            onTourStep={setTourState}
            onBubblePosition={handleBubblePosition}
            onUserInteract={hideHintNow}
            sceneApiRef={sceneApiRef}
          />

          {/* Bong bóng chat phía trên đầu người tuyết */}
          {!isAnyModalOpen && !tourState.active && (
            <SnowmanBubble
              bubbleRef={bubbleElRef}
              isVisible={isBubbleReady}
              onOpenLetter={handleOpenLetter}
            />
          )}

          {/* Bộ đếm ngày yêu nhau & đếm ngược Giáng sinh dạng kính mờ ở góc trên bên trái */}
          <LoveCounterBadge />

          {/* Dòng lời chúc ngẫu nhiên hiện dịu nhẹ khi bấm Thả điều ước / Pháo hoa */}
          {wishToast && (
            <div key={wishToast.id} className="wish-toast" role="status" aria-live="polite">
              <span className="wish-toast-star" aria-hidden="true">✨</span>
              <span>{wishToast.text}</span>
            </div>
          )}

          {/* Thanh điều khiển nổi gọn gàng ở góc trên bên phải */}
          <div className="hud-top-right">
            <button
              type="button"
              className={`hud-icon-btn hud-icon-btn--tour ${tourState.active ? 'is-active' : ''}`}
              onClick={handleToggleTour}
              aria-label={tourState.active ? 'Dừng thước phim kỷ niệm' : 'Phát thước phim kỷ niệm'}
              title={tourState.active ? 'Dừng thước phim kỷ niệm' : 'Thước phim kỷ niệm 🎞️'}
            >
              {tourState.active ? (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M8 5.14v14l11-7-11-7z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              className="hud-icon-btn hud-icon-btn--wish"
              onClick={handleWishFireworks}
              aria-label="Thả điều ước và bắn pháo hoa tuyết"
              title="Thả điều ước / Pháo hoa tuyết ✨"
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
                <path d="M19 16l.8 1.9 1.9.8-1.9.8L19 21.4l-.8-1.9-1.9-.8 1.9-.8L19 16z" />
                <path d="M5 17l.6 1.4L7 19l-1.4.6L5 21l-.6-1.4L3 19l1.4-.6L5 17z" />
              </svg>
            </button>

            <button
              type="button"
              className={`hud-icon-btn hud-icon-btn--music ${isMusicPlaying ? 'is-playing' : ''}`}
              onClick={handleToggleMusic}
              aria-label={isMusicPlaying ? 'Tắt nhạc & âm thanh' : 'Bật nhạc & âm thanh'}
              title={isMusicPlaying ? 'Tắt nhạc & âm thanh' : 'Bật nhạc & âm thanh'}
            >
              {isMusicPlaying && <span className="music-spin-ring" aria-hidden="true" />}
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
              onClick={() => {
                sceneApiRef.current?.stopMemoryTour();
                sceneApiRef.current?.resetCamera();
              }}
              aria-label="Đặt lại góc nhìn"
              title="Đặt lại góc nhìn"
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
          </div>

          {/* Banner lời chúc riêng khi đang chạy Thước phim kỷ niệm */}
          {tourState.active && !isAnyModalOpen && (
            <div className="tour-caption-banner" role="status" aria-live="polite">
              <div className="tour-caption-meta">
                <span>🎞️ Kỷ niệm {tourState.photoIndex + 1} / {CONFIG.images.length}</span>
                <button
                  type="button"
                  className="tour-stop-btn"
                  onClick={() => sceneApiRef.current?.stopMemoryTour()}
                >
                  Dừng ✕
                </button>
              </div>
              <p key={tourState.photoIndex} className="tour-caption-text">
                “{getPhotoCaption(tourState.photoIndex)}”
              </p>
            </div>
          )}

          <div
            className={`hud-bottom-hint ${
              showBottomHint && !tourState.active ? 'is-visible' : 'is-hidden'
            }`}
          >
            <span>Kéo để xoay 360° • Chạm ảnh, hộp quà, người tuyết hoặc ▶</span>
          </div>
        </section>
      )}

      {/* Màn hình khóa mật khẩu */}
      {stage !== 'unlocked' && (
        <LockScreen onUnlock={handleUnlock} isExiting={stage === 'unlocking'} />
      )}

      {/* Hiệu ứng chuyển cảnh lóe sáng + trái tim & tuyết bung tỏa */}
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

      {/* Popup Phiếu quà tặng / Voucher tình yêu khi bấm vào hộp quà phát sáng */}
      <VoucherModal
        activeIndex={activeVoucherIndex}
        onClose={() => setActiveVoucherIndex(null)}
        onChangeIndex={setActiveVoucherIndex}
      />

      {/* Cơn mưa trái tim & bông tuyết vàng 3 giây khi mở thư hoặc đúng dịp 24-25/12 */}
      <CelebrationShower triggerId={showerTriggerId} />

      {/* Hiệu ứng sao vàng / trái tim nhỏ tỏa ra tại vị trí chạm tay / click */}
      <TouchSparkles />
    </main>
  );
}
