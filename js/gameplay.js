import { GAME_STATE, state } from './config.js';
import { createSignTexture, matBDRed, matBDGreen, matGold } from './textures.js';
import { worldGroup, spawnConfettiBurst } from './environment.js';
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

export function spawnObstacle(xSpawn) {
  // Temporarily disabled obstacles as requested by user
  return;
  const types = ['PASSPORT_CANCELLED', 'BGB_CHECKPOST', 'VOICE_MESSAGE', 'DATE_POSTPONED'];
  const type = types[Math.floor(Math.random() * types.length)];
  const group = new THREE.Group();

  let labelText = '';
  let halfW = 1.2;
  let halfH = 1.2;
  let mode = 'static';
  let baseY = 3.5;

  if (type === 'PASSPORT_CANCELLED') {
    labelText = 'PASSPORT CANCELLED';
    mode = 'falling';
    baseY = 12.5;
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
  } else if (type === 'BGB_CHECKPOST') {
    labelText = 'BGB CHECKPOST';
    mode = 'rising';
    baseY = -2.2;
    halfW = 1.1;
    halfH = 1.65;

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.32, 3.2, 12),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    post.position.y = 0;
    const boom = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.32, 0.28),
      matBDRed
    );
    boom.position.set(0.6, 0.9, 0);
    boom.rotation.z = -0.25;
    group.add(post, boom);
  } else if (type === 'VOICE_MESSAGE') {
    labelText = 'VOICE MESSAGE';
    mode = 'pushing';
    baseY = 1.2 + Math.random() * 6.2;
    halfW = 1.25;
    halfH = 1.25;

    const speakerBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.5, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(1.05, 1.1, 18, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        roughness: 0.3
      })
    );
    cone.rotation.z = Math.PI / 2;
    cone.position.x = -0.85;
    const waveRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.08, 10, 24, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    waveRing.rotation.z = Math.PI / 2;
    waveRing.position.x = -1.65;
    group.add(speakerBox, cone, waveRing);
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
  }

  const tagSprite = createLabelSprite(labelText, '#dc2626', '#ffffff');
  tagSprite.position.set(0, halfH + 1.15, 0);
  group.add(tagSprite);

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
  for (let x = 14; x <= 192; x += 13.5) {
    spawnObstacle(x + (Math.random() - 0.5) * 2.5);
    spawnCollectible(x + 6.5 + (Math.random() - 0.5) * 2.0);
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
export function showDateChangedPopup(obstacleLabel) {
  const collisionPopupEl = document.getElementById('collision-popup');
  const collisionObsNameEl = document.getElementById('collision-obstacle-name');
  if (!collisionPopupEl || !collisionObsNameEl) return;

  collisionObsNameEl.textContent = obstacleLabel;
  collisionPopupEl.classList.remove('hidden');
  collisionPopupEl.classList.remove('date-changed-popup');
  void collisionPopupEl.offsetWidth;
  collisionPopupEl.classList.add('date-changed-popup');

  if (popupTimeout) clearTimeout(popupTimeout);
  popupTimeout = setTimeout(() => {
    collisionPopupEl.classList.add('hidden');
  }, 1850);
}

export function updateHUD() {
  const hudScoreEl = document.getElementById('hud-score');
  const hudLivesEl = document.getElementById('hud-lives');
  const routeProgressFillEl = document.getElementById('route-progress-fill');
  const hudProgressPctEl = document.getElementById('hud-progress-pct');
  const hudFlightDateEl = document.getElementById('hud-flight-date');

  if (hudScoreEl) hudScoreEl.textContent = state.score.toString();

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
  state.lives = Math.max(0, state.lives - 1);
  updateHUD();
  soundEngine.playHitSound();

  const gameContainerEl = document.body;
  gameContainerEl.classList.remove('shake-active');
  void gameContainerEl.offsetWidth;
  gameContainerEl.classList.add('shake-active');

  showDateChangedPopup(obs.labelText);

  state.velocityY = obs.mode === 'rising' ? 4.5 : -3.5;

  if (state.lives <= 0 && state.scene === GAME_STATE.SCENE2_FLYING) {
    enterScene3GopalganjUTurn(playerPlane);
  }
}

export function startScene1Delhi(playerPlane) {
  soundEngine.playTrack('audio1');
  state.scene = GAME_STATE.SCENE1_DELHI;
  state.score = 0;
  state.lives = 3;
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
