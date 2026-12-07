import { GAME_STATE, state } from './config.js';
import { soundEngine } from './audio.js';
import { startScene1Delhi } from './gameplay.js';

// SVG cartoon face definitions for each pop-up expression
const svgAngry = `<svg viewBox="0 0 160 160" class="w-28 h-28 sm:w-36 sm:h-36 mx-auto drop-shadow-xl animate-bounce-short">
  <ellipse cx="80" cy="85" rx="52" ry="48" fill="#1e293b"/>
  <circle cx="80" cy="80" r="46" fill="#fde047"/>
  <circle cx="50" cy="92" r="10" fill="#f87171" opacity="0.6"/>
  <circle cx="110" cy="92" r="10" fill="#f87171" opacity="0.6"/>
  <path d="M30 75 Q80 30 130 75 Q125 45 80 40 Q35 45 30 75 Z" fill="#1e293b"/>
  <path d="M42 52 Q60 44 72 50" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" fill="none"/>
  <circle cx="32" cy="86" r="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <circle cx="128" cy="86" r="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <path d="M48 68 L68 76" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
  <path d="M112 68 L92 76" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="58" cy="84" rx="7" ry="7" fill="#0f172a"/>
  <ellipse cx="102" cy="84" rx="7" ry="7" fill="#0f172a"/>
  <rect x="44" y="74" width="28" height="20" rx="3" fill="none" stroke="#0f172a" stroke-width="3.5"/>
  <rect x="88" y="74" width="28" height="20" rx="3" fill="none" stroke="#0f172a" stroke-width="3.5"/>
  <line x1="72" y1="82" x2="88" y2="82" stroke="#0f172a" stroke-width="3"/>
  <circle cx="80" cy="93" r="3.5" fill="#d97706"/>
  <path d="M68 112 Q80 102 92 112" stroke="#dc2626" stroke-width="4.5" stroke-linecap="round" fill="none"/>
  <path d="M118 42 L128 42 M123 37 L123 47 M120 40 L126 44 M126 40 L120 44" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M22 65 Q15 60 22 55" stroke="#94a3b8" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M138 65 Q145 60 138 55" stroke="#94a3b8" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M45 132 Q80 120 115 132 L122 155 Q80 160 38 155 Z" fill="#006a4e"/>
  <path d="M50 138 Q80 148 110 138" stroke="#ffffff" stroke-width="4" fill="none"/>
</svg>`;

const svgEmotional = `<svg viewBox="0 0 160 160" class="w-28 h-28 sm:w-36 sm:h-36 mx-auto drop-shadow-xl animate-pulse-gentle">
  <ellipse cx="80" cy="85" rx="52" ry="48" fill="#1e293b"/>
  <circle cx="80" cy="80" r="46" fill="#fde047"/>
  <circle cx="50" cy="94" r="9" fill="#fb7185" opacity="0.5"/>
  <circle cx="110" cy="94" r="9" fill="#fb7185" opacity="0.5"/>
  <path d="M30 75 Q80 30 130 75 Q125 45 80 40 Q35 45 30 75 Z" fill="#1e293b"/>
  <path d="M42 52 Q60 44 72 50" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" fill="none"/>
  <circle cx="32" cy="86" r="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <circle cx="128" cy="86" r="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <path d="M48 74 L68 68" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M112 74 L92 68" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>
  <ellipse cx="58" cy="84" rx="9" ry="10" fill="#0f172a"/>
  <ellipse cx="102" cy="84" rx="9" ry="10" fill="#0f172a"/>
  <circle cx="55" cy="80" r="3.5" fill="#ffffff"/>
  <circle cx="99" cy="80" r="3.5" fill="#ffffff"/>
  <circle cx="60" cy="87" r="2" fill="#ffffff"/>
  <circle cx="104" cy="87" r="2" fill="#ffffff"/>
  <rect x="44" y="72" width="28" height="22" rx="4" fill="none" stroke="#0f172a" stroke-width="3"/>
  <rect x="88" y="72" width="28" height="22" rx="4" fill="none" stroke="#0f172a" stroke-width="3"/>
  <line x1="72" y1="82" x2="88" y2="82" stroke="#0f172a" stroke-width="3"/>
  <circle cx="80" cy="94" r="3.5" fill="#d97706"/>
  <path d="M68 108 Q74 104 80 108 T92 108" stroke="#991b1b" stroke-width="3.5" stroke-linecap="round" fill="none"/>
  <path d="M106 94 Q116 108 110 118 Q102 120 102 110 Z" fill="#38bdf8"/>
  <circle cx="107" cy="106" r="2" fill="#ffffff"/>
</svg>`;

const svgHungry = `<svg viewBox="0 0 160 160" class="w-28 h-28 sm:w-36 sm:h-36 mx-auto drop-shadow-xl animate-wiggle">
  <ellipse cx="80" cy="85" rx="52" ry="48" fill="#1e293b"/>
  <circle cx="80" cy="80" r="46" fill="#fde047"/>
  <circle cx="48" cy="92" r="10" fill="#f43f5e" opacity="0.5"/>
  <circle cx="112" cy="92" r="10" fill="#f43f5e" opacity="0.5"/>
  <path d="M30 75 Q80 30 130 75 Q125 45 80 40 Q35 45 30 75 Z" fill="#1e293b"/>
  <path d="M42 52 Q60 44 72 50" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" fill="none"/>
  <circle cx="32" cy="86" r="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <circle cx="128" cy="86" r="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <path d="M48 68 Q58 62 68 68" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M92 68 Q102 62 112 68" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M52 82 L64 78 L52 74" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M108 82 L96 78 L108 74" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>
  <rect x="44" y="68" width="28" height="20" rx="3" fill="none" stroke="#0f172a" stroke-width="3"/>
  <rect x="88" y="68" width="28" height="20" rx="3" fill="none" stroke="#0f172a" stroke-width="3"/>
  <line x1="72" y1="78" x2="88" y2="78" stroke="#0f172a" stroke-width="3"/>
  <circle cx="80" cy="88" r="3.5" fill="#d97706"/>
  <path d="M64 96 Q80 118 96 96 Z" fill="#881337"/>
  <path d="M84 98 Q96 94 94 108 Q86 112 84 98 Z" fill="#f43f5e"/>
  <path d="M96 104 Q98 114 95 118 Q92 114 94 106 Z" fill="#60a5fa"/>
  <path d="M120 128 L150 128 L145 142 L125 142 Z" fill="#d97706"/>
  <ellipse cx="135" cy="128" rx="15" ry="4" fill="#fbbf24"/>
  <path d="M130 122 Q132 114 128 108" stroke="#cbd5e1" stroke-width="2" fill="none"/>
  <path d="M140 122 Q142 114 138 108" stroke="#cbd5e1" stroke-width="2" fill="none"/>
</svg>`;

const svgAnnoyed = `<svg viewBox="0 0 160 160" class="w-28 h-28 sm:w-36 sm:h-36 mx-auto drop-shadow-xl">
  <ellipse cx="80" cy="85" rx="52" ry="48" fill="#1e293b"/>
  <circle cx="80" cy="80" r="46" fill="#fde047"/>
  <path d="M30 75 Q80 30 130 75 Q125 45 80 40 Q35 45 30 75 Z" fill="#1e293b"/>
  <path d="M42 52 Q60 44 72 50" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" fill="none"/>
  <circle cx="32" cy="86" r="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <circle cx="128" cy="86" r="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <path d="M48 68 L68 72" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M92 62 Q102 58 112 64" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round" fill="none"/>
  <ellipse cx="62" cy="80" rx="6" ry="6" fill="#0f172a"/>
  <ellipse cx="106" cy="80" rx="6" ry="6" fill="#0f172a"/>
  <rect x="44" y="70" width="28" height="20" rx="3" fill="none" stroke="#0f172a" stroke-width="3"/>
  <rect x="88" y="70" width="28" height="20" rx="3" fill="none" stroke="#0f172a" stroke-width="3"/>
  <line x1="72" y1="78" x2="88" y2="78" stroke="#0f172a" stroke-width="3"/>
  <circle cx="80" cy="90" r="3.5" fill="#d97706"/>
  <line x1="70" y1="102" x2="90" y2="102" stroke="#991b1b" stroke-width="4" stroke-linecap="round"/>
  <path d="M74 125 L76 96 Q80 92 84 96 L86 125 Z" fill="#fde047" stroke="#d97706" stroke-width="2"/>
  <ellipse cx="80" cy="132" rx="16" ry="12" fill="#fde047" stroke="#d97706" stroke-width="2"/>
  <rect x="110" y="32" width="45" height="26" rx="8" fill="#38bdf8"/>
  <text x="132" y="49" font-family="Poppins, sans-serif" font-weight="900" font-size="13" fill="#ffffff" text-anchor="middle">SHH!</text>
</svg>`;

const svgShivering = `<svg viewBox="0 0 160 160" class="w-28 h-28 sm:w-36 sm:h-36 mx-auto drop-shadow-xl animate-shiver">
  <ellipse cx="80" cy="85" rx="52" ry="48" fill="#1e293b"/>
  <path d="M22 85 Q80 15 138 85 Q145 135 80 155 Q15 135 22 85 Z" fill="#0284c7" stroke="#38bdf8" stroke-width="4"/>
  <circle cx="80" cy="82" r="42" fill="#fde047"/>
  <ellipse cx="52" cy="92" rx="10" ry="7" fill="#38bdf8" opacity="0.65"/>
  <ellipse cx="108" cy="92" rx="10" ry="7" fill="#38bdf8" opacity="0.65"/>
  <circle cx="80" cy="90" r="5" fill="#38bdf8" opacity="0.7"/>
  <path d="M38 72 Q80 38 122 72 Q118 50 80 46 Q42 50 38 72 Z" fill="#1e293b"/>
  <path d="M48 68 Q58 72 68 68" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M92 68 Q102 72 112 68" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M52 80 L64 80" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M96 80 L108 80" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>
  <rect x="44" y="70" width="28" height="20" rx="3" fill="none" stroke="#0f172a" stroke-width="3"/>
  <rect x="88" y="70" width="28" height="20" rx="3" fill="none" stroke="#0f172a" stroke-width="3"/>
  <line x1="72" y1="78" x2="88" y2="78" stroke="#0f172a" stroke-width="3"/>
  <rect x="68" y="98" width="24" height="12" rx="2" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
  <line x1="74" y1="98" x2="74" y2="110" stroke="#0f172a" stroke-width="2"/>
  <line x1="80" y1="98" x2="80" y2="110" stroke="#0f172a" stroke-width="2"/>
  <line x1="86" y1="98" x2="86" y2="110" stroke="#0f172a" stroke-width="2"/>
  <text x="20" y="45" font-size="18" fill="#e0f2fe">❄️</text>
  <text x="130" y="45" font-size="18" fill="#e0f2fe">❄️</text>
  <text x="18" y="115" font-size="16" fill="#e0f2fe">❄️</text>
</svg>`;

const svgWinking = `<svg viewBox="0 0 160 160" class="w-28 h-28 sm:w-36 sm:h-36 mx-auto drop-shadow-xl animate-bounce-short">
  <ellipse cx="80" cy="85" rx="52" ry="48" fill="#1e293b"/>
  <circle cx="80" cy="80" r="46" fill="#fde047"/>
  <circle cx="48" cy="92" r="9" fill="#fb7185" opacity="0.5"/>
  <circle cx="112" cy="92" r="9" fill="#fb7185" opacity="0.5"/>
  <path d="M30 75 Q80 30 130 75 Q125 45 80 40 Q35 45 30 75 Z" fill="#1e293b"/>
  <path d="M42 52 Q60 44 72 50" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" fill="none"/>
  <circle cx="32" cy="86" r="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <circle cx="128" cy="86" r="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <path d="M48 66 Q58 60 68 66" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M92 66 Q102 60 112 66" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M50 80 Q58 86 66 80" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round" fill="none"/>
  <ellipse cx="102" cy="80" rx="7" ry="7" fill="#0f172a"/>
  <circle cx="100" cy="77" r="2.5" fill="#ffffff"/>
  <rect x="44" y="68" width="28" height="20" rx="3" fill="none" stroke="#0f172a" stroke-width="3"/>
  <rect x="88" y="68" width="28" height="20" rx="3" fill="none" stroke="#0f172a" stroke-width="3"/>
  <line x1="72" y1="78" x2="88" y2="78" stroke="#0f172a" stroke-width="3"/>
  <circle cx="80" cy="88" r="3.5" fill="#d97706"/>
  <path d="M64 96 Q80 116 96 96 Z" fill="#b91c1c"/>
  <path d="M68 96 Q80 102 92 96 Z" fill="#ffffff"/>
  <g transform="translate(115, 95) scale(0.85)">
    <path d="M12 25 L12 12 C12 8 16 4 20 6 C23 8 22 14 22 18 L26 18 C29 18 31 20 31 23 C31 25 29 27 27 27 L30 27 C32 27 34 29 34 31 C34 33 32 35 30 35 L28 35 C30 35 31 37 31 39 C31 41 29 43 26 43 L12 43 L6 30 L6 25 Z" fill="#fde047" stroke="#d97706" stroke-width="2.5"/>
  </g>
  <text x="18" y="50" font-size="20">✨</text>
  <text x="125" y="45" font-size="20">✨</text>
</svg>`;

// POP-UP DEFINITIONS LIST (Use EXACTLY the Bengali texts specified)
export const POPUP_ITEMS = [
  {
    id: 1,
    title: 'আপার মুড সুইং হইছে!',
    text: 'আজকে আর গোপালগঞ্জ যাবো না, মন ভালো নাই। কালকে দেখা যাবে।',
    emoji: '😤',
    svg: svgAngry,
    badgeColor: 'text-rose-300 bg-rose-500/20 border-rose-500/30'
  },
  {
    id: 2,
    title: 'দুলাভাইয়ের কথা মনে পড়ছে',
    text: "দুলাভাই থাকলে বলতো, 'হাসিনা, এই ঠান্ডায় গোপালগঞ্জ যাইও না।' তাই আজ থাক।",
    emoji: '🥺',
    svg: svgEmotional,
    badgeColor: 'text-sky-300 bg-sky-500/20 border-sky-500/30'
  },
  {
    id: 3,
    title: 'দিল্লিতে বিরিয়ানি রান্না হইছে!',
    text: 'গোপালগঞ্জে গেলে তো ডিম-ভাত খাইতে হবে। দিল্লিতে আজ বিরিয়ানি, তাই ফ্লাইট ক্যানসেল।',
    emoji: '😋',
    svg: svgHungry,
    badgeColor: 'text-amber-300 bg-amber-500/20 border-amber-500/30'
  },
  {
    id: 4,
    title: 'কর্মীরা বেশি চিল্লাইতেছে',
    text: 'এতো চিল্লাইলে আমি যাবো না। একটু চুপ করলে ভেবে দেখবো।',
    emoji: '🤫',
    svg: svgAnnoyed,
    badgeColor: 'text-purple-300 bg-purple-500/20 border-purple-500/30'
  },
  {
    id: 5,
    title: 'গোপালগঞ্জে অনেক ঠান্ডা!',
    text: 'গোপালগঞ্জে এখন শীত পড়ছে, আমার ঠান্ডা লেগে যাবে। ৩১ ডিসেম্বর গরম পড়লে যাবো।',
    emoji: '🥶',
    svg: svgShivering,
    badgeColor: 'text-cyan-300 bg-cyan-500/20 border-cyan-500/30'
  },
  {
    id: 6,
    title: 'আপা আসতেছে... (Loading...)',
    text: '৯৮% Loading... বাকি ২% এর জন্য ২ বছর অপেক্ষা করুন।',
    emoji: '😉',
    svg: svgWinking,
    badgeColor: 'text-emerald-300 bg-emerald-500/20 border-emerald-500/30'
  }
];

export class PopupSystem {
  constructor() {
    this.currentIndex = 0;
    this.autoTimer = null;
    this.progressInterval = null;
    this.timerMs = 3000;
    this.elapsedMs = 0;
    this.isActive = false;
  }

  init(playerPlaneRef) {
    this.playerPlane = playerPlaneRef;

    const btnNext = document.getElementById('btn-popup-next');
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        soundEngine.ensureAudioContext();
        this.nextPopup();
      });
    }

    const btnPlayAgain = document.getElementById('btn-play-again');
    if (btnPlayAgain) {
      btnPlayAgain.addEventListener('click', () => {
        soundEngine.ensureAudioContext();
        this.stopSequence();
        startScene1Delhi(this.playerPlane);
      });
    }
  }

  startSequence() {
    if (this.isActive) return;
    this.isActive = true;
    this.currentIndex = 0;

    const overlay = document.getElementById('scene3-overlay');
    const popupModal = document.getElementById('popup-modal-container');
    const finalModal = document.getElementById('final-modal-container');

    if (overlay) overlay.classList.remove('hidden');
    if (popupModal) popupModal.classList.remove('hidden');
    if (finalModal) finalModal.classList.add('hidden');

    this.showCurrentPopup();
  }

  stopSequence() {
    this.isActive = false;
    this.clearTimers();

    const overlay = document.getElementById('scene3-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  clearTimers() {
    if (this.autoTimer) {
      clearTimeout(this.autoTimer);
      this.autoTimer = null;
    }
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  showCurrentPopup() {
    if (this.currentIndex >= POPUP_ITEMS.length) {
      this.showFinalScreen();
      return;
    }

    const item = POPUP_ITEMS[this.currentIndex];

    // Play cartoon sound effect (alternating pop/boing for comedy)
    if (this.currentIndex % 2 === 0) {
      soundEngine.playPopSound();
    } else {
      soundEngine.playBoingSound();
    }

    // Update DOM elements
    const titleEl = document.getElementById('popup-title');
    const textEl = document.getElementById('popup-text');
    const emojiEl = document.getElementById('popup-emoji-badge');
    const avatarEl = document.getElementById('popup-avatar-wrapper');
    const stepEl = document.getElementById('popup-step-counter');
    const modalCard = document.getElementById('popup-modal-container');

    if (titleEl) titleEl.textContent = item.title;
    if (textEl) textEl.textContent = item.text;
    if (emojiEl) emojiEl.textContent = item.emoji;
    if (avatarEl) avatarEl.innerHTML = item.svg;
    if (stepEl) stepEl.textContent = `${this.currentIndex + 1} / ${POPUP_ITEMS.length}`;

    // Update step dots
    const dotsContainer = document.getElementById('popup-dots-container');
    if (dotsContainer) {
      dotsContainer.innerHTML = POPUP_ITEMS.map((_, idx) => {
        if (idx === this.currentIndex) {
          return `<span class="w-3.5 h-2.5 rounded-full bg-amber-400 shadow-sm transition-all duration-300"></span>`;
        }
        return `<span class="w-2 h-2 rounded-full bg-slate-700/80 transition-all duration-300"></span>`;
      }).join('');
    }

    // Pop animation on modal card
    if (modalCard) {
      modalCard.classList.remove('popup-card-active');
      void modalCard.offsetWidth;
      modalCard.classList.add('popup-card-active');
    }

    // Start 3-second auto advance timer with smooth progress bar fill
    this.startAutoTimer();
  }

  startAutoTimer() {
    this.clearTimers();

    const barFill = document.getElementById('popup-timer-bar');
    this.elapsedMs = 0;
    const updateFreq = 40; // 40ms intervals

    if (barFill) barFill.style.width = '0%';

    this.progressInterval = setInterval(() => {
      this.elapsedMs += updateFreq;
      const pct = Math.min(100, (this.elapsedMs / this.timerMs) * 100);
      if (barFill) barFill.style.width = `${pct}%`;
    }, updateFreq);

    this.autoTimer = setTimeout(() => {
      this.nextPopup();
    }, this.timerMs);
  }

  nextPopup() {
    this.currentIndex++;
    if (this.currentIndex < POPUP_ITEMS.length) {
      this.showCurrentPopup();
    } else {
      this.showFinalScreen();
    }
  }

  showFinalScreen() {
    this.clearTimers();

    const popupModal = document.getElementById('popup-modal-container');
    const finalModal = document.getElementById('final-modal-container');
    const finalScoreEl = document.getElementById('final-score-value');

    if (finalScoreEl) finalScoreEl.textContent = state.score.toString();
    if (popupModal) popupModal.classList.add('hidden');
    if (finalModal) {
      finalModal.classList.remove('hidden');
      finalModal.classList.remove('voice-bubble');
      void finalModal.offsetWidth;
      finalModal.classList.add('voice-bubble');
    }

    soundEngine.playVoiceMessageChime();
  }
}

export const popupSystem = new PopupSystem();
