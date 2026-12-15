import { GAME_STATE, state, keys, GOPALGANJ_AIRPORT_X } from './config.js';
import { soundEngine } from './audio.js';
import {
  renderer,
  scene,
  camera,
  worldGroup,
  clouds,
  birds,
  smokeParticles,
  confettiParticles,
  delhiOfficials,
  gopalganjSupporters,
  updateDayNightCycle,
  spawnEngineSmoke
} from './environment.js';
import { createHeroAirplane } from './airplane.js';
import {
  obstacles,
  collectibles,
  checkAABBCollision,
  getPlaneAABB,
  triggerObstacleCollision,
  updateHUD,
  startScene1Delhi,
  enterScene3GopalganjUTurn
} from './gameplay.js';
import { initControls } from './controls.js';
import { popupSystem } from './popupSystem.js';

const THREE = window.THREE;

// Instantiate the hero Boeing-style plane with seated APA character
const playerPlane = createHeroAirplane();
worldGroup.add(playerPlane.group);

// 60FPS Render Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  state.clockTime += dt;
  const t = state.clockTime;

  // Spin airplane propeller
  const propSpeed = state.boostActive ? 36 : 22;
  playerPlane.propeller.rotation.x += propSpeed * dt;

  // Animate APA character
  playerPlane.apa.waveArm.rotation.z = Math.sin(t * 7.5) * 0.38 - 0.1;
  playerPlane.apa.sareeFlow.rotation.z = 0.22 + Math.sin(t * 11) * 0.14;
  playerPlane.apa.sareeFlow.rotation.y = Math.cos(t * 9) * 0.12;
  playerPlane.apa.head.rotation.z = Math.sin(t * 3.2) * 0.04;

  // Animate Delhi officials waving in Scene 1
  delhiOfficials.forEach((off) => {
    off.arm.rotation.z = -2.2 + Math.sin(t * 6.5 + off.phase) * 0.42;
    off.group.position.y = -3.4 + Math.abs(Math.sin(t * 3.5 + off.phase)) * 0.08;
  });

  // Animate Gopalganj supporters cheering in Scene 3
  gopalganjSupporters.forEach((sup) => {
    const bounce = Math.sin(t * sup.jumpRate + sup.phase);
    const hop = Math.pow(Math.max(0, bounce), 1.35);
    const flail = Math.sin(t * sup.jumpRate * 2.35 + sup.phase * 1.7);
    sup.group.position.x = sup.baseX + Math.sin(t * sup.jumpRate + sup.phase) * sup.sideHop;
    sup.group.position.y = sup.baseY + hop * sup.jumpHeight;
    sup.group.rotation.z = flail * sup.wobble * (0.35 + hop);
    sup.group.rotation.x = Math.cos(t * sup.jumpRate * 1.6 + sup.phase) * sup.wobble * 0.28;
    sup.legL.rotation.x = Math.sin(t * sup.jumpRate * 2 + sup.phase) * 0.48;
    sup.legR.rotation.x = Math.sin(t * sup.jumpRate * 2 + sup.phase + Math.PI * 0.8) * 0.48;
    sup.legL.rotation.z = Math.max(0, flail) * 0.2;
    sup.legR.rotation.z = Math.min(0, flail) * 0.2;
    sup.head.rotation.z = Math.sin(t * sup.jumpRate * 2.1 + sup.phase) * 0.09;
    sup.rightArm.rotation.z = sup.rightArmBase + Math.sin(t * (5.8 + sup.jumpRate * 0.2) + sup.phase) * 0.44;
    sup.leftArm.rotation.z = sup.leftArmBase + (sup.action === 'cheer' ? flail * 0.32 : 0);

    if (sup.flower) sup.flower.rotation.z = Math.sin(t * 7 + sup.phase) * 0.22;
    if (sup.sign) sup.sign.rotation.z = Math.sin(t * 3 + sup.phase) * 0.025;
  });

  // Animate clouds & birds
  clouds.forEach((c) => {
    c.group.position.y = c.baseY + Math.sin(t * 0.9 + c.phase) * 0.25;
  });
  birds.forEach((b) => {
    b.group.position.x += b.speed * dt;
    const flap = Math.sin(t * 12 + b.phase) * 0.55;
    b.wingL.rotation.z = flap;
    b.wingR.rotation.z = -flap;
  });

  // Update engine smoke particles
  for (let i = smokeParticles.length - 1; i >= 0; i--) {
    const sp = smokeParticles[i];
    sp.life -= dt * 1.35;
    if (sp.life <= 0) {
      worldGroup.remove(sp.mesh);
      sp.mesh.material.dispose();
      smokeParticles.splice(i, 1);
      continue;
    }
    sp.mesh.position.x += sp.vx * dt;
    sp.mesh.position.y += sp.vy * dt;
    sp.mesh.position.z += sp.vz * dt;
    sp.mesh.scale.multiplyScalar(1 + dt * 1.4);
    sp.mesh.material.opacity = sp.life * 0.55;
  }

  // Update confetti particles
  for (let i = confettiParticles.length - 1; i >= 0; i--) {
    const cp = confettiParticles[i];
    cp.life -= dt;
    if (cp.life <= 0) {
      worldGroup.remove(cp.mesh);
      cp.mesh.material.dispose();
      confettiParticles.splice(i, 1);
      continue;
    }
    cp.mesh.position.x += cp.vx * dt;
    cp.mesh.position.y += cp.vy * dt;
    cp.mesh.position.z += cp.vz * dt;
    cp.mesh.rotation.x += cp.rx * dt;
    cp.mesh.rotation.y += cp.ry * dt;
  }

  const hudSkyIconEl = document.getElementById('hud-sky-icon');
  const hudSkyLabelEl = document.getElementById('hud-sky-label');
  const hudElements = { hudSkyIconEl, hudSkyLabelEl };

  // -----------------------------------------------------------------------
  // SCENE-SPECIFIC LOGIC
  // -----------------------------------------------------------------------
  if (state.scene === GAME_STATE.SCENE1_DELHI) {
    updateDayNightCycle(0, hudElements);

    playerPlane.group.position.y = -2.06 + Math.sin(t * 2.5) * 0.03;
    playerPlane.group.rotation.z = Math.sin(t * 2.0) * 0.012;

    const desiredCamX = playerPlane.group.position.x + 3.2;
    const desiredCamY = 2.6;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredCamX, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredCamY, 0.08);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 22.5, 0.08);
    camera.lookAt(camera.position.x + 1.2, 1.5, -1.5);
  } else if (state.scene === GAME_STATE.SCENE2_FLYING) {
    state.boostActive = keys.boost;

    const moveSpeedY = state.boostActive ? 11.5 : 8.5;
    if (keys.up) {
      state.targetY += moveSpeedY * dt;
    }
    if (keys.down) {
      state.targetY -= moveSpeedY * dt;
    }
    state.targetY = THREE.MathUtils.clamp(state.targetY, -1.2, 10.2);

    const prevY = playerPlane.group.position.y;
    const nextY = THREE.MathUtils.lerp(prevY, state.targetY, 1 - Math.exp(-9.5 * dt));
    state.velocityY = (nextY - prevY) / Math.max(dt, 0.001);

    const startX = -4;
    const endX = GOPALGANJ_AIRPORT_X - 22;
    const forwardSpeed = state.boostActive ? 21.5 : 14.2;
    const bobOffset = Math.sin(t * 5.2) * 0.14;

    playerPlane.group.position.x += forwardSpeed * dt;
    playerPlane.group.position.y = nextY + bobOffset;

    const targetPitch = THREE.MathUtils.clamp(state.velocityY * 0.055, -0.36, 0.42);
    playerPlane.group.rotation.z = THREE.MathUtils.lerp(
      playerPlane.group.rotation.z,
      targetPitch,
      1 - Math.exp(-10 * dt)
    );
    playerPlane.group.rotation.y = 0;

    state.smokeTimer -= dt;
    const smokeInterval = state.boostActive ? 0.04 : 0.09;
    if (state.smokeTimer <= 0) {
      state.smokeTimer = smokeInterval;
      spawnEngineSmoke(playerPlane.group.position);
    }

    state.flightProgress = THREE.MathUtils.clamp(
      (playerPlane.group.position.x - startX) / (endX - startX),
      0,
      1
    );
    updateDayNightCycle(state.flightProgress, hudElements);
    updateHUD();

    const planeBox = getPlaneAABB(playerPlane);
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      if (obs.hitCooldown > 0) {
        obs.hitCooldown -= dt;
      }

      if (obs.mode === 'paper_plane') {
        // Paper plane flying right-to-left towards oncoming player
        obs.group.position.x -= 6.8 * dt;
        obs.group.position.y = obs.baseY + Math.sin(t * 3.8 + obs.phase) * 1.5;
        obs.group.rotation.z = Math.sin(t * 4.2 + obs.phase) * 0.15;
        obs.group.rotation.x = Math.cos(t * 3.0 + obs.phase) * 0.18;

        // Loop / respawn ahead if plane passes far behind player, but NEVER at or near Gopalganj (x >= 680)!
        if (obs.group.position.x < playerPlane.group.position.x - 18) {
          const nextSpawnX = playerPlane.group.position.x + 35 + Math.random() * 22;
          if (nextSpawnX < 680) {
            obs.group.position.x = nextSpawnX;
            obs.group.position.y = 1.8 + Math.random() * 5.8;
            obs.baseY = obs.group.position.y;
            obs.group.visible = true;
          } else {
            obs.group.visible = false; // Hide investigation paper planes near Gopalganj!
          }
        }
      } else if (obs.mode === 'falling') {
        obs.group.position.y -= 3.6 * dt;
        obs.group.rotation.z = Math.sin(t * 3 + obs.phase) * 0.25;
        if (obs.group.position.y < -1.8) {
          obs.group.position.y = 11.5;
        }
      } else if (obs.mode === 'rising') {
        obs.group.position.y = obs.baseY + (Math.sin(t * 2.6 + obs.phase) * 0.5 + 0.5) * 3.8;
      } else if (obs.mode === 'pushing') {
        obs.group.position.x -= 2.4 * dt;
        obs.group.position.y = obs.baseY + Math.sin(t * 3.2 + obs.phase) * 0.9;
        const pulse = 1 + Math.sin(t * 14 + obs.phase) * 0.1;
        obs.group.scale.setScalar(pulse);
      } else if (obs.mode === 'flutter') {
        obs.group.position.y = obs.baseY + Math.sin(t * 3.8 + obs.phase) * 1.1;
        obs.group.rotation.y = Math.sin(t * 4.5 + obs.phase) * 0.45;
        obs.group.rotation.z = Math.cos(t * 3.2 + obs.phase) * 0.2;
      }

      if (obs.hitCooldown <= 0 && obs.group.visible) {
        const ox = obs.group.position.x;
        const oy = obs.group.position.y;
        const obsBox = {
          minX: ox - obs.halfW,
          maxX: ox + obs.halfW,
          minY: oy - obs.halfH,
          maxY: oy + obs.halfH,
          minZ: -1.3,
          maxZ: 1.3
        };

        if (checkAABBCollision(planeBox, obsBox)) {
          triggerObstacleCollision(obs, playerPlane);
          break;
        }
      }
    }

    for (let i = 0; i < collectibles.length; i++) {
      const col = collectibles[i];
      if (col.collected) continue;

      col.group.position.y = col.baseY + Math.sin(t * 4 + col.phase) * 0.45;
      col.group.rotation.y += 2.2 * dt;

      const dx = Math.abs(playerPlane.group.position.x - col.group.position.x);
      const dy = Math.abs(playerPlane.group.position.y + 0.4 - col.group.position.y);
      if (dx < 2.8 && dy < 2.2) {
        col.collected = true;
        col.group.visible = false;
        state.score += col.points;
        soundEngine.playCollectSound(col.isFlag);
        updateHUD();
      }
    }

    const camTargetX = playerPlane.group.position.x + 5.2;
    const camTargetY = THREE.MathUtils.clamp(playerPlane.group.position.y * 0.55 + 3.2, 2.2, 8.2);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camTargetX, 1 - Math.exp(-8 * dt));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camTargetY, 1 - Math.exp(-6 * dt));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 24.5, 1 - Math.exp(-5 * dt));
    camera.lookAt(camera.position.x + 1.5, camera.position.y - 0.5, 0);

    if (soundEngine.isAudio2Finished()) {
      state.audio2EndedTimer += dt;
    }

    if (playerPlane.group.position.x >= endX || state.audio2EndedTimer >= 3.0) {
      enterScene3GopalganjUTurn(playerPlane);
    }
  } else if (state.scene === GAME_STATE.SCENE3_GOPALGANJ_UTURN) {
    updateDayNightCycle(1.0, hudElements);
    state.uTurnElapsed += dt;

    if (state.uTurnElapsed <= 20.0) {
      // Phase 1 (0-20s): Gopalganj crowd cheering with audio3.ogg
      const circleAngle = state.uTurnElapsed * 0.42;
      playerPlane.group.position.x = GOPALGANJ_AIRPORT_X - 6 + Math.sin(circleAngle) * 12.5;
      playerPlane.group.position.y = 5.2 + Math.cos(circleAngle * 2.0) * 1.1;
      playerPlane.group.rotation.y = Math.cos(circleAngle) >= 0 ? 0 : Math.PI;
      playerPlane.group.rotation.z = Math.sin(circleAngle) * 0.22;

      if (playerPlane.apa && playerPlane.apa.waveArm) {
        playerPlane.apa.waveArm.rotation.z = -1.8 + Math.sin(t * 12) * 0.55;
      }

      // Camera wide angle framing BOTH the crowd on ground and the plane overhead
      const crowdTargetX = GOPALGANJ_AIRPORT_X - 6;
      const crowdTargetY = 3.2;
      const crowdTargetZ = 26.0;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, crowdTargetX, 1 - Math.exp(-4.5 * dt));
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, crowdTargetY, 1 - Math.exp(-4.5 * dt));
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, crowdTargetZ, 1 - Math.exp(-4.5 * dt));

      const lookX = THREE.MathUtils.lerp(GOPALGANJ_AIRPORT_X - 2, playerPlane.group.position.x, 0.45);
      const lookY = THREE.MathUtils.lerp(-1.8, playerPlane.group.position.y, 0.45);
      camera.lookAt(lookX, lookY, 3.2);
    } else {
      // Phase 2 (>20s): Crowd cheering finishes -> audio4.mp3 starts playing
      if (!state.audio4Triggered) {
        state.audio4Triggered = true;
        state.audio4StartElapsed = state.uTurnElapsed;
        soundEngine.playTrack('audio4');
      }

      const audio4Time = state.uTurnElapsed - state.audio4StartElapsed;

      if (!soundEngine.isAudio4Finished()) {
        // While audio4.mp3 is playing: Plane continues hovering/swooping, NOT U-turning yet!
        const hoverAngle = audio4Time * 0.35;
        playerPlane.group.position.x = GOPALGANJ_AIRPORT_X - 6 + Math.sin(hoverAngle) * 8.0;
        playerPlane.group.position.y = 5.2 + Math.sin(hoverAngle * 1.5) * 0.6;
        playerPlane.group.rotation.y = 0;
        playerPlane.group.rotation.z = Math.sin(hoverAngle) * 0.12;

        const crowdTargetX = GOPALGANJ_AIRPORT_X - 6;
        const crowdTargetY = 3.2;
        const crowdTargetZ = 26.0;
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, crowdTargetX, 1 - Math.exp(-4.5 * dt));
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, crowdTargetY, 1 - Math.exp(-4.5 * dt));
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, crowdTargetZ, 1 - Math.exp(-4.5 * dt));
        camera.lookAt(playerPlane.group.position.x, playerPlane.group.position.y, 0);
      } else {
        // Phase 3: AFTER audio4.mp3 finishes -> NOW execute U-turn and fly back to Delhi!
        if (!state.uTurnManeuverStarted) {
          state.uTurnManeuverStarted = true;
          state.uTurnManeuverStartElapsed = state.uTurnElapsed;
        }

        if (!state.audio5Triggered) {
          state.audio5Triggered = true;
          state.audio5StartElapsed = state.uTurnElapsed;
          soundEngine.playTrack('audio5');
        }

        const turnTime = state.uTurnElapsed - state.uTurnManeuverStartElapsed;
        const uDuration = 2.4;

        if (turnTime <= uDuration) {
          // Smooth 180-degree U-turn rotation maneuver
          const uT = turnTime / uDuration;
          playerPlane.group.rotation.y = THREE.MathUtils.lerp(0, Math.PI, uT);
          playerPlane.group.rotation.z = Math.sin(uT * Math.PI) * 0.28;
          playerPlane.group.position.x += Math.cos(uT * Math.PI) * 5.5 * dt;
          playerPlane.group.position.y = 5.2 + Math.sin(uT * Math.PI * 2) * 0.65;
        } else {
          // Return flight heading back to Delhi & Landing at Delhi Airport
          playerPlane.group.rotation.y = Math.PI;

          const returnSpeed = 24.0;
          if (playerPlane.group.position.x > -6.5) {
            playerPlane.group.position.x -= returnSpeed * dt;
            playerPlane.group.rotation.z = Math.sin(t * 4) * 0.05;

            // Smooth landing descent as plane approaches Delhi runway (x < 45)
            if (playerPlane.group.position.x < 45) {
              playerPlane.wheels.visible = true; // Deploy landing gear
              const landProgress = THREE.MathUtils.clamp((45 - playerPlane.group.position.x) / 51.5, 0, 1);
              playerPlane.group.position.y = THREE.MathUtils.lerp(5.4, -2.06, landProgress);
              playerPlane.group.rotation.z = THREE.MathUtils.lerp(0.05, -0.06 * (1 - landProgress), landProgress);
            } else {
              playerPlane.group.position.y = 5.4 + Math.sin(t * 4.5) * 0.25;
            }

            if (state.smokeTimer <= 0) {
              state.smokeTimer = 0.1;
              spawnEngineSmoke(playerPlane.group.position);
            }
            state.smokeTimer -= dt;
          } else {
            // Touchdown & Parked at Delhi Airport!
            playerPlane.group.position.x = -6.5;
            playerPlane.group.position.y = -2.06;
            playerPlane.group.rotation.set(0, 0, 0);
            playerPlane.wheels.visible = true;

            // Wait for audio5 to finish before transitioning to Scene 1 Delhi!
            if (soundEngine.isAudio5Finished()) {
              startScene1Delhi(playerPlane);
            }
          }

          if (playerPlane.apa && playerPlane.apa.head) {
            playerPlane.apa.head.rotation.z = Math.sin(t * 5.5) * 0.14;
            playerPlane.apa.head.rotation.x = 0.16 + Math.sin(t * 3.2) * 0.06;
          }
        }

        // Chase camera tracking returning airplane
        const planeCamX = playerPlane.group.position.x + 5.5;
        const planeCamY = playerPlane.group.position.y + 2.2;
        const planeCamZ = 22.5;
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, planeCamX, 1 - Math.exp(-5.0 * dt));
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, planeCamY, 1 - Math.exp(-5.0 * dt));
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, planeCamZ, 1 - Math.exp(-5.0 * dt));
        camera.lookAt(playerPlane.group.position.x - 2.0, playerPlane.group.position.y, 0);
      }
    }

    const scene3OverlayEl = document.getElementById('scene3-overlay');
    const finalScoreValueEl = document.getElementById('final-score-value');
    if (state.uTurnElapsed > 5.0 && scene3OverlayEl && scene3OverlayEl.classList.contains('hidden')) {
      if (finalScoreValueEl) finalScoreValueEl.textContent = state.score.toString();
      popupSystem.startSequence();
    }
  }

  renderer.render(scene, camera);
}

// Window Resize Handler
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
});

// Live Satirical Breaking News Ticker Initializer
function initSatireNewsTicker() {
  const tickerEl = document.getElementById('news-ticker-text');
  if (!tickerEl) return;
  const headlines = [
    "“ব্রেকিং নিউজ: গোপালগঞ্জে ৫০ মন মিষ্টি নষ্ট হওয়ার আশঙ্কায় মিষ্টি ব্যবসায়ীরা!”",
    "“গোপালগঞ্জ রানওয়েতে কর্মীরা ফুল হাতে দাঁড়িয়ে থাকতে থাকতে ক্লান্ত!”",
    "“দিল্লি এয়ারপোর্টে আপার লাগেজ হারিয়ে যাওয়ার ঘটনায় তদন্ত কমিটি গঠন!”",
    "“আপার ফ্লাইটের টিকিট কালোবাজারে ১০ গুণ দামে বিক্রি হচ্ছে!”",
    "“দিল্লি এয়ারপোর্টে বিরিয়ানি পুনরায় গরম করার নির্দেশ!”",
    "“গোপালগঞ্জবাসী ফুল ছিটিয়ে রাস্তা সাজিয়ে আপার অপেক্ষায় প্রহর গুনছে!”",
    "“স্পেশাল ফ্লাইট সিকিউরিটিতে দিল্লিতে জারি হাই অ্যালার্ট!”"
  ];
  const block = headlines.join("   ❖   ") + "   ❖   ";
  tickerEl.textContent = block + block + block;
}

// Loading Sequence & Launch
window.addEventListener('load', () => {
  const loadingScreen = document.getElementById('loading-screen');
  const loadingBar = document.getElementById('loading-bar-fill');
  const loadingStatus = document.getElementById('loading-status-text');

  initControls(playerPlane);
  popupSystem.init(playerPlane);
  initSatireNewsTicker();
  startScene1Delhi(playerPlane);
  animate();

  setTimeout(() => {
    if (loadingBar) loadingBar.style.width = '65%';
    if (loadingStatus) loadingStatus.textContent = 'Painting "APA ASTECHE" fuselage & Gopalganj crowd...';
  }, 250);

  setTimeout(() => {
    if (loadingBar) loadingBar.style.width = '100%';
    if (loadingStatus) loadingStatus.textContent = 'Ready for takeoff!';
  }, 520);

  setTimeout(() => {
    if (loadingScreen) {
      loadingScreen.style.opacity = '0';
      setTimeout(() => {
        loadingScreen.classList.add('hidden');
      }, 500);
    }
  }, 750);
});
