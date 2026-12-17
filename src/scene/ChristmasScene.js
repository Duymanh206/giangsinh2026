import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Tạo texture hạt tuyết nhỏ mịn bay xa
 */
function createSnowflakeTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.4, 'rgba(235, 246, 255, 0.85)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo texture bông tuyết 6 cánh (6-pointed crystal snowflake) vẽ bằng Canvas 2D sắc nét, màu trắng xanh dịu mắt
 */
function createCrystalSnowflakeTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  // Quầng sáng xanh băng rất dịu ở tâm
  const bgGlow = ctx.createRadialGradient(c, c, 0, c, c, c * 0.88);
  bgGlow.addColorStop(0, 'rgba(245, 252, 255, 0.62)');
  bgGlow.addColorStop(0.38, 'rgba(205, 234, 255, 0.22)');
  bgGlow.addColorStop(1, 'rgba(190, 226, 255, 0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(c, c);
  ctx.strokeStyle = 'rgba(238, 249, 255, 0.96)';
  ctx.fillStyle = 'rgba(244, 251, 255, 0.96)';
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(165, 218, 255, 0.7)';
  ctx.shadowBlur = 4;

  // Vẽ 6 cánh tuyết đối xứng kèm nhánh tinh thể chữ V
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);

    // Trục cánh chính
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -48);
    ctx.stroke();

    // Nhánh tinh thể tầng 1 (gần tâm)
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(-11, -28);
    ctx.moveTo(0, -18);
    ctx.lineTo(11, -28);
    ctx.stroke();

    // Nhánh tinh thể tầng 2 (giữa cánh)
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(-10, -42);
    ctx.moveTo(0, -32);
    ctx.lineTo(10, -42);
    ctx.stroke();

    // Mũi kim cương nhỏ ở đầu cánh
    ctx.beginPath();
    ctx.arc(0, -50, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Tâm lục giác tinh thể nhỏ
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const x = Math.cos(a) * 8;
    const y = Math.sin(a) * 8;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo texture tuyết Bokeh mờ ảo ở lớp gần camera tạo chiều sâu
 */
function createBokehSnowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
  grad.addColorStop(0.55, 'rgba(225, 242, 255, 0.34)');
  grad.addColorStop(0.82, 'rgba(205, 234, 255, 0.14)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo texture ngôi sao lấp lánh 4 tia cho bụi phép thuật & tuyết lấp lánh
 */
function createSparkleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, 'rgba(255, 255, 242, 1)');
  grad.addColorStop(0.25, 'rgba(255, 226, 132, 0.88)');
  grad.addColorStop(0.6, 'rgba(255, 195, 70, 0.24)');
  grad.addColorStop(1, 'rgba(255, 180, 40, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255, 252, 224, 0.9)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(c, 5);
  ctx.lineTo(c, size - 5);
  ctx.moveTo(5, c);
  ctx.lineTo(size - 5, c);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo vòng sáng hào quang mảnh (Halo Ring) dịu mắt cho mặt trăng & ngôi sao đỉnh cây
 */
function createHaloRingTexture(ringColor = 'rgba(255, 240, 185, 0.52)') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, c * 0.48, c, c, c * 0.94);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(0.45, ringColor);
  grad.addColorStop(0.62, 'rgba(255, 246, 210, 0.14)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo texture ánh sáng hào quang (ngôi sao, mặt trăng, đèn đường, mũi tuần lộc, khung ảnh)
 */
function createGlowTexture(innerColor, midColor, outerColor = 'rgba(0,0,0,0)') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.32, midColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo texture bầu trời đêm mùa đông chuyển sắc mượt
 */
function createSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#020714');
  grad.addColorStop(0.32, '#061128');
  grad.addColorStop(0.62, '#0d2042');
  grad.addColorStop(0.84, '#173158');
  grad.addColorStop(1, '#213f68');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo texture gạch đá cổ điển có rãnh vữa rõ nét & sắc độ ấm áp cho lò sưởi mini
 */
function createBrickTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Rãnh vữa xám ấm rõ nét
  ctx.fillStyle = '#aba093';
  ctx.fillRect(0, 0, 256, 256);

  const brickColors = ['#9e4332', '#853628', '#b04e3b', '#783024', '#a44736', '#913c2c'];
  const rows = 8;
  const cols = 4;
  const rowH = 256 / rows;
  const colW = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : colW / 2;
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset + 3.5;
      const by = r * rowH + 3.5;
      const bw = colW - 7;
      const bh = rowH - 7;

      // Bóng rãnh vữa sâu phía dưới-phải mỗi viên gạch
      ctx.fillStyle = 'rgba(40, 24, 18, 0.35)';
      ctx.fillRect(bx + 1.5, by + 1.5, bw, bh);

      // Thân viên gạch
      ctx.fillStyle = brickColors[(r * 5 + c + 9) % brickColors.length];
      ctx.fillRect(bx, by, bw, bh);

      // Viền sáng cạnh trên tạo độ nổi khối 3D
      ctx.fillStyle = 'rgba(255, 226, 198, 0.16)';
      ctx.fillRect(bx, by, bw, 3.5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  return tex;
}

/**
 * Tạo texture vải len đỏ có họa tiết bông tuyết trắng nhỏ cho tất Giáng sinh
 */
function createStockingPatternTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d42234';
  ctx.fillRect(0, 0, 128, 128);

  // Chấm bông tuyết nhỏ & đường chỉ trắng ấm áp
  ctx.strokeStyle = 'rgba(255, 250, 245, 0.9)';
  ctx.lineWidth = 2;
  const spots = [
    [32, 34],
    [96, 34],
    [64, 68],
    [32, 102],
    [96, 102],
  ];
  spots.forEach(([cx, cy]) => {
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * 10, cy - Math.sin(a) * 10);
      ctx.lineTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
      ctx.stroke();
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo texture sọc xoắn đỏ trắng cho kẹo gậy Giáng sinh (Candy Cane)
 */
function createCandyCaneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 128);

  // Sọc đỏ chéo sắc nét
  ctx.fillStyle = '#dc1f34';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 15, 0);
    ctx.lineTo(i + 15 + 128, 128);
    ctx.lineTo(i + 128, 128);
    ctx.closePath();
    ctx.fill();
  }

  // Sọc chỉ mảnh xanh/đỏ đậm tạo độ sắc nét
  ctx.fillStyle = '#a81426';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i + 19, 0);
    ctx.lineTo(i + 22, 0);
    ctx.lineTo(i + 22 + 128, 128);
    ctx.lineTo(i + 19 + 128, 128);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  return tex;
}

/**
 * Tạo texture bảng gỗ viết chữ cho biển chỉ dẫn
 */
function createWoodenSignTexture(text, subAccent = '#ffd87a') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 148);
  grad.addColorStop(0, '#7c4d29');
  grad.addColorStop(0.5, '#683f20');
  grad.addColorStop(1, '#543117');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 148);

  // Vân gỗ nhẹ
  ctx.strokeStyle = 'rgba(42, 22, 8, 0.25)';
  ctx.lineWidth = 3;
  for (let y = 18; y < 140; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(160, y + 6, 340, y - 6, 512, y);
    ctx.stroke();
  }

  // Viền vàng nhẹ
  ctx.strokeStyle = subAccent;
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, 492, 128);

  // Chữ nổi rõ ràng trên bảng gỗ
  ctx.fillStyle = '#fff9eb';
  ctx.font = '700 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 6;
  ctx.fillText(text, 256, 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function traceRoundedRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Tạo texture khuôn mặt của bạn ghép lên Ông già Noel:
 * Bo tròn viền lông trắng mịn + đội mũ Noel nhỏ xinh, luôn sáng rõ trên bầu trời đêm.
 */
function createSantaFaceTexture(imgUrl) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size * 0.57;
  const radius = size * 0.31;

  const drawOverlay = () => {
    ctx.save();
    ctx.fillStyle = '#d61e32';
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.96, cy - radius * 0.55);
    ctx.quadraticCurveTo(cx - radius * 0.2, cy - radius * 1.65, cx + radius * 0.82, cy - radius * 1.15);
    ctx.quadraticCurveTo(cx + radius * 0.88, cy - radius * 0.78, cx + radius * 0.96, cy - radius * 0.55);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    traceRoundedRect(ctx, cx - radius * 1.02, cy - radius * 0.72, radius * 2.04, radius * 0.3, 16);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx + radius * 0.88, cy - radius * 1.12, radius * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const img = new Image();
  if (/^https?:\/\//i.test(imgUrl) && !imgUrl.startsWith(window.location.origin)) {
    img.crossOrigin = 'anonymous';
  }
  img.onload = () => {
    ctx.clearRect(0, 0, size, size);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.94)';
    ctx.shadowColor = 'rgba(255, 224, 140, 0.85)';
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    const s = Math.min(img.width, img.height) * 0.78;
    const sx = (img.width - s) / 2;
    const sy = Math.max(0, (img.height - s) * 0.36);
    ctx.filter = 'brightness(1.1) contrast(1.04)';
    ctx.drawImage(img, sx, sy, s, s, cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.filter = 'none';
    ctx.restore();

    drawOverlay();
    texture.needsUpdate = true;
  };
  img.src = imgUrl;

  return texture;
}

/**
 * Tạo texture khung ảnh hình TRÁI TIM phát sáng hồng-vàng cho ảnh "Anh & Em nắm tay"
 */
function createHeartPhotoTexture(imgUrl, maxAnisotropy) {
  const size = 440;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const traceHeart = (scale = 1, offsetY = 0) => {
    const cx = size / 2;
    const cy = size * 0.45 + offsetY;
    const w = 178 * scale;
    const h = 168 * scale;
    ctx.beginPath();
    ctx.moveTo(cx, cy + h * 0.82);
    ctx.bezierCurveTo(cx - w * 1.12, cy + h * 0.25, cx - w * 0.96, cy - h * 0.72, cx, cy - h * 0.22);
    ctx.bezierCurveTo(cx + w * 0.96, cy - h * 0.72, cx + w * 1.12, cy + h * 0.25, cx, cy + h * 0.82);
    ctx.closePath();
  };

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy || 4);

  const img = new Image();
  if (/^https?:\/\//i.test(imgUrl) && !imgUrl.startsWith(window.location.origin)) {
    img.crossOrigin = 'anonymous';
  }
  img.onload = () => {
    ctx.clearRect(0, 0, size, size);

    ctx.save();
    traceHeart(1.06, 0);
    ctx.fillStyle = 'rgba(255, 224, 165, 0.95)';
    ctx.shadowColor = 'rgba(255, 130, 175, 0.92)';
    ctx.shadowBlur = 24;
    ctx.fill();
    ctx.restore();

    ctx.save();
    traceHeart(0.95, 0);
    ctx.clip();

    const imgRatio = img.width / img.height;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;
    if (imgRatio > 1) {
      sw = img.height;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width;
      sy = (img.height - sh) * 0.35;
    }
    ctx.filter = 'brightness(1.08) contrast(1.04) saturate(1.06)';
    ctx.drawImage(img, sx, sy, sw, sh, 40, 42, 360, 356);
    ctx.filter = 'none';
    ctx.restore();

    ctx.save();
    traceHeart(0.955, 0);
    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();

    texture.needsUpdate = true;
  };
  img.src = imgUrl;

  return texture;
}

/**
 * Tạo texture khung ảnh Polaroid sáng rõ, viền trắng tinh tế + cắt ảnh tỉ lệ cover sắc nét
 */
function createPolaroidTexture(imgUrl, maxAnisotropy, onLoaded) {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');

  const drawFrameBase = () => {
    ctx.fillStyle = '#fffef9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(214, 174, 98, 0.72)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);
  };

  drawFrameBase();
  ctx.fillStyle = '#d8e6f3';
  ctx.fillRect(24, 26, 352, 374);
  ctx.fillStyle = '#8aa8c7';
  ctx.font = '600 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('❄', canvas.width / 2, 213);
  ctx.textBaseline = 'alphabetic';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy || 4);

  let rendered = false;
  let retries = 0;

  const paintImage = (img) => {
    if (rendered || !img.naturalWidth || !img.naturalHeight) return;
    rendered = true;

    drawFrameBase();
    const padX = 24;
    const padY = 26;
    const boxW = 352;
    const boxH = 374;

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = boxW / boxH;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;

    if (imgRatio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) * 0.28;
    }

    ctx.save();
    ctx.beginPath();
    traceRoundedRect(ctx, padX, padY, boxW, boxH, 8);
    ctx.clip();
    ctx.filter = 'brightness(1.06) contrast(1.04) saturate(1.05)';
    ctx.drawImage(img, sx, sy, sw, sh, padX, padY, boxW, boxH);
    ctx.filter = 'none';
    ctx.restore();

    ctx.strokeStyle = 'rgba(196, 156, 86, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    traceRoundedRect(ctx, padX, padY, boxW, boxH, 8);
    ctx.stroke();

    ctx.fillStyle = '#cf963c';
    ctx.font = '700 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('★  ♥  ★', canvas.width / 2, 446);

    texture.needsUpdate = true;
    if (onLoaded) onLoaded();
  };

  const loadAttempt = () => {
    const img = new Image();
    if (/^https?:\/\//i.test(imgUrl) && !imgUrl.startsWith(window.location.origin)) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => paintImage(img))
          .catch(() => paintImage(img));
      } else {
        paintImage(img);
      }
    };

    img.onerror = () => {
      if (retries < 2) {
        retries += 1;
        window.setTimeout(loadAttempt, 650 * retries);
      }
    };

    img.src = imgUrl;
    if (img.complete && img.naturalWidth > 0) {
      paintImage(img);
    }
  };

  loadAttempt();
  return texture;
}

/**
 * Tạo hình học ngôi sao 5 cánh 3D nổi khối cho đỉnh cây thông
 */
function createStarGeometry(outerR = 0.52, innerR = 0.23, depth = 0.14) {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  geom.center();
  return geom;
}

/**
 * Tạo 1 hộp quà 3D có nắp, dây ruy băng và nơ
 */
function createGiftBox({ w, h, d, boxColor, ribbonColor }) {
  const group = new THREE.Group();

  const boxMat = new THREE.MeshStandardMaterial({
    color: boxColor,
    roughness: 0.34,
    metalness: 0.14,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    emissive: ribbonColor,
    emissiveIntensity: 0.15,
    roughness: 0.2,
    metalness: 0.55,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const lidH = Math.max(0.11, h * 0.22);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.055, lidH, d + 0.055), boxMat);
  lid.position.y = h - lidH * 0.35;
  lid.castShadow = true;
  group.add(lid);

  const bandW = Math.min(w, d) * 0.18;
  const band1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.075, h + 0.05, bandW), ribbonMat);
  band1.position.y = h / 2 + 0.02;
  group.add(band1);

  const band2 = new THREE.Mesh(new THREE.BoxGeometry(bandW, h + 0.05, d + 0.075), ribbonMat);
  band2.position.y = h / 2 + 0.02;
  group.add(band2);

  const bowGeom = new THREE.TorusGeometry(bandW * 0.9, bandW * 0.28, 10, 18);
  const bowLeft = new THREE.Mesh(bowGeom, ribbonMat);
  bowLeft.position.set(-bandW * 0.72, h + lidH * 0.34, 0);
  bowLeft.rotation.set(0.25, 0.35, 0.55);
  group.add(bowLeft);

  const bowRight = new THREE.Mesh(bowGeom, ribbonMat);
  bowRight.position.set(bandW * 0.72, h + lidH * 0.34, 0);
  bowRight.rotation.set(0.25, -0.35, -0.55);
  group.add(bowRight);

  const knot = new THREE.Mesh(new THREE.SphereGeometry(bandW * 0.42, 10, 10), ribbonMat);
  knot.position.set(0, h + lidH * 0.24, 0);
  group.add(knot);

  return group;
}

/**
 * Tạo texture khói trắng mềm mịn bay lên từ ống khói lò sưởi
 */
function createSmokeTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
  grad.addColorStop(0, 'rgba(245, 250, 255, 0.55)');
  grad.addColorStop(0.5, 'rgba(220, 232, 245, 0.28)');
  grad.addColorStop(1, 'rgba(210, 225, 240, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tạo texture khăn len kẻ sọc ca-rô đỏ Giáng sinh cho chiếc ghế gỗ
 */
function createPlaidBlanketTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Nền len đỏ thẫm ấm áp
  ctx.fillStyle = '#b91c2c';
  ctx.fillRect(0, 0, 256, 256);

  // Sọc xanh thông & đỏ đậm đan xen
  ctx.fillStyle = 'rgba(18, 78, 45, 0.65)';
  for (let i = 0; i < 256; i += 64) {
    ctx.fillRect(i, 0, 22, 256);
    ctx.fillRect(0, i, 256, 22);
  }

  // Sọc mảnh vàng kim & kem
  ctx.fillStyle = 'rgba(255, 220, 125, 0.85)';
  for (let i = 34; i < 256; i += 64) {
    ctx.fillRect(i, 0, 4, 256);
    ctx.fillRect(0, i, 256, 4);
  }
  ctx.fillStyle = 'rgba(255, 250, 240, 0.5)';
  for (let i = 44; i < 256; i += 64) {
    ctx.fillRect(i, 0, 2, 256);
    ctx.fillRect(0, i, 256, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Tạo cây thông nhỏ xung quanh nền tuyết (hỗ trợ gắn thêm dây đèn vàng ấm cho các cây gần trung tâm)
 */
function createBackgroundPine(scale = 1, withLights = false) {
  const group = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2516, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.72, 7), trunkMat);
  trunk.position.y = 0.36;
  group.add(trunk);

  const foliageColors = [0x0d3a27, 0x124b33, 0x175c3e];
  const tiers = [
    { r: 1.08, h: 1.55, y: 1.28 },
    { r: 0.84, h: 1.38, y: 2.12 },
    { r: 0.58, h: 1.18, y: 2.88 },
  ];

  tiers.forEach((t, idx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: foliageColors[idx],
      roughness: 0.85,
      flatShading: true,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 8), mat);
    cone.position.y = t.y;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);

    // Viền tuyết phủ nhẹ trên tán lá
    const snowRim = new THREE.Mesh(
      new THREE.ConeGeometry(t.r * 0.62, t.h * 0.42, 8),
      new THREE.MeshStandardMaterial({ color: 0xdeecf8, roughness: 0.72, flatShading: true })
    );
    snowRim.position.y = t.y + t.h * 0.3;
    group.add(snowRim);
  });

  // Gắn dây đèn vàng ấm nhỏ lên các cây thông gần sân trung tâm
  if (withLights) {
    const bulbGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffe48a,
      emissive: 0xffc645,
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });
    const lightCount = 14;
    for (let i = 0; i < lightCount; i++) {
      const u = i / (lightCount - 1);
      const y = 0.85 + u * 2.25;
      const r = THREE.MathUtils.lerp(0.96, 0.24, u);
      const ang = u * Math.PI * 2 * 2.8;
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      group.add(bulb);
    }
  }

  group.scale.setScalar(scale);
  return group;
}

/**
 * Tạo chú gấu bông nhỏ dễ thương đeo nơ đỏ ngồi trên ghế gỗ phủ khăn len
 */
function createMiniTeddyBear() {
  const group = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xb5743c, roughness: 0.85 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: 0xe6c199, roughness: 0.8 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.4 });
  const bowMat = new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.45 });

  // Thân & đầu
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), furMat);
  body.scale.set(1.0, 1.12, 0.92);
  body.position.y = 0.14;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), snoutMat);
  belly.scale.set(1, 1.08, 0.55);
  belly.position.set(0, 0.14, 0.1);
  group.add(belly);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), furMat);
  head.position.y = 0.34;
  group.add(head);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), snoutMat);
  muzzle.scale.set(1.1, 0.85, 0.85);
  muzzle.position.set(0, 0.315, 0.105);
  group.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), darkMat);
  nose.position.set(0, 0.33, 0.148);
  group.add(nose);

  [-0.045, 0.045].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), darkMat);
    eye.position.set(ex, 0.365, 0.105);
    group.add(eye);
  });

  // 2 tai tròn
  [-0.095, 0.095].forEach((tx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), furMat);
    ear.position.set(tx, 0.445, 0.0);
    group.add(ear);
  });

  // Tay & chân ngồi
  [-0.135, 0.135].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.08, 6, 8), furMat);
    arm.position.set(ax, 0.19, 0.04);
    arm.rotation.z = ax > 0 ? 0.5 : -0.5;
    group.add(arm);

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.08, 6, 8), furMat);
    leg.position.set(ax * 0.62, 0.05, 0.12);
    leg.rotation.x = Math.PI / 2;
    group.add(leg);
  });

  // Nơ đỏ nhỏ trước cổ
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.042, 0.03), bowMat);
  bow.position.set(0, 0.24, 0.12);
  group.add(bow);

  return group;
}

/**
 * Tạo cốc cacao nóng đỏ-trắng có kem marshmallow & làn khói nhẹ bốc lên
 */
function createHotCocoaMug() {
  const group = new THREE.Group();
  const mugMat = new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.28, metalness: 0.08 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.35 });
  const cocoaMat = new THREE.MeshStandardMaterial({ color: 0x4b2714, roughness: 0.4 });

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.16, 14), mugMat);
  cup.position.y = 0.08;
  group.add(cup);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.012, 8, 16), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.16;
  group.add(rim);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 8, 14, Math.PI), mugMat);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.072, 0.085, 0);
  group.add(handle);

  const liquid = new THREE.Mesh(new THREE.CircleGeometry(0.066, 12), cocoaMat);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.152;
  group.add(liquid);

  // Vài viên kẹo marshmallow nhỏ xinh nổi trên mặt cacao
  [
    [-0.02, 0.158, 0.015],
    [0.022, 0.16, -0.012],
    [0.0, 0.158, -0.022],
  ].forEach(([mx, my, mz]) => {
    const marsh = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 8), rimMat);
    marsh.position.set(mx, my, mz);
    group.add(marsh);
  });

  // Làn khói nóng mỏng bốc nhẹ lên từ cốc cacao
  const steamTex = createSmokeTexture();
  const steamPuffs = [];
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.SpriteMaterial({
      map: steamTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    group.add(sprite);
    steamPuffs.push({
      sprite,
      mat,
      age: (i / 6) * 2.4,
      life: 2.2 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
    });
  }

  return { group, steamPuffs };
}

/**
 * Tạo chú chim cánh cụt nhỏ đội mũ Noel dễ thương (có thể vẫy cánh, lắc lư & xoay người)
 */
function createChristmasPenguin() {
  const group = new THREE.Group();

  const blackMat = new THREE.MeshStandardMaterial({ color: 0x1c222d, roughness: 0.48 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f9fe, roughness: 0.6 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xff8c24, roughness: 0.45 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.5 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xff9db4, roughness: 0.7 });

  // Thân bầu bĩnh & bụng trắng
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), blackMat);
  body.scale.set(0.95, 1.24, 0.88);
  body.position.y = 0.42;
  body.castShadow = true;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 14), whiteMat);
  belly.scale.set(0.92, 1.16, 0.55);
  belly.position.set(0, 0.4, 0.16);
  group.add(belly);

  // Đầu & mặt đáng yêu
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 16), blackMat);
  head.position.y = 0.85;
  head.castShadow = true;
  group.add(head);

  const faceMask = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), whiteMat);
  faceMask.scale.set(0.95, 0.85, 0.55);
  faceMask.position.set(0, 0.82, 0.13);
  group.add(faceMask);

  // Mắt & má hồng
  [-0.075, 0.075].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), blackMat);
    eye.position.set(ex, 0.87, 0.21);
    group.add(eye);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), cheekMat);
    cheek.scale.set(1.2, 0.65, 0.4);
    cheek.position.set(ex * 1.45, 0.8, 0.2);
    group.add(cheek);
  });

  // Mỏ cam xinh
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 10), orangeMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.81, 0.28);
  group.add(beak);

  // Hai bàn chân cam
  [-0.12, 0.12].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.2), orangeMat);
    foot.position.set(fx, 0.03, 0.08);
    foot.rotation.y = fx > 0 ? -0.2 : 0.2;
    group.add(foot);
  });

  // Hai cánh nhỏ vẫy được
  const makeFlipper = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.28, 0.58, 0.02);
    const wing = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 6, 10), blackMat);
    wing.position.set(side * 0.04, -0.11, 0);
    wing.rotation.z = side * 0.35;
    pivot.add(wing);
    group.add(pivot);
    return pivot;
  };
  const leftFlipper = makeFlipper(-1);
  const rightFlipper = makeFlipper(1);

  // Khăn quàng cổ nhỏ màu đỏ
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 10, 18), redMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.69;
  group.add(scarf);

  // Mũ Noel đội nghiêng dễ thương
  const hatGroup = new THREE.Group();
  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.042, 10, 18), whiteMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatGroup.add(hatBrim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.36, 14), redMat);
  hatCone.position.set(0.02, 0.18, -0.02);
  hatCone.rotation.z = -0.24;
  hatGroup.add(hatCone);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), whiteMat);
  pom.position.set(0.08, 0.35, -0.04);
  hatGroup.add(pom);

  hatGroup.position.set(0, 1.03, 0);
  hatGroup.rotation.z = -0.1;
  group.add(hatGroup);

  return { group, leftFlipper, rightFlipper };
}

/**
 * Tạo đường lát đá/gỗ nhỏ phủ tuyết dẫn từ tiền cảnh vào gốc cây thông và rẽ sang lò sưởi
 */
function createSteppingPath(getHillY) {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6f7c8e, roughness: 0.88 });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x6d4a30, roughness: 0.9 });
  const snowDustMat = new THREE.MeshStandardMaterial({ color: 0xdbeaf8, roughness: 0.78 });

  const stones = [
    // Nhánh chính dẫn từ tiền cảnh vào gốc cây thông
    { x: 0.05, z: 5.85, rx: 0.56, rz: 0.38, rot: 0.12, isWood: false },
    { x: -0.22, z: 5.05, rx: 0.52, rz: 0.36, rot: -0.18, isWood: true },
    { x: 0.18, z: 4.3, rx: 0.5, rz: 0.35, rot: 0.24, isWood: false },
    { x: -0.1, z: 3.55, rx: 0.52, rz: 0.36, rot: -0.1, isWood: true },
    { x: 0.08, z: 2.85, rx: 0.46, rz: 0.34, rot: 0.08, isWood: false },
    // Nhánh rẽ ấm cúng sang lò sưởi mini bên trái
    { x: -0.95, z: 3.45, rx: 0.44, rz: 0.32, rot: 0.48, isWood: false },
    { x: -1.72, z: 3.1, rx: 0.46, rz: 0.32, rot: 0.62, isWood: true },
    { x: -2.42, z: 2.65, rx: 0.44, rz: 0.32, rot: 0.42, isWood: false },
    // Nhánh nhỏ sang phía người tuyết & ghế gỗ bên phải
    { x: 1.05, z: 3.35, rx: 0.44, rz: 0.32, rot: -0.45, isWood: true },
    { x: 1.88, z: 2.95, rx: 0.42, rz: 0.3, rot: -0.52, isWood: false },
  ];

  stones.forEach((s) => {
    const slabGroup = new THREE.Group();
    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1.06, 0.075, 9),
      s.isWood ? timberMat : stoneMat
    );
    slab.scale.set(s.rx, 1, s.rz);
    slab.receiveShadow = true;
    slabGroup.add(slab);

    // Lớp tuyết mỏng đọng nhẹ ở rìa phiến đá
    const dust = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.025, 8), snowDustMat);
    dust.scale.set(s.rx, 1, s.rz);
    dust.position.set(s.rx * 0.14, 0.042, -s.rz * 0.1);
    slabGroup.add(dust);

    const y = getHillY(s.x, s.z) + 0.03;
    slabGroup.position.set(s.x, y, s.z);
    slabGroup.rotation.y = s.rot;
    group.add(slabGroup);
  });

  return group;
}

/**
 * Tạo Ghế gỗ dài phủ khăn len kẻ sọc đỏ kèm gấu bông, cốc cacao nóng bốc khói & hộp quà nhỏ
 */
function createCozyWoodenBench() {
  const group = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6f4323, roughness: 0.8 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x202731, roughness: 0.45, metalness: 0.7 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fe, roughness: 0.65 });
  const plaidMat = new THREE.MeshStandardMaterial({
    map: createPlaidBlanketTexture(),
    roughness: 0.85,
  });

  // Chân sắt & tay vịn 2 đầu ghế
  [-0.86, 0.86].forEach((lx) => {
    const frontLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.08), ironMat);
    frontLeg.position.set(lx, 0.28, 0.24);
    frontLeg.castShadow = true;
    group.add(frontLeg);

    const backLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.04, 0.08), ironMat);
    backLeg.position.set(lx, 0.52, -0.24);
    backLeg.castShadow = true;
    group.add(backLeg);

    const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.065, 0.58), ironMat);
    armRest.position.set(lx, 0.72, 0.0);
    group.add(armRest);

    const armFrontSupport = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), ironMat);
    armFrontSupport.position.set(lx, 0.6, 0.24);
    group.add(armFrontSupport);
  });

  [-0.14, 0.02, 0.18].forEach((sz) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.065, 0.13), woodMat);
    slat.position.set(0, 0.52, sz);
    slat.castShadow = true;
    slat.receiveShadow = true;
    group.add(slat);
  });

  [0.74, 0.94].forEach((by) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.14, 0.065), woodMat);
    slat.position.set(0, by, -0.25);
    slat.rotation.x = -0.14;
    slat.castShadow = true;
    group.add(slat);
  });

  const topSnow = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.055, 0.08), snowMat);
  topSnow.position.set(0, 1.03, -0.27);
  group.add(topSnow);

  // Khăn len kẻ sọc đỏ vắt mềm mại qua ghế
  const blanketTop = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.045, 0.44), plaidMat);
  blanketTop.position.set(-0.34, 0.575, 0.03);
  group.add(blanketTop);

  const blanketBack = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.52, 0.055), plaidMat);
  blanketBack.position.set(-0.34, 0.82, -0.2);
  blanketBack.rotation.x = -0.14;
  group.add(blanketBack);

  const blanketDrape = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.28, 0.045), plaidMat);
  blanketDrape.position.set(-0.34, 0.43, 0.255);
  group.add(blanketDrape);

  // Chú gấu bông nhỏ ngồi êm ấm trên khăn len đỏ
  const teddy = createMiniTeddyBear();
  teddy.position.set(-0.36, 0.59, 0.02);
  teddy.rotation.y = 0.18;
  group.add(teddy);

  // Cốc cacao nóng bốc khói đặt cạnh gấu bông
  const cocoa = createHotCocoaMug();
  cocoa.group.position.set(0.16, 0.55, 0.08);
  group.add(cocoa.group);

  // Hộp quà nhỏ đặt ở đầu ghế bên phải
  const smallGift1 = createGiftBox({
    w: 0.34,
    h: 0.26,
    d: 0.32,
    boxColor: 0xd92638,
    ribbonColor: 0xffd55e,
  });
  smallGift1.position.set(0.55, 0.55, 0.01);
  smallGift1.rotation.y = 0.28;
  group.add(smallGift1);

  return { group, cocoaSteamPuffs: cocoa.steamPuffs };
}

/**
 * Tạo Đèn lồng Giáng sinh đặt dọc lối đi trên nền tuyết (phát ánh vàng ấm)
 */
function createPathLantern(glowTex, withPointLight = false) {
  const group = new THREE.Group();

  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1d232d, roughness: 0.4, metalness: 0.75 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fe, roughness: 0.65 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfff2ba,
    emissive: 0xffbd3b,
    emissiveIntensity: 2.5,
    roughness: 0.2,
  });

  // Trụ gỗ/sắt thấp cắm tuyết
  const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.58, 8), ironMat);
  stake.position.y = 0.29;
  group.add(stake);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.07, 6), ironMat);
  base.position.y = 0.6;
  group.add(base);

  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.3, 6), glassMat);
  glass.position.y = 0.78;
  group.add(glass);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.18, 6), ironMat);
  cap.position.y = 1.01;
  group.add(cap);

  const capSnow = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.11, 6), snowMat);
  capSnow.position.y = 1.06;
  group.add(capSnow);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.position.y = 0.8;
  halo.scale.set(1.02, 1.02, 1);
  group.add(halo);

  if (withPointLight) {
    const pt = new THREE.PointLight(0xffc966, 0.72, 5.5, 1.8);
    pt.position.y = 0.88;
    group.add(pt);
  }

  return group;
}

/**
 * Tạo đống củi khô xếp gọn phủ tuyết đặt cạnh lò sưởi mini
 */
function createFirewoodStack() {
  const group = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x52311b, roughness: 0.92 });
  const cutEndMat = new THREE.MeshStandardMaterial({ color: 0xc99c6b, roughness: 0.85 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fe, roughness: 0.65 });

  const logGeo = new THREE.CylinderGeometry(0.09, 0.095, 0.76, 8);
  logGeo.rotateX(Math.PI / 2);
  const mats = [barkMat, cutEndMat, cutEndMat];

  // Xếp 3 tầng củi hình kim tự tháp
  const rows = [
    { y: 0.09, xs: [-0.28, -0.09, 0.1, 0.29] },
    { y: 0.25, xs: [-0.18, 0.01, 0.2] },
    { y: 0.4, xs: [-0.08, 0.11] },
  ];

  rows.forEach((row) => {
    row.xs.forEach((lx) => {
      const log = new THREE.Mesh(logGeo, mats);
      log.position.set(lx, row.y, (Math.random() - 0.5) * 0.04);
      log.castShadow = true;
      log.receiveShadow = true;
      group.add(log);
    });
  });

  // Tuyết phủ nhẹ lên nóc đống củi
  const snowBlanket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.7), snowMat);
  snowBlanket.position.set(0.01, 0.5, 0);
  group.add(snowBlanket);

  return group;
}

/**
 * Tạo cụm lá thông nhỏ / tầm gửi có quả đỏ mọng điểm xuyết quanh nền tuyết
 */
function createHollyBush(scale = 1) {
  const group = new THREE.Group();
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x166335,
    roughness: 0.75,
    flatShading: true,
  });
  const berryMat = new THREE.MeshStandardMaterial({
    color: 0xe11d38,
    emissive: 0x6b0b18,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf0f6fd, roughness: 0.7 });

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 6), leafMat);
    tuft.position.set(Math.cos(a) * 0.12, 0.18, Math.sin(a) * 0.12);
    tuft.rotation.z = Math.cos(a) * 0.32;
    tuft.rotation.x = Math.sin(a) * 0.32;
    group.add(tuft);
  }

  // Quả tầm gửi đỏ nổi bật
  [
    [0.06, 0.32, 0.08],
    [-0.08, 0.3, 0.06],
    [0.02, 0.36, -0.05],
    [-0.04, 0.26, -0.1],
  ].forEach(([bx, by, bz]) => {
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), berryMat);
    berry.position.set(bx, by, bz);
    group.add(berry);
  });

  const snowDot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), snowMat);
  snowDot.scale.set(1.3, 0.55, 1.3);
  snowDot.position.set(0, 0.37, 0);
  group.add(snowDot);

  group.scale.setScalar(scale);
  return group;
}

/**
 * Tạo tất Giáng sinh mềm mại có cổ lông trắng & họa tiết bông tuyết nhỏ
 */
function createChristmasStocking(sockTex) {
  const group = new THREE.Group();

  const redSockMat = new THREE.MeshStandardMaterial({
    map: sockTex,
    roughness: 0.72,
  });
  const solidRedMat = new THREE.MeshStandardMaterial({
    color: 0xd42234,
    roughness: 0.7,
  });
  const whiteFurMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xffd15c,
    metalness: 0.65,
    roughness: 0.3,
  });

  // Vòng dây treo nhỏ phía trên
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 12), goldTrimMat);
  loop.position.set(0, 0.02, 0);
  group.add(loop);

  // Cổ lông trắng xốp mềm mại
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.098, 0.115, 14), whiteFurMat);
  cuff.position.y = -0.055;
  group.add(cuff);

  const cuffPuff = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.028, 8, 16), whiteFurMat);
  cuffPuff.rotation.x = Math.PI / 2;
  cuffPuff.position.y = -0.095;
  group.add(cuffPuff);

  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.096, 0.02, 14), goldTrimMat);
  stripe.position.y = -0.12;
  group.add(stripe);

  // Thân ống tất đỏ có họa tiết bông tuyết
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.082, 0.25, 14), redSockMat);
  leg.position.y = -0.245;
  group.add(leg);

  // Gót tất & bàn chân tất mềm mại + mũi tất trắng
  const heel = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), solidRedMat);
  heel.position.set(0, -0.37, 0);
  group.add(heel);

  const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.12, 8, 12), solidRedMat);
  foot.rotation.z = Math.PI / 2.2;
  foot.position.set(0.09, -0.4, 0.02);
  group.add(foot);

  const toe = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 12), whiteFurMat);
  toe.position.set(0.17, -0.41, 0.02);
  group.add(toe);

  return group;
}

/**
 * Tạo vòng nguyệt quế lá thông xanh gắn nơ đỏ & quả châu nhỏ treo chính giữa cửa lò sưởi
 */
function createFireplaceWreath() {
  const group = new THREE.Group();

  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x176335,
    roughness: 0.78,
    flatShading: true,
  });
  const redBowMat = new THREE.MeshStandardMaterial({
    color: 0xd92336,
    roughness: 0.42,
  });
  const goldOrnMat = new THREE.MeshStandardMaterial({
    color: 0xffd15c,
    metalness: 0.8,
    roughness: 0.22,
  });
  const redOrnMat = new THREE.MeshStandardMaterial({
    color: 0xe62e42,
    metalness: 0.65,
    roughness: 0.2,
  });

  // Vòng lá thông chính + các cụm lá nhỏ tạo độ xù tự nhiên
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.068, 10, 22), pineMat);
  group.add(ring);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 6), pineMat);
    tuft.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.03);
    tuft.rotation.z = a + Math.PI / 2;
    group.add(tuft);
  }

  // 6 quả châu nhỏ vàng & đỏ xen kẽ quanh vòng nguyệt quế
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const bauble = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 10, 10),
      i % 2 === 0 ? goldOrnMat : redOrnMat
    );
    bauble.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.075);
    group.add(bauble);
  }

  // Nơ đỏ lớn phía trên vòng nguyệt quế
  const bowGeom = new THREE.TorusGeometry(0.06, 0.022, 8, 14);
  const bowLeft = new THREE.Mesh(bowGeom, redBowMat);
  bowLeft.position.set(-0.065, 0.25, 0.08);
  bowLeft.rotation.z = 0.45;
  group.add(bowLeft);

  const bowRight = new THREE.Mesh(bowGeom, redBowMat);
  bowRight.position.set(0.065, 0.25, 0.08);
  bowRight.rotation.z = -0.45;
  group.add(bowRight);

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), redBowMat);
  knot.position.set(0, 0.24, 0.09);
  group.add(knot);

  [-0.035, 0.035].forEach((tx, idx) => {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.12, 0.015), redBowMat);
    tail.position.set(tx, 0.16, 0.08);
    tail.rotation.z = idx === 0 ? -0.25 : 0.25;
    group.add(tail);
  });

  return group;
}

/**
 * Tạo Lò sưởi mini bằng gạch cổ điển phủ tuyết dày, vòng nguyệt quế, tất treo & củi lửa 3D sống động
 */
function createCozyFireplace() {
  const group = new THREE.Group();

  const brickTex = createBrickTexture();
  const brickMat = new THREE.MeshStandardMaterial({
    map: brickTex,
    roughness: 0.84,
    metalness: 0.04,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x8a847e,
    roughness: 0.85,
  });
  const darkInsideMat = new THREE.MeshStandardMaterial({
    color: 0x160f0c,
    roughness: 0.95,
  });
  const woodMantelMat = new THREE.MeshStandardMaterial({
    color: 0x6b3e1f,
    roughness: 0.72,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fe,
    roughness: 0.68,
  });

  // Đế đá lò sưởi
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.22, 1.16), stoneMat);
  hearth.position.y = 0.11;
  hearth.castShadow = true;
  hearth.receiveShadow = true;
  group.add(hearth);

  // Hai trụ gạch 2 bên + tường lưng lò sưởi
  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.32, 0.92), brickMat);
  leftPillar.position.set(-0.68, 0.88, -0.04);
  leftPillar.castShadow = true;
  leftPillar.receiveShadow = true;
  group.add(leftPillar);

  const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.32, 0.92), brickMat);
  rightPillar.position.set(0.68, 0.88, -0.04);
  rightPillar.castShadow = true;
  rightPillar.receiveShadow = true;
  group.add(rightPillar);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.38, 0.26), brickMat);
  backWall.position.set(0, 0.9, -0.39);
  backWall.castShadow = true;
  group.add(backWall);

  const innerBack = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.02, 0.08), darkInsideMat);
  innerBack.position.set(0, 0.73, -0.25);
  group.add(innerBack);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.36, 0.94), brickMat);
  lintel.position.set(0, 1.4, -0.04);
  lintel.castShadow = true;
  group.add(lintel);

  // Bệ gỗ lò sưởi (mantel) & lớp tuyết DÀY phủ mềm mại trên mặt thành lò
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.14, 1.08), woodMantelMat);
  mantel.position.set(0, 1.62, 0.02);
  mantel.castShadow = true;
  mantel.receiveShadow = true;
  group.add(mantel);

  const mantelSnow = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 1.06), snowMat);
  mantelSnow.position.set(0, 1.73, 0.02);
  group.add(mantelSnow);

  [-0.78, -0.26, 0.28, 0.76].forEach((sx, i) => {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.24 + (i % 2) * 0.04, 12, 10), snowMat);
    mound.scale.set(1.35, 0.42, 1.15);
    mound.position.set(sx, 1.78, 0.04);
    group.add(mound);
  });

  // Ống khói gạch vươn lên + lớp tuyết dày phủ mềm miệng ống khói
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.18, 0.82), brickMat);
  chimney.position.set(0, 2.3, -0.08);
  chimney.castShadow = true;
  group.add(chimney);

  const chimneyRim = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.14, 0.96), stoneMat);
  chimneyRim.position.set(0, 2.92, -0.08);
  group.add(chimneyRim);

  const chimneySnow = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.16, 0.96), snowMat);
  chimneySnow.position.set(0, 3.05, -0.08);
  group.add(chimneySnow);

  const chimneySnowCap = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 10), snowMat);
  chimneySnowCap.scale.set(1.18, 0.34, 0.92);
  chimneySnowCap.position.set(0, 3.12, -0.08);
  group.add(chimneySnowCap);

  // Vòng nguyệt quế lá thông xanh gắn nơ đỏ & quả châu treo chính giữa phía trên cửa lò sưởi
  const wreath = createFireplaceWreath();
  wreath.position.set(0, 1.38, 0.46);
  group.add(wreath);

  // Xếp 4 thanh củi gỗ sẫm màu chéo nhau bên trong lò + phần đầu củi than đỏ phát sáng
  const logMat = new THREE.MeshStandardMaterial({ color: 0x341c0e, roughness: 0.92 });
  const charredEmberMat = new THREE.MeshStandardMaterial({
    color: 0xff4c0a,
    emissive: 0xff3b00,
    emissiveIntensity: 2.3,
    roughness: 0.55,
  });

  const logSpecs = [
    { pos: [-0.06, 0.28, 0.08], rot: [0.18, 0.42, Math.PI / 2], len: 0.68, emberSide: 1 },
    { pos: [0.06, 0.3, 0.0], rot: [-0.15, -0.48, Math.PI / 2], len: 0.66, emberSide: -1 },
    { pos: [0.0, 0.36, 0.05], rot: [0.22, 0.12, Math.PI / 2.25], len: 0.62, emberSide: -1 },
    { pos: [-0.02, 0.35, -0.02], rot: [-0.24, -0.18, -Math.PI / 2.3], len: 0.58, emberSide: 1 },
  ];
  logSpecs.forEach((ls) => {
    const logGroup = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, ls.len, 8), logMat);
    logGroup.add(stick);

    // Đầu củi cháy than hồng phát sáng
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), charredEmberMat);
    tip.position.y = (ls.len / 2) * ls.emberSide * 0.42;
    logGroup.add(tip);

    logGroup.position.set(...ls.pos);
    logGroup.rotation.set(...ls.rot);
    group.add(logGroup);
  });

  const emberBed = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 14, 10),
    charredEmberMat
  );
  emberBed.scale.set(1.25, 0.32, 0.85);
  emberBed.position.set(0, 0.24, 0.04);
  group.add(emberBed);

  // Ngọn lửa 3D nhiều lớp: lõi vàng sáng + lớp giữa cam ấm + lớp ngoài cam đỏ
  const flameGroup = new THREE.Group();
  flameGroup.position.set(0, 0.34, 0.05);

  const flameSpecs = [
    { r: 0.25, h: 0.64, x: 0, z: 0, color: 0xff4b0d, emissive: 0xff3b00, intensity: 2.3 },
    { r: 0.18, h: 0.52, x: -0.13, z: 0.03, color: 0xff7a14, emissive: 0xff6200, intensity: 2.5 },
    { r: 0.17, h: 0.48, x: 0.13, z: 0.02, color: 0xff6f12, emissive: 0xff5800, intensity: 2.4 },
    { r: 0.13, h: 0.44, x: 0, z: 0.04, color: 0xffc83d, emissive: 0xffaa1d, intensity: 2.8 },
    { r: 0.08, h: 0.32, x: 0, z: 0.06, color: 0xfff2a6, emissive: 0xffe066, intensity: 3.1 },
  ];

  const flames = flameSpecs.map((spec, idx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: spec.color,
      emissive: spec.emissive,
      emissiveIntensity: spec.intensity,
      transparent: true,
      opacity: 0.9,
      roughness: 0.2,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(spec.r, spec.h, 10), mat);
    cone.position.set(spec.x, spec.h * 0.48, spec.z);
    flameGroup.add(cone);
    return { mesh: cone, baseY: spec.h * 0.48, phase: idx * 1.4 };
  });
  group.add(flameGroup);

  // Hào quang lửa ấm dịu mắt
  const fireGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture(
        'rgba(255, 220, 145, 0.72)',
        'rgba(255, 115, 25, 0.28)',
        'rgba(255, 60, 0, 0)'
      ),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  fireGlow.position.set(0, 0.68, 0.25);
  fireGlow.scale.set(1.25, 1.12, 1);
  group.add(fireGlow);

  // Ánh lửa cam vàng dịu nhẹ hắt xuống nền tuyết
  const fireLight = new THREE.PointLight(0xff8c32, 1.32, 7.2, 1.75);
  fireLight.position.set(0, 0.82, 0.72);
  group.add(fireLight);

  // Vầng sáng ấm (Warm Rim Light) nhẹ tỏa ra từ cửa lò sưởi hắt lên các viên đá lát đường phía trước
  const hearthRimLight = new THREE.PointLight(0xffa64d, 0.95, 6.2, 1.65);
  hearthRimLight.position.set(0.15, 0.55, 1.35);
  group.add(hearthRimLight);

  // 3 chiếc tất Giáng sinh mềm mại họa tiết bông tuyết treo hơi lệch tự nhiên dọc thành lò
  const sockTex = createStockingPatternTexture();
  const stockings = [];
  [-0.6, -0.02, 0.58].forEach((sx, idx) => {
    const stocking = createChristmasStocking(sockTex);
    stocking.position.set(sx, 1.59, 0.57);
    stocking.rotation.z = (idx - 1) * 0.11;
    group.add(stocking);
    stockings.push({ mesh: stocking, baseRotZ: stocking.rotation.z, phase: idx * 1.5 });
  });

  // Hạt tàn lửa nhỏ (embers) bay lên chậm rãi trong lò
  const emberCount = 18;
  const emberPos = new Float32Array(emberCount * 3);
  const emberMeta = [];
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 0.48;
    emberPos[i * 3 + 1] = 0.35 + Math.random() * 0.8;
    emberPos[i * 3 + 2] = 0.05 + (Math.random() - 0.5) * 0.24;
    emberMeta.push({
      speed: 0.36 + Math.random() * 0.44,
      phase: Math.random() * Math.PI * 2,
    });
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const fireEmbers = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({
      color: 0xffc652,
      size: 0.08,
      map: createSparkleTexture(),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  group.add(fireEmbers);

  // Hiệu ứng khói trắng bay lên nhẹ nhàng từ ống khói lò sưởi
  const smokeTex = createSmokeTexture();
  const smokePuffs = [];
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.SpriteMaterial({
      map: smokeTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    group.add(sprite);
    smokePuffs.push({
      sprite,
      mat,
      age: (i / 16) * 4.2,
      life: 3.8 + Math.random() * 1.2,
      driftX: 0.14 + Math.random() * 0.14,
      driftZ: (Math.random() - 0.5) * 0.14,
      phase: Math.random() * Math.PI * 2,
    });
  }

  return { group, flames, fireGlow, fireLight, stockings, fireEmbers, emberMeta, smokePuffs };
}

/**
 * Tạo Cột đèn đường kiểu cổ điển (Vintage Street Lamp) tỏa ánh vàng ấm + đọng tuyết trên đỉnh
 */
function createVintageStreetLamp() {
  const group = new THREE.Group();

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1b222c,
    roughness: 0.42,
    metalness: 0.72,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fe,
    roughness: 0.65,
  });
  const warmGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfff0ba,
    emissive: 0xffc44d,
    emissiveIntensity: 1.55,
    roughness: 0.2,
  });

  // Đế cột đèn cổ điển giật cấp
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.24, 12), ironMat);
  base1.position.y = 0.12;
  base1.castShadow = true;
  group.add(base1);

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 0.42, 12), ironMat);
  base2.position.y = 0.44;
  group.add(base2);

  // Thân cột mảnh cao
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.1, 3.65, 12), ironMat);
  pole.position.y = 2.4;
  pole.castShadow = true;
  group.add(pole);

  // Thanh ngang trang trí cổ điển dưới lồng đèn
  const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 8), ironMat);
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.y = 3.92;
  group.add(crossBar);

  // Đế & lồng đèn lục giác phát ánh vàng ấm
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.16, 6), ironMat);
  lanternBase.position.y = 4.25;
  group.add(lanternBase);

  const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.56, 6), warmGlassMat);
  lanternGlass.position.y = 4.6;
  group.add(lanternGlass);

  // 6 thanh sắt dọc khung lồng đèn
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.58, 6), ironMat);
    rib.position.set(Math.cos(a) * 0.23, 4.6, Math.sin(a) * 0.23);
    group.add(rib);
  }

  // Mái chóp đèn + chóp tuyết đọng trên đỉnh
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.34, 6), ironMat);
  roof.position.y = 5.05;
  group.add(roof);

  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 6), snowMat);
  snowCap.position.y = 5.14;
  group.add(snowCap);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), ironMat);
  finial.position.y = 5.27;
  group.add(finial);

  // Hào quang đèn vàng dịu mắt + PointLight ấm nhẹ tỏa xuống nền tuyết
  const lampGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture(
        'rgba(255, 240, 190, 0.75)',
        'rgba(255, 195, 85, 0.28)',
        'rgba(255, 160, 40, 0)'
      ),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  lampGlow.position.set(0, 4.6, 0);
  lampGlow.scale.set(1.9, 1.9, 1);
  group.add(lampGlow);

  const lampLight = new THREE.PointLight(0xffcc6e, 1.4, 9.5, 1.7);
  lampLight.position.set(0, 4.5, 0);
  group.add(lampLight);

  return { group, lampLight, lampGlow };
}

/**
 * Tạo 1 cây kẹo gậy Giáng sinh (Candy Cane) khổng lồ sọc đỏ trắng
 */
function createCandyCane(candyTex, scale = 1) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 1.05, 0),
    new THREE.Vector3(0, 1.42, 0),
    new THREE.Vector3(0.14, 1.62, 0),
    new THREE.Vector3(0.36, 1.6, 0),
    new THREE.Vector3(0.46, 1.38, 0),
  ]);

  const geom = new THREE.TubeGeometry(curve, 32, 0.088, 12, false);
  const mat = new THREE.MeshStandardMaterial({
    map: candyTex,
    roughness: 0.24,
    metalness: 0.08,
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;

  // Bo tròn 2 đầu cây kẹo
  const capMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const tipCap = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 10), capMat);
  tipCap.position.set(0.46, 1.38, 0);
  mesh.add(tipCap);

  mesh.scale.setScalar(scale);
  return mesh;
}

/**
 * Tạo Biển chỉ dẫn gỗ phủ tuyết ("North Pole" & "Merry Christmas ♥")
 */
function createWoodenSignpost() {
  const group = new THREE.Group();

  const postMat = new THREE.MeshStandardMaterial({ color: 0x5c361a, roughness: 0.88 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fe, roughness: 0.65 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 2.25, 10), postMat);
  post.position.y = 1.12;
  post.castShadow = true;
  group.add(post);

  // Tuyết đọng đỉnh trụ gỗ
  const postSnow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), snowMat);
  postSnow.scale.set(1.1, 0.62, 1.1);
  postSnow.position.y = 2.27;
  group.add(postSnow);

  const makeBoard = (label, y, rotY, rotZ) => {
    const tex = createWoodenSignTexture(label);
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x5c361a, roughness: 0.85 });
    const faceMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    const materials = [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat];

    const boardGroup = new THREE.Group();
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.36, 0.065), materials);
    plank.castShadow = true;
    boardGroup.add(plank);

    // Tuyết mỏng phủ mép trên tấm bảng
    const plankSnow = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.055, 0.075), snowMat);
    plankSnow.position.y = 0.195;
    boardGroup.add(plankSnow);

    boardGroup.position.y = y;
    boardGroup.rotation.y = rotY;
    boardGroup.rotation.z = rotZ;
    return boardGroup;
  };

  group.add(makeBoard('North Pole', 1.88, 0.16, 0.06));
  group.add(makeBoard('Merry Christmas ♥', 1.38, -0.18, -0.05));

  return group;
}

/**
 * Tạo Hàng rào gỗ phủ tuyết mộc mạc
 */
function createSnowyWoodenFence() {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.88 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fe, roughness: 0.65 });

  const postCount = 6;
  const spacing = 0.72;

  for (let i = 0; i < postCount; i++) {
    const px = (i - (postCount - 1) / 2) * spacing;
    const h = 0.88 + (i % 2) * 0.06;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, h, 0.11), woodMat);
    post.position.set(px, h / 2, 0);
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);

    const snowCap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), snowMat);
    snowCap.scale.set(1.05, 0.55, 0.95);
    snowCap.position.set(px, h + 0.025, 0);
    group.add(snowCap);
  }

  const totalW = (postCount - 1) * spacing + 0.25;
  [0.34, 0.68].forEach((ry) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(totalW, 0.085, 0.06), woodMat);
    rail.position.set(0, ry, 0.05);
    rail.castShadow = true;
    group.add(rail);
  });

  const railSnow = new THREE.Mesh(new THREE.BoxGeometry(totalW - 0.1, 0.045, 0.07), snowMat);
  railSnow.position.set(0, 0.735, 0.05);
  group.add(railSnow);

  return group;
}

/**
 * Tạo 1 chú tuần lộc 3D cách điệu (hướng mặt về +Z) có gạc phân nhánh & Rudolph mũi đỏ phát sáng
 */
function createReindeer(isRudolph = false) {
  const group = new THREE.Group();

  const coatMat = new THREE.MeshStandardMaterial({
    color: isRudolph ? 0xb5743c : 0x9c6131,
    emissive: 0x3d220c,
    emissiveIntensity: 0.38,
    roughness: 0.55,
    metalness: 0.1,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xe6c79c,
    emissive: 0x3a2a16,
    emissiveIntensity: 0.25,
    roughness: 0.65,
  });
  const antlerMat = new THREE.MeshStandardMaterial({
    color: 0xf0d290,
    emissive: 0x70531c,
    emissiveIntensity: 0.45,
    roughness: 0.4,
    metalness: 0.3,
  });
  const harnessMat = new THREE.MeshStandardMaterial({
    color: 0xd92638,
    emissive: 0x6b0e18,
    emissiveIntensity: 0.4,
    roughness: 0.35,
  });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.56, 8, 14), coatMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.52, 0);
  group.add(body);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 8, 16), harnessMat);
  collar.position.set(0, 0.65, 0.34);
  collar.rotation.x = 0.65;
  group.add(collar);

  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xffd75e,
      emissive: 0xffc633,
      emissiveIntensity: 1.2,
      metalness: 0.8,
      roughness: 0.2,
    })
  );
  bell.position.set(0, 0.52, 0.44);
  group.add(bell);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.44, 10), coatMat);
  neck.position.set(0, 0.77, 0.36);
  neck.rotation.x = 0.38;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), coatMat);
  head.scale.set(0.92, 0.9, 1.28);
  head.position.set(0, 0.98, 0.53);
  group.add(head);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), bellyMat);
  snout.scale.set(0.9, 0.8, 1.25);
  snout.position.set(0, 0.94, 0.69);
  group.add(snout);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), coatMat);
    ear.position.set(side * 0.14, 1.09, 0.48);
    ear.rotation.z = side * -0.55;
    group.add(ear);
  });

  [-1, 1].forEach((side) => {
    const antlerGroup = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.42, 6), antlerMat);
    stem.position.set(side * 0.08, 0.19, -0.02);
    stem.rotation.z = side * -0.4;
    stem.rotation.x = -0.22;
    antlerGroup.add(stem);

    const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.2, 6), antlerMat);
    tine1.position.set(side * 0.15, 0.28, 0.06);
    tine1.rotation.x = 0.65;
    tine1.rotation.z = side * -0.25;
    antlerGroup.add(tine1);

    const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.18, 6), antlerMat);
    tine2.position.set(side * 0.22, 0.34, -0.06);
    tine2.rotation.z = side * -0.85;
    antlerGroup.add(tine2);

    antlerGroup.position.set(side * 0.05, 1.07, 0.49);
    group.add(antlerGroup);
  });

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), bellyMat);
  tail.position.set(0, 0.62, -0.44);
  tail.rotation.x = -0.9;
  group.add(tail);

  if (isRudolph) {
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 14, 14),
      new THREE.MeshStandardMaterial({
        color: 0xff2838,
        emissive: 0xff1c2d,
        emissiveIntensity: 3.6,
        roughness: 0.12,
      })
    );
    nose.position.set(0, 0.96, 0.8);
    group.add(nose);

    const redGlowTex = createGlowTexture(
      'rgba(255, 145, 145, 1)',
      'rgba(255, 40, 55, 0.62)',
      'rgba(255, 0, 20, 0)'
    );
    const noseHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: redGlowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    noseHalo.position.set(0, 0.96, 0.83);
    noseHalo.scale.set(1.15, 1.15, 1);
    group.add(noseHalo);

    // Ánh sáng đỏ ấm vừa phải tỏa ra từ mũi tuần lộc đầu đàn
    const noseLight = new THREE.PointLight(0xff3344, 1.8, 5.5, 1.6);
    noseLight.position.set(0, 0.96, 0.95);
    group.add(noseLight);
  } else {
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x261810, roughness: 0.5 })
    );
    nose.position.set(0, 0.96, 0.8);
    group.add(nose);
  }

  const legs = [];
  [
    [-0.12, 0.42, 0.24],
    [0.12, 0.42, 0.24],
    [-0.12, 0.42, -0.24],
    [0.12, 0.42, -0.24],
  ].forEach(([lx, ly, lz], i) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly, lz);
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.025, 0.46, 8), coatMat);
    legMesh.position.y = -0.22;
    pivot.add(legMesh);
    group.add(pivot);
    legs.push({ pivot, isFront: i < 2, side: i % 2 === 0 ? -1 : 1 });
  });

  return { group, legs };
}

/**
 * Tạo tổ hợp Ông già Noel & Cỗ xe tuần lộc 3D cỡ lớn rõ nét (hướng bay theo trục +Z)
 */
function createSantaSleighEnsemble(scale = 2.25, faceImage = null) {
  const root = new THREE.Group();

  const sleighRedMat = new THREE.MeshStandardMaterial({
    color: 0xc8172b,
    emissive: 0x520812,
    emissiveIntensity: 0.46,
    roughness: 0.38,
    metalness: 0.16,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd564,
    emissive: 0xb88218,
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.85,
  });
  const whiteFurMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x6b778a,
    emissiveIntensity: 0.35,
    roughness: 0.78,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xffcfb0,
    emissive: 0x4f3222,
    emissiveIntensity: 0.25,
    roughness: 0.6,
  });

  const sleighGroup = new THREE.Group();

  // Hai thanh trượt vàng đồng bo cong tinh tế với đầu cuộn tròn cổ điển
  [-0.58, 0.58].forEach((rx) => {
    const runnerPts = [
      new THREE.Vector3(rx, 0.09, -1.24),
      new THREE.Vector3(rx, 0.04, -0.45),
      new THREE.Vector3(rx, 0.04, 0.48),
      new THREE.Vector3(rx, 0.14, 1.08),
      new THREE.Vector3(rx, 0.44, 1.44),
      new THREE.Vector3(rx, 0.72, 1.38),
      new THREE.Vector3(rx, 0.68, 1.18),
    ];
    const curve = new THREE.CatmullRomCurve3(runnerPts);
    const runner = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.044, 8, false), goldMat);
    sleighGroup.add(runner);

    [-0.65, 0.48].forEach((sz) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 8), goldMat);
      strut.position.set(rx * 0.92, 0.22, sz);
      sleighGroup.add(strut);
    });
  });

  const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.22, 1.92), sleighRedMat);
  baseFloor.position.set(0, 0.42, -0.05);
  sleighGroup.add(baseFloor);

  // Thành xe đỏ nhung có viền vàng kim loại nổi bật dọc thân
  [-0.56, 0.56].forEach((sx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 1.74), sleighRedMat);
    sideWall.position.set(sx, 0.7, -0.08);
    sleighGroup.add(sideWall);

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.075, 1.8), goldMat);
    topRail.position.set(sx, 0.97, -0.08);
    sleighGroup.add(topRail);

    const midTrim = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.045, 1.72), goldMat);
    midTrim.position.set(sx, 0.66, -0.08);
    sleighGroup.add(midTrim);
  });

  const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.88, 0.14), sleighRedMat);
  backRest.position.set(0, 0.95, -0.95);
  backRest.rotation.x = -0.2;
  sleighGroup.add(backRest);

  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.1, 0.16), goldMat);
  backTrim.position.set(0, 1.38, -1.04);
  sleighGroup.add(backTrim);

  const frontDash = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.64, 0.14), sleighRedMat);
  frontDash.position.set(0, 0.74, 0.85);
  frontDash.rotation.x = 0.28;
  sleighGroup.add(frontDash);

  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.16), goldMat);
  frontTrim.position.set(0, 1.04, 0.94);
  sleighGroup.add(frontTrim);

  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfff3b0,
      emissive: 0xffd24d,
      emissiveIntensity: 2.5,
    })
  );
  lantern.position.set(0, 1.12, 0.99);
  sleighGroup.add(lantern);

  // Bao tải quà nâu căng phồng thắt miệng bằng dây vàng + các hộp quà nhỏ nhiều màu ló ra
  const sackMat = new THREE.MeshStandardMaterial({
    color: 0x8b4e24,
    emissive: 0x2d180a,
    emissiveIntensity: 0.35,
    roughness: 0.85,
  });
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 14), sackMat);
  sack.scale.set(1.08, 1.14, 0.96);
  sack.position.set(0, 0.92, -0.52);
  sleighGroup.add(sack);

  const sackTie = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 16), goldMat);
  sackTie.rotation.x = Math.PI / 2;
  sackTie.position.set(0, 1.32, -0.52);
  sleighGroup.add(sackTie);

  const miniColors = [0x22c55e, 0x3b82f6, 0xfacc15, 0xec4899];
  [
    [-0.24, 1.25, -0.58],
    [0.24, 1.23, -0.45],
    [0.02, 1.36, -0.62],
    [-0.14, 1.18, -0.34],
  ].forEach(([gx, gy, gz], i) => {
    const g = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.22, 0.22),
      new THREE.MeshStandardMaterial({
        color: miniColors[i],
        emissive: miniColors[i],
        emissiveIntensity: 0.28,
        roughness: 0.35,
      })
    );
    g.position.set(gx, gy, gz);
    g.rotation.set(0.2 * i, 0.4 * i, 0.15);
    sleighGroup.add(g);
  });

  // Ông già Noel chi tiết
  const santa = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), sleighRedMat);
  torso.scale.set(1.05, 1.1, 0.95);
  torso.position.set(0, 0.92, 0.18);
  santa.add(torso);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.1, 16),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5 })
  );
  belt.position.set(0, 0.84, 0.18);
  santa.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.06), goldMat);
  buckle.position.set(0, 0.84, 0.53);
  santa.add(buckle);

  const furTrim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 10, 18), whiteFurMat);
  furTrim.rotation.x = Math.PI / 2;
  furTrim.position.set(0, 1.22, 0.18);
  santa.add(furTrim);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), skinMat);
  head.position.set(0, 1.4, 0.2);
  santa.add(head);

  const santaEyeMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.3 });
  const santaCheekMat = new THREE.MeshStandardMaterial({ color: 0xff8da1, roughness: 0.65 });
  [-0.075, 0.075].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), santaEyeMat);
    eye.position.set(ex, 1.44, 0.39);
    santa.add(eye);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), santaCheekMat);
    cheek.position.set(ex * 1.45, 1.38, 0.37);
    santa.add(cheek);
  });

  // Bộ râu trắng xốp + ria mép
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.32, 12), whiteFurMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 1.23, 0.33);
  santa.add(beard);

  [-0.06, 0.06].forEach((mx) => {
    const stache = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), whiteFurMat);
    stache.scale.set(1.3, 0.7, 0.8);
    stache.position.set(mx, 1.32, 0.4);
    santa.add(stache);
  });

  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.058, 10, 18), whiteFurMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.set(0, 1.54, 0.19);
  santa.add(hatBrim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 14), sleighRedMat);
  hatCone.position.set(0, 1.75, 0.12);
  hatCone.rotation.x = -0.35;
  santa.add(hatCone);

  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 12), whiteFurMat);
  pomPom.position.set(0, 1.91, -0.02);
  santa.add(pomPom);

  // Dán ảnh khuôn mặt thật của bạn lên đầu Ông già Noel (Sprite luôn sáng rõ & luôn hướng về người xem)
  if (faceImage) {
    const faceTex = createSantaFaceTexture(faceImage);
    const faceSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: faceTex,
        transparent: true,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      })
    );
    faceSprite.position.set(0, 1.56, 0.24);
    faceSprite.scale.set(0.68, 0.68, 1);
    santa.add(faceSprite);
  }

  // Tay trái cầm dây cương vàng
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.3, 6, 10), sleighRedMat);
  leftArm.position.set(-0.34, 1.06, 0.34);
  leftArm.rotation.set(0.98, 0, 0.22);
  santa.add(leftArm);

  const leftMitten = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), whiteFurMat);
  leftMitten.position.set(-0.36, 1.04, 0.5);
  santa.add(leftMitten);

  // Tay phải giơ lên vẫy chào nhẹ nhàng (có cổ tay lông trắng & găng tay trắng)
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.32, 1.14, 0.22);
  rightArmPivot.rotation.set(0.2, 0, -0.65);

  const rightArmSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.3, 6, 10), sleighRedMat);
  rightArmSleeve.position.set(0, 0.14, 0);
  rightArmPivot.add(rightArmSleeve);

  const rightCuff = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.032, 8, 14), whiteFurMat);
  rightCuff.rotation.x = Math.PI / 2;
  rightCuff.position.set(0, 0.29, 0);
  rightArmPivot.add(rightCuff);

  const rightMitten = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), whiteFurMat);
  rightMitten.position.set(0, 0.36, 0);
  rightArmPivot.add(rightMitten);

  santa.add(rightArmPivot);

  sleighGroup.add(santa);
  root.add(sleighGroup);

  const reindeerConfigs = [
    { x: 0, y: 0.24, z: 4.15, isRudolph: true, phase: 0 },
    { x: -0.68, y: 0.14, z: 2.65, isRudolph: false, phase: 1.5 },
    { x: 0.68, y: 0.14, z: 2.65, isRudolph: false, phase: 3.0 },
  ];

  const reindeers = [];
  const reinMat = new THREE.MeshStandardMaterial({
    color: 0xffe082,
    emissive: 0xc29224,
    emissiveIntensity: 0.85,
  });

  reindeerConfigs.forEach((cfg) => {
    const rd = createReindeer(cfg.isRudolph);
    rd.group.position.set(cfg.x, cfg.y, cfg.z);
    root.add(rd.group);
    reindeers.push({ ...rd, baseY: cfg.y, phase: cfg.phase });

    // Dây cương mảnh màu vàng nối từ cổ tuần lộc về thẳng tay trái ông già Noel
    const reinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, 1.04, 0.5),
      new THREE.Vector3(cfg.x * 0.62 - 0.12, 0.72, (0.5 + cfg.z) * 0.5),
      new THREE.Vector3(cfg.x, cfg.y + 0.66, cfg.z + 0.32),
    ]);
    const rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 14, 0.014, 6, false), reinMat);
    root.add(rein);
  });

  const sleighGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture(
        'rgba(255, 240, 185, 0.58)',
        'rgba(255, 200, 95, 0.2)',
        'rgba(255, 180, 60, 0)'
      ),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sleighGlow.position.set(0, 0.95, 1.3);
  sleighGlow.scale.set(6.8, 4.4, 1);
  root.add(sleighGlow);

  const trailEmitter = new THREE.Object3D();
  trailEmitter.position.set(0, 0.35, -1.25);
  root.add(trailEmitter);

  root.scale.setScalar(scale);
  return { root, reindeers, trailEmitter, santaRightArm: rightArmPivot };
}

/**
 * Tạo người tuyết 3D đội mũ chóp, quàng khăn đỏ đứng cạnh cây thông
 */
function createSnowman() {
  const group = new THREE.Group();

  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf1f6fd,
    roughness: 0.65,
    metalness: 0.02,
  });
  const coalMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    roughness: 0.45,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xd92638,
    roughness: 0.48,
    metalness: 0.06,
  });
  const hatMat = new THREE.MeshStandardMaterial({
    color: 0x1e222b,
    roughness: 0.58,
  });
  const carrotMat = new THREE.MeshStandardMaterial({
    color: 0xff7b1c,
    roughness: 0.48,
  });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xff9eb2,
    roughness: 0.7,
  });
  const twigMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a21,
    roughness: 0.9,
  });

  const bottom = new THREE.Mesh(new THREE.SphereGeometry(0.64, 24, 20), snowMat);
  bottom.position.y = 0.56;
  bottom.scale.set(1.04, 0.94, 1.04);
  bottom.castShadow = true;
  bottom.receiveShadow = true;
  group.add(bottom);

  const middle = new THREE.Mesh(new THREE.SphereGeometry(0.47, 24, 20), snowMat);
  middle.position.y = 1.42;
  middle.castShadow = true;
  middle.receiveShadow = true;
  group.add(middle);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 20), snowMat);
  head.position.y = 2.08;
  head.castShadow = true;
  head.receiveShadow = true;
  group.add(head);

  [1.62, 1.42, 1.22].forEach((by, idx) => {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), coalMat);
    btn.position.set(0, by, idx === 1 ? 0.455 : 0.43);
    group.add(btn);
  });

  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 12), coalMat);
  leftEye.position.set(-0.12, 2.15, 0.31);
  group.add(leftEye);

  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 12), coalMat);
  rightEye.position.set(0.12, 2.15, 0.31);
  group.add(rightEye);

  const leftCheek = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), cheekMat);
  leftCheek.scale.set(1.2, 0.65, 0.4);
  leftCheek.position.set(-0.19, 2.04, 0.28);
  group.add(leftCheek);

  const rightCheek = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), cheekMat);
  rightCheek.scale.set(1.2, 0.65, 0.4);
  rightCheek.position.set(0.19, 2.04, 0.28);
  group.add(rightCheek);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 12), carrotMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 2.06, 0.46);
  group.add(nose);

  [
    [-0.11, 1.97, 0.31],
    [-0.055, 1.94, 0.33],
    [0, 1.93, 0.335],
    [0.055, 1.94, 0.33],
    [0.11, 1.97, 0.31],
  ].forEach(([x, y, z]) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), coalMat);
    dot.position.set(x, y, z);
    group.add(dot);
  });

  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.088, 12, 24), redMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 1.79;
  group.add(scarfRing);

  const scarfTail1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.46, 0.06), redMat);
  scarfTail1.position.set(0.16, 1.54, 0.36);
  scarfTail1.rotation.set(-0.18, 0.1, -0.14);
  group.add(scarfTail1);

  const scarfTail2 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.34, 0.055), redMat);
  scarfTail2.position.set(0.27, 1.59, 0.31);
  scarfTail2.rotation.set(-0.1, 0.25, -0.34);
  group.add(scarfTail2);

  const hatGroup = new THREE.Group();
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.055, 24), hatMat);
  hatGroup.add(brim);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.48, 24), hatMat);
  crown.position.y = 0.26;
  crown.castShadow = true;
  hatGroup.add(crown);

  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.312, 0.318, 0.09, 24), redMat);
  hatBand.position.y = 0.08;
  hatGroup.add(hatBand);

  hatGroup.position.set(0.02, 2.38, 0);
  hatGroup.rotation.z = -0.11;
  group.add(hatGroup);

  const makeArm = (side) => {
    const armGroup = new THREE.Group();
    const mainTwig = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, 0.72, 8), twigMat);
    mainTwig.rotation.z = side * -1.05;
    mainTwig.position.set(side * 0.3, 0.14, 0);
    armGroup.add(mainTwig);

    const finger1 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.22, 6), twigMat);
    finger1.rotation.z = side * -0.5;
    finger1.position.set(side * 0.62, 0.35, 0);
    armGroup.add(finger1);

    const finger2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.18, 6), twigMat);
    finger2.rotation.z = side * -1.4;
    finger2.position.set(side * 0.64, 0.22, 0.04);
    armGroup.add(finger2);

    armGroup.position.set(side * 0.39, 1.48, 0.02);
    return armGroup;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  group.add(leftArm);
  group.add(rightArm);

  const bubbleAnchor = new THREE.Object3D();
  bubbleAnchor.position.set(0.08, 3.05, 0);
  group.add(bubbleAnchor);

  return { group, leftArm, rightArm, bubbleAnchor };
}

/**
 * Class quản lý toàn bộ không gian 3D Giáng sinh ấm áp & lung linh
 */
export class ChristmasSceneController {
  constructor(container, options = {}) {
    this.container = container;
    this.images = options.images || [];
    this.holdHandsImage = options.holdHandsImage || null;
    this.santaConfig = options.santaSleigh || {
      enabled: true,
      scale: 1.65,
      speed: 0.22,
      spanX: 11.8,
      centerZ: -7.6,
      depthZ: 2.2,
      baseHeight: 7.55,
      arcHeight: 0.55,
    };
    this.onSelectPhoto = options.onSelectPhoto || (() => {});
    this.onOpenLetter = options.onOpenLetter || (() => {});
    this.onOpenVoucher = options.onOpenVoucher || (() => {});
    this.onTourStep = options.onTourStep || (() => {});
    this.onBubblePosition = options.onBubblePosition || (() => {});
    this.onUserInteract = options.onUserInteract || (() => {});

    this.introFly = {
      active: false,
      elapsed: 0,
      duration: 2.0,
      startPos: new THREE.Vector3(),
      endPos: new THREE.Vector3(),
      startTarget: new THREE.Vector3(),
      endTarget: new THREE.Vector3(),
    };

    this.tour = {
      active: false,
      photoIndex: 0,
      phase: 'move', // 'move' | 'hold'
      elapsed: 0,
      moveDuration: 1.45,
      holdDuration: 2.8,
      startPos: new THREE.Vector3(),
      endPos: new THREE.Vector3(),
      startTarget: new THREE.Vector3(),
      endTarget: new THREE.Vector3(),
    };

    this.glowingGiftAuras = [];

    this.disposed = false;
    this.paused = false;
    this.animFrameId = 0;
    this.clock = new THREE.Clock();

    this.interactiveTargets = [];
    this.photoFrames = [];
    this.ledBulbs = [];
    this.auroraMaterials = [];
    this.shootingStars = [];
    this.snowLayers = [];
    this.crystalSnowflakes = [];
    this.wigglingGifts = [];
    this.cocoaSteamPuffs = [];
    this.hoveredObject = null;
    this.pointerDownPos = { x: 0, y: 0 };
    this.pointerDownTime = 0;

    this._initRenderer();
    this._initScene();
    this._initCameraAndControls();
    this._initPostProcessing();
    this._buildSkyAndMoon();
    this._buildAurora();
    this._buildShootingStars();
    this._buildSnowGroundAndForest();
    this._buildChristmasTree();
    this._buildPhotoFrames();
    this._buildGiftBoxes();
    this._buildSnowman();
    this._buildCozyDecorations();
    this._buildSantaSleigh();
    this._buildSkyLanterns();
    this._buildFireworksSystem();
    this._buildMagicSparkles();
    this._buildMultiLayerSnow();
    this._bindEvents();

    this._animate();
  }

  _initRenderer() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x09162b, 0.015);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.2;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x7aaee6, 0x15243b, 0.52);
    this.scene.add(hemiLight);

    const moonDirLight = new THREE.DirectionalLight(0xcfe4ff, 0.82);
    moonDirLight.position.set(8, 13, 10);
    moonDirLight.castShadow = true;
    moonDirLight.shadow.mapSize.set(1024, 1024);
    moonDirLight.shadow.camera.near = 1;
    moonDirLight.shadow.camera.far = 42;
    moonDirLight.shadow.camera.left = -12;
    moonDirLight.shadow.camera.right = 12;
    moonDirLight.shadow.camera.top = 12;
    moonDirLight.shadow.camera.bottom = -12;
    moonDirLight.shadow.bias = -0.0005;
    this.scene.add(moonDirLight);

    // Đèn điểm ấm dịu quanh tán cây thông (vừa đủ tôn chiều sâu, không làm lóa nền tuyết)
    const warmLightPositions = [
      [-2.8, 3.8, 4.6, 0.65],
      [2.8, 3.8, 4.4, 0.6],
      [0, 3.6, -4.8, 0.55],
    ];
    warmLightPositions.forEach(([x, y, z, intensity]) => {
      const pt = new THREE.PointLight(0xffd488, intensity, 12, 1.7);
      pt.position.set(x, y, z);
      this.scene.add(pt);
    });
  }

  /**
   * Tự động tính góc đặt camera & FOV tối ưu cho Điện thoại (dọc), Tablet và Máy tính:
   * Đảm bảo trọn vẹn ông già Noel, mặt trăng, cây thông, lò sưởi & người tuyết trong 1 khung hình.
   */
  _getResponsiveCameraPose(width, height) {
    const aspect = width / Math.max(height, 1);
    const isPortraitMobile = aspect < 0.72 || (width < 768 && width < height);
    const isNarrowTablet = aspect >= 0.72 && aspect < 1.05;

    if (isPortraitMobile) {
      return {
        fov: 56,
        pos: [0.1, 4.75, 20.4],
        target: [0.1, 3.7, 0],
        minDistance: 6.2,
        maxDistance: 27,
      };
    }
    if (isNarrowTablet) {
      return {
        fov: 50,
        pos: [0.15, 4.5, 16.4],
        target: [0.1, 3.55, 0],
        minDistance: 5.8,
        maxDistance: 24,
      };
    }
    return {
      fov: 45,
      pos: [0.2, 4.35, 13.8],
      target: [0.1, 3.55, 0],
      minDistance: 5.2,
      maxDistance: 22,
    };
  }

  _initCameraAndControls() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const aspect = width / height;
    const pose = this._getResponsiveCameraPose(width, height);

    this.camera = new THREE.PerspectiveCamera(pose.fov, aspect, 0.1, 135);
    // Đặt sẵn camera ở góc trên cao từ xa để chuẩn bị cho hiệu ứng Intro Fly-in mượt mà
    this.camera.position.set(pose.pos[0] - 3.2, pose.pos[1] + 5.8, pose.pos[2] + 10.2);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(pose.target[0], pose.target[1] + 1.4, pose.target[2]);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = pose.minDistance;
    this.controls.maxDistance = pose.maxDistance;
    this.controls.minPolarAngle = 0.32;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.28;
    this.controls.enabled = false;
    this.controls.update();

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
  }

  /**
   * Hiệu ứng Bloom dịu nhẹ & sắc nét (threshold cao 1.18, strength nhỏ 0.26):
   * Chỉ làm tỏa hào quang ấm cho ngôi sao, đèn LED, đèn lồng & mũi tuần lộc, tuyệt đối không nhòe trắng!
   */
  _initPostProcessing() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    try {
      this.composer = new EffectComposer(this.renderer);
      const renderPass = new RenderPass(this.scene, this.camera);
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.26,
        0.42,
        1.18
      );
      const outputPass = new OutputPass();

      this.composer.addPass(renderPass);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(outputPass);
    } catch {
      this.composer = null;
    }
  }

  _buildSkyAndMoon() {
    const skyTex = createSkyTexture();
    const skyGeo = new THREE.SphereGeometry(64, 32, 24);
    const skyMat = new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      fog: false,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Hạ nhẹ vị trí mặt trăng để luôn hiện rõ cùng ông già Noel trên cả màn hình điện thoại dọc
    const moonPos = new THREE.Vector3(7.2, 9.6, -22);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(1.65, 32, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfef5d8,
        fog: false,
      })
    );
    moon.position.copy(moonPos);
    this.scene.add(moon);

    const moonHaloTex = createGlowTexture(
      'rgba(255, 248, 218, 0.72)',
      'rgba(175, 212, 252, 0.24)',
      'rgba(10, 25, 50, 0)'
    );
    const moonHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: moonHaloTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    moonHalo.position.copy(moonPos);
    moonHalo.scale.set(10.5, 10.5, 1);
    this.scene.add(moonHalo);

    // Vòng sáng hào quang mảnh dịu dàng bao quanh mặt trăng
    this.moonHaloRing = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createHaloRingTexture('rgba(230, 244, 255, 0.42)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    this.moonHaloRing.position.copy(moonPos);
    this.moonHaloRing.scale.set(7.4, 7.4, 1);
    this.scene.add(this.moonHaloRing);

    const starCount = 520;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.14 + Math.random() * 0.86);
      const radius = 42 + Math.random() * 14;
      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.cos(phi) + 1.5;
      starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf4f8ff,
      size: 0.26,
      map: createSnowflakeTexture(),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      fog: false,
    });
    this.starField = new THREE.Points(starGeo, starMat);
    this.scene.add(this.starField);
  }

  _buildAurora() {
    const vertexShader = `
      uniform float uTime;
      uniform float uWaveScale;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float sway = sin(uv.x * 7.5 + uTime * 0.42) * 1.45
                   + cos(uv.x * 13.0 - uTime * 0.28) * 0.65;
        pos.z += sway * uWaveScale;
        pos.y += sin(uv.x * 5.0 + uTime * 0.35) * 0.95;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorC;
      varying vec2 vUv;

      void main() {
        float curtain1 = sin(vUv.x * 22.0 + uTime * 0.55 + sin(vUv.x * 6.0 - uTime * 0.3) * 2.2);
        float curtain2 = sin(vUv.x * 38.0 - uTime * 0.72 + cos(vUv.x * 9.0 + uTime * 0.25) * 1.8);
        float ribbons = smoothstep(-0.35, 0.95, curtain1 * 0.62 + curtain2 * 0.38);

        vec3 col = mix(uColorA, uColorB, smoothstep(0.05, 0.58, vUv.y));
        col = mix(col, uColorC, smoothstep(0.45, 0.96, vUv.y));

        float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float edgeY = pow(smoothstep(0.0, 0.28, vUv.y), 1.3) * pow(smoothstep(1.0, 0.18, vUv.y), 1.6);

        float shimmer = 0.78 + 0.22 * sin(vUv.x * 16.0 - uTime * 0.9 + vUv.y * 4.0);
        float alpha = (0.28 + ribbons * 0.72) * edgeX * edgeY * shimmer * uOpacity;

        gl_FragColor = vec4(col, alpha);
      }
    `;

    const makeRibbon = ({ radius, height, y, arcLen, rotY, opacity, waveScale, colors }) => {
      const geo = new THREE.CylinderGeometry(
        radius,
        radius * 1.04,
        height,
        96,
        14,
        true,
        -arcLen / 2,
        arcLen
      );
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uWaveScale: { value: waveScale },
          uOpacity: { value: opacity },
          uColorA: { value: new THREE.Color(colors[0]) },
          uColorB: { value: new THREE.Color(colors[1]) },
          uColorC: { value: new THREE.Color(colors[2]) },
        },
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = y;
      mesh.rotation.y = rotY;
      this.scene.add(mesh);
      this.auroraMaterials.push(mat);
    };

    makeRibbon({
      radius: 37,
      height: 14.5,
      y: 16.4,
      arcLen: Math.PI * 1.35,
      rotY: Math.PI,
      opacity: 0.56,
      waveScale: 1.0,
      colors: [0x24f2be, 0x3ec8ff, 0x9b6bff],
    });

    makeRibbon({
      radius: 42,
      height: 12.0,
      y: 19.6,
      arcLen: Math.PI * 1.5,
      rotY: Math.PI + 0.35,
      opacity: 0.38,
      waveScale: 1.35,
      colors: [0x40e8d0, 0x8a6eff, 0xd17bff],
    });
  }

  _buildShootingStars() {
    const tailTex = (() => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 16;
      const ctx = canvas.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, 256, 0);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(0.55, 'rgba(170, 225, 255, 0.38)');
      grad.addColorStop(0.88, 'rgba(255, 246, 200, 0.95)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 1)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 4, 256, 8);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    })();

    for (let i = 0; i < 3; i++) {
      const geo = new THREE.PlaneGeometry(5.6, 0.24);
      const mat = new THREE.MeshBasicMaterial({
        map: tailTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      this.scene.add(mesh);

      this.shootingStars.push({
        mesh,
        mat,
        active: false,
        cooldown: 1.4 + i * 3.4 + Math.random() * 2.5,
        age: 0,
        duration: 1.0,
        start: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
      });
    }
  }

  _spawnShootingStar(star) {
    const angle = Math.PI * 0.55 + Math.random() * Math.PI * 0.9;
    const dist = 30 + Math.random() * 10;
    const startY = 14 + Math.random() * 9;

    star.start.set(Math.cos(angle) * dist, startY, Math.sin(angle) * dist);

    const tangent = new THREE.Vector3(-Math.sin(angle), 0, Math.cos(angle));
    if (Math.random() > 0.5) tangent.negate();
    star.velocity
      .copy(tangent)
      .multiplyScalar(15 + Math.random() * 7)
      .add(new THREE.Vector3(0, -(5.5 + Math.random() * 3.5), 0));

    star.mesh.position.copy(star.start);
    const dir = star.velocity.clone().normalize();
    star.mesh.lookAt(star.start.clone().add(dir));
    star.mesh.rotateY(-Math.PI / 2);

    star.active = true;
    star.age = 0;
    star.duration = 0.85 + Math.random() * 0.45;
  }

  _updateShootingStars(delta) {
    for (let i = 0; i < this.shootingStars.length; i++) {
      const s = this.shootingStars[i];
      if (!s.active) {
        s.cooldown -= delta;
        if (s.cooldown <= 0) this._spawnShootingStar(s);
        continue;
      }

      s.age += delta;
      const t = s.age / s.duration;
      if (t >= 1) {
        s.active = false;
        s.mat.opacity = 0;
        s.cooldown = 3.2 + Math.random() * 5.5;
        continue;
      }

      s.mesh.position.addScaledVector(s.velocity, delta);
      const fadeIn = THREE.MathUtils.smoothstep(t, 0, 0.16);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(t, 0.55, 1.0);
      s.mat.opacity = fadeIn * fadeOut * 0.95;
    }
  }

  _getHillY(x, z) {
    const dist = Math.hypot(x, z);
    // Giữ vùng sân trung tâm rộng phẳng (r <= 6.2) cho cây thông, lò sưởi, đèn đường, người tuyết & biển gỗ
    const flatFactor = THREE.MathUtils.smoothstep(dist, 6.2, 16.0);
    return (
      (Math.sin(x * 0.16) * Math.cos(z * 0.14) * 1.15 +
        Math.sin(x * 0.08 + z * 0.09) * 0.95 +
        Math.max(0, (dist - 14) * 0.09)) *
        flatFactor -
      0.04
    );
  }

  _buildSnowGroundAndForest() {
    const groundGeo = new THREE.PlaneGeometry(82, 82, 76, 76);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position;

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, this._getHillY(x, z));
    }
    groundGeo.computeVertexNormals();

    // Nền tuyết màu xanh-trắng mùa đông dịu mắt, không bị chói lóa dưới ánh đèn
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xc5daf0,
      roughness: 0.88,
      metalness: 0.02,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Tinh thể tuyết lấp lánh nhẹ nhàng vừa đủ (không rối mắt)
    const glintCount = 260;
    const glintPos = new Float32Array(glintCount * 3);
    this.glintBaseColors = new Float32Array(glintCount * 3);
    const glintColors = new Float32Array(glintCount * 3);
    this.glintPhases = new Float32Array(glintCount);

    const warmGoldGlint = new THREE.Color(0xffe7a8);
    const fireAmberGlint = new THREE.Color(0xffbe73);
    const iceGlint = new THREE.Color(0xd0e8ff);

    for (let i = 0; i < glintCount; i++) {
      let gx;
      let gz;
      let chosenColor;

      if (i < 55) {
        const r = 0.5 + Math.random() * 2.8;
        const a = Math.random() * Math.PI * 2;
        gx = -3.35 + Math.cos(a) * r;
        gz = 1.45 + Math.sin(a) * r;
        chosenColor = fireAmberGlint;
      } else if (i < 105) {
        const r = 0.4 + Math.random() * 2.8;
        const a = Math.random() * Math.PI * 2;
        gx = -4.1 + Math.cos(a) * r;
        gz = -1.45 + Math.sin(a) * r;
        chosenColor = warmGoldGlint;
      } else {
        const r = 1.6 + Math.pow(Math.random(), 0.72) * 14.0;
        const a = Math.random() * Math.PI * 2;
        gx = Math.cos(a) * r;
        gz = Math.sin(a) * r;
        chosenColor = r < 5.5 ? warmGoldGlint : iceGlint;
      }

      glintPos[i * 3] = gx;
      glintPos[i * 3 + 1] = this._getHillY(gx, gz) + 0.05;
      glintPos[i * 3 + 2] = gz;

      this.glintBaseColors[i * 3] = chosenColor.r;
      this.glintBaseColors[i * 3 + 1] = chosenColor.g;
      this.glintBaseColors[i * 3 + 2] = chosenColor.b;
      glintColors[i * 3] = chosenColor.r;
      glintColors[i * 3 + 1] = chosenColor.g;
      glintColors[i * 3 + 2] = chosenColor.b;
      this.glintPhases[i] = Math.random() * Math.PI * 2;
    }

    const glintGeo = new THREE.BufferGeometry();
    glintGeo.setAttribute('position', new THREE.BufferAttribute(glintPos, 3));
    glintGeo.setAttribute('color', new THREE.BufferAttribute(glintColors, 3));

    this.groundSparkles = new THREE.Points(
      glintGeo,
      new THREE.PointsMaterial({
        size: 0.14,
        map: createSparkleTexture(),
        vertexColors: true,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.groundSparkles);

    // Giữ 6 cây thông phụ ở hậu cảnh xa để khung cảnh trung tâm cực kỳ thoáng đãng & có chiều sâu
    const pineConfigs = [
      { angle: 3.65, dist: 16.5, scale: 1.25, lights: true },
      { angle: 4.2, dist: 18.8, scale: 1.42 },
      { angle: 4.78, dist: 17.5, scale: 1.32 },
      { angle: 5.38, dist: 18.4, scale: 1.45 },
      { angle: 5.88, dist: 16.2, scale: 1.22, lights: true },
      { angle: 2.88, dist: 18.0, scale: 1.28 },
    ];

    pineConfigs.forEach(({ angle, dist, scale, lights }) => {
      const pine = createBackgroundPine(scale, Boolean(lights));
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      pine.position.set(x, this._getHillY(x, z) - 0.1, z);
      pine.rotation.y = angle * 1.7;
      this.scene.add(pine);
    });
  }

  _buildChristmasTree() {
    this.treeGroup = new THREE.Group();

    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x5c361c,
      roughness: 0.9,
    });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 1.3, 12), trunkMat);
    trunk.position.y = 0.65;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    this.treeGroup.add(trunk);

    const tiers = [
      { r: 2.55, h: 1.85, y: 1.65, color: 0x0f562b },
      { r: 2.22, h: 1.75, y: 2.38, color: 0x136332 },
      { r: 1.9, h: 1.65, y: 3.06, color: 0x166e38 },
      { r: 1.58, h: 1.55, y: 3.72, color: 0x1a793f },
      { r: 1.26, h: 1.42, y: 4.34, color: 0x1e8445 },
      { r: 0.94, h: 1.28, y: 4.92, color: 0x22904c },
      { r: 0.62, h: 1.12, y: 5.48, color: 0x289c54 },
    ];

    tiers.forEach((t, idx) => {
      const geo = new THREE.ConeGeometry(t.r, t.h, 16, 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const py = pos.getY(i);
        if (py < -t.h * 0.4) {
          const px = pos.getX(i);
          const pz = pos.getZ(i);
          const ang = Math.atan2(pz, px);
          const ripple = 1 + Math.sin(ang * 8 + idx) * 0.055;
          pos.setX(i, px * ripple);
          pos.setZ(i, pz * ripple);
        }
      }
      geo.computeVertexNormals();

      const mat = new THREE.MeshStandardMaterial({
        color: t.color,
        roughness: 0.78,
        metalness: 0.04,
        flatShading: true,
      });
      const cone = new THREE.Mesh(geo, mat);
      cone.position.y = t.y;
      cone.rotation.y = idx * 0.42;
      cone.castShadow = true;
      cone.receiveShadow = true;
      this.treeGroup.add(cone);
    });

    const garlandPoints = [];
    const turns = 5.4;
    const totalPts = 180;
    for (let i = 0; i <= totalPts; i++) {
      const u = i / totalPts;
      const y = 1.05 + u * 4.65;
      const coneR = this._getTreeRadiusAtY(y) + 0.07;
      const angle = u * Math.PI * 2 * turns;
      garlandPoints.push(new THREE.Vector3(Math.cos(angle) * coneR, y, Math.sin(angle) * coneR));
    }
    const garlandCurve = new THREE.CatmullRomCurve3(garlandPoints);
    const garlandGeo = new THREE.TubeGeometry(garlandCurve, 180, 0.036, 6, false);
    const garlandMat = new THREE.MeshStandardMaterial({
      color: 0xffd25a,
      emissive: 0x99670f,
      emissiveIntensity: 0.5,
      roughness: 0.22,
      metalness: 0.85,
    });
    this.treeGroup.add(new THREE.Mesh(garlandGeo, garlandMat));

    const starGeo = createStarGeometry(0.48, 0.21, 0.13);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfff0a3,
      emissive: 0xffcb38,
      emissiveIntensity: 1.85,
      roughness: 0.15,
      metalness: 0.65,
    });
    this.topStar = new THREE.Mesh(starGeo, starMat);
    this.topStar.position.set(0, 6.28, 0);
    this.treeGroup.add(this.topStar);

    const starGlowTex = createGlowTexture(
      'rgba(255, 248, 200, 0.85)',
      'rgba(255, 206, 75, 0.36)',
      'rgba(255, 180, 20, 0)'
    );
    this.starGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: starGlowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.starGlow.position.set(0, 6.28, 0);
    this.starGlow.scale.set(2.15, 2.15, 1);
    this.treeGroup.add(this.starGlow);

    // Vòng sáng hào quang mảnh bao quanh ngôi sao vàng đỉnh cây thông
    this.starHaloRing = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createHaloRingTexture('rgba(255, 232, 150, 0.55)'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.starHaloRing.position.set(0, 6.28, 0);
    this.starHaloRing.scale.set(1.75, 1.75, 1);
    this.treeGroup.add(this.starHaloRing);

    this.starLight = new THREE.PointLight(0xffd76b, 1.55, 9.5, 1.65);
    this.starLight.position.set(0, 6.32, 0);
    this.treeGroup.add(this.starLight);

    const bulbGeo = new THREE.SphereGeometry(0.058, 10, 10);
    const bulbCount = 104;
    const baseHues = [0.12, 0.96, 0.56, 0.38, 0.08, 0.84];

    for (let i = 0; i < bulbCount; i++) {
      const u = i / (bulbCount - 1);
      const y = 1.0 + u * 4.74;
      const r = this._getTreeRadiusAtY(y) + 0.088;
      const angle = u * Math.PI * 2 * 6.8 + (i % 2 === 0 ? 0 : Math.PI);
      const baseHue = baseHues[i % baseHues.length];
      const initColor = new THREE.Color().setHSL(baseHue, 0.92, 0.62);

      const mat = new THREE.MeshStandardMaterial({
        color: initColor.clone(),
        emissive: initColor.clone(),
        emissiveIntensity: 1.75,
        roughness: 0.18,
      });
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      this.treeGroup.add(bulb);

      this.ledBulbs.push({
        mesh: bulb,
        material: mat,
        baseHue,
        phase: Math.random() * Math.PI * 2,
        speed: 1.6 + Math.random() * 2.1,
        hueDriftSpeed: 0.025 + Math.random() * 0.03,
      });
    }

    const baubleColors = [0xd92638, 0xffc83d, 0x2678e8, 0xe8ecf2, 0xe03e7d, 0x27b56b];
    const baubleGeo = new THREE.SphereGeometry(0.145, 18, 18);
    const capGeo = new THREE.CylinderGeometry(0.036, 0.044, 0.06, 8);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xf4c44e,
      metalness: 0.9,
      roughness: 0.16,
    });

    const baubleCount = 44;
    const goldenAngle = 2.399963229728653;
    for (let i = 0; i < baubleCount; i++) {
      const u = (i + 0.5) / baubleCount;
      const y = 1.05 + u * 4.35;
      const r = this._getTreeRadiusAtY(y) + 0.11;
      const angle = i * goldenAngle + 0.7;

      const mat = new THREE.MeshStandardMaterial({
        color: baubleColors[i % baubleColors.length],
        roughness: 0.1,
        metalness: 0.82,
        envMapIntensity: 1.45,
      });

      const bauble = new THREE.Group();
      const sphere = new THREE.Mesh(baubleGeo, mat);
      sphere.castShadow = true;
      bauble.add(sphere);

      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.15;
      bauble.add(cap);

      const scale = 0.82 + (1 - u) * 0.35;
      bauble.scale.setScalar(scale);
      bauble.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      this.treeGroup.add(bauble);
    }

    this.scene.add(this.treeGroup);
  }

  _getTreeRadiusAtY(y) {
    const t = THREE.MathUtils.clamp((y - 0.85) / 5.15, 0, 1);
    return THREE.MathUtils.lerp(2.45, 0.22, t);
  }

  /**
   * Treo toàn bộ khung ảnh kỷ niệm SÁNG RÕ, NỔI BẬT với MeshBasicMaterial (không bị tối hay xỉn màu),
   * kèm viền khung vàng phát sáng nhẹ và hào quang ấm phía sau từng khung ảnh.
   */
  _buildPhotoFrames() {
    if (!this.images.length) return;

    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();

    // Khung gỗ ánh vàng mảnh phát sáng nhẹ quanh ảnh
    const goldFrameMat = new THREE.MeshStandardMaterial({
      color: 0xf4c86a,
      emissive: 0xd99b2e,
      emissiveIntensity: 0.65,
      roughness: 0.28,
      metalness: 0.68,
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: 0x8a5b32,
      roughness: 0.65,
    });
    const hookMat = new THREE.MeshStandardMaterial({
      color: 0xffd76b,
      emissive: 0xc98c1e,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.2,
    });

    const photoGlowTex = createGlowTexture(
      'rgba(255, 240, 190, 0.52)',
      'rgba(255, 206, 110, 0.18)',
      'rgba(255, 180, 60, 0)'
    );

    const count = this.images.length;
    const goldenAngle = 2.399963229728653;

    this.images.forEach((imgUrl, index) => {
      const u = count === 1 ? 0.45 : index / (count - 1);
      const y = 1.38 + u * 3.65;
      const treeR = this._getTreeRadiusAtY(y);
      const r = treeR + 0.27;
      const angle = index * goldenAngle + 0.25;

      const frameGroup = new THREE.Group();
      const cardW = 0.59;
      const cardH = 0.71;
      const cardD = 0.032;

      // Viền khung vàng mảnh phát sáng ôm sát quanh tấm ảnh
      const bezelMesh = new THREE.Mesh(
        new THREE.BoxGeometry(cardW + 0.044, cardH + 0.044, cardD),
        [goldFrameMat, goldFrameMat, goldFrameMat, goldFrameMat, goldFrameMat, backMat]
      );
      bezelMesh.userData = {
        interactiveType: 'photo',
        photoIndex: index,
        frameGroup,
      };
      frameGroup.add(bezelMesh);

      // Mặt ảnh sử dụng MeshBasicMaterial + toneMapped: false -> luôn sáng rực, rõ nét từ mọi góc nhìn!
      const frontTex = createPolaroidTexture(imgUrl, maxAnisotropy);
      const frontMat = new THREE.MeshBasicMaterial({
        map: frontTex,
        toneMapped: false,
      });
      const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(cardW, cardH), frontMat);
      photoPlane.position.z = cardD / 2 + 0.004;
      photoPlane.userData = {
        interactiveType: 'photo',
        photoIndex: index,
        frameGroup,
      };
      frameGroup.add(photoPlane);

      this.interactiveTargets.push(photoPlane, bezelMesh);

      // Hào quang vàng ấm dịu phía sau khung ảnh
      const glowSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: photoGlowTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glowSprite.position.set(0, 0, -0.04);
      glowSprite.scale.set(1.08, 1.24, 1);
      frameGroup.add(glowSprite);

      // Móc treo vàng phía trên
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.015, 8, 16), hookMat);
      hook.position.set(0, cardH / 2 + 0.052, 0);
      frameGroup.add(hook);

      frameGroup.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      frameGroup.lookAt(Math.cos(angle) * (r + 5), y + 0.14, Math.sin(angle) * (r + 5));

      const baseRotZ = ((index % 3) - 1) * 0.075;
      frameGroup.rotation.z += baseRotZ;

      this.treeGroup.add(frameGroup);
      this.photoFrames.push({
        group: frameGroup,
        mesh: photoPlane,
        baseRotZ: frameGroup.rotation.z,
        phase: Math.random() * Math.PI * 2,
      });
    });
  }

  /**
   * Các hộp quà lớn nhỏ nơ ruy băng vàng/đỏ xung quanh gốc cây và cạnh lò sưởi
   */
  _buildGiftBoxes() {
    const giftSpecs = [
      // Hộp quà lớn sang trọng nổi bật trước gốc cây
      { x: -1.52, z: 1.62, rotY: 0.35, w: 1.02, h: 0.78, d: 0.96, boxColor: 0xc81e32, ribbonColor: 0xffd55e },
      { x: -0.35, z: 2.12, rotY: -0.22, w: 0.82, h: 0.6, d: 0.74, boxColor: 0x1d4ed8, ribbonColor: 0xffd966 },
      { x: 0.78, z: 2.02, rotY: 0.42, w: 1.05, h: 0.72, d: 0.9, boxColor: 0x15803d, ribbonColor: 0xe11d48 },
      { x: 1.75, z: 1.38, rotY: -0.5, w: 0.74, h: 0.8, d: 0.74, boxColor: 0xeab308, ribbonColor: 0xdc2626 },
      { x: -2.08, z: 0.38, rotY: 0.65, w: 0.86, h: 0.64, d: 0.86, boxColor: 0x9333ea, ribbonColor: 0xfde047 },
      { x: -1.65, z: -1.35, rotY: -0.3, w: 0.92, h: 0.68, d: 0.78, boxColor: 0xe11d48, ribbonColor: 0xffdf78 },
      { x: 0.05, z: -2.05, rotY: 0.18, w: 0.96, h: 0.72, d: 0.86, boxColor: 0x0284c7, ribbonColor: 0xffd15c },
      { x: 1.58, z: -1.42, rotY: -0.45, w: 0.8, h: 0.6, d: 0.8, boxColor: 0xdc2626, ribbonColor: 0xffd55e },
      { x: -0.95, z: 1.12, rotY: 0.12, w: 0.62, h: 0.48, d: 0.62, boxColor: 0xf43f5e, ribbonColor: 0xfef08a },
      // Hộp quà lớn đặt ấm cúng cạnh lò sưởi mini
      { x: -2.42, z: 2.52, rotY: 0.48, w: 0.86, h: 0.66, d: 0.82, boxColor: 0xb91c1c, ribbonColor: 0xffd55e },
      { x: -4.25, z: 2.28, rotY: -0.32, w: 0.7, h: 0.52, d: 0.66, boxColor: 0x166534, ribbonColor: 0xffd55e },
    ];

    const voucherGiftGlowTex = createGlowTexture(
      'rgba(255, 240, 175, 0.72)',
      'rgba(255, 195, 90, 0.28)',
      'rgba(255, 165, 45, 0)'
    );

    giftSpecs.forEach((spec, idx) => {
      const isVoucherGift = idx === 0 || idx === 1;
      const voucherIndex = idx === 0 ? 0 : 1;

      const gift = createGiftBox(spec);
      gift.position.set(spec.x, 0, spec.z);
      gift.rotation.y = spec.rotY;
      gift.traverse((child) => {
        if (child.isMesh) {
          child.userData = isVoucherGift
            ? {
                interactiveType: 'voucher',
                voucherIndex,
                rootGroup: gift,
              }
            : {
                interactiveType: 'gift',
                rootGroup: gift,
              };
          this.interactiveTargets.push(child);
        }
      });
      this.scene.add(gift);

      // 2 hộp quà bí mật nổi bật ở phía trước gốc cây có ánh sáng mời gọi bấm vào mở Voucher tình yêu
      if (isVoucherGift) {
        const aura = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: voucherGiftGlowTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        aura.position.set(0, spec.h + 0.22, 0);
        aura.scale.set(1.35, 1.35, 1);
        gift.add(aura);
        this.glowingGiftAuras.push({
          sprite: aura,
          baseScale: 1.35,
          phase: idx * 1.9,
        });
      }

      // Cho một vài hộp quà nhỏ & hộp quà bí mật dưới gốc cây thỉnh thoảng rung nhẹ tạo cảm giác bất ngờ
      if (idx === 0 || idx === 1 || idx === 3 || idx === 8 || idx === 10) {
        this.wigglingGifts.push({
          group: gift,
          baseRotY: spec.rotY,
          phase: idx * 1.7,
        });
      }
    });
  }

  _buildSnowman() {
    const { group, leftArm, rightArm, bubbleAnchor } = createSnowman();
    group.position.set(3.05, 0, 1.35);
    group.rotation.y = -0.35;

    group.traverse((child) => {
      if (child.isMesh) {
        child.userData = {
          interactiveType: 'snowman',
          rootGroup: group,
        };
        this.interactiveTargets.push(child);
      }
    });

    this.scene.add(group);
    this.snowman = { group, leftArm, rightArm, bubbleAnchor };
  }

  /**
   * Góc làng Giáng sinh gọn gàng, thoáng đãng & ấm cúng:
   * Lò sưởi mini + Đống củi + Khói trắng + Cột đèn cổ điển + Ghế gỗ khăn đỏ + Biển gỗ
   * + Hàng rào đẩy lùi xa + 2 đèn lồng điểm nhấn + 3 kẹo gậy + 4 cụm tầm gửi
   */
  _buildCozyDecorations() {
    // 1. Lò sưởi mini bằng gạch phủ tuyết có ngọn lửa 3D bập bùng, khói trắng & tất Giáng sinh
    this.fireplace = createCozyFireplace();
    this.fireplace.group.position.set(-3.35, 0, 1.35);
    this.fireplace.group.rotation.y = 0.52;
    this.scene.add(this.fireplace.group);

    // 2. Đống củi khô xếp gọn phủ tuyết ngay cạnh lò sưởi
    const firewood = createFirewoodStack();
    firewood.position.set(-4.6, 0, 1.85);
    firewood.rotation.y = 0.42;
    this.scene.add(firewood);

    // 3. Cột đèn đường cổ điển tỏa ánh vàng dịu + chóp tuyết
    this.streetLamp = createVintageStreetLamp();
    this.streetLamp.group.position.set(-4.2, 0, -1.65);
    this.scene.add(this.streetLamp.group);

    // 4. Chiếc ghế gỗ dài phủ khăn len kẻ sọc đỏ + chú gấu bông + cốc cacao nóng bốc khói
    const benchData = createCozyWoodenBench();
    benchData.group.position.set(4.55, 0, -0.05);
    benchData.group.rotation.y = -0.78;
    this.scene.add(benchData.group);
    this.cocoaSteamPuffs = benchData.cocoaSteamPuffs || [];

    // 4B. Đường lát đá/gỗ nhỏ phủ tuyết dẫn từ tiền cảnh vào gốc cây thông & lò sưởi
    const steppingPath = createSteppingPath((x, z) => this._getHillY(x, z));
    this.scene.add(steppingPath);

    // 4C. Chú chim cánh cụt nhỏ đội mũ Noel đứng dễ thương gần hộp quà & biển chỉ dẫn
    this.penguin = createChristmasPenguin();
    this.penguin.group.position.set(2.85, 0, 2.35);
    this.penguin.group.rotation.y = -0.45;
    this.scene.add(this.penguin.group);

    // 4D. Khung ảnh trái tim phát sáng "Anh & Em nắm tay" đặt cạnh gốc cây thông & người tuyết
    if (this.holdHandsImage) {
      this._buildHoldHandsHeartFrame();
    }

    // 5. Biển chỉ dẫn gỗ phủ tuyết ("North Pole" / "Merry Christmas ♥")
    const signpost = createWoodenSignpost();
    signpost.position.set(4.5, 0, 2.15);
    signpost.rotation.y = -0.5;
    this.scene.add(signpost);

    // 6. Hàng rào gỗ phủ tuyết đẩy lùi xa hơn để khu vực trung tâm cực kỳ thoáng đãng
    const fenceSpecs = [
      { x: 6.9, z: -2.2, rotY: -0.58 },
      { x: -6.9, z: -1.8, rotY: 0.72 },
    ];
    fenceSpecs.forEach((f) => {
      const fence = createSnowyWoodenFence();
      fence.position.set(f.x, 0, f.z);
      fence.rotation.y = f.rotY;
      this.scene.add(fence);
    });

    // 7. Chỉ giữ 2 đèn lồng nhỏ ấm áp làm điểm nhấn gần lò sưởi và góc phải lối vào
    const lanternGlowTex = createGlowTexture(
      'rgba(255, 240, 190, 0.78)',
      'rgba(255, 190, 75, 0.28)',
      'rgba(255, 150, 30, 0)'
    );
    const lanternSpecs = [
      { x: -2.35, z: 3.1, light: true },
      { x: 2.55, z: 3.1, light: true },
    ];
    lanternSpecs.forEach((l) => {
      const lantern = createPathLantern(lanternGlowTex, l.light);
      lantern.position.set(l.x, 0, l.z);
      this.scene.add(lantern);
    });

    // 8. Giữ 3 cây kẹo gậy lớn làm điểm nhấn gần lò sưởi, gốc cây & biển gỗ
    const candyTex = createCandyCaneTexture();
    const candySpecs = [
      { x: -2.25, z: 1.95, rotY: 0.45, tiltZ: 0.14, scale: 0.98 },
      { x: 2.0, z: 2.1, rotY: -0.85, tiltZ: -0.14, scale: 1.0 },
      { x: 3.92, z: 2.45, rotY: -2.1, tiltZ: 0.12, scale: 0.88 },
    ];
    candySpecs.forEach((c) => {
      const cane = createCandyCane(candyTex, c.scale);
      cane.position.set(c.x, 0, c.z);
      cane.rotation.y = c.rotY;
      cane.rotation.z = c.tiltZ;
      this.scene.add(cane);
    });

    // 9. 4 cụm lá thông / tầm gửi quả đỏ tinh tế điểm xuyết quanh chân đèn, lò sưởi & ghế
    const hollySpecs = [
      { x: -2.65, z: 2.75, scale: 0.86 },
      { x: -3.75, z: -1.95, scale: 0.9 },
      { x: 2.75, z: 2.75, scale: 0.84 },
      { x: 4.85, z: 1.0, scale: 0.9 },
    ];
    hollySpecs.forEach((h, idx) => {
      const bush = createHollyBush(h.scale);
      bush.position.set(h.x, 0, h.z);
      bush.rotation.y = idx * 1.1;
      this.scene.add(bush);
    });
  }

  /**
   * Ông già Noel & Cỗ xe tuần lộc bay qua lại hai chiều mượt mà (không lật xe, không rung lắc):
   * - Chỉ đổi hướng bay khi cỗ xe đã bay ra ngoài mép màn hình
   * - Khóa chặt trục rotation.x = 0, nghiêng rotation.z tối đa ±0.04 rad
   */
  _buildHoldHandsHeartFrame() {
    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const heartTex = createHeartPhotoTexture(this.holdHandsImage, maxAnisotropy);

    const group = new THREE.Group();
    group.position.set(1.55, 0, 2.55);
    group.rotation.y = -0.22;

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b3e1f, roughness: 0.8 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.14, 14), woodMat);
    base.position.y = 0.07;
    base.castShadow = true;
    group.add(base);

    const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.36, 10), woodMat);
    standStem.position.y = 0.28;
    group.add(standStem);

    const heartMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.95),
      new THREE.MeshBasicMaterial({
        map: heartTex,
        transparent: true,
        side: THREE.DoubleSide,
        toneMapped: false,
      })
    );
    heartMesh.position.set(0, 0.82, 0.02);
    heartMesh.userData = {
      interactiveType: 'snowman',
      rootGroup: group,
    };
    group.add(heartMesh);
    this.interactiveTargets.push(heartMesh);

    const heartGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture(
          'rgba(255, 195, 215, 0.72)',
          'rgba(255, 195, 125, 0.32)',
          'rgba(255, 130, 170, 0)'
        ),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    heartGlow.position.set(0, 0.82, -0.04);
    heartGlow.scale.set(1.55, 1.55, 1);
    group.add(heartGlow);

    const miniHearts = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 8, 8),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xff85a8 : 0xffdf80,
          transparent: true,
          opacity: 0.85,
          toneMapped: false,
        })
      );
      group.add(m);
      miniHearts.push({
        mesh: m,
        age: (i / 6) * 2.6,
        life: 2.6,
        angle: (i / 6) * Math.PI * 2,
        phase: i * 1.1,
      });
    }

    this.scene.add(group);
    this.holdHandsHeart = { group, heartMesh, heartGlow, miniHearts };
  }

  _buildSantaSleigh() {
    if (!this.santaConfig?.enabled) return;

    const scale = this.santaConfig.scale ?? 1.65;
    this.santaEnsemble = createSantaSleighEnsemble(scale, this.santaConfig.faceImage);

    this.santaTurnLimit = 19.5;
    this.santaX = -8.5; // Bắt đầu ở cánh trái đang bay ngang qua đỉnh cây thông
    this.santaDir = 1; // 1 = bay sang phải (+X), -1 = bay sang trái (-X)
    this.santaBaseScale = scale;

    this.santaEnsemble.root.rotation.set(0, Math.PI / 2, 0);
    this.scene.add(this.santaEnsemble.root);

    // Dải sao bụi vàng (Fairy Dust Trail) mượt mà kéo dài phía sau cỗ xe
    const trailCount = 220;
    const positions = new Float32Array(trailCount * 3);
    const colors = new Float32Array(trailCount * 3);
    this.trailMeta = Array.from({ length: trailCount }, () => ({
      age: 99,
      life: 2.6,
      vx: 0,
      vy: 0,
      vz: 0,
    }));
    this.trailCursor = 0;
    this.trailSpawnAccum = 0;

    for (let i = 0; i < trailCount; i++) {
      positions[i * 3 + 1] = -999;
    }

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.santaTrailPoints = new THREE.Points(
      trailGeo,
      new THREE.PointsMaterial({
        size: 0.48,
        map: createSparkleTexture(),
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.santaTrailPoints);
  }

  _updateSantaSleigh(delta, elapsed) {
    if (!this.santaEnsemble) return;

    const linearSpeed = Math.max(1.8, (this.santaConfig.speed ?? 0.22) * 13.5);
    this.santaX += this.santaDir * linearSpeed * delta;

    // Chỉ đổi chiều khi cỗ xe đã bay ra hẳn ngoài mép màn hình -> tuyệt đối không bị lật đột ngột
    if (this.santaX >= this.santaTurnLimit) {
      this.santaX = this.santaTurnLimit;
      this.santaDir = -1;
    } else if (this.santaX <= -this.santaTurnLimit) {
      this.santaX = -this.santaTurnLimit;
      this.santaDir = 1;
    }

    const normX = this.santaX / this.santaTurnLimit; // [-1, 1]
    const centerZ = this.santaConfig.centerZ ?? -7.6;
    const depthZ = this.santaConfig.depthZ ?? 2.2;
    const baseH = this.santaConfig.baseHeight ?? 7.55;
    const arcH = this.santaConfig.arcHeight ?? 0.55;

    // Đường cong vòng cung êm ái ngang qua trên đỉnh cây thông & trước mặt trăng
    const z = centerZ + (1 - normX * normX) * depthZ;
    const y = baseH + Math.cos(normX * (Math.PI / 2)) * arcH + Math.sin(elapsed * 1.2) * 0.15;

    const { root, reindeers, trailEmitter, santaRightArm } = this.santaEnsemble;
    root.position.set(this.santaX, y, z);

    // Khóa chặt trục X = 0, hướng Y theo chiều bay (+X hoặc -X), nghiêng Z tối đa ±0.04 rad
    const targetYaw = this.santaDir === 1 ? Math.PI / 2 : -Math.PI / 2;
    root.rotation.x = 0;
    root.rotation.y = targetYaw;
    root.rotation.z = Math.sin(elapsed * 0.9) * 0.035;

    // Chân tuần lộc nhún nhịp đều và êm ái, không rung lắc
    reindeers.forEach((rd) => {
      const gallop = elapsed * 5.2 + rd.phase;
      rd.group.position.y = rd.baseY + Math.sin(gallop) * 0.06;
      rd.legs.forEach((leg) => {
        const phaseOffset = leg.isFront ? 0 : Math.PI;
        leg.pivot.rotation.x = Math.sin(gallop + phaseOffset) * 0.42;
      });
    });

    if (santaRightArm) {
      santaRightArm.rotation.z = -0.65 + Math.sin(elapsed * 2.6) * 0.18;
    }

    // Dải sao bụi vàng (Fairy Dust Trail) mượt mà kéo dài phía sau cỗ xe
    if (this.santaTrailPoints) {
      const posAttr = this.santaTrailPoints.geometry.attributes.position;
      const colAttr = this.santaTrailPoints.geometry.attributes.color;
      const posArr = posAttr.array;
      const colArr = colAttr.array;

      this.trailSpawnAccum += delta * 72;
      const emitterPos = new THREE.Vector3();
      trailEmitter.getWorldPosition(emitterPos);

      while (this.trailSpawnAccum >= 1) {
        this.trailSpawnAccum -= 1;
        const idx = this.trailCursor;
        this.trailCursor = (this.trailCursor + 1) % this.trailMeta.length;

        const m = this.trailMeta[idx];
        m.age = 0;
        m.life = 2.4 + Math.random() * 1.4;
        m.vx = -this.santaDir * (0.25 + Math.random() * 0.35);
        m.vy = -(0.32 + Math.random() * 0.48);
        m.vz = (Math.random() - 0.5) * 0.35;

        posArr[idx * 3] = emitterPos.x + (Math.random() - 0.5) * 0.55;
        posArr[idx * 3 + 1] = emitterPos.y + (Math.random() - 0.5) * 0.28;
        posArr[idx * 3 + 2] = emitterPos.z + (Math.random() - 0.5) * 0.55;
      }

      for (let i = 0; i < this.trailMeta.length; i++) {
        const m = this.trailMeta[i];
        if (m.age >= m.life) {
          posArr[i * 3 + 1] = -999;
          colArr[i * 3] = 0;
          colArr[i * 3 + 1] = 0;
          colArr[i * 3 + 2] = 0;
          continue;
        }
        m.age += delta;
        const progress = m.age / m.life;
        posArr[i * 3] += m.vx * delta;
        posArr[i * 3 + 1] += m.vy * delta;
        posArr[i * 3 + 2] += m.vz * delta;

        const twinkle = 0.7 + 0.3 * Math.sin(elapsed * 10 + i * 1.7);
        const fade = Math.pow(1 - progress, 1.55) * twinkle;
        colArr[i * 3] = 1.0 * fade;
        colArr[i * 3 + 1] = (0.88 - progress * 0.14) * fade;
        colArr[i * 3 + 2] = (0.48 - progress * 0.2) * fade;
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }
  }

  /**
   * Đèn lồng ước nguyện / đốm sáng ấm áp thỉnh thoảng bay chậm từ phía sau đồi tuyết lên trời
   */
  _buildSkyLanterns() {
    this.skyLanterns = [];
    const lanternCount = 3;

    const lanternBodyGeo = new THREE.CylinderGeometry(0.16, 0.12, 0.28, 10, 1, false);
    const lanternMat = new THREE.MeshBasicMaterial({
      color: 0xffd27d,
      transparent: true,
      opacity: 0.92,
      fog: false,
    });
    const lanternHaloTex = createGlowTexture(
      'rgba(255, 232, 165, 0.82)',
      'rgba(255, 178, 82, 0.34)',
      'rgba(255, 140, 40, 0)'
    );

    for (let i = 0; i < lanternCount; i++) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(lanternBodyGeo, lanternMat.clone());
      group.add(body);

      const haloMat = new THREE.SpriteMaterial({
        map: lanternHaloTex,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(1.55, 1.55, 1);
      group.add(halo);

      this.scene.add(group);
      this.skyLanterns.push({
        group,
        bodyMat: body.material,
        haloMat,
        active: i === 0, // 1 đèn bắt đầu sớm, 2 đèn còn lại xuất hiện xen kẽ tự nhiên
        cooldown: i === 0 ? 0 : 2.8 + i * 3.8,
        age: 0,
        duration: 14 + Math.random() * 5,
        startX: (Math.random() - 0.5) * 16,
        startZ: -13.5 - Math.random() * 5.5,
        riseSpeed: 0.85 + Math.random() * 0.35,
        swayAmp: 0.8 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
      });

      if (i > 0) {
        group.visible = false;
      } else {
        group.position.set(this.skyLanterns[0].startX, 2.2, this.skyLanterns[0].startZ);
      }
    }
  }

  _updateSkyLanterns(delta, elapsed) {
    if (!this.skyLanterns) return;

    for (let i = 0; i < this.skyLanterns.length; i++) {
      const l = this.skyLanterns[i];
      if (!l.active) {
        l.cooldown -= delta;
        if (l.cooldown <= 0) {
          l.active = true;
          l.age = 0;
          l.duration = 13 + Math.random() * 5;
          l.startX = (Math.random() - 0.5) * 18;
          l.startZ = -13.5 - Math.random() * 6.0;
          l.riseSpeed = 0.8 + Math.random() * 0.38;
          l.phase = Math.random() * Math.PI * 2;
          l.group.visible = true;
        }
        continue;
      }

      l.age += delta;
      const t = l.age / l.duration;
      if (t >= 1) {
        l.active = false;
        l.group.visible = false;
        l.cooldown = 3.5 + Math.random() * 5.5;
        continue;
      }

      const x = l.startX + Math.sin(elapsed * 0.5 + l.phase) * l.swayAmp + t * 1.4;
      const y = 1.4 + l.age * l.riseSpeed;
      const z = l.startZ + Math.cos(elapsed * 0.4 + l.phase) * 0.6;
      l.group.position.set(x, y, z);

      const fadeIn = THREE.MathUtils.smoothstep(t, 0, 0.14);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(t, 0.72, 1.0);
      const flicker = 0.85 + 0.15 * Math.sin(elapsed * 5.5 + l.phase);
      const alpha = fadeIn * fadeOut * flicker;

      l.bodyMat.opacity = alpha * 0.92;
      l.haloMat.opacity = alpha * 0.72;
    }
  }

  /**
   * Hệ thống Pháo hoa tuyết & Trái tim ánh sáng 3D (dùng pool hạt cố định siêu nhẹ cho điện thoại)
   */
  _buildFireworksSystem() {
    const maxParticles = 168;
    const positions = new Float32Array(maxParticles * 3);
    const colors = new Float32Array(maxParticles * 3);

    this.fireworkPool = Array.from({ length: maxParticles }, () => ({
      active: false,
      age: 0,
      life: 2.0,
      vx: 0,
      vy: 0,
      vz: 0,
      r: 1,
      g: 0.85,
      b: 0.55,
      phase: Math.random() * Math.PI * 2,
    }));
    this.fireworkCursor = 0;
    this.fireworkQueue = [];

    for (let i = 0; i < maxParticles; i++) {
      positions[i * 3 + 1] = -999;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.fireworkPoints = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.42,
        map: createSparkleTexture(),
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    this.scene.add(this.fireworkPoints);
  }

  /**
   * Bắn 1 loạt pháo hoa lấp lánh vàng/hồng pastel & trái tim ánh sáng lên bầu trời phía sau cây thông
   */
  triggerWishFireworks() {
    if (this.disposed) return;

    // Đợt 1: Trái tim ánh sáng hồng pastel & vàng ngay trên bầu trời sau cây thông
    this._spawnHeartBurst(
      new THREE.Vector3((Math.random() - 0.5) * 2.2, 8.6 + Math.random() * 0.9, -10.5)
    );

    // Đợt 2 & 3: 2 chùm pháo hoa vàng pastel & hồng đào bung nhẹ hai bên sau 0.26s và 0.54s
    this.fireworkQueue.push(
      {
        delay: 0.26,
        center: new THREE.Vector3(-4.2 - Math.random() * 1.8, 8.1 + Math.random() * 1.1, -11.4),
        palette: [0xffe08a, 0xffb3c8, 0xfff3cc],
      },
      {
        delay: 0.54,
        center: new THREE.Vector3(4.2 + Math.random() * 1.8, 8.2 + Math.random() * 1.1, -11.4),
        palette: [0xffa3c2, 0xffd97d, 0xd8c2ff],
      }
    );
  }

  _spawnHeartBurst(center) {
    const posArr = this.fireworkPoints.geometry.attributes.position.array;
    const heartCount = 46;
    const pink = new THREE.Color(0xff94b8);
    const gold = new THREE.Color(0xffe08a);

    for (let i = 0; i < heartCount; i++) {
      const idx = this.fireworkCursor;
      this.fireworkCursor = (this.fireworkCursor + 1) % this.fireworkPool.length;
      const p = this.fireworkPool[idx];

      const t = (i / heartCount) * Math.PI * 2;
      // Phương trình đường cong trái tim cổ điển
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);

      const scale = 0.21;
      p.active = true;
      p.age = 0;
      p.life = 1.95 + Math.random() * 0.45;
      p.vx = hx * scale;
      p.vy = hy * scale;
      p.vz = (Math.random() - 0.5) * 0.55;

      const c = i % 3 === 0 ? gold : pink;
      p.r = c.r;
      p.g = c.g;
      p.b = c.b;

      posArr[idx * 3] = center.x;
      posArr[idx * 3 + 1] = center.y;
      posArr[idx * 3 + 2] = center.z;
    }
    this.fireworkPoints.geometry.attributes.position.needsUpdate = true;
  }

  _spawnStarBurst(center, paletteHexes) {
    const posArr = this.fireworkPoints.geometry.attributes.position.array;
    const burstCount = 42;
    const colors = paletteHexes.map((hex) => new THREE.Color(hex));

    for (let i = 0; i < burstCount; i++) {
      const idx = this.fireworkCursor;
      this.fireworkCursor = (this.fireworkCursor + 1) % this.fireworkPool.length;
      const p = this.fireworkPool[idx];

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2.0 + Math.random() * 2.1;

      p.active = true;
      p.age = 0;
      p.life = 1.65 + Math.random() * 0.55;
      p.vx = Math.sin(phi) * Math.cos(theta) * speed;
      p.vy = Math.cos(phi) * speed;
      p.vz = Math.sin(phi) * Math.sin(theta) * speed * 0.45;

      const c = colors[i % colors.length];
      p.r = c.r;
      p.g = c.g;
      p.b = c.b;

      posArr[idx * 3] = center.x;
      posArr[idx * 3 + 1] = center.y;
      posArr[idx * 3 + 2] = center.z;
    }
    this.fireworkPoints.geometry.attributes.position.needsUpdate = true;
  }

  _updateFireworks(delta, elapsed) {
    if (!this.fireworkPoints) return;

    // Xử lý các đợt pháo hoa hẹn giờ
    for (let i = this.fireworkQueue.length - 1; i >= 0; i--) {
      this.fireworkQueue[i].delay -= delta;
      if (this.fireworkQueue[i].delay <= 0) {
        const job = this.fireworkQueue.splice(i, 1)[0];
        this._spawnStarBurst(job.center, job.palette);
      }
    }

    const posAttr = this.fireworkPoints.geometry.attributes.position;
    const colAttr = this.fireworkPoints.geometry.attributes.color;
    const posArr = posAttr.array;
    const colArr = colAttr.array;
    let hasActive = false;

    const drag = Math.pow(0.24, delta);
    for (let i = 0; i < this.fireworkPool.length; i++) {
      const p = this.fireworkPool[i];
      if (!p.active) continue;
      hasActive = true;

      p.age += delta;
      const progress = p.age / p.life;
      if (progress >= 1) {
        p.active = false;
        posArr[i * 3 + 1] = -999;
        colArr[i * 3] = 0;
        colArr[i * 3 + 1] = 0;
        colArr[i * 3 + 2] = 0;
        continue;
      }

      p.vx *= drag;
      p.vy = p.vy * drag - 0.65 * delta;
      p.vz *= drag;

      posArr[i * 3] += p.vx * delta;
      posArr[i * 3 + 1] += p.vy * delta;
      posArr[i * 3 + 2] += p.vz * delta;

      const twinkle = 0.72 + 0.28 * Math.sin(elapsed * 14 + p.phase);
      const fade = Math.pow(1 - progress, 1.35) * twinkle;
      colArr[i * 3] = p.r * fade;
      colArr[i * 3 + 1] = p.g * fade;
      colArr[i * 3 + 2] = p.b * fade;
    }

    if (hasActive) {
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }
  }

  /**
   * Đom đóm / hạt bụi phép thuật màu vàng ấm bay chậm rãi quanh cây thông, lò sưởi và người tuyết
   */
  _buildMagicSparkles() {
    const count = 150;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.magicMeta = [];

    for (let i = 0; i < count; i++) {
      let centerX = 0;
      let centerZ = 0;
      let minR = 1.6;
      let spanR = 4.6;
      let maxY = 6.8;

      if (i >= 100 && i < 126) {
        // Cụm đom đóm quanh lò sưởi mini (-3.35, 1.35)
        centerX = -3.35;
        centerZ = 1.35;
        minR = 0.8;
        spanR = 1.7;
        maxY = 3.2;
      } else if (i >= 126) {
        // Cụm đom đóm quanh người tuyết (3.05, 1.35)
        centerX = 3.05;
        centerZ = 1.35;
        minR = 0.7;
        spanR = 1.5;
        maxY = 3.3;
      }

      const radius = minR + Math.random() * spanR;
      const angle = Math.random() * Math.PI * 2;
      const y = 0.35 + Math.random() * maxY;

      positions[i * 3] = centerX + Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = centerZ + Math.sin(angle) * radius;

      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.86;
      colors[i * 3 + 2] = 0.4;

      this.magicMeta.push({
        centerX,
        centerZ,
        minR,
        spanR,
        maxY,
        radius,
        angle,
        y,
        angularSpeed: (0.12 + Math.random() * 0.2) * (Math.random() > 0.5 ? 1 : -1),
        riseSpeed: 0.14 + Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.magicSparkles = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.26,
        map: createSparkleTexture(),
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.magicSparkles);
  }

  _buildMultiLayerSnow() {
    const crispTex = createSnowflakeTexture();
    const bokehTex = createBokehSnowTexture();

    const layerConfigs = [
      { count: 520, spread: 36, height: 19, size: 0.17, opacity: 0.85, speedMin: 0.5, speedMax: 1.0, drift: 0.18, map: crispTex },
      { count: 170, spread: 28, height: 18, size: 0.3, opacity: 0.78, speedMin: 0.4, speedMax: 0.85, drift: 0.3, map: crispTex },
      { count: 56, spread: 22, height: 15, size: 0.85, opacity: 0.42, speedMin: 0.32, speedMax: 0.68, drift: 0.42, map: bokehTex },
    ];

    layerConfigs.forEach((cfg) => {
      const positions = new Float32Array(cfg.count * 3);
      const velocities = new Float32Array(cfg.count * 3);

      for (let i = 0; i < cfg.count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * cfg.spread;
        positions[i * 3 + 1] = Math.random() * cfg.height;
        positions[i * 3 + 2] = (Math.random() - 0.5) * cfg.spread;

        velocities[i * 3] = (Math.random() - 0.5) * cfg.drift;
        velocities[i * 3 + 1] = cfg.speedMin + Math.random() * (cfg.speedMax - cfg.speedMin);
        velocities[i * 3 + 2] = (Math.random() - 0.5) * cfg.drift;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const mat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: cfg.size,
        map: cfg.map,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false,
      });

      const points = new THREE.Points(geo, mat);
      this.scene.add(points);
      this.snowLayers.push({ points, velocities, cfg });
    });

    // Lớp bông tuyết 6 cánh tinh thể thật: rơi chậm, xoay tròn theo trục Z và chao đảo theo gió
    const crystalTex = createCrystalSnowflakeTexture();
    const crystalCount = 46;
    for (let i = 0; i < crystalCount; i++) {
      const mat = new THREE.SpriteMaterial({
        map: crystalTex,
        color: 0xeaf6ff,
        transparent: true,
        opacity: 0.68 + Math.random() * 0.25,
        depthWrite: false,
      });
      mat.rotation = Math.random() * Math.PI * 2;
      const sprite = new THREE.Sprite(mat);
      const scale = 0.26 + Math.random() * 0.22;
      sprite.scale.set(scale, scale, 1);
      sprite.position.set(
        (Math.random() - 0.5) * 26,
        Math.random() * 17,
        (Math.random() - 0.5) * 24
      );
      this.scene.add(sprite);

      this.crystalSnowflakes.push({
        sprite,
        mat,
        fallSpeed: 0.42 + Math.random() * 0.42,
        rotSpeed: (0.45 + Math.random() * 0.75) * (Math.random() > 0.5 ? 1 : -1),
        swayAmp: 0.42 + Math.random() * 0.48,
        swayFreq: 0.65 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  _bindEvents() {
    this._onResize = this._handleResize.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);

    const dom = this.renderer.domElement;
    window.addEventListener('resize', this._onResize);
    dom.addEventListener('pointerdown', this._onPointerDown);
    dom.addEventListener('pointermove', this._onPointerMove);
    dom.addEventListener('pointerup', this._onPointerUp);
  }

  _handleResize() {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const aspect = width / Math.max(height, 1);
    const pose = this._getResponsiveCameraPose(width, height);

    this.camera.fov = pose.fov;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.controls.minDistance = pose.minDistance;
    this.controls.maxDistance = pose.maxDistance;

    // Khi xoay màn hình điện thoại (dọc <-> ngang), tự động căn lại khoảng cách camera đẹp nhất
    const wasPortrait = this._lastAspect ? this._lastAspect < 0.85 : aspect < 0.85;
    const isPortrait = aspect < 0.85;
    if (this._lastAspect !== undefined && wasPortrait !== isPortrait) {
      this.camera.position.set(...pose.pos);
      this.controls.target.set(...pose.target);
      this.controls.update();
    }
    this._lastAspect = aspect;

    this.renderer.setSize(width, height);
    if (this.composer) this.composer.setSize(width, height);
    if (this.bloomPass) this.bloomPass.setSize(width, height);
  }

  _updatePointerNDC(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _raycastInteractive(event) {
    this._updatePointerNDC(event);
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveTargets, false);
    return hits.length > 0 ? hits[0].object : null;
  }

  _handlePointerDown(event) {
    this.pointerDownPos = { x: event.clientX, y: event.clientY };
    this.pointerDownTime = performance.now();
    this.onUserInteract();
    if (this.tour.active) {
      this.stopMemoryTour();
    }
  }

  _handlePointerMove(event) {
    if (this.paused || event.pointerType === 'touch') return;
    const hit = this._raycastInteractive(event);
    this.hoveredObject = hit;
    this.renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
  }

  _handlePointerUp(event) {
    if (this.paused) return;
    const dx = event.clientX - this.pointerDownPos.x;
    const dy = event.clientY - this.pointerDownPos.y;
    const dist = Math.hypot(dx, dy);
    const elapsed = performance.now() - this.pointerDownTime;

    // Nhạy hơn một chút với thao tác chạm ngón tay trên điện thoại
    const maxTapDist = event.pointerType === 'touch' ? 15 : 8;
    const maxTapTime = event.pointerType === 'touch' ? 520 : 450;
    if (dist > maxTapDist || elapsed > maxTapTime) return;

    const hit = this._raycastInteractive(event);
    if (!hit) return;

    const { interactiveType, photoIndex, voucherIndex } = hit.userData || {};
    if (interactiveType === 'photo' && typeof photoIndex === 'number') {
      this.onSelectPhoto(photoIndex);
    } else if (interactiveType === 'voucher') {
      this.onOpenVoucher(typeof voucherIndex === 'number' ? voucherIndex : 0);
    } else if (interactiveType === 'snowman' || interactiveType === 'gift') {
      this.onOpenLetter();
    }
  }

  /**
   * Camera lướt mượt từ trên cao / từ xa bay dần vào góc nhìn chính diện đẹp nhất (2 giây)
   * rồi mới trả quyền điều khiển xoay 360° cho người dùng.
   */
  startIntroFlyIn() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const pose = this._getResponsiveCameraPose(width, height);

    this.introFly.startPos.set(pose.pos[0] - 3.2, pose.pos[1] + 5.8, pose.pos[2] + 10.2);
    this.introFly.endPos.set(...pose.pos);
    this.introFly.startTarget.set(pose.target[0], pose.target[1] + 1.4, pose.target[2]);
    this.introFly.endTarget.set(...pose.target);
    this.introFly.elapsed = 0;
    this.introFly.duration = 2.05;
    this.introFly.active = true;

    this.camera.position.copy(this.introFly.startPos);
    this.controls.target.copy(this.introFly.startTarget);
    this.controls.enabled = false;
    this.controls.autoRotate = false;
    this.controls.update();
  }

  _updateIntroFlyIn(delta) {
    if (!this.introFly.active) return;

    this.introFly.elapsed += delta;
    const rawT = Math.min(this.introFly.elapsed / this.introFly.duration, 1);
    // Easing cubic mượt mà (chậm dần êm ái khi vào điểm dừng)
    const eased = 1 - Math.pow(1 - rawT, 3);

    this.camera.position.lerpVectors(this.introFly.startPos, this.introFly.endPos, eased);
    this.controls.target.lerpVectors(this.introFly.startTarget, this.introFly.endTarget, eased);

    if (rawT >= 1) {
      this.introFly.active = false;
      this.controls.enabled = true;
      this.controls.autoRotate = !this.paused;
    }
  }

  /**
   * Chế độ "Thước phim kỷ niệm" (Auto Camera Tour):
   * Camera lướt chậm quanh cây thông, dừng nhẹ trước từng khung ảnh kèm hiện lời chúc riêng.
   */
  startMemoryTour() {
    if (!this.photoFrames.length) return;
    this.introFly.active = false;
    this.tour.active = true;
    this.tour.photoIndex = 0;
    this.controls.enabled = false;
    this.controls.autoRotate = false;
    this._setupTourTarget(0);
  }

  stopMemoryTour() {
    if (!this.tour.active) return;
    this.tour.active = false;
    this.controls.enabled = true;
    this.controls.autoRotate = !this.paused;
    this.onTourStep({ active: false, photoIndex: this.tour.photoIndex });
  }

  _setupTourTarget(index) {
    const frame = this.photoFrames[index];
    if (!frame) return;

    const framePos = new THREE.Vector3();
    frame.group.getWorldPosition(framePos);
    const outDir = new THREE.Vector3(framePos.x, 0, framePos.z);
    if (outDir.lengthSq() < 0.001) outDir.set(0, 0, 1);
    outDir.normalize();

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const isPortrait = width / Math.max(height, 1) < 0.85;
    const viewDist = isPortrait ? 3.55 : 2.85;

    this.tour.startPos.copy(this.camera.position);
    this.tour.startTarget.copy(this.controls.target);
    this.tour.endPos
      .copy(framePos)
      .addScaledVector(outDir, viewDist)
      .add(new THREE.Vector3(0, 0.1, 0));
    this.tour.endTarget.copy(framePos);
    this.tour.phase = 'move';
    this.tour.elapsed = 0;

    this.onTourStep({ active: true, photoIndex: index });
  }

  _updateMemoryTour(delta) {
    if (!this.tour.active || this.paused) return;

    this.tour.elapsed += delta;
    if (this.tour.phase === 'move') {
      const t = Math.min(this.tour.elapsed / this.tour.moveDuration, 1);
      // Easing cubic in-out mượt mà
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      this.camera.position.lerpVectors(this.tour.startPos, this.tour.endPos, eased);
      this.controls.target.lerpVectors(this.tour.startTarget, this.tour.endTarget, eased);

      if (t >= 1) {
        this.tour.phase = 'hold';
        this.tour.elapsed = 0;
      }
    } else if (this.tour.phase === 'hold') {
      if (this.tour.elapsed >= this.tour.holdDuration) {
        const nextIdx = (this.tour.photoIndex + 1) % this.photoFrames.length;
        this.tour.photoIndex = nextIdx;
        this._setupTourTarget(nextIdx);
      }
    }
  }

  setPaused(paused) {
    this.paused = paused;
    if (!this.introFly.active && !this.tour.active) {
      this.controls.autoRotate = !paused;
    }
    if (paused) {
      this.hoveredObject = null;
      this.renderer.domElement.style.cursor = 'default';
    }
  }

  resetCamera() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const pose = this._getResponsiveCameraPose(width, height);
    this.camera.fov = pose.fov;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(...pose.pos);
    this.controls.target.set(...pose.target);
    this.controls.minDistance = pose.minDistance;
    this.controls.maxDistance = pose.maxDistance;
    this.controls.update();
  }

  _projectSnowmanBubble() {
    if (!this.snowman) return;
    const worldPos = new THREE.Vector3();
    this.snowman.bubbleAnchor.getWorldPosition(worldPos);
    const projected = worldPos.clone().project(this.camera);

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const x = (projected.x * 0.5 + 0.5) * width;
    const y = (-projected.y * 0.5 + 0.5) * height;
    const visible = projected.z < 1 && projected.z > -1;

    this.onBubblePosition({ x, y, visible });
  }

  _animate() {
    if (this.disposed) return;
    this.animFrameId = requestAnimationFrame(() => this._animate());

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    // Camera intro fly-in mượt mà khi vừa mở khóa
    this._updateIntroFlyIn(delta);

    // Chế độ Thước phim kỷ niệm (Auto Camera Tour)
    this._updateMemoryTour(delta);

    // Cực quang uốn lượn
    for (let i = 0; i < this.auroraMaterials.length; i++) {
      this.auroraMaterials[i].uniforms.uTime.value = elapsed;
    }

    // Sao băng
    this._updateShootingStars(delta);

    // Ông già Noel & tuần lộc bay hai chiều + vệt bụi sao
    this._updateSantaSleigh(delta, elapsed);

    // Đèn lồng ước nguyện bay chậm từ sau đồi tuyết lên trời
    this._updateSkyLanterns(delta, elapsed);

    // Pháo hoa tuyết & trái tim ánh sáng khi bấm thả điều ước
    this._updateFireworks(delta, elapsed);

    // Ngọn lửa bập bùng dịu ấm trong lò sưởi mini + khói trắng bay lên + tất đung đưa
    if (this.fireplace) {
      const flicker =
        Math.sin(elapsed * 11.5) * 0.22 +
        Math.sin(elapsed * 17.3) * 0.14 +
        Math.cos(elapsed * 7.2) * 0.1;
      this.fireplace.fireLight.intensity = 1.32 + flicker * 0.45;
      const glowScale = 1.22 + flicker * 0.14;
      this.fireplace.fireGlow.scale.set(glowScale, glowScale * 0.9, 1);

      this.fireplace.flames.forEach((f) => {
        const sy = 0.86 + Math.sin(elapsed * 10.5 + f.phase) * 0.22 + Math.cos(elapsed * 15.2 + f.phase) * 0.1;
        const sx = 0.92 + Math.cos(elapsed * 8.4 + f.phase) * 0.12;
        f.mesh.scale.set(sx, sy, sx);
        f.mesh.position.y = f.baseY * sy;
        f.mesh.rotation.z = Math.sin(elapsed * 7.5 + f.phase) * 0.12;
      });

      this.fireplace.stockings.forEach((st) => {
        st.mesh.rotation.z = st.baseRotZ + Math.sin(elapsed * 1.6 + st.phase) * 0.04;
      });

      const eAttr = this.fireplace.fireEmbers.geometry.attributes.position;
      const eArr = eAttr.array;
      for (let i = 0; i < this.fireplace.emberMeta.length; i++) {
        const em = this.fireplace.emberMeta[i];
        eArr[i * 3 + 1] += em.speed * delta;
        eArr[i * 3] += Math.sin(elapsed * 4.5 + em.phase) * 0.14 * delta;
        if (eArr[i * 3 + 1] > 1.24) {
          eArr[i * 3 + 1] = 0.34;
          eArr[i * 3] = (Math.random() - 0.5) * 0.45;
          eArr[i * 3 + 2] = 0.05 + (Math.random() - 0.5) * 0.2;
        }
      }
      eAttr.needsUpdate = true;

      // Hiệu ứng khói trắng bồng bềnh bay lên từ ống khói lò sưởi
      if (this.fireplace.smokePuffs) {
        this.fireplace.smokePuffs.forEach((p) => {
          p.age += delta;
          if (p.age >= p.life) {
            p.age = 0;
          }
          const t = p.age / p.life;
          const riseY = 3.16 + t * 2.75;
          const swayX = p.driftX * t * 2.2 + Math.sin(elapsed * 1.4 + p.phase) * 0.18 * t;
          const swayZ = -0.08 + p.driftZ * t * 2.0 + Math.cos(elapsed * 1.1 + p.phase) * 0.14 * t;
          p.sprite.position.set(swayX, riseY, swayZ);
          const s = 0.36 + t * 1.15;
          p.sprite.scale.set(s, s, 1);
          const fadeIn = THREE.MathUtils.smoothstep(t, 0, 0.2);
          const fadeOut = 1 - THREE.MathUtils.smoothstep(t, 0.45, 1.0);
          p.mat.opacity = fadeIn * fadeOut * 0.46;
        });
      }
    }

    // Nhịp sáng dịu nhẹ của cột đèn cổ điển
    if (this.streetLamp) {
      const lampPulse = 1 + Math.sin(elapsed * 2.2) * 0.04;
      this.streetLamp.lampLight.intensity = 1.4 * lampPulse;
      this.streetLamp.lampGlow.scale.set(1.9 * lampPulse, 1.9 * lampPulse, 1);
    }

    // Ngôi sao vàng đỉnh cây & vòng sáng hào quang mảnh quanh sao + mặt trăng
    if (this.topStar) {
      this.topStar.rotation.y = elapsed * 0.65;
      const pulse = 1 + Math.sin(elapsed * 2.8) * 0.08;
      this.starGlow.scale.set(2.15 * pulse, 2.15 * pulse, 1);
      if (this.starHaloRing) {
        const ringPulse = 1 + Math.sin(elapsed * 2.2) * 0.07;
        this.starHaloRing.scale.set(1.75 * ringPulse, 1.75 * ringPulse, 1);
      }
      this.starLight.intensity = 1.55 + Math.sin(elapsed * 2.8) * 0.25;
    }
    if (this.moonHaloRing) {
      const moonRingPulse = 1 + Math.sin(elapsed * 1.4) * 0.04;
      this.moonHaloRing.scale.set(7.4 * moonRingPulse, 7.4 * moonRingPulse, 1);
    }

    // Dây đèn LED đổi màu mềm mại, sắc nét không bị nhòe trắng
    for (let i = 0; i < this.ledBulbs.length; i++) {
      const item = this.ledBulbs[i];
      const wave = 0.5 + 0.5 * Math.sin(elapsed * item.speed + item.phase);
      const hue = (item.baseHue + Math.sin(elapsed * item.hueDriftSpeed + item.phase) * 0.12 + 1) % 1;
      item.material.color.setHSL(hue, 0.92, 0.58);
      item.material.emissive.setHSL(hue, 0.95, 0.54);
      item.material.emissiveIntensity = 0.45 + wave * 1.35;
      item.mesh.scale.setScalar(0.84 + wave * 0.3);
    }

    // Khung ảnh Polaroid đung đưa & phóng nhẹ khi hover
    const hoveredFrameGroup =
      this.hoveredObject?.userData?.interactiveType === 'photo'
        ? this.hoveredObject.userData.frameGroup
        : null;

    for (let i = 0; i < this.photoFrames.length; i++) {
      const f = this.photoFrames[i];
      f.group.rotation.z = f.baseRotZ + Math.sin(elapsed * 1.4 + f.phase) * 0.032;
      const targetS = f.group === hoveredFrameGroup ? 1.18 : 1.0;
      const nextS = THREE.MathUtils.lerp(f.group.scale.x, targetS, 0.14);
      f.group.scale.setScalar(nextS);
    }

    // Người tuyết lắc lư nhẹ sang hai bên, vẫy tay chào & nhún vui hơn khi hover/chạm
    if (this.snowman) {
      const isHoverSnowman = this.hoveredObject?.userData?.interactiveType === 'snowman';
      const bounceSpeed = isHoverSnowman ? 5.2 : 2.1;
      const bounceAmp = isHoverSnowman ? 0.08 : 0.035;
      this.snowman.group.position.y = Math.abs(Math.sin(elapsed * bounceSpeed)) * bounceAmp;
      this.snowman.group.rotation.z = Math.sin(elapsed * 1.6) * (isHoverSnowman ? 0.075 : 0.042);
      this.snowman.leftArm.rotation.z = Math.sin(elapsed * 2.5) * 0.14;
      this.snowman.rightArm.rotation.z =
        (isHoverSnowman ? -0.45 : -0.15) - Math.sin(elapsed * (isHoverSnowman ? 6.2 : 3.2)) * 0.28;
      const targetScale = isHoverSnowman ? 1.07 : 1.0;
      const s = THREE.MathUtils.lerp(this.snowman.group.scale.x, targetScale, 0.12);
      this.snowman.group.scale.setScalar(s);
    }

    // Chú chim cánh cụt nhỏ lắc lư, vẫy cánh & thỉnh thoảng xoay người nhìn quanh dễ thương
    if (this.penguin) {
      this.penguin.group.rotation.z = Math.sin(elapsed * 2.3) * 0.065;
      this.penguin.group.rotation.y = -0.45 + Math.sin(elapsed * 0.65) * 0.35;
      this.penguin.leftFlipper.rotation.z = Math.sin(elapsed * 3.8) * 0.18;
      this.penguin.rightFlipper.rotation.z = -Math.sin(elapsed * 3.8) * 0.18;
    }

    // Hào quang dịu nhẹ của 2 hộp quà bí mật (Voucher tình yêu)
    for (let i = 0; i < this.glowingGiftAuras.length; i++) {
      const ga = this.glowingGiftAuras[i];
      const pulse = 1 + Math.sin(elapsed * 2.5 + ga.phase) * 0.14;
      ga.sprite.scale.set(ga.baseScale * pulse, ga.baseScale * pulse, 1);
    }

    // Vài hộp quà nhỏ thỉnh thoảng rung nhẹ tạo cảm giác bất ngờ
    for (let i = 0; i < this.wigglingGifts.length; i++) {
      const wg = this.wigglingGifts[i];
      const pulse = Math.sin(elapsed * 1.3 + wg.phase);
      if (pulse > 0.72) {
        const shake = Math.sin(elapsed * 26 + wg.phase) * 0.045;
        wg.group.rotation.z = shake;
        wg.group.rotation.y = wg.baseRotY + shake * 0.7;
      } else {
        wg.group.rotation.z = THREE.MathUtils.lerp(wg.group.rotation.z, 0, 0.15);
        wg.group.rotation.y = THREE.MathUtils.lerp(wg.group.rotation.y, wg.baseRotY, 0.15);
      }
    }

    // Khói ấm bay nhẹ lên từ cốc cacao nóng trên ghế gỗ
    for (let i = 0; i < this.cocoaSteamPuffs.length; i++) {
      const p = this.cocoaSteamPuffs[i];
      p.age += delta;
      if (p.age >= p.life) p.age = 0;
      const t = p.age / p.life;
      p.sprite.position.set(
        Math.sin(elapsed * 2.2 + p.phase) * 0.035 * t,
        0.18 + t * 0.36,
        Math.cos(elapsed * 1.8 + p.phase) * 0.025 * t
      );
      const s = 0.08 + t * 0.18;
      p.sprite.scale.set(s, s, 1);
      const fadeIn = THREE.MathUtils.smoothstep(t, 0, 0.25);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(t, 0.55, 1.0);
      p.mat.opacity = fadeIn * fadeOut * 0.42;
    }

    // Khung ảnh trái tim "Anh & Em nắm tay" nhún nhẹ & tỏa hạt sáng hồng-vàng
    if (this.holdHandsHeart) {
      const { heartMesh, heartGlow, miniHearts } = this.holdHandsHeart;
      heartMesh.position.y = 0.82 + Math.sin(elapsed * 1.8) * 0.025;
      const gScale = 1.52 + Math.sin(elapsed * 2.2) * 0.1;
      heartGlow.scale.set(gScale, gScale, 1);

      for (let i = 0; i < miniHearts.length; i++) {
        const mh = miniHearts[i];
        mh.age += delta;
        if (mh.age >= mh.life) mh.age = 0;
        const t = mh.age / mh.life;
        const r = 0.34 + t * 0.18;
        const a = mh.angle + elapsed * 0.6;
        mh.mesh.position.set(Math.cos(a) * r, 0.55 + t * 0.72, Math.sin(a) * r * 0.5);
        mh.mesh.material.opacity = (1 - t) * 0.85;
      }
    }

    // Đom đóm / hạt bụi vàng phép thuật bay chậm rãi quanh cây thông, lò sưởi & người tuyết
    if (this.magicSparkles) {
      const posAttr = this.magicSparkles.geometry.attributes.position;
      const colAttr = this.magicSparkles.geometry.attributes.color;
      const pArr = posAttr.array;
      const cArr = colAttr.array;

      for (let i = 0; i < this.magicMeta.length; i++) {
        const m = this.magicMeta[i];
        m.angle += m.angularSpeed * delta;
        m.y += m.riseSpeed * delta;
        if (m.y > m.maxY) {
          m.y = 0.35;
          m.radius = m.minR + Math.random() * m.spanR;
        }
        const wobbleR = m.radius + Math.sin(elapsed * 1.1 + m.phase) * 0.2;
        pArr[i * 3] = m.centerX + Math.cos(m.angle) * wobbleR;
        pArr[i * 3 + 1] = m.y;
        pArr[i * 3 + 2] = m.centerZ + Math.sin(m.angle) * wobbleR;

        const glow = 0.42 + 0.58 * Math.sin(elapsed * 2.8 + m.phase);
        cArr[i * 3] = 1.0 * glow;
        cArr[i * 3 + 1] = 0.86 * glow;
        cArr[i * 3 + 2] = 0.38 * glow;
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }

    // Mặt tuyết lấp lánh dưới ánh lửa, ánh đèn đường & cây thông
    if (this.groundSparkles) {
      const colAttr = this.groundSparkles.geometry.attributes.color;
      const cArr = colAttr.array;
      for (let i = 0; i < this.glintPhases.length; i++) {
        const tw = Math.pow(0.5 + 0.5 * Math.sin(elapsed * 2.8 + this.glintPhases[i]), 2.6);
        const k = 0.16 + tw * 0.84;
        cArr[i * 3] = this.glintBaseColors[i * 3] * k;
        cArr[i * 3 + 1] = this.glintBaseColors[i * 3 + 1] * k;
        cArr[i * 3 + 2] = this.glintBaseColors[i * 3 + 2] * k;
      }
      colAttr.needsUpdate = true;
    }

    // Tuyết rơi đa lớp
    for (let l = 0; l < this.snowLayers.length; l++) {
      const { points, velocities, cfg } = this.snowLayers[l];
      const posAttr = points.geometry.attributes.position;
      const arr = posAttr.array;

      for (let i = 0; i < arr.length; i += 3) {
        const idx = i / 3;
        arr[i] += (velocities[i] + Math.sin(elapsed * 0.72 + idx) * cfg.drift) * delta;
        arr[i + 1] -= velocities[i + 1] * delta;
        arr[i + 2] += (velocities[i + 2] + Math.cos(elapsed * 0.62 + idx) * cfg.drift * 0.8) * delta;

        if (arr[i + 1] < -0.25) {
          arr[i + 1] = cfg.height + Math.random() * 1.5;
          arr[i] = (Math.random() - 0.5) * cfg.spread;
          arr[i + 2] = (Math.random() - 0.5) * cfg.spread;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Bông tuyết 6 cánh rơi chậm, xoay tròn theo trục Z và chao đảo theo gió
    for (let i = 0; i < this.crystalSnowflakes.length; i++) {
      const cf = this.crystalSnowflakes[i];
      cf.sprite.position.y -= cf.fallSpeed * delta;
      cf.sprite.position.x += Math.sin(elapsed * cf.swayFreq + cf.phase) * cf.swayAmp * delta;
      cf.sprite.position.z += Math.cos(elapsed * cf.swayFreq * 0.8 + cf.phase) * cf.swayAmp * 0.5 * delta;
      cf.mat.rotation += cf.rotSpeed * delta;

      if (cf.sprite.position.y < -0.25) {
        cf.sprite.position.y = 16.5 + Math.random() * 1.5;
        cf.sprite.position.x = (Math.random() - 0.5) * 26;
        cf.sprite.position.z = (Math.random() - 0.5) * 24;
      }
    }

    if (this.starField) {
      this.starField.rotation.y = elapsed * 0.006;
    }

    this.controls.update();
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    this._projectSnowmanBubble();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.animFrameId);

    const dom = this.renderer.domElement;
    window.removeEventListener('resize', this._onResize);
    dom.removeEventListener('pointerdown', this._onPointerDown);
    dom.removeEventListener('pointermove', this._onPointerMove);
    dom.removeEventListener('pointerup', this._onPointerUp);

    this.controls.dispose();
    if (this.composer) this.composer.dispose();
    if (this.envRT) this.envRT.dispose();

    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        } else {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
