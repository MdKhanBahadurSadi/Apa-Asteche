import { GAME_STATE, state, keys } from './config.js';
import { soundEngine } from './audio.js';
import { startScene1Delhi, startScene2Flight } from './gameplay.js';

const THREE = window.THREE;

export function initControls(playerPlane) {
  const canvasEl = document.getElementById('game-canvas');

  let firstInteracted = false;
  const handleFirstInteraction = () => {
    if (firstInteracted) return;
    firstInteracted = true;
    soundEngine.ensureAudioContext();
    soundEngine.playBgMusic();
  };
  window.addEventListener('pointerdown', handleFirstInteraction, { passive: true, once: true });
  window.addEventListener('keydown', handleFirstInteraction, { passive: true, once: true });
  window.addEventListener('click', handleFirstInteraction, { passive: true, once: true });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      keys.up = true;
      e.preventDefault();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      keys.down = true;
      e.preventDefault();
    } else if (e.code === 'Space') {
      keys.boost = true;
      if (state.scene === GAME_STATE.SCENE2_FLYING) {
        e.preventDefault();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      keys.up = false;
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      keys.down = false;
    } else if (e.code === 'Space') {
      keys.boost = false;
    }
  });

  let pointerDragging = false;
  let lastPointerY = 0;

  if (canvasEl) {
    canvasEl.addEventListener('pointerdown', (e) => {
      soundEngine.ensureAudioContext();
      pointerDragging = true;
      lastPointerY = e.clientY;
    });
  }

  window.addEventListener('pointermove', (e) => {
    if (!pointerDragging || state.scene !== GAME_STATE.SCENE2_FLYING) return;
    const deltaY = e.clientY - lastPointerY;
    lastPointerY = e.clientY;
    state.targetY = THREE.MathUtils.clamp(
      state.targetY - deltaY * 0.032,
      -1.2,
      10.2
    );
  });

  window.addEventListener('pointerup', () => {
    pointerDragging = false;
    keys.boost = false;
  });

  window.addEventListener('pointercancel', () => {
    pointerDragging = false;
    keys.boost = false;
  });

  // UI Buttons
  document.getElementById('btn-start-flight')?.addEventListener('click', () => {
    soundEngine.ensureAudioContext();
    startScene2Flight(playerPlane);
  });

  const mobileBoostBtn = document.getElementById('btn-mobile-boost');
  if (mobileBoostBtn) {
    mobileBoostBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      soundEngine.ensureAudioContext();
      keys.boost = true;
    });
  }

  document.getElementById('btn-play-again')?.addEventListener('click', () => {
    soundEngine.ensureAudioContext();
    startScene1Delhi(playerPlane);
  });

  document.getElementById('btn-send-voice')?.addEventListener('click', () => {
    soundEngine.ensureAudioContext();
    soundEngine.playVoiceMessageChime();
    const voiceBubble = document.getElementById('voice-message-bubble');
    if (voiceBubble) {
      voiceBubble.classList.remove('hidden');
      voiceBubble.classList.remove('voice-bubble');
      void voiceBubble.offsetWidth;
      voiceBubble.classList.add('voice-bubble');
    }
  });

  const soundBtn = document.getElementById('btn-sound-toggle');
  const soundIcon = document.getElementById('sound-icon');
  const soundLabel = document.getElementById('sound-label');

  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const isEnabled = soundEngine.toggleSound();
      if (soundIcon) soundIcon.textContent = isEnabled ? '🔊' : '🔇';
      if (soundLabel) soundLabel.textContent = isEnabled ? 'Sound ON' : 'Muted';
    });
  }
}
