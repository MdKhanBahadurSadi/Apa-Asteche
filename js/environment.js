import { DHAKA_AIRPORT_X, daySkyColor, sunsetSkyColor, nightSkyColor } from './config.js';
import { createSignTexture, matBDGreen } from './textures.js';
import { createOfficialCharacter, createKormiCharacter } from './characters.js';

const THREE = window.THREE;

const canvasEl = document.getElementById('game-canvas');

export const renderer = new THREE.WebGLRenderer({
  canvas: canvasEl,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

export const scene = new THREE.Scene();
scene.background = daySkyColor.clone();
scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0042);

export const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.5,
  450
);
camera.position.set(0, 5.5, 25);
camera.lookAt(2, 4.2, 0);

export const ambientLight = new THREE.AmbientLight(0xffffff, 0.62);
scene.add(ambientLight);

export const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x15803d, 0.55);
scene.add(hemiLight);

export const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
dirLight.position.set(18, 32, 22);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 1024;
dirLight.shadow.mapSize.height = 1024;
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 110;
const dShadow = 28;
dirLight.shadow.camera.left = -dShadow;
dirLight.shadow.camera.right = dShadow;
dirLight.shadow.camera.top = dShadow;
dirLight.shadow.camera.bottom = -dShadow;
scene.add(dirLight);

export const celestialGeo = new THREE.SphereGeometry(4.2, 24, 24);
export const celestialMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
export const celestialDisc = new THREE.Mesh(celestialGeo, celestialMat);
celestialDisc.position.set(36, 26, -65);
scene.add(celestialDisc);

export const worldGroup = new THREE.Group();
scene.add(worldGroup);

// Ground & Runway
const groundGeo = new THREE.PlaneGeometry(600, 120);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x228b22, roughness: 0.85 });
const groundMesh = new THREE.Mesh(groundGeo, groundMat);
groundMesh.rotation.x = -Math.PI / 2;
groundMesh.position.set(140, -3.5, -12);
groundMesh.receiveShadow = true;
worldGroup.add(groundMesh);

const runwayGeo = new THREE.PlaneGeometry(290, 9.5);
const runwayMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
const runwayMesh = new THREE.Mesh(runwayGeo, runwayMat);
runwayMesh.rotation.x = -Math.PI / 2;
runwayMesh.position.set(110, -3.43, 0);
runwayMesh.receiveShadow = true;
worldGroup.add(runwayMesh);

for (let rx = -22; rx <= 245; rx += 8) {
  const dash = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.05, 0.35),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  dash.position.set(rx, -3.4, 0);
  worldGroup.add(dash);
}

export function buildAirportTerminal(xPos, signTextTop, signTextSub, accentMat, borderHex) {
  const termGroup = new THREE.Group();
  termGroup.position.set(xPos, -3.4, -10.5);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(16, 7.5, 6.5),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
  );
  body.position.y = 3.75;
  body.castShadow = true;
  body.receiveShadow = true;
  termGroup.add(body);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(17.2, 1.1, 7.8),
    accentMat
  );
  roof.position.y = 7.9;
  roof.castShadow = true;
  termGroup.add(roof);

  const winMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.15,
    metalness: 0.6
  });
  for (let wx = -5.5; wx <= 5.5; wx += 2.75) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.4, 0.25), winMat);
    win.position.set(wx, 2.6, 3.28);
    termGroup.add(win);
  }

  const signTex = createSignTexture({
    width: 640,
    height: 170,
    bgTop: '#0f172a',
    bgBottom: '#1e293b',
    borderColor: borderHex,
    title: signTextTop,
    subtitle: signTextSub,
    titleColor: '#ffffff',
    subtitleColor: '#fde047',
    stripeColor: borderHex
  });
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 3.1, 0.45),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
  );
  signBoard.position.set(0, 6.2, 3.55);
  termGroup.add(signBoard);

  const towerStem = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.5, 11, 12),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55 })
  );
  towerStem.position.set(9.8, 5.5, -1);
  towerStem.castShadow = true;
  termGroup.add(towerStem);

  const towerCab = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 1.8, 2.6, 14),
    winMat
  );
  towerCab.position.set(9.8, 11.8, -1);
  termGroup.add(towerCab);

  const towerCap = new THREE.Mesh(
    new THREE.ConeGeometry(2.6, 1.5, 14),
    accentMat
  );
  towerCap.position.set(9.8, 13.8, -1);
  termGroup.add(towerCap);

  worldGroup.add(termGroup);
  return termGroup;
}

// SCENE 1 AIRPORT: "DELHI - APA'S HOUSE"
buildAirportTerminal(
  -5,
  "DELHI - APA'S HOUSE",
  "দিল্লি এয়ারপোর্ট • ফ্লাইট রেডি",
  matBDGreen,
  '#fbbf24'
);

// SCENE 3 AIRPORT: "DHAKA - WELCOME APA"
buildAirportTerminal(
  DHAKA_AIRPORT_X,
  "DHAKA - WELCOME APA",
  "ঢাকা বিমানবন্দর • অপেক্ষায় কর্মীবাহিনী",
  matBDGreen,
  '#4ade80'
);

// Scene 1 Crowd: 3 cartoon Indian officials waving near Delhi runway
export const delhiOfficials = [];
const officialCoatColors = [0x1e3a8a, 0x0f766e, 0x4338ca];
for (let i = 0; i < 3; i++) {
  const off = createOfficialCharacter(officialCoatColors[i]);
  off.group.position.set(2.2 + i * 2.1, -3.4, 4.2 + (i % 2) * 0.9);
  worldGroup.add(off.group);
  delhiOfficials.push({ group: off.group, arm: off.arm, phase: i * 1.4 });
}

// Scene 3 Crowd: 32 cartoon supporters (KORMI) at Dhaka Airport
export const dhakaSupporters = [];
const kormiShirtColors = [0x006a4e, 0xf42a41, 0x16a34a, 0xe11d48, 0x059669, 0xf59e0b];

const bannerTex1 = createSignTexture({
  width: 512,
  height: 130,
  bgTop: '#006a4e',
  bgBottom: '#064e3b',
  borderColor: '#fde047',
  title: 'APA ASCHE',
  subtitle: 'আপা আসছে! স্বাগতম!',
  titleColor: '#ffffff',
  subtitleColor: '#fde047'
});
const bannerMesh1 = new THREE.Mesh(
  new THREE.PlaneGeometry(7.5, 1.9),
  new THREE.MeshBasicMaterial({ map: bannerTex1, side: THREE.DoubleSide })
);
bannerMesh1.position.set(DHAKA_AIRPORT_X - 8, 1.4, 5.2);
worldGroup.add(bannerMesh1);

const bannerTex2 = createSignTexture({
  width: 512,
  height: 130,
  bgTop: '#9f1239',
  bgBottom: '#881337',
  borderColor: '#4ade80',
  title: 'WELCOME APA',
  subtitle: 'ঢাকায় আপনাকে স্বাগতম',
  titleColor: '#ffffff',
  subtitleColor: '#86efac'
});
const bannerMesh2 = new THREE.Mesh(
  new THREE.PlaneGeometry(7.5, 1.9),
  new THREE.MeshBasicMaterial({ map: bannerTex2, side: THREE.DoubleSide })
);
bannerMesh2.position.set(DHAKA_AIRPORT_X + 4, 1.4, 5.5);
worldGroup.add(bannerMesh2);

for (let k = 0; k < 32; k++) {
  const shirtColor = kormiShirtColors[k % kormiShirtColors.length];
  const kor = createKormiCharacter(shirtColor);
  const spreadX = (Math.random() - 0.5) * 26;
  const spreadZ = 2.6 + Math.random() * 5.8;
  kor.group.position.set(DHAKA_AIRPORT_X - 2 + spreadX, -3.4, spreadZ);
  const sc = 0.72 + Math.random() * 0.25;
  kor.group.scale.setScalar(sc);

  worldGroup.add(kor.group);
  dhakaSupporters.push({
    group: kor.group,
    flower: kor.flower,
    baseY: -3.4,
    phase: Math.random() * Math.PI * 2
  });
}

// Clouds, birds, smoke, confetti
export const clouds = [];
export const birds = [];
export const smokeParticles = [];
export const confettiParticles = [];

const cloudMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.9,
  transparent: true,
  opacity: 0.92
});

for (let c = 0; c < 26; c++) {
  const cloud = new THREE.Group();
  const puffs = 3 + (c % 3);
  for (let p = 0; p < puffs; p++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(1.5 + (p % 2) * 0.6, 12, 12),
      cloudMat
    );
    puff.position.set((p - 1) * 1.45, (p % 2) * 0.35, (p % 2 === 0 ? 0.2 : -0.2));
    puff.scale.set(1.2, 0.78, 0.9);
    cloud.add(puff);
  }
  cloud.position.set(
    -35 + c * 11.5,
    4.5 + (c % 5) * 3.1,
    -12 - (c % 4) * 6.5
  );
  const sc = 0.85 + (c % 4) * 0.25;
  cloud.scale.setScalar(sc);
  worldGroup.add(cloud);
  clouds.push({
    group: cloud,
    baseY: cloud.position.y,
    driftSpeed: 0.8 + (c % 3) * 0.45,
    phase: c * 0.9
  });
}

const birdWingMat = new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.DoubleSide });
for (let b = 0; b < 10; b++) {
  const birdGroup = new THREE.Group();
  const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.16), birdWingMat);
  wingL.position.set(-0.26, 0, 0);
  const wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.16), birdWingMat);
  wingR.position.set(0.26, 0, 0);
  birdGroup.add(wingL, wingR);
  birdGroup.position.set(
    -15 + b * 24,
    7.5 + (b % 4) * 2.4,
    -4 - (b % 3) * 3.5
  );
  worldGroup.add(birdGroup);
  birds.push({
    group: birdGroup,
    wingL,
    wingR,
    speed: 2.2 + (b % 3) * 0.7,
    phase: b * 1.1
  });
}

const smokeGeo = new THREE.SphereGeometry(0.28, 8, 8);
export function spawnEngineSmoke(planePosition) {
  const mat = new THREE.MeshBasicMaterial({
    color: 0xf1f5f9,
    transparent: true,
    opacity: 0.65
  });
  const puff = new THREE.Mesh(smokeGeo, mat);
  puff.position.set(
    planePosition.x - 3.6 + (Math.random() - 0.5) * 0.3,
    planePosition.y + (Math.random() - 0.5) * 0.3,
    planePosition.z + (Math.random() - 0.5) * 0.4
  );
  puff.scale.setScalar(0.55 + Math.random() * 0.45);
  worldGroup.add(puff);
  smokeParticles.push({
    mesh: puff,
    vx: -2.5 - Math.random() * 1.5,
    vy: 0.6 + Math.random() * 0.9,
    vz: (Math.random() - 0.5) * 0.8,
    life: 1.0
  });
}

const confettiColors = [0x006a4e, 0xf42a41, 0xfbbf24, 0x38bdf8, 0xa855f7, 0x4ade80];
const confettiGeo = new THREE.PlaneGeometry(0.32, 0.18);
export function spawnConfettiBurst(centerX, centerY) {
  for (let i = 0; i < 85; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: confettiColors[i % confettiColors.length],
      side: THREE.DoubleSide
    });
    const piece = new THREE.Mesh(confettiGeo, mat);
    piece.position.set(
      centerX + (Math.random() - 0.5) * 14,
      centerY + 4 + Math.random() * 8,
      (Math.random() - 0.5) * 8
    );
    worldGroup.add(piece);
    confettiParticles.push({
      mesh: piece,
      vx: (Math.random() - 0.5) * 4.5,
      vy: -1.8 - Math.random() * 2.5,
      vz: (Math.random() - 0.5) * 3.5,
      rx: (Math.random() - 0.5) * 8,
      ry: (Math.random() - 0.5) * 8,
      life: 4.5 + Math.random() * 2.0
    });
  }
}

export function updateDayNightCycle(progress, hudElements = {}) {
  const { hudSkyIconEl, hudSkyLabelEl } = hudElements;
  const skyCol = new THREE.Color();

  if (progress < 0.45) {
    skyCol.copy(daySkyColor);
    if (hudSkyIconEl) hudSkyIconEl.textContent = '☀️';
    if (hudSkyLabelEl) hudSkyLabelEl.textContent = 'Daylight';
    dirLight.intensity = 1.35;
    ambientLight.intensity = 0.62;
    celestialDisc.material.color.setHex(0xfef08a);
  } else if (progress < 0.78) {
    const t = (progress - 0.45) / 0.33;
    skyCol.lerpColors(daySkyColor, sunsetSkyColor, t);
    if (hudSkyIconEl) hudSkyIconEl.textContent = '🌅';
    if (hudSkyLabelEl) hudSkyLabelEl.textContent = 'Golden Dusk';
    dirLight.intensity = THREE.MathUtils.lerp(1.35, 0.95, t);
    ambientLight.intensity = THREE.MathUtils.lerp(0.62, 0.48, t);
    celestialDisc.material.color.setHex(0xfb923c);
  } else {
    const t = Math.min(1, (progress - 0.78) / 0.22);
    skyCol.lerpColors(sunsetSkyColor, nightSkyColor, t);
    if (hudSkyIconEl) hudSkyIconEl.textContent = '🌙';
    if (hudSkyLabelEl) hudSkyLabelEl.textContent = 'Night Flight';
    dirLight.intensity = THREE.MathUtils.lerp(0.95, 0.58, t);
    ambientLight.intensity = THREE.MathUtils.lerp(0.48, 0.38, t);
    celestialDisc.material.color.setHex(0xf8fafc);
  }

  scene.background = skyCol;
  if (scene.fog) {
    scene.fog.color.copy(skyCol);
  }
}
