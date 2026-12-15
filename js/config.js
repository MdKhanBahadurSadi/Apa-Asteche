const THREE = window.THREE;

export const GAME_STATE = {
  SCENE1_DELHI: 'SCENE1_DELHI',
  SCENE2_FLYING: 'SCENE2_FLYING',
  SCENE3_GOPALGANJ_UTURN: 'SCENE3_GOPALGANJ_UTURN'
};

export const GOPALGANJ_AIRPORT_X = 820;

export const state = {
  scene: GAME_STATE.SCENE1_DELHI,
  score: 0,
  lives: 3,
  mamlaCount: 0,
  flightProgress: 0, // 0.0 to 1.0 from Delhi to Gopalganj
  targetY: 3.5,
  velocityY: 0,
  boostActive: false,
  smokeTimer: 0,
  audio2EndedTimer: 0,
  audio4Triggered: false,
  audio4StartElapsed: 0,
  audio5Triggered: false,
  audio5StartElapsed: 0,
  uTurnManeuverStarted: false,
  uTurnManeuverStartElapsed: 0,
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

export const daySkyColor = new THREE.Color(0xe8a87c);
export const sunsetSkyColor = new THREE.Color(0xe07b4f);
export const nightSkyColor = new THREE.Color(0x3a486b);
