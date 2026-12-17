import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * Tạo texture hạt tuyết sắc nét mềm mại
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
  grad.addColorStop(0, 'rgba(255, 255, 240, 1)');
  grad.addColorStop(0.25, 'rgba(255, 224, 130, 0.85)');
  grad.addColorStop(0.6, 'rgba(255, 195, 70, 0.22)');
  grad.addColorStop(1, 'rgba(255, 180, 40, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Tia sáng chữ thập nhẹ
  ctx.strokeStyle = 'rgba(255, 252, 220, 0.85)';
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
 * Tạo texture ánh sáng hào quang (cho ngôi sao đỉnh cây, mặt trăng, mũi tuần lộc)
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
 * Tạo texture khung ảnh Polaroid có viền trắng tinh tế + cắt ảnh tỉ lệ cover không méo
 */
function createPolaroidTexture(imgUrl, maxAnisotropy, onLoaded) {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 432;
  const ctx = canvas.getContext('2d');

  const drawFrameBase = () => {
    ctx.fillStyle = '#f8f5ee';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(180, 165, 145, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
  };

  drawFrameBase();
  ctx.fillStyle = '#d9e8f5';
  ctx.fillRect(22, 24, 316, 336);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy || 4);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    drawFrameBase();
    const padX = 22;
    const padY = 24;
    const boxW = 316;
    const boxH = 336;

    const imgRatio = img.width / img.height;
    const boxRatio = boxW / boxH;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;

    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) * 0.28;
    }

    ctx.save();
    ctx.beginPath();
    traceRoundedRect(ctx, padX, padY, boxW, boxH, 8);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, padX, padY, boxW, boxH);
    ctx.restore();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    traceRoundedRect(ctx, padX, padY, boxW, boxH, 8);
    ctx.stroke();

    ctx.fillStyle = '#c99848';
    ctx.font = '600 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('★  ♥  ★', canvas.width / 2, 404);

    texture.needsUpdate = true;
    if (onLoaded) onLoaded();
  };
  img.src = imgUrl;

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
    roughness: 0.36,
    metalness: 0.12,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    roughness: 0.22,
    metalness: 0.5,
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

  const bowGeom = new THREE.TorusGeometry(bandW * 0.85, bandW * 0.28, 10, 18);
  const bowLeft = new THREE.Mesh(bowGeom, ribbonMat);
  bowLeft.position.set(-bandW * 0.72, h + lidH * 0.32, 0);
  bowLeft.rotation.set(0.25, 0.35, 0.55);
  group.add(bowLeft);

  const bowRight = new THREE.Mesh(bowGeom, ribbonMat);
  bowRight.position.set(bandW * 0.72, h + lidH * 0.32, 0);
  bowRight.rotation.set(0.25, -0.35, -0.55);
  group.add(bowRight);

  const knot = new THREE.Mesh(new THREE.SphereGeometry(bandW * 0.42, 10, 10), ribbonMat);
  knot.position.set(0, h + lidH * 0.24, 0);
  group.add(knot);

  return group;
}

/**
 * Tạo cây thông nhỏ xung quanh nền tuyết
 */
function createBackgroundPine(scale = 1) {
  const group = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2516, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.7, 7), trunkMat);
  trunk.position.y = 0.35;
  group.add(trunk);

  const foliageColors = [0x0d3625, 0x11442f, 0x165339];
  const tiers = [
    { r: 1.05, h: 1.5, y: 1.25 },
    { r: 0.82, h: 1.35, y: 2.1 },
    { r: 0.56, h: 1.15, y: 2.85 },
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
  });

  const capMat = new THREE.MeshStandardMaterial({ color: 0xd9e9f8, roughness: 0.65 });
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 8), capMat);
  cap.position.y = 3.26;
  group.add(cap);

  group.scale.setScalar(scale);
  return group;
}

/**
 * Tạo 1 chú tuần lộc 3D cách điệu (hướng mặt về +Z) có gạc phân nhánh và chân chạy được
 */
function createReindeer(isRudolph = false) {
  const group = new THREE.Group();

  const coatMat = new THREE.MeshStandardMaterial({
    color: isRudolph ? 0xb5743c : 0x9c6131,
    emissive: 0x3d220c,
    emissiveIntensity: 0.35,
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

  // Thân tuần lộc
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.56, 8, 14), coatMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.52, 0);
  group.add(body);

  // Dây đai cổ đỏ có chuông vàng
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 8, 16), harnessMat);
  collar.position.set(0, 0.65, 0.34);
  collar.rotation.x = 0.65;
  group.add(collar);

  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xffd75e,
      emissive: 0xffc633,
      emissiveIntensity: 1.1,
      metalness: 0.8,
      roughness: 0.2,
    })
  );
  bell.position.set(0, 0.52, 0.44);
  group.add(bell);

  // Cổ & đầu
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

  // Tai
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), coatMat);
    ear.position.set(side * 0.14, 1.09, 0.48);
    ear.rotation.z = side * -0.55;
    group.add(ear);
  });

  // Gạc phân nhánh 2 bên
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

  // Đuôi trắng nhỏ
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), bellyMat);
  tail.position.set(0, 0.62, -0.44);
  tail.rotation.x = -0.9;
  group.add(tail);

  // Mũi tuần lộc: Rudolph đầu đàn có mũi đỏ phát sáng rực rỡ
  if (isRudolph) {
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 14, 14),
      new THREE.MeshStandardMaterial({
        color: 0xff2233,
        emissive: 0xff1e2d,
        emissiveIntensity: 3.2,
        roughness: 0.15,
      })
    );
    nose.position.set(0, 0.96, 0.8);
    group.add(nose);

    const redGlowTex = createGlowTexture(
      'rgba(255, 120, 120, 1)',
      'rgba(255, 35, 55, 0.55)',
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
    noseHalo.position.set(0, 0.96, 0.82);
    noseHalo.scale.set(0.85, 0.85, 1);
    group.add(noseHalo);
  } else {
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x261810, roughness: 0.5 })
    );
    nose.position.set(0, 0.96, 0.8);
    group.add(nose);
  }

  // 4 chân chạy trên không (lưu lại để tạo animation phi nước đại)
  const legs = [];
  const legPositions = [
    [-0.12, 0.42, 0.24],
    [0.12, 0.42, 0.24],
    [-0.12, 0.42, -0.24],
    [0.12, 0.42, -0.24],
  ];
  legPositions.forEach(([lx, ly, lz], i) => {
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
 * Tạo tổ hợp Ông già Noel & Cỗ xe tuần lộc 3D (hướng bay theo trục +Z)
 */
function createSantaSleighEnsemble() {
  const root = new THREE.Group();

  const sleighRedMat = new THREE.MeshStandardMaterial({
    color: 0xd61e32,
    emissive: 0x5c0a14,
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.22,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd564,
    emissive: 0xc28a19,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.82,
  });
  const whiteFurMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x6b778a,
    emissiveIntensity: 0.35,
    roughness: 0.75,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xffcfb0,
    emissive: 0x4f3222,
    emissiveIntensity: 0.25,
    roughness: 0.6,
  });

  // --- Cỗ xe trượt tuyết ---
  const sleighGroup = new THREE.Group();

  // Hai thanh trượt uốn cong bằng vàng
  [-0.58, 0.58].forEach((rx) => {
    const runnerPts = [
      new THREE.Vector3(rx, 0.06, -1.18),
      new THREE.Vector3(rx, 0.04, 0.0),
      new THREE.Vector3(rx, 0.08, 0.95),
      new THREE.Vector3(rx, 0.42, 1.38),
      new THREE.Vector3(rx, 0.64, 1.24),
    ];
    const curve = new THREE.CatmullRomCurve3(runnerPts);
    const runner = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.045, 8, false), goldMat);
    sleighGroup.add(runner);

    // Trụ nối thanh trượt với thân xe
    [-0.65, 0.48].forEach((sz) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 8), goldMat);
      strut.position.set(rx * 0.92, 0.22, sz);
      sleighGroup.add(strut);
    });
  });

  // Thân xe đỏ viền vàng
  const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.22, 1.92), sleighRedMat);
  baseFloor.position.set(0, 0.42, -0.05);
  sleighGroup.add(baseFloor);

  // Thành 2 bên
  [-0.56, 0.56].forEach((sx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 1.72), sleighRedMat);
    sideWall.position.set(sx, 0.7, -0.08);
    sleighGroup.add(sideWall);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 1.78), goldMat);
    rail.position.set(sx, 0.96, -0.08);
    sleighGroup.add(rail);
  });

  // Tựa lưng cao phía sau + mũi xe phía trước
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.85, 0.14), sleighRedMat);
  backRest.position.set(0, 0.94, -0.95);
  backRest.rotation.x = -0.18;
  sleighGroup.add(backRest);

  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.1, 0.16), goldMat);
  backTrim.position.set(0, 1.36, -1.03);
  sleighGroup.add(backTrim);

  const frontDash = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.62, 0.14), sleighRedMat);
  frontDash.position.set(0, 0.74, 0.84);
  frontDash.rotation.x = 0.25;
  sleighGroup.add(frontDash);

  // Đèn lồng vàng phát sáng đầu xe
  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfff3b0,
      emissive: 0xffd24d,
      emissiveIntensity: 2.8,
    })
  );
  lantern.position.set(0, 1.08, 0.98);
  sleighGroup.add(lantern);

  // Túi quà căng phồng phía sau ông già Noel
  const sackMat = new THREE.MeshStandardMaterial({
    color: 0x8a4d24,
    emissive: 0x2d180a,
    emissiveIntensity: 0.35,
    roughness: 0.85,
  });
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), sackMat);
  sack.scale.set(1.05, 1.15, 0.95);
  sack.position.set(0, 0.92, -0.52);
  sleighGroup.add(sack);

  // Vài hộp quà nhỏ nhô ra từ túi quà
  const miniColors = [0x22c55e, 0x3b82f6, 0xfacc15, 0xec4899];
  [
    [-0.24, 1.24, -0.58],
    [0.24, 1.22, -0.45],
    [0.02, 1.34, -0.62],
    [-0.14, 1.16, -0.34],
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

  // --- Ông già Noel ngồi trên xe ---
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

  const furTrim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 10, 18), whiteFurMat);
  furTrim.rotation.x = Math.PI / 2;
  furTrim.position.set(0, 1.22, 0.18);
  santa.add(furTrim);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), skinMat);
  head.position.set(0, 1.4, 0.2);
  santa.add(head);

  // Bộ râu trắng bồng bềnh
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.3, 12), whiteFurMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 1.24, 0.33);
  santa.add(beard);

  // Mũ ông già Noel + quả bông trắng
  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 10, 18), whiteFurMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.set(0, 1.54, 0.19);
  santa.add(hatBrim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.44, 14), sleighRedMat);
  hatCone.position.set(0, 1.74, 0.12);
  hatCone.rotation.x = -0.35;
  santa.add(hatCone);

  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), whiteFurMat);
  pomPom.position.set(0, 1.9, -0.02);
  santa.add(pomPom);

  // Hai cánh tay vẫy chào / cầm dây cương
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.32, 6, 10), sleighRedMat);
  leftArm.position.set(-0.34, 1.08, 0.34);
  leftArm.rotation.set(0.95, 0, 0.25);
  santa.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.32, 6, 10), sleighRedMat);
  rightArm.position.set(0.34, 1.22, 0.26);
  rightArm.rotation.set(0.35, 0, -0.65);
  santa.add(rightArm);

  sleighGroup.add(santa);
  root.add(sleighGroup);

  // --- Đàn 3 chú tuần lộc kéo xe phía trước (Rudolph dẫn đầu) ---
  const reindeerConfigs = [
    { x: 0, y: 0.24, z: 4.15, isRudolph: true, phase: 0 },
    { x: -0.68, y: 0.14, z: 2.65, isRudolph: false, phase: 1.5 },
    { x: 0.68, y: 0.14, z: 2.65, isRudolph: false, phase: 3.0 },
  ];

  const reindeers = [];
  const reinMat = new THREE.MeshStandardMaterial({
    color: 0xffdc78,
    emissive: 0xc29224,
    emissiveIntensity: 0.85,
  });

  reindeerConfigs.forEach((cfg) => {
    const rd = createReindeer(cfg.isRudolph);
    rd.group.position.set(cfg.x, cfg.y, cfg.z);
    root.add(rd.group);
    reindeers.push({ ...rd, baseY: cfg.y, phase: cfg.phase });

    // Dây cương vàng nối từ đầu xe đến cổ tuần lộc
    const reinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cfg.x * 0.45, 0.94, 0.84),
      new THREE.Vector3(cfg.x * 0.78, 0.72, (0.84 + cfg.z) * 0.5),
      new THREE.Vector3(cfg.x, cfg.y + 0.68, cfg.z + 0.26),
    ]);
    const rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 12, 0.018, 6, false), reinMat);
    root.add(rein);
  });

  // Hào quang ấm nhẹ bao quanh xe tuần lộc để nổi bật rõ trên nền trời đêm
  const sleighGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture(
        'rgba(255, 240, 185, 0.55)',
        'rgba(255, 200, 95, 0.18)',
        'rgba(255, 180, 60, 0)'
      ),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sleighGlow.position.set(0, 0.95, 1.3);
  sleighGlow.scale.set(6.5, 4.2, 1);
  root.add(sleighGlow);

  // Điểm phát bụi sao phía sau đuôi xe
  const trailEmitter = new THREE.Object3D();
  trailEmitter.position.set(0, 0.35, -1.22);
  root.add(trailEmitter);

  root.scale.setScalar(0.86);
  return { root, reindeers, trailEmitter, santaRightArm: rightArm };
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
 * Class quản lý toàn bộ không gian 3D Giáng sinh lung linh
 */
export class ChristmasSceneController {
  constructor(container, options = {}) {
    this.container = container;
    this.images = options.images || [];
    this.santaConfig = options.santaSleigh || {
      enabled: true,
      speed: 0.16,
      orbitRadiusX: 19.5,
      orbitRadiusZ: 14.5,
      baseHeight: 10.6,
      arcAmplitude: 1.9,
    };
    this.onSelectPhoto = options.onSelectPhoto || (() => {});
    this.onOpenLetter = options.onOpenLetter || (() => {});
    this.onBubblePosition = options.onBubblePosition || (() => {});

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
    this._buildSantaSleigh();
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
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x09162b, 0.0155);

    // Môi trường phản chiếu nhẹ giúp quả châu & chi tiết kim loại lấp lánh thật hơn
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.28;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x88b8ec, 0x162740, 0.78);
    this.scene.add(hemiLight);

    const moonDirLight = new THREE.DirectionalLight(0xd9ecff, 1.3);
    moonDirLight.position.set(9, 14, 10);
    moonDirLight.castShadow = true;
    moonDirLight.shadow.mapSize.set(1024, 1024);
    moonDirLight.shadow.camera.near = 1;
    moonDirLight.shadow.camera.far = 42;
    moonDirLight.shadow.camera.left = -10;
    moonDirLight.shadow.camera.right = 10;
    moonDirLight.shadow.camera.top = 10;
    moonDirLight.shadow.camera.bottom = -10;
    moonDirLight.shadow.bias = -0.0005;
    this.scene.add(moonDirLight);

    // Đèn ấm hắt quanh cây thông
    const warmFill = new THREE.PointLight(0xffcf7d, 1.85, 16, 1.5);
    warmFill.position.set(-2.5, 4.2, 5.2);
    this.scene.add(warmFill);

    const warmBackFill = new THREE.PointLight(0xffd28a, 1.15, 14, 1.6);
    warmBackFill.position.set(2.5, 3.6, -5.2);
    this.scene.add(warmBackFill);
  }

  _initCameraAndControls() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const aspect = width / height;
    const isPortrait = aspect < 0.85;

    this.camera = new THREE.PerspectiveCamera(isPortrait ? 52 : 45, aspect, 0.1, 130);
    this.camera.position.set(
      isPortrait ? 0.6 : 0.7,
      isPortrait ? 4.35 : 4.0,
      isPortrait ? 13.6 : 11.0
    );

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0.3, 2.95, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 5.2;
    this.controls.maxDistance = 18.5;
    this.controls.minPolarAngle = 0.32;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.34;
    this.controls.update();

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
  }

  /**
   * Hiệu ứng UnrealBloomPass nhẹ có ngưỡng chọn lọc (giữ ảnh Polaroid sắc nét,
   * chỉ làm bừng sáng ngôi sao, đèn LED, mũi tuần lộc, sao băng & bụi phép thuật)
   */
  _initPostProcessing() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    try {
      this.composer = new EffectComposer(this.renderer);
      const renderPass = new RenderPass(this.scene, this.camera);
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.44, // strength — lung linh dịu mắt
        0.58, // radius
        0.84 // threshold — cao để khung ảnh Polaroid không bị chói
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
    const skyGeo = new THREE.SphereGeometry(62, 32, 24);
    const skyMat = new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      fog: false,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Mặt trăng sáng dịu trên bầu trời đêm
    const moonPos = new THREE.Vector3(10.5, 13.0, -24);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(2.05, 32, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfff8de,
        fog: false,
      })
    );
    moon.position.copy(moonPos);
    this.scene.add(moon);

    const moonHaloTex = createGlowTexture(
      'rgba(255, 250, 224, 0.92)',
      'rgba(185, 222, 255, 0.34)',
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
    moonHalo.scale.set(14.5, 14.5, 1);
    this.scene.add(moonHalo);

    // Dải sao trời đêm lấp lánh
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

  /**
   * Dải cực quang (Aurora Borealis) xanh ngọc – tím nhạt uốn lượn trên bầu trời phía sau cây thông
   */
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
        // Sọc rèm ánh sáng cực quang chuyển động mềm mại
        float curtain1 = sin(vUv.x * 22.0 + uTime * 0.55 + sin(vUv.x * 6.0 - uTime * 0.3) * 2.2);
        float curtain2 = sin(vUv.x * 38.0 - uTime * 0.72 + cos(vUv.x * 9.0 + uTime * 0.25) * 1.8);
        float ribbons = smoothstep(-0.35, 0.95, curtain1 * 0.62 + curtain2 * 0.38);

        // Chuyển sắc từ xanh ngọc phía dưới lên xanh lam & tím nhạt phía trên
        vec3 col = mix(uColorA, uColorB, smoothstep(0.05, 0.58, vUv.y));
        col = mix(col, uColorC, smoothstep(0.45, 0.96, vUv.y));

        // Mờ mềm các cạnh ngang và trên/dưới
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

    // Dải cực quang chính phía sau cây thông (xanh ngọc -> xanh băng -> tím oải hương)
    makeRibbon({
      radius: 36,
      height: 14.5,
      y: 16.2,
      arcLen: Math.PI * 1.35,
      rotY: Math.PI,
      opacity: 0.56,
      waveScale: 1.0,
      colors: [0x24f2be, 0x3ec8ff, 0x9b6bff],
    });

    // Dải cực quang phụ tầng cao hơn tạo chiều sâu đa lớp
    makeRibbon({
      radius: 41,
      height: 12.0,
      y: 19.4,
      arcLen: Math.PI * 1.5,
      rotY: Math.PI + 0.35,
      opacity: 0.38,
      waveScale: 1.35,
      colors: [0x40e8d0, 0x8a6eff, 0xd17bff],
    });
  }

  /**
   * Hệ thống sao băng thi thoảng xẹt ngang bầu trời đêm
   */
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

    const count = 3;
    for (let i = 0; i < count; i++) {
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
        cooldown: 1.5 + i * 3.4 + Math.random() * 2.5,
        age: 0,
        duration: 1.0,
        start: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
      });
    }
  }

  _spawnShootingStar(star) {
    const angle = Math.PI * 0.55 + Math.random() * Math.PI * 0.9; // thiên về bầu trời phía sau/hai bên
    const dist = 30 + Math.random() * 10;
    const startY = 14 + Math.random() * 9;

    star.start.set(Math.cos(angle) * dist, startY, Math.sin(angle) * dist);

    // Bay chéo xuống đẹp mắt
    const tangent = new THREE.Vector3(-Math.sin(angle), 0, Math.cos(angle));
    if (Math.random() > 0.5) tangent.negate();
    star.velocity
      .copy(tangent)
      .multiplyScalar(15 + Math.random() * 7)
      .add(new THREE.Vector3(0, -(5.5 + Math.random() * 3.5), 0));

    star.mesh.position.copy(star.start);
    const dir = star.velocity.clone().normalize();
    const target = star.start.clone().add(dir);
    star.mesh.lookAt(target);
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
        if (s.cooldown <= 0) {
          this._spawnShootingStar(s);
        }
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
      // Lóe sáng rồi tan dần
      const fadeIn = THREE.MathUtils.smoothstep(t, 0, 0.16);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(t, 0.55, 1.0);
      s.mat.opacity = fadeIn * fadeOut * 0.95;
    }
  }

  _buildSnowGroundAndForest() {
    const groundGeo = new THREE.PlaneGeometry(80, 80, 72, 72);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position;

    const getHillY = (x, z) => {
      const dist = Math.hypot(x, z);
      const flatFactor = THREE.MathUtils.smoothstep(dist, 4.2, 14.0);
      return (
        (Math.sin(x * 0.16) * Math.cos(z * 0.14) * 1.15 +
          Math.sin(x * 0.08 + z * 0.09) * 0.95 +
          Math.max(0, (dist - 12) * 0.09)) *
          flatFactor -
        0.04
      );
    };

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, getHillY(x, z));
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xe6eff9,
      roughness: 0.72,
      metalness: 0.08,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Mặt tuyết lấp lánh dưới ánh đèn cây thông (hàng trăm tinh thể tuyết nhỏ li ti nhấp nháy)
    const glintCount = 460;
    const glintPos = new Float32Array(glintCount * 3);
    this.glintBaseColors = new Float32Array(glintCount * 3);
    const glintColors = new Float32Array(glintCount * 3);
    this.glintPhases = new Float32Array(glintCount);

    const warmGlint = new THREE.Color(0xfff0c4);
    const iceGlint = new THREE.Color(0xdaf0ff);

    for (let i = 0; i < glintCount; i++) {
      const r = 1.6 + Math.pow(Math.random(), 0.7) * 14.5;
      const a = Math.random() * Math.PI * 2;
      const gx = Math.cos(a) * r;
      const gz = Math.sin(a) * r;
      const gy = getHillY(gx, gz) + 0.05;

      glintPos[i * 3] = gx;
      glintPos[i * 3 + 1] = gy;
      glintPos[i * 3 + 2] = gz;

      const c = r < 5.5 ? warmGlint : iceGlint;
      this.glintBaseColors[i * 3] = c.r;
      this.glintBaseColors[i * 3 + 1] = c.g;
      this.glintBaseColors[i * 3 + 2] = c.b;
      glintColors[i * 3] = c.r;
      glintColors[i * 3 + 1] = c.g;
      glintColors[i * 3 + 2] = c.b;
      this.glintPhases[i] = Math.random() * Math.PI * 2;
    }

    const glintGeo = new THREE.BufferGeometry();
    glintGeo.setAttribute('position', new THREE.BufferAttribute(glintPos, 3));
    glintGeo.setAttribute('color', new THREE.BufferAttribute(glintColors, 3));

    this.groundSparkles = new THREE.Points(
      glintGeo,
      new THREE.PointsMaterial({
        size: 0.16,
        map: createSparkleTexture(),
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.groundSparkles);

    // Vòng các cây thông nhỏ xung quanh trên đồi tuyết
    const pineConfigs = [
      { angle: 0.22, dist: 10.5, scale: 1.05 },
      { angle: 0.68, dist: 12.6, scale: 1.3 },
      { angle: 1.15, dist: 10.8, scale: 0.95 },
      { angle: 1.62, dist: 13.8, scale: 1.4 },
      { angle: 2.08, dist: 10.2, scale: 1.0 },
      { angle: 2.55, dist: 12.2, scale: 1.25 },
      { angle: 3.05, dist: 11.4, scale: 1.1 },
      { angle: 3.55, dist: 13.5, scale: 1.35 },
      { angle: 4.02, dist: 10.6, scale: 0.98 },
      { angle: 4.48, dist: 12.8, scale: 1.28 },
      { angle: 4.96, dist: 11.2, scale: 1.05 },
      { angle: 5.45, dist: 13.2, scale: 1.35 },
      { angle: 5.92, dist: 10.8, scale: 1.0 },
      { angle: 0.92, dist: 16.5, scale: 1.55 },
      { angle: 2.35, dist: 16.0, scale: 1.5 },
      { angle: 3.8, dist: 16.8, scale: 1.6 },
      { angle: 5.18, dist: 16.2, scale: 1.48 },
    ];

    pineConfigs.forEach(({ angle, dist, scale }) => {
      const pine = createBackgroundPine(scale);
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      pine.position.set(x, getHillY(x, z) - 0.1, z);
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

    // Dải kim tuyến vàng quấn quanh cây thông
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
      emissiveIntensity: 0.48,
      roughness: 0.22,
      metalness: 0.85,
    });
    this.treeGroup.add(new THREE.Mesh(garlandGeo, garlandMat));

    // Ngôi sao vàng 5 cánh phát sáng + Bloom rực rỡ trên đỉnh cây
    const starGeo = createStarGeometry(0.48, 0.21, 0.13);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfff0a3,
      emissive: 0xffcb38,
      emissiveIntensity: 2.35,
      roughness: 0.15,
      metalness: 0.65,
    });
    this.topStar = new THREE.Mesh(starGeo, starMat);
    this.topStar.position.set(0, 6.28, 0);
    this.treeGroup.add(this.topStar);

    const starGlowTex = createGlowTexture(
      'rgba(255, 250, 200, 1)',
      'rgba(255, 210, 75, 0.58)',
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
    this.starGlow.scale.set(2.9, 2.9, 1);
    this.treeGroup.add(this.starGlow);

    this.starLight = new THREE.PointLight(0xffd76b, 3.6, 13, 1.4);
    this.starLight.position.set(0, 6.32, 0);
    this.treeGroup.add(this.starLight);

    // Dây đèn LED đổi màu mềm mại + tỏa sáng Bloom lung linh
    const bulbGeo = new THREE.SphereGeometry(0.058, 10, 10);
    const bulbCount = 104;
    const baseHues = [0.12, 0.96, 0.56, 0.38, 0.08, 0.84]; // vàng ấm, đỏ hồng, xanh băng, ngọc, cam, hồng tím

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
        emissiveIntensity: 1.6,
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

    // Quả châu trang trí bóng gương phản chiếu ánh sáng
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
   * Treo toàn bộ khung ảnh kỷ niệm (từ public/images/) xung quanh cây thông
   */
  _buildPhotoFrames() {
    if (!this.images.length) return;

    const maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const backMat = new THREE.MeshStandardMaterial({
      color: 0xf2ebe0,
      roughness: 0.78,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xf6f2ea,
      roughness: 0.65,
    });
    const hookMat = new THREE.MeshStandardMaterial({
      color: 0xffd15c,
      metalness: 0.85,
      roughness: 0.2,
    });

    const count = this.images.length;
    const goldenAngle = 2.399963229728653;

    this.images.forEach((imgUrl, index) => {
      const u = count === 1 ? 0.45 : index / (count - 1);
      const y = 1.38 + u * 3.65;
      const treeR = this._getTreeRadiusAtY(y);
      const r = treeR + 0.24;
      const angle = index * goldenAngle + 0.25;

      const frameGroup = new THREE.Group();
      const cardW = 0.56;
      const cardH = 0.67;
      const cardD = 0.028;

      const frontTex = createPolaroidTexture(imgUrl, maxAnisotropy);
      const frontMat = new THREE.MeshStandardMaterial({
        map: frontTex,
        roughness: 0.45,
        metalness: 0.0,
      });

      const materials = [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, backMat];
      const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(cardW, cardH, cardD), materials);
      cardMesh.castShadow = true;
      cardMesh.userData = {
        interactiveType: 'photo',
        photoIndex: index,
        frameGroup,
      };
      frameGroup.add(cardMesh);
      this.interactiveTargets.push(cardMesh);

      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16), hookMat);
      hook.position.set(0, cardH / 2 + 0.035, 0);
      frameGroup.add(hook);

      frameGroup.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      frameGroup.lookAt(Math.cos(angle) * (r + 5), y + 0.15, Math.sin(angle) * (r + 5));

      const baseRotZ = ((index % 3) - 1) * 0.08;
      frameGroup.rotation.z += baseRotZ;

      this.treeGroup.add(frameGroup);
      this.photoFrames.push({
        group: frameGroup,
        mesh: cardMesh,
        baseRotZ: frameGroup.rotation.z,
        phase: Math.random() * Math.PI * 2,
      });
    });
  }

  _buildGiftBoxes() {
    const giftSpecs = [
      { x: -1.45, z: 1.55, rotY: 0.35, w: 0.85, h: 0.65, d: 0.85, boxColor: 0xd92638, ribbonColor: 0xffd15c },
      { x: -0.45, z: 2.05, rotY: -0.22, w: 0.72, h: 0.52, d: 0.64, boxColor: 0x2563eb, ribbonColor: 0xfef08a },
      { x: 0.65, z: 1.98, rotY: 0.42, w: 0.92, h: 0.58, d: 0.78, boxColor: 0x16a34a, ribbonColor: 0xef4444 },
      { x: 1.68, z: 1.35, rotY: -0.5, w: 0.66, h: 0.72, d: 0.66, boxColor: 0xeab308, ribbonColor: 0xdc2626 },
      { x: -2.05, z: 0.35, rotY: 0.65, w: 0.78, h: 0.56, d: 0.78, boxColor: 0x9333ea, ribbonColor: 0xfde047 },
      { x: -1.65, z: -1.35, rotY: -0.3, w: 0.86, h: 0.62, d: 0.72, boxColor: 0xe11d48, ribbonColor: 0xffffff },
      { x: 0.05, z: -2.05, rotY: 0.18, w: 0.9, h: 0.66, d: 0.82, boxColor: 0x0284c7, ribbonColor: 0xffd15c },
      { x: 1.55, z: -1.42, rotY: -0.45, w: 0.74, h: 0.54, d: 0.74, boxColor: 0xef4444, ribbonColor: 0x22c55e },
      { x: -0.95, z: 1.05, rotY: 0.12, w: 0.55, h: 0.44, d: 0.55, boxColor: 0xf43f5e, ribbonColor: 0xfef08a },
    ];

    giftSpecs.forEach((spec) => {
      const gift = createGiftBox(spec);
      gift.position.set(spec.x, 0, spec.z);
      gift.rotation.y = spec.rotY;
      gift.traverse((child) => {
        if (child.isMesh) {
          child.userData = {
            interactiveType: 'gift',
            rootGroup: gift,
          };
          this.interactiveTargets.push(child);
        }
      });
      this.scene.add(gift);
    });
  }

  _buildSnowman() {
    const { group, leftArm, rightArm, bubbleAnchor } = createSnowman();
    group.position.set(3.05, 0, 1.3);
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
   * Ông già Noel & Cỗ xe tuần lộc bay trên bầu trời đêm + vệt bụi sao vàng rơi dần xuống
   */
  _buildSantaSleigh() {
    if (!this.santaConfig?.enabled) return;

    this.santaEnsemble = createSantaSleighEnsemble();
    this.santaAngle = -Math.PI * 0.78; // Bắt đầu từ cánh trái phía sau để bay lướt qua mặt trăng sớm
    this.scene.add(this.santaEnsemble.root);

    // Hệ thống vệt bụi sao vàng lấp lánh phía sau xe
    const trailCount = 150;
    const positions = new Float32Array(trailCount * 3);
    const colors = new Float32Array(trailCount * 3);
    this.trailMeta = Array.from({ length: trailCount }, () => ({
      age: 99,
      life: 2.2,
      vx: 0,
      vy: 0,
      vz: 0,
    }));
    this.trailCursor = 0;
    this.trailSpawnAccum = 0;

    // Ẩn ban đầu ngoài tầm nhìn
    for (let i = 0; i < trailCount; i++) {
      positions[i * 3 + 1] = -999;
    }

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.santaTrailPoints = new THREE.Points(
      trailGeo,
      new THREE.PointsMaterial({
        size: 0.42,
        map: createSparkleTexture(),
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.santaTrailPoints);
  }

  _getSantaOrbitPoint(angle, outVec) {
    const rx = this.santaConfig.orbitRadiusX || 19.5;
    const rz = this.santaConfig.orbitRadiusZ || 14.5;
    const baseH = this.santaConfig.baseHeight || 10.6;
    const amp = this.santaConfig.arcAmplitude || 1.9;

    const x = Math.cos(angle) * rx;
    const z = Math.sin(angle) * rz - 5.5; // dịch nhẹ về phía bầu trời sau cây thông & mặt trăng
    const y = baseH + Math.sin(angle * 2.0 + 0.6) * amp;
    return outVec.set(x, y, z);
  }

  _updateSantaSleigh(delta, elapsed) {
    if (!this.santaEnsemble) return;

    const speed = this.santaConfig.speed ?? 0.16;
    this.santaAngle += speed * delta;

    const curPos = this._getSantaOrbitPoint(this.santaAngle, new THREE.Vector3());
    const nextPos = this._getSantaOrbitPoint(this.santaAngle + 0.04, new THREE.Vector3());

    const { root, reindeers, trailEmitter, santaRightArm } = this.santaEnsemble;
    root.position.copy(curPos);
    root.lookAt(nextPos);
    // Nghiêng nhẹ cỗ xe theo độ cong quỹ đạo cho tự nhiên
    root.rotation.z += Math.sin(this.santaAngle) * 0.14;

    // Animation tuần lộc phi trên không & ông già Noel vẫy tay
    reindeers.forEach((rd) => {
      const gallop = elapsed * 8.2 + rd.phase;
      rd.group.position.y = rd.baseY + Math.sin(gallop) * 0.12;
      rd.legs.forEach((leg) => {
        const phaseOffset = leg.isFront ? 0 : Math.PI;
        leg.pivot.rotation.x = Math.sin(gallop + phaseOffset) * 0.58;
      });
    });

    if (santaRightArm) {
      santaRightArm.rotation.z = -0.65 + Math.sin(elapsed * 4.5) * 0.28;
    }

    // Phát hạt bụi sao vàng rơi dần phía sau xe
    if (this.santaTrailPoints) {
      const posAttr = this.santaTrailPoints.geometry.attributes.position;
      const colAttr = this.santaTrailPoints.geometry.attributes.color;
      const posArr = posAttr.array;
      const colArr = colAttr.array;

      this.trailSpawnAccum += delta * 52;
      const emitterPos = new THREE.Vector3();
      trailEmitter.getWorldPosition(emitterPos);

      while (this.trailSpawnAccum >= 1) {
        this.trailSpawnAccum -= 1;
        const idx = this.trailCursor;
        this.trailCursor = (this.trailCursor + 1) % this.trailMeta.length;

        const m = this.trailMeta[idx];
        m.age = 0;
        m.life = 1.6 + Math.random() * 1.3;
        m.vx = (Math.random() - 0.5) * 0.65;
        m.vy = -(0.55 + Math.random() * 0.85);
        m.vz = (Math.random() - 0.5) * 0.65;

        posArr[idx * 3] = emitterPos.x + (Math.random() - 0.5) * 0.7;
        posArr[idx * 3 + 1] = emitterPos.y + (Math.random() - 0.5) * 0.35;
        posArr[idx * 3 + 2] = emitterPos.z + (Math.random() - 0.5) * 0.7;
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

        const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 14 + i * 1.9);
        const fade = (1 - progress) * (1 - progress) * twinkle;
        // Vàng sáng lấp lánh pha chút trắng ấm
        colArr[i * 3] = 1.0 * fade;
        colArr[i * 3 + 1] = (0.86 - progress * 0.16) * fade;
        colArr[i * 3 + 2] = (0.42 - progress * 0.22) * fade;
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }
  }

  /**
   * Hạt bụi vàng phép thuật (sparkles / fireflies) bay lơ lửng chậm rãi quanh cây thông
   */
  _buildMagicSparkles() {
    const count = 120;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.magicMeta = [];

    for (let i = 0; i < count; i++) {
      const radius = 1.6 + Math.random() * 4.4;
      const angle = Math.random() * Math.PI * 2;
      const y = 0.4 + Math.random() * 6.5;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.85;
      colors[i * 3 + 2] = 0.38;

      this.magicMeta.push({
        radius,
        angle,
        y,
        angularSpeed: (0.12 + Math.random() * 0.22) * (Math.random() > 0.5 ? 1 : -1),
        riseSpeed: 0.16 + Math.random() * 0.24,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.magicSparkles = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.28,
        map: createSparkleTexture(),
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(this.magicSparkles);
  }

  /**
   * Tuyết rơi đa lớp: lớp mịn xa, lớp bông vừa, và lớp tuyết Bokeh mờ ảo tạo chiều sâu
   */
  _buildMultiLayerSnow() {
    const crispTex = createSnowflakeTexture();
    const bokehTex = createBokehSnowTexture();

    const layerConfigs = [
      // Lớp 1: Tuyết mịn dày bao phủ toàn cảnh
      { count: 620, spread: 36, height: 19, size: 0.17, opacity: 0.85, speedMin: 0.5, speedMax: 1.0, drift: 0.18, map: crispTex },
      // Lớp 2: Bông tuyết vừa rơi chậm xoay nhẹ
      { count: 210, spread: 28, height: 18, size: 0.3, opacity: 0.78, speedMin: 0.4, speedMax: 0.85, drift: 0.3, map: crispTex },
      // Lớp 3: Tuyết Bokeh mờ cỡ lớn gần camera tạo chiều sâu điện ảnh
      { count: 68, spread: 22, height: 15, size: 0.85, opacity: 0.42, speedMin: 0.32, speedMax: 0.68, drift: 0.42, map: bokehTex },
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
    const aspect = width / height;
    this.camera.fov = aspect < 0.85 ? 52 : 45;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    if (this.composer) {
      this.composer.setSize(width, height);
    }
    if (this.bloomPass) {
      this.bloomPass.setSize(width, height);
    }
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

    if (dist > 8 || elapsed > 450) return;

    const hit = this._raycastInteractive(event);
    if (!hit) return;

    const { interactiveType, photoIndex } = hit.userData || {};
    if (interactiveType === 'photo' && typeof photoIndex === 'number') {
      this.onSelectPhoto(photoIndex);
    } else if (interactiveType === 'snowman' || interactiveType === 'gift') {
      this.onOpenLetter();
    }
  }

  setPaused(paused) {
    this.paused = paused;
    this.controls.autoRotate = !paused;
    if (paused) {
      this.hoveredObject = null;
      this.renderer.domElement.style.cursor = 'default';
    }
  }

  resetCamera() {
    const aspect =
      (this.container.clientWidth || window.innerWidth) /
      (this.container.clientHeight || window.innerHeight);
    const isPortrait = aspect < 0.85;
    this.camera.position.set(
      isPortrait ? 0.6 : 0.7,
      isPortrait ? 4.35 : 4.0,
      isPortrait ? 13.6 : 11.0
    );
    this.controls.target.set(0.3, 2.95, 0);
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

    // Cực quang uốn lượn
    for (let i = 0; i < this.auroraMaterials.length; i++) {
      this.auroraMaterials[i].uniforms.uTime.value = elapsed;
    }

    // Sao băng trên bầu trời đêm
    this._updateShootingStars(delta);

    // Ông già Noel & cỗ xe tuần lộc + vệt bụi sao
    this._updateSantaSleigh(delta, elapsed);

    // Ngôi sao vàng đỉnh cây xoay & phát hào quang
    if (this.topStar) {
      this.topStar.rotation.y = elapsed * 0.65;
      const pulse = 1 + Math.sin(elapsed * 2.8) * 0.1;
      this.starGlow.scale.set(2.85 * pulse, 2.85 * pulse, 1);
      this.starLight.intensity = 3.4 + Math.sin(elapsed * 2.8) * 0.65;
    }

    // Đèn LED đổi màu mềm mại & nhấp nháy
    for (let i = 0; i < this.ledBulbs.length; i++) {
      const item = this.ledBulbs[i];
      const wave = 0.5 + 0.5 * Math.sin(elapsed * item.speed + item.phase);
      const hue = (item.baseHue + Math.sin(elapsed * item.hueDriftSpeed + item.phase) * 0.12 + 1) % 1;
      item.material.color.setHSL(hue, 0.92, 0.6);
      item.material.emissive.setHSL(hue, 0.95, 0.56);
      item.material.emissiveIntensity = 0.45 + wave * 1.95;
      item.mesh.scale.setScalar(0.84 + wave * 0.36);
    }

    // Khung ảnh Polaroid đung đưa nhẹ & nổi bật khi hover
    const hoveredFrameGroup =
      this.hoveredObject?.userData?.interactiveType === 'photo'
        ? this.hoveredObject.userData.frameGroup
        : null;

    for (let i = 0; i < this.photoFrames.length; i++) {
      const f = this.photoFrames[i];
      f.group.rotation.z = f.baseRotZ + Math.sin(elapsed * 1.4 + f.phase) * 0.035;
      const targetS = f.group === hoveredFrameGroup ? 1.16 : 1.0;
      const nextS = THREE.MathUtils.lerp(f.group.scale.x, targetS, 0.14);
      f.group.scale.setScalar(nextS);
    }

    // Người tuyết nhún nhẹ & vẫy tay
    if (this.snowman) {
      const isHoverSnowman = this.hoveredObject?.userData?.interactiveType === 'snowman';
      this.snowman.group.position.y = Math.sin(elapsed * 2.1) * 0.035;
      this.snowman.leftArm.rotation.z = Math.sin(elapsed * 2.4) * 0.12;
      this.snowman.rightArm.rotation.z = -Math.sin(elapsed * 2.4) * 0.15;
      const targetScale = isHoverSnowman ? 1.06 : 1.0;
      const s = THREE.MathUtils.lerp(this.snowman.group.scale.x, targetScale, 0.12);
      this.snowman.group.scale.setScalar(s);
    }

    // Hạt bụi vàng phép thuật bay lơ lửng quanh cây thông
    if (this.magicSparkles) {
      const posAttr = this.magicSparkles.geometry.attributes.position;
      const colAttr = this.magicSparkles.geometry.attributes.color;
      const pArr = posAttr.array;
      const cArr = colAttr.array;

      for (let i = 0; i < this.magicMeta.length; i++) {
        const m = this.magicMeta[i];
        m.angle += m.angularSpeed * delta;
        m.y += m.riseSpeed * delta;
        if (m.y > 7.2) {
          m.y = 0.35;
          m.radius = 1.6 + Math.random() * 4.4;
        }
        const wobbleR = m.radius + Math.sin(elapsed * 1.2 + m.phase) * 0.25;
        pArr[i * 3] = Math.cos(m.angle) * wobbleR;
        pArr[i * 3 + 1] = m.y;
        pArr[i * 3 + 2] = Math.sin(m.angle) * wobbleR;

        const glow = 0.45 + 0.55 * Math.sin(elapsed * 3.1 + m.phase);
        cArr[i * 3] = 1.0 * glow;
        cArr[i * 3 + 1] = 0.85 * glow;
        cArr[i * 3 + 2] = 0.36 * glow;
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    }

    // Mặt tuyết lấp lánh dưới ánh đèn
    if (this.groundSparkles) {
      const colAttr = this.groundSparkles.geometry.attributes.color;
      const cArr = colAttr.array;
      for (let i = 0; i < this.glintPhases.length; i++) {
        const tw = Math.pow(0.5 + 0.5 * Math.sin(elapsed * 2.6 + this.glintPhases[i]), 3.0);
        const k = 0.12 + tw * 0.88;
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
    if (this.composer) {
      this.composer.dispose();
    }
    if (this.envRT) {
      this.envRT.dispose();
    }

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
