import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Tạo texture hạt tuyết mềm mại dạng radial gradient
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
 * Tạo texture ánh sáng hào quang (cho ngôi sao đỉnh cây & mặt trăng)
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
  grad.addColorStop(0, '#040a18');
  grad.addColorStop(0.38, '#08152c');
  grad.addColorStop(0.68, '#102546');
  grad.addColorStop(0.86, '#1a365d');
  grad.addColorStop(1, '#25436b');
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

  // Nền khung Polaroid mặc định trong lúc tải ảnh
  const drawFrameBase = () => {
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Viền nhẹ tạo chiều sâu
    ctx.strokeStyle = 'rgba(180, 165, 145, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
  };

  drawFrameBase();
  // Placeholder nhẹ màu xanh tuyết trước khi ảnh load xong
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

    // Cover-crop căn giữa đẹp (ưu tiên phần trên một chút cho ảnh chân dung)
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

    // Đường kẻ mảnh quanh ảnh
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    traceRoundedRect(ctx, padX, padY, boxW, boxH, 8);
    ctx.stroke();

    // Chấm sao nhỏ trang trí ở đáy Polaroid
    ctx.fillStyle = '#d4a353';
    ctx.font = '600 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('★  ✦  ★', canvas.width / 2, 404);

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
    roughness: 0.42,
    metalness: 0.08,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    roughness: 0.28,
    metalness: 0.35,
  });

  // Thân hộp
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Nắp hộp hơi nhô ra
  const lidH = Math.max(0.11, h * 0.22);
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.055, lidH, d + 0.055),
    boxMat
  );
  lid.position.y = h - lidH * 0.35;
  lid.castShadow = true;
  group.add(lid);

  // Dây ruy băng chữ thập
  const bandW = Math.min(w, d) * 0.18;
  const band1 = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.075, h + 0.05, bandW),
    ribbonMat
  );
  band1.position.y = h / 2 + 0.02;
  group.add(band1);

  const band2 = new THREE.Mesh(
    new THREE.BoxGeometry(bandW, h + 0.05, d + 0.075),
    ribbonMat
  );
  band2.position.y = h / 2 + 0.02;
  group.add(band2);

  // Nơ đôi trên nắp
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

  const foliageColors = [0x0f3b28, 0x134a32, 0x18593c];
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

  // Chóp tuyết nhẹ trên ngọn
  const capMat = new THREE.MeshStandardMaterial({ color: 0xdbe9f6, roughness: 0.7 });
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 8), capMat);
  cap.position.y = 3.26;
  group.add(cap);

  group.scale.setScalar(scale);
  return group;
}

/**
 * Tạo người tuyết 3D đội mũ chóp, quàng khăn đỏ đứng cạnh cây thông
 */
function createSnowman() {
  const group = new THREE.Group();

  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fd,
    roughness: 0.65,
    metalness: 0.02,
  });
  const coalMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    roughness: 0.45,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xd92638,
    roughness: 0.5,
    metalness: 0.05,
  });
  const hatMat = new THREE.MeshStandardMaterial({
    color: 0x1e222b,
    roughness: 0.6,
  });
  const carrotMat = new THREE.MeshStandardMaterial({
    color: 0xff7b1c,
    roughness: 0.5,
  });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xff9eb2,
    roughness: 0.7,
  });
  const twigMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a21,
    roughness: 0.9,
  });

  // 3 khối cầu tuyết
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

  // 3 cúc áo than đen
  [1.62, 1.42, 1.22].forEach((by, idx) => {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), coalMat);
    const zOffset = idx === 1 ? 0.455 : 0.43;
    btn.position.set(0, by, zOffset);
    group.add(btn);
  });

  // Mắt, má hồng, mũi cà rốt, nụ cười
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

  const smileOffsets = [
    [-0.11, 1.97, 0.31],
    [-0.055, 1.94, 0.33],
    [0, 1.93, 0.335],
    [0.055, 1.94, 0.33],
    [0.11, 1.97, 0.31],
  ];
  smileOffsets.forEach(([x, y, z]) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), coalMat);
    dot.position.set(x, y, z);
    group.add(dot);
  });

  // Khăn quàng đỏ cổ + đuôi khăn rủ xuống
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

  // Mũ chóp đen có dải đỏ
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

  // Tay cành cây 2 bên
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

  // Neo để đặt bong bóng chat ngay phía trên mũ người tuyết
  const bubbleAnchor = new THREE.Object3D();
  bubbleAnchor.position.set(0.08, 3.05, 0);
  group.add(bubbleAnchor);

  return { group, leftArm, rightArm, bubbleAnchor };
}

/**
 * Class quản lý toàn bộ không gian 3D Giáng sinh
 */
export class ChristmasSceneController {
  constructor(container, options = {}) {
    this.container = container;
    this.images = options.images || [];
    this.onSelectPhoto = options.onSelectPhoto || (() => {});
    this.onOpenLetter = options.onOpenLetter || (() => {});
    this.onBubblePosition = options.onBubblePosition || (() => {});

    this.disposed = false;
    this.paused = false;
    this.animFrameId = 0;
    this.clock = new THREE.Clock();

    this.interactiveTargets = []; // mesh list for raycasting
    this.photoFrames = [];
    this.ledBulbs = [];
    this.hoveredObject = null;
    this.pointerDownPos = { x: 0, y: 0 };
    this.pointerDownTime = 0;

    this._initRenderer();
    this._initScene();
    this._initCameraAndControls();
    this._buildSkyAndMoon();
    this._buildSnowGroundAndForest();
    this._buildChristmasTree();
    this._buildPhotoFrames();
    this._buildGiftBoxes();
    this._buildSnowman();
    this._buildFallingSnow();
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
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0b1930, 0.018);

    // Ánh sáng môi trường dịu mùa đông
    const hemiLight = new THREE.HemisphereLight(0x8cb8e8, 0x1b2c44, 0.85);
    this.scene.add(hemiLight);

    // Ánh trăng chính tạo bóng đổ mềm
    const moonDirLight = new THREE.DirectionalLight(0xd9ecff, 1.35);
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

    // Ánh sáng ấm chiếu nhẹ lên cây thông và ảnh
    const warmFill = new THREE.PointLight(0xffcf7d, 1.8, 16, 1.5);
    warmFill.position.set(-2.5, 4.2, 5.2);
    this.scene.add(warmFill);

    const warmBackFill = new THREE.PointLight(0xffd28a, 1.1, 14, 1.6);
    warmBackFill.position.set(2.5, 3.6, -5.2);
    this.scene.add(warmBackFill);
  }

  _initCameraAndControls() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const aspect = width / height;
    const isPortrait = aspect < 0.85;

    this.camera = new THREE.PerspectiveCamera(isPortrait ? 52 : 44, aspect, 0.1, 120);
    this.camera.position.set(isPortrait ? 0.6 : 0.7, isPortrait ? 4.3 : 3.9, isPortrait ? 13.4 : 10.6);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0.35, 2.75, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 5.2;
    this.controls.maxDistance = 17.5;
    this.controls.minPolarAngle = 0.35;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.38;
    this.controls.update();

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
  }

  _buildSkyAndMoon() {
    // Vòm bầu trời đêm chuyển sắc
    const skyTex = createSkyTexture();
    const skyGeo = new THREE.SphereGeometry(56, 32, 24);
    const skyMat = new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      fog: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(skyDome);

    // Mặt trăng tròn phát sáng
    const moonPos = new THREE.Vector3(9.5, 11.8, -22);
    const moonMat = new THREE.MeshBasicMaterial({
      color: 0xfff8e2,
      fog: false,
    });
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1.75, 32, 32), moonMat);
    moon.position.copy(moonPos);
    this.scene.add(moon);

    const moonHaloTex = createGlowTexture(
      'rgba(255, 250, 224, 0.9)',
      'rgba(200, 225, 255, 0.32)',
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
    moonHalo.scale.set(12.5, 12.5, 1);
    this.scene.add(moonHalo);

    // Dải sao trời đêm lấp lánh
    const starCount = 420;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(0.18 + Math.random() * 0.82);
      const radius = 38 + Math.random() * 14;
      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.cos(phi) + 1.5;
      starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf4f8ff,
      size: 0.24,
      map: createSnowflakeTexture(),
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      fog: false,
    });
    this.starField = new THREE.Points(starGeo, starMat);
    this.scene.add(this.starField);
  }

  _buildSnowGroundAndForest() {
    // Địa hình đồi tuyết trắng nhấp nhô tự nhiên, phẳng ở vùng trung tâm
    const groundGeo = new THREE.PlaneGeometry(76, 76, 72, 72);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position;

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const dist = Math.hypot(x, z);
      const flatFactor = THREE.MathUtils.smoothstep(dist, 4.2, 14.0);
      const hill =
        (Math.sin(x * 0.16) * Math.cos(z * 0.14) * 1.15 +
          Math.sin(x * 0.08 + z * 0.09) * 0.95 +
          Math.max(0, (dist - 12) * 0.09)) *
        flatFactor;
      posAttr.setY(i, hill - 0.04);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xe6eff9,
      roughness: 0.88,
      metalness: 0.02,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    this.scene.add(ground);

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
      const flatFactor = THREE.MathUtils.smoothstep(dist, 4.2, 14.0);
      const y =
        (Math.sin(x * 0.16) * Math.cos(z * 0.14) * 1.15 +
          Math.sin(x * 0.08 + z * 0.09) * 0.95 +
          Math.max(0, (dist - 12) * 0.09)) *
          flatFactor -
        0.15;
      pine.position.set(x, y, z);
      pine.rotation.y = angle * 1.7;
      this.scene.add(pine);
    });
  }

  _buildChristmasTree() {
    this.treeGroup = new THREE.Group();

    // Thân cây thông
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x5c361c,
      roughness: 0.9,
    });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 1.3, 12), trunkMat);
    trunk.position.y = 0.65;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    this.treeGroup.add(trunk);

    // 7 tầng lá thông xanh mướt xếp lớp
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
      // Làm nhẹ gợn tự nhiên ở rìa tán lá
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

    // Dải ruy băng kim tuyến vàng quấn xoắn ốc quanh cây thông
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
      emissive: 0x8a5d0c,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.75,
    });
    const garlandMesh = new THREE.Mesh(garlandGeo, garlandMat);
    this.treeGroup.add(garlandMesh);

    // Ngôi sao vàng 5 cánh phát sáng trên đỉnh cây
    const starGeo = createStarGeometry(0.46, 0.2, 0.12);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xffe478,
      emissive: 0xffc633,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.6,
    });
    this.topStar = new THREE.Mesh(starGeo, starMat);
    this.topStar.position.set(0, 6.26, 0);
    this.treeGroup.add(this.topStar);

    // Hào quang tỏa sáng cho ngôi sao đỉnh cây
    const starGlowTex = createGlowTexture(
      'rgba(255, 250, 200, 1)',
      'rgba(255, 210, 75, 0.5)',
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
    this.starGlow.position.set(0, 6.26, 0);
    this.starGlow.scale.set(2.5, 2.5, 1);
    this.treeGroup.add(this.starGlow);

    this.starLight = new THREE.PointLight(0xffd76b, 3.2, 12, 1.5);
    this.starLight.position.set(0, 6.3, 0);
    this.treeGroup.add(this.starLight);

    // Dây đèn LED nhấp nháy nhiều màu quanh cây
    const ledPalette = [0xffe066, 0xff4d6d, 0x4cc9f0, 0x69f0ae, 0xff9f43, 0xff7ae5];
    const bulbGeo = new THREE.SphereGeometry(0.056, 10, 10);
    const bulbCount = 96;

    for (let i = 0; i < bulbCount; i++) {
      const u = i / (bulbCount - 1);
      const y = 1.02 + u * 4.72;
      const r = this._getTreeRadiusAtY(y) + 0.085;
      const angle = u * Math.PI * 2 * 6.5 + (i % 2 === 0 ? 0 : Math.PI);
      const hex = ledPalette[i % ledPalette.length];

      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 1.2,
        roughness: 0.2,
      });
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      this.treeGroup.add(bulb);

      this.ledBulbs.push({
        mesh: bulb,
        material: mat,
        phase: Math.random() * Math.PI * 2,
        speed: 2.0 + Math.random() * 2.6,
      });
    }

    // Quả châu trang trí bóng đẹp nhiều màu
    const baubleColors = [0xd92638, 0xffc83d, 0x2678e8, 0xe8ecf2, 0xe03e7d, 0x27b56b];
    const baubleGeo = new THREE.SphereGeometry(0.145, 16, 16);
    const capGeo = new THREE.CylinderGeometry(0.036, 0.044, 0.06, 8);
    const capMat = new THREE.MeshStandardMaterial({
      color: 0xf4c44e,
      metalness: 0.85,
      roughness: 0.2,
    });

    const baubleCount = 42;
    const goldenAngle = 2.399963229728653;
    for (let i = 0; i < baubleCount; i++) {
      const u = (i + 0.5) / baubleCount;
      const y = 1.05 + u * 4.35;
      const r = this._getTreeRadiusAtY(y) + 0.11;
      const angle = i * goldenAngle + 0.7;

      const mat = new THREE.MeshStandardMaterial({
        color: baubleColors[i % baubleColors.length],
        roughness: 0.16,
        metalness: 0.62,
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

  /**
   * Ước lượng bán kính bề mặt cây thông tại độ cao y
   */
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
      color: 0xf6efe4,
      roughness: 0.75,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xfffaf0,
      roughness: 0.6,
    });
    const hookMat = new THREE.MeshStandardMaterial({
      color: 0xffd15c,
      metalness: 0.8,
      roughness: 0.25,
    });

    const count = this.images.length;
    const goldenAngle = 2.399963229728653;

    this.images.forEach((imgUrl, index) => {
      // Phân bố ảnh đều khắp 360° và nhiều tầng độ cao để không đè lên nhau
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
        roughness: 0.35,
        metalness: 0.02,
      });

      // BoxGeometry 6 mặt: +x, -x, +y, -y, +z (mặt trước), -z (mặt sau)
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

      // Móc treo vàng nhỏ phía trên Polaroid
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16), hookMat);
      hook.position.set(0, cardH / 2 + 0.035, 0);
      frameGroup.add(hook);

      // Đặt vị trí & xoay mặt khung ảnh hướng ra ngoài cây thông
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
        targetScale: 1,
      });
    });
  }

  /**
   * Đặt các hộp quà nhiều màu dưới gốc cây thông
   */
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

    this.giftGroups = [];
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
      this.giftGroups.push(gift);
    });
  }

  /**
   * Đặt người tuyết 3D đứng cạnh cây thông
   */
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
    this.snowman = {
      group,
      leftArm,
      rightArm,
      bubbleAnchor,
      baseY: 0,
      targetScale: 1,
    };
  }

  /**
   * Hệ thống hạt tuyết 3D rơi liên tục khắp không gian
   */
  _buildFallingSnow() {
    const count = 650;
    const positions = new Float32Array(count * 3);
    this.snowVelocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 1] = Math.random() * 18;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 34;

      this.snowVelocities[i * 3] = (Math.random() - 0.5) * 0.25;
      this.snowVelocities[i * 3 + 1] = 0.55 + Math.random() * 0.95;
      this.snowVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.22,
      map: createSnowflakeTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });

    this.snowPoints = new THREE.Points(geo, mat);
    this.scene.add(this.snowPoints);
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
    this.camera.fov = aspect < 0.85 ? 52 : 44;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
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

    // Chỉ tính là click khi người dùng không kéo xoay camera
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
    const aspect = (this.container.clientWidth || window.innerWidth) /
      (this.container.clientHeight || window.innerHeight);
    const isPortrait = aspect < 0.85;
    this.camera.position.set(isPortrait ? 0.6 : 0.7, isPortrait ? 4.3 : 3.9, isPortrait ? 13.4 : 10.6);
    this.controls.target.set(0.35, 2.75, 0);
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

    // Xoay & lấp lánh ngôi sao đỉnh cây
    if (this.topStar) {
      this.topStar.rotation.y = elapsed * 0.65;
      const pulse = 1 + Math.sin(elapsed * 2.8) * 0.09;
      this.starGlow.scale.set(2.45 * pulse, 2.45 * pulse, 1);
      this.starLight.intensity = 3.0 + Math.sin(elapsed * 2.8) * 0.55;
    }

    // Nhấp nháy dây đèn LED nhiều màu
    for (let i = 0; i < this.ledBulbs.length; i++) {
      const item = this.ledBulbs[i];
      const wave = 0.5 + 0.5 * Math.sin(elapsed * item.speed + item.phase);
      item.material.emissiveIntensity = 0.35 + wave * 1.9;
      const s = 0.85 + wave * 0.35;
      item.mesh.scale.setScalar(s);
    }

    // Đung đưa nhẹ các khung ảnh Polaroid & phóng to nhẹ khi hover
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

    // Chuyển động dễ thương của người tuyết
    if (this.snowman) {
      const isHoverSnowman = this.hoveredObject?.userData?.interactiveType === 'snowman';
      this.snowman.group.position.y = Math.sin(elapsed * 2.1) * 0.035;
      this.snowman.leftArm.rotation.z = Math.sin(elapsed * 2.4) * 0.12;
      this.snowman.rightArm.rotation.z = -Math.sin(elapsed * 2.4) * 0.15;
      const targetScale = isHoverSnowman ? 1.06 : 1.0;
      const s = THREE.MathUtils.lerp(this.snowman.group.scale.x, targetScale, 0.12);
      this.snowman.group.scale.setScalar(s);
    }

    // Tuyết rơi 3D liên tục
    if (this.snowPoints) {
      const posAttr = this.snowPoints.geometry.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < arr.length; i += 3) {
        const idx = i / 3;
        arr[i] += (this.snowVelocities[i] + Math.sin(elapsed * 0.7 + idx) * 0.18) * delta;
        arr[i + 1] -= this.snowVelocities[i + 1] * delta;
        arr[i + 2] += (this.snowVelocities[i + 2] + Math.cos(elapsed * 0.6 + idx) * 0.14) * delta;

        if (arr[i + 1] < -0.2) {
          arr[i + 1] = 17.5 + Math.random() * 2;
          arr[i] = (Math.random() - 0.5) * 34;
          arr[i + 2] = (Math.random() - 0.5) * 34;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Bầu trời sao xoay rất chậm
    if (this.starField) {
      this.starField.rotation.y = elapsed * 0.008;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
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
