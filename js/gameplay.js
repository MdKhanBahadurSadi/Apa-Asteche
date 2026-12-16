import { GAME_STATE, state } from './config.js';
import { createSignTexture, matBDRed, matBDGreen, matGold } from './textures.js';
import { worldGroup, spawnConfettiBurst, spawnPaperShreds } from './environment.js';
import { soundEngine } from './audio.js';
import { popupSystem } from './popupSystem.js';

const THREE = window.THREE;

export const obstacles = [];
export const collectibles = [];

export function createLabelSprite(text, bgHex, textHex) {
  const tex = createSignTexture({
    width: 840,
    height: 172,
    bgTop: bgHex,
    bgBottom: bgHex,
    borderColor: '#ffffff',
    title: text,
    titleColor: textHex,
    titleFont: '800 64px Poppins, sans-serif'
  });
  const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(4.4, 0.9, 1);
  return sprite;
}

export function createPaperAirplaneMesh() {
  const group = new THREE.Group();

  // Origami Paper Airplane Geometry
  const geometry = new THREE.BufferGeometry();

  const positions = new Float32Array([
    // Top Left Wing (Nose, WingTipL, LeftFold)
    2.2, 0.0, 0.0,
    -1.6, 0.45, 2.4,
    -1.5, 0.12, 0.6,

    // Top Right Wing (Nose, RightFold, WingTipR)
    2.2, 0.0, 0.0,
    -1.5, 0.12, -0.6,
    -1.6, 0.45, -2.4,

    // Center Spine Left (Nose, LeftFold, TailSpine)
    2.2, 0.0, 0.0,
    -1.5, 0.12, 0.6,
    -1.8, 0.22, 0.0,

    // Center Spine Right (Nose, TailSpine, RightFold)
    2.2, 0.0, 0.0,
    -1.8, 0.22, 0.0,
    -1.5, 0.12, -0.6,

    // Keel Left (Nose, BottomKeel, LeftFold)
    2.2, 0.0, 0.0,
    -0.6, -0.65, 0.0,
    -1.5, 0.12, 0.6,

    // Keel Right (Nose, RightFold, BottomKeel)
    2.2, 0.0, 0.0,
    -1.5, 0.12, -0.6,
    -0.6, -0.65, 0.0,

    // Rear Closure Left (TailSpine, LeftFold, BottomKeel)
    -1.8, 0.22, 0.0,
    -1.5, 0.12, 0.6,
    -0.6, -0.65, 0.0,

    // Rear Closure Right (TailSpine, BottomKeel, RightFold)
    -1.8, 0.22, 0.0,
    -0.6, -0.65, 0.0,
    -1.5, 0.12, -0.6,
  ]);

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.computeVertexNormals();

  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.35,
    metalness: 0.05,
    side: THREE.DoubleSide
  });

  const planeMesh = new THREE.Mesh(geometry, paperMat);
  group.add(planeMesh);

  // Red/Gold Banner decal texture on top of wings: "তদন্ত কমিটি"
  const bannerTex = createSignTexture({
    width: 640,
    height: 160,
    bgTop: '#dc2626',
    bgBottom: '#991b1b',
    borderColor: '#facc15',
    title: 'তদন্ত কমিটি',
    subtitle: 'INVESTIGATION COMMITTEE',
    titleColor: '#ffffff',
    subtitleColor: '#fef08a',
    titleFont: 'bold 62px "Hind Siliguri", sans-serif',
    subtitleFont: 'bold 28px Poppins, sans-serif'
  });

  // Sprite label floating right above the paper plane
  const labelSpriteMat = new THREE.SpriteMaterial({ map: bannerTex, transparent: true });
  const labelSprite = new THREE.Sprite(labelSpriteMat);
  labelSprite.scale.set(4.6, 1.15, 1);
  labelSprite.position.set(0, 1.35, 0);
  group.add(labelSprite);

  // Small 3D banner plates attached onto left & right wings
  const wingBannerGeo = new THREE.PlaneGeometry(1.6, 0.42);
  const wingBannerMat = new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide });

  const leftWingBanner = new THREE.Mesh(wingBannerGeo, wingBannerMat);
  leftWingBanner.position.set(-0.2, 0.26, 1.1);
  leftWingBanner.rotation.x = -Math.PI / 8;
  leftWingBanner.rotation.y = Math.PI / 12;

  const rightWingBanner = new THREE.Mesh(wingBannerGeo, wingBannerMat);
  rightWingBanner.position.set(-0.2, 0.26, -1.1);
  rightWingBanner.rotation.x = Math.PI / 8;
  rightWingBanner.rotation.y = -Math.PI / 12;

  group.add(leftWingBanner, rightWingBanner);

  // Scale & Orient: The paper plane flies pointing LEFT (-X direction) towards player
  group.rotation.y = Math.PI;

  return group;
}

export function spawnObstacle(xSpawn) {
  const types = ['PAPER_PLANE', 'PAPER_PLANE', 'PASSPORT_CANCELLED', 'DATE_POSTPONED'];
  const type = types[Math.floor(Math.random() * types.length)];
  const group = new THREE.Group();

  let labelText = '';
  let halfW = 1.6;
  let halfH = 1.2;
  let mode = 'paper_plane';
  let baseY = 2.0 + Math.random() * 5.5;

  if (type === 'PAPER_PLANE') {
    labelText = '📄 তদন্ত কমিটি (INVESTIGATION COMMITTEE)';
    mode = 'paper_plane';
    halfW = 1.8;
    halfH = 1.35;

    const paperPlaneMesh = createPaperAirplaneMesh();
    group.add(paperPlaneMesh);
  } else if (type === 'PASSPORT_CANCELLED') {
    labelText = 'PASSPORT CANCELLED';
    mode = 'falling';
    baseY = 11.5;
    halfW = 1.35;
    halfH = 1.15;

    const stampPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.35, 0.55, 20),
      matBDRed
    );
    stampPad.position.y = -0.45;
    const stampHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.58, 1.1, 16),
      new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.45 })
    );
    stampHandle.position.y = 0.35;
    group.add(stampPad, stampHandle);

    const tagSprite = createLabelSprite(labelText, '#dc2626', '#ffffff');
    tagSprite.position.set(0, halfH + 1.15, 0);
    group.add(tagSprite);
  } else {
    labelText = 'DATE POSTPONED';
    mode = 'flutter';
    baseY = 1.5 + Math.random() * 5.8;
    halfW = 1.2;
    halfH = 1.15;

    const calTex = createSignTexture({
      width: 512,
      height: 512,
      bgTop: '#ffffff',
      bgBottom: '#f8fafc',
      borderColor: '#f42a41',
      title: '31 DEC',
      subtitle: 'DELAYED',
      titleColor: '#f42a41',
      subtitleColor: '#0f172a',
      titleFont: '900 110px Poppins, sans-serif',
      subtitleFont: '800 64px Poppins, sans-serif'
    });
    const page = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 2.0, 0.12),
      new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.5 })
    );
    const topBind = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.36, 0.16), matBDRed);
    topBind.position.y = 0.85;
    group.add(page, topBind);

    const tagSprite = createLabelSprite(labelText, '#dc2626', '#ffffff');
    tagSprite.position.set(0, halfH + 1.15, 0);
    group.add(tagSprite);
  }

  group.position.set(xSpawn, baseY, 0);
  worldGroup.add(group);

  obstacles.push({
    group,
    type,
    mode,
    labelText,
    baseY,
    halfW,
    halfH,
    phase: Math.random() * Math.PI * 2,
    hitCooldown: 0
  });
}

export function spawnCollectible(xSpawn) {
  // Removed collectibles (flowers and flags) as requested by user
  return;
  const isFlag = Math.random() < 0.35;
  const group = new THREE.Group();
  const yPos = 1.4 + Math.random() * 6.4;
  group.position.set(xSpawn, yPos, 0);

  if (isFlag) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5 })
    );
    pole.position.y = -0.3;
    const flagCloth = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.9, 0.08),
      matBDGreen
    );
    flagCloth.position.set(0.78, 0.32, 0);
    const redSun = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.1, 16),
      matBDRed
    );
    redSun.rotation.x = Math.PI / 2;
    redSun.position.set(0.72, 0.32, 0);
    group.add(pole, flagCloth, redSun);
  } else {
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 })
    );
    group.add(center);

    const petalGeo = new THREE.SphereGeometry(0.28, 10, 10);
    for (let p = 0; p < 6; p++) {
      const ang = (p / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, matGold);
      petal.position.set(Math.cos(ang) * 0.45, Math.sin(ang) * 0.45, 0);
      petal.scale.set(1.1, 0.8, 0.45);
      group.add(petal);
    }
  }

  worldGroup.add(group);
  collectibles.push({
    group,
    points: isFlag ? 50 : 10,
    isFlag,
    baseY: yPos,
    phase: Math.random() * Math.PI * 2,
    collected: false
  });
}

export function clearDynamicEntities() {
  obstacles.forEach(o => worldGroup.remove(o.group));
  obstacles.length = 0;

  collectibles.forEach(c => worldGroup.remove(c.group));
  collectibles.length = 0;
}

export function populateFlightCourse() {
  clearDynamicEntities();
  // Spawn paper planes only along mid-flight course (up to x = 680), leaving Gopalganj (x = 700 to 820+) completely clear!
  for (let x = 30; x <= 680; x += 18) {
    spawnObstacle(x + (Math.random() - 0.5) * 3.0);
  }
}

// AABB Collision
export function checkAABBCollision(boxA, boxB) {
  return (
    boxA.minX <= boxB.maxX &&
    boxA.maxX >= boxB.minX &&
    boxA.minY <= boxB.maxY &&
    boxA.maxY >= boxB.minY &&
    boxA.minZ <= boxB.maxZ &&
    boxA.maxZ >= boxB.minZ
  );
}

export function getPlaneAABB(playerPlane) {
  const p = playerPlane.group.position;
  return {
    minX: p.x - 2.6,
    maxX: p.x + 2.7,
    minY: p.y - 0.95,
    maxY: p.y + 2.25,
    minZ: p.z - 1.3,
    maxZ: p.z + 1.3
  };
}

let popupTimeout = null;
export function showDateChangedPopup(obstacleLabel, mamlaCount = 1) {
  const collisionPopupEl = document.getElementById('collision-popup');
  const collisionObsNameEl = document.getElementById('collision-obstacle-name');
  const popupMamlaValEl = document.getElementById('popup-mamla-count-val');
  if (!collisionPopupEl || !collisionObsNameEl) return;

  collisionObsNameEl.textContent = obstacleLabel;
  if (popupMamlaValEl) popupMamlaValEl.textContent = mamlaCount.toString();

  collisionPopupEl.classList.remove('hidden');
  collisionPopupEl.classList.remove('date-changed-popup');
  void collisionPopupEl.offsetWidth;
  collisionPopupEl.classList.add('date-changed-popup');

  if (popupTimeout) clearTimeout(popupTimeout);
  popupTimeout = setTimeout(() => {
    collisionPopupEl.classList.add('hidden');
  }, 2000);
}

export function updateHUD() {
  const hudScoreEl = document.getElementById('hud-score');
  const hudLivesEl = document.getElementById('hud-lives');
  const hudMamlaCountEl = document.getElementById('hud-mamla-count');
  const routeProgressFillEl = document.getElementById('route-progress-fill');
  const hudProgressPctEl = document.getElementById('hud-progress-pct');
  const hudFlightDateEl = document.getElementById('hud-flight-date');

  if (hudScoreEl) hudScoreEl.textContent = state.score.toString();
  if (hudMamlaCountEl) hudMamlaCountEl.textContent = (state.mamlaCount || 0).toString();

  if (hudLivesEl) {
    let hearts = '';
    for (let i = 0; i < 3; i++) {
      hearts += i < state.lives ? '❤️' : '🖤';
    }
    hudLivesEl.textContent = hearts;
  }

  const pct = Math.min(100, Math.max(0, Math.round(state.flightProgress * 100)));
  if (routeProgressFillEl) routeProgressFillEl.style.width = `${pct}%`;
  if (hudProgressPctEl) hudProgressPctEl.textContent = `${pct}%`;

  if (hudFlightDateEl) {
    if (pct >= 65) {
      hudFlightDateEl.innerHTML = `৩১ ডিসেম্বর • <span id="hud-progress-pct">${pct}%</span>`;
    } else {
      hudFlightDateEl.innerHTML = `১৬ ডিসেম্বর • <span id="hud-progress-pct">${pct}%</span>`;
    }
  }
}

export function triggerObstacleCollision(obs, playerPlane) {
  obs.hitCooldown = 1.6;
  state.mamlaCount = (state.mamlaCount || 0) + 1;
  updateHUD();
  soundEngine.playHitSound();

  if (obs.mode === 'paper_plane') {
    spawnPaperShreds(obs.group.position.x, obs.group.position.y);
    obs.group.visible = false;
  }

  const gameContainerEl = document.body;
  gameContainerEl.classList.remove('shake-active');
  void gameContainerEl.offsetWidth;
  gameContainerEl.classList.add('shake-active');

  showDateChangedPopup(obs.labelText, state.mamlaCount);

  state.velocityY = obs.mode === 'rising' ? 4.5 : -3.5;
}

export function startScene1Delhi(playerPlane) {
  soundEngine.playTrack('audio1');
  state.scene = GAME_STATE.SCENE1_DELHI;
  state.score = 0;
  state.lives = 3;
  state.mamlaCount = 0;
  state.flightProgress = 0;
  state.targetY = 3.5;
  state.velocityY = 0;
  state.uTurnElapsed = 0;
  state.audio5Triggered = false;
  state.audio5StartElapsed = 0;
  state.uTurnStarted = false;
  state.confettiSpawned = false;

  clearDynamicEntities();
  popupSystem.stopSequence();
  popupSystem.hasFinishedSequence = false;

  if (playerPlane) {
    playerPlane.group.rotation.set(0, 0, 0);
    playerPlane.group.position.set(-6.5, -2.06, 0);
    playerPlane.wheels.visible = true;
  }

  document.getElementById('scene1-overlay')?.classList.remove('hidden');
  document.getElementById('scene3-overlay')?.classList.add('hidden');
  document.getElementById('route-progress-container')?.classList.add('hidden');
  document.getElementById('btn-mobile-boost')?.classList.add('hidden');
  document.getElementById('voice-message-bubble')?.classList.add('hidden');

  updateHUD();
}

export const startFlightGame = startScene1Delhi;

export function startScene2Flight(playerPlane) {
  soundEngine.ensureAudioContext();
  soundEngine.playTakeoffSound();
  soundEngine.playTrack('audio2');

  state.scene = GAME_STATE.SCENE2_FLYING;
  state.flightProgress = 0;
  state.targetY = 3.8;
  state.velocityY = 0;
  state.audio2EndedTimer = 0;
  state.uTurnStarted = false;
  state.confettiSpawned = false;

  clearDynamicEntities();
  popupSystem.stopSequence();

  if (playerPlane) {
    playerPlane.wheels.visible = false;
    playerPlane.group.position.set(-4, 3.8, 0);
    playerPlane.group.rotation.set(0, 0, 0.12);
  }

  populateFlightCourse();

  document.getElementById('scene1-overlay')?.classList.add('hidden');
  document.getElementById('scene3-overlay')?.classList.add('hidden');
  document.getElementById('route-progress-container')?.classList.remove('hidden');
  document.getElementById('btn-mobile-boost')?.classList.remove('hidden');
  document.getElementById('voice-message-bubble')?.classList.add('hidden');

  updateHUD();
}

export function enterScene3GopalganjUTurn(playerPlane) {
  if (state.scene === GAME_STATE.SCENE3_GOPALGANJ_UTURN) return;
  clearDynamicEntities(); // Clear all paper plane obstacles so Gopalganj is 100% free of investigation committees!
  soundEngine.playTrack('audio3');
  state.scene = GAME_STATE.SCENE3_GOPALGANJ_UTURN;
  state.uTurnElapsed = 0;
  state.audio4Triggered = false;
  state.audio4StartElapsed = 0;
  state.audio5Triggered = false;
  state.audio5StartElapsed = 0;
  state.uTurnManeuverStarted = false;
  state.uTurnManeuverStartElapsed = 0;
  state.uTurnStarted = true;
  state.flightProgress = 1.0;

  document.getElementById('btn-mobile-boost')?.classList.add('hidden');
  updateHUD();

  if (!state.confettiSpawned) {
    state.confettiSpawned = true;
    if (playerPlane) {
      spawnConfettiBurst(playerPlane.group.position.x + 2, 6.5);
    }
    soundEngine.playUTurnSound();
  }

  // Trigger funny popup sequence
  popupSystem.startSequence();
}

export const triggerGopalganjEnding = enterScene3GopalganjUTurn;
export const triggerGameOver = enterScene3GopalganjUTurn;
