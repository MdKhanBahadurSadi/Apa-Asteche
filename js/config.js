const THREE = window.THREE;

export const GAME_STATE = {
  SCENE1_DELHI: 'SCENE1_DELHI',
  SCENE2_FLYING: 'SCENE2_FLYING',
  SCENE3_DHAKA_UTURN: 'SCENE3_DHAKA_UTURN'
};

export const DHAKA_AIRPORT_X = 215;

export const state = {
  scene: GAME_STATE.SCENE1_DELHI,
  score: 0,
  lives: 3,
  flightProgress: 0, // 0.0 to 1.0 from Delhi to Dhaka
  targetY: 3.5,
  velocityY: 0,
  boostActive: false,
  smokeTimer: 0,
  uTurnElapsed: 0,
  uTurnStarted: false,
  confettiSpawned: false,
  clockTime: 0
};

export const keys = {
  up: false,
  down: false,
  boost: false
};

export const DATE_DELAY_LIST = [
  '31 DECEMBER',
  '16 JANUARY',
  '26 MARCH',
  '14 APRIL'
];

export const OBSTACLE_TYPES = [
  'PASSPORT_CANCELLED',
  'BGB_CHECKPOST',
  'VOICE_MESSAGE',
  'DATE_POSTPONED'
];

export const daySkyColor = new THREE.Color(0x5ec8ff);
export const sunsetSkyColor = new THREE.Color(0xf97316);
export const nightSkyColor = new THREE.Color(0x0b132b);
