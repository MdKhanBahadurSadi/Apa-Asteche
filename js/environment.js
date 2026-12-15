import { GOPALGANJ_AIRPORT_X, daySkyColor, sunsetSkyColor, nightSkyColor } from './config.js';
import { perlin2D, fbm2D, hash2D, smoothstep } from './noise.js';
import {
  createSignTexture,
  createRunwayTexture,
  createConcreteTexture,
  createSatelliteTerrainTextures,
  getRiverCenterX,
  getRiverHalfWidth,
  matBDGreen
} from './textures.js';
import {
  createSkyDome,
  createSunSystem,
  createCloudShaderMaterial,
  createWaterMaterial,
  createDoFPostProcessor
} from './shaders.js';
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
renderer.toneMappingExposure = 1.06;

export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x38bdf8);
scene.fog = new THREE.FogExp2(0x7dd3fc, 0.0022);

export const camera = new THREE.PerspectiveCamera(
  47,
  window.innerWidth / window.innerHeight,
  0.5,
  520
);
camera.position.set(0, 5.5, 25);
camera.lookAt(2, 4.2, 0);

// Depth-of-Field Post Processor (sharp plane/APA, softly blurred far background)
export const dofProcessor = createDoFPostProcessor(renderer, scene, camera);

// ============================================================================
// 1. REAL SKY SHADER, GOLDEN HOUR SUN & LENS FLARE
// ============================================================================
export const skyDome = createSkyDome();
scene.add(skyDome.mesh);

export const sunDirection = new THREE.Vector3(0.55, 0.22, -0.80).normalize();
export const sunSystem = createSunSystem(scene);

// ============================================================================
// 2. NATURAL GOLDEN HOUR LIGHTING (Directional Sun + Sky/Ground Hemisphere)
// ============================================================================
export const ambientLight = new THREE.AmbientLight(0xffe9cc, 0.28);
scene.add(ambientLight);

export const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x2d5a27, 0.72);
scene.add(hemiLight);

export const dirLight = new THREE.DirectionalLight(0xffd9a0, 1.25);
dirLight.position.set(25, 24, -22);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 140;
dirLight.shadow.bias = -0.0005;
dirLight.shadow.normalBias = 0.025;
const dShadow = 34;
dirLight.shadow.camera.left = -dShadow;
dirLight.shadow.camera.right = dShadow;
dirLight.shadow.camera.top = dShadow;
dirLight.shadow.camera.bottom = -dShadow;
scene.add(dirLight);
scene.add(dirLight.target);

// Keep compatibility export reference if anything inspects celestialDisc
export const celestialDisc = sunSystem.sunGroup;

export const worldGroup = new THREE.Group();
scene.add(worldGroup);

// ============================================================================
// 3. REAL BANGLADESH & DELHI SATELLITE TERRAIN (10,000-FT AERIAL VIEW)
// ============================================================================
const TERRAIN_BOUNDS = { minX: -260, maxX: 1100, minZ: -360, maxZ: 70 };
const TERRAIN_W = TERRAIN_BOUNDS.maxX - TERRAIN_BOUNDS.minX;
const TERRAIN_D = TERRAIN_BOUNDS.maxZ - TERRAIN_BOUNDS.minZ;
const TERRAIN_CX = (TERRAIN_BOUNDS.minX + TERRAIN_BOUNDS.maxX) * 0.5;
const TERRAIN_CZ = (TERRAIN_BOUNDS.minZ + TERRAIN_BOUNDS.maxZ) * 0.5;

export function getTerrainHeight(x, z) {
  // Flat plateaus for Delhi Airport & Gopalganj Airport runways
  const dxDelhi = Math.max(0, Math.abs(x - (-6)) - 26);
  const dzDelhi = Math.max(0, Math.abs(z - (-2)) - 13);
  const distDelhi = Math.hypot(dxDelhi, dzDelhi);
  const delhiAptMask = 1.0 - smoothstep(0, 18, distDelhi);

  const dxGop = Math.max(0, Math.abs(x - GOPALGANJ_AIRPORT_X) - 26);
  const dzGop = Math.max(0, Math.abs(z - (-2)) - 13);
  const distGop = Math.hypot(dxGop, dzGop);
  const gopAptMask = 1.0 - smoothstep(0, 18, distGop);

  const aptPlateauMask = Math.max(delhiAptMask, gopAptMask);

  // Aerial valley depth (gives true 10,000-ft view from plane window)
  const baseValley = -19.5 + fbm2D(x * 0.015, z * 0.015, 3) * 2.4;

  // Carve riverbeds for Jamuna, Padma, and Buriganga
  let riverCarve = 0;
  const rivers = ['jamuna', 'padma', 'buriganga'];
  for (let i = 0; i < rivers.length; i++) {
    const cx = getRiverCenterX(rivers[i], z);
    const hw = getRiverHalfWidth(rivers[i], z);
    const dist = Math.abs(x - cx);
    if (dist < hw + 4) {
      const t = 1.0 - smoothstep(hw - 1.0, hw + 4.0, dist);
      riverCarve = Math.max(riverCarve, t * 2.6);
    }
  }

  // Distant atmospheric northern hills / Himalayan foothills haze ridge
  const hillMask = smoothstep(-185, -310, z);
  const distantHills = hillMask * (14.0 + fbm2D(x * 0.012, z * 0.012, 4) * 16.0);

  const aerialY = baseValley - riverCarve + distantHills;
  return aerialY * (1.0 - aptPlateauMask) + (-3.52) * aptPlateauMask;
}

const terrainTextures = createSatelliteTerrainTextures(TERRAIN_BOUNDS);
const terrainGeo = new THREE.PlaneGeometry(TERRAIN_W, TERRAIN_D, 180, 110);
terrainGeo.rotateX(-Math.PI / 2);
terrainGeo.translate(TERRAIN_CX, 0, TERRAIN_CZ);

const tPos = terrainGeo.attributes.position;
for (let i = 0; i < tPos.count; i++) {
  const vx = tPos.getX(i);
  const vz = tPos.getZ(i);
  tPos.setY(i, getTerrainHeight(vx, vz));
}
terrainGeo.computeVertexNormals();

const terrainMat = new THREE.MeshStandardMaterial({
  map: terrainTextures.map,
  roughnessMap: terrainTextures.roughnessMap,
  roughness: 0.88,
  metalness: 0.05
});
const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
terrainMesh.receiveShadow = true;
worldGroup.add(terrainMesh);

// Subtle parallax distant skyline ridge mesh behind main terrain
const farRidgeGeo = new THREE.PlaneGeometry(1600, 120, 96, 12);
farRidgeGeo.rotateX(-Math.PI / 2);
const frPos = farRidgeGeo.attributes.position;
for (let i = 0; i < frPos.count; i++) {
  const rx = frPos.getX(i);
  const rz = frPos.getZ(i);
  const ridgeH = Math.max(0, fbm2D(rx * 0.01 + 10, rz * 0.02, 3) * 18 + 6) * smoothstep(50, -50, rz);
  frPos.setY(i, ridgeH);
}
farRidgeGeo.computeVertexNormals();
export const distantParallaxLayer = new THREE.Mesh(
  farRidgeGeo,
  new THREE.MeshStandardMaterial({
    color: 0x5c6b7a,
    roughness: 0.95,
    metalness: 0.0
  })
);
distantParallaxLayer.position.set(420, -18, -345);
worldGroup.add(distantParallaxLayer);

// ============================================================================
// 4. WINDING RIVERS (PADMA, JAMUNA, BURIGANGA) WITH ANIMATED WATER SHADER
// ============================================================================
export const waterSystem = createWaterMaterial();

function buildRiverMesh(riverId) {
  const zStart = 55;
  const zEnd = -285;
  const segs = 120;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = zStart + t * (zEnd - zStart);
    const cx = getRiverCenterX(riverId, z);
    const hw = getRiverHalfWidth(riverId, z) + 0.8;

    positions.push(cx - hw, -19.25, z);
    positions.push(cx + hw, -19.25, z);
    uvs.push(0, t * 12);
    uvs.push(1, t * 12);

    if (i < segs) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2);
      indices.push(base + 1, base + 3, base + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, waterSystem.material);
  mesh.renderOrder = 1;
  worldGroup.add(mesh);
  return mesh;
}

buildRiverMesh('jamuna');
buildRiverMesh('padma');
buildRiverMesh('buriganga');

// ============================================================================
// 5. REALISTIC RUNWAYS, AIRPORT TERMINALS, DHAKA SKYLINE, VILLAGES & TREES
// ============================================================================
const runwayTex = createRunwayTexture();
runwayTex.repeat.set(1, 1);

function createAirportRunway(centerX, length = 62) {
  const rwGroup = new THREE.Group();
  const rwMat = new THREE.MeshStandardMaterial({
    map: runwayTex,
    roughness: 0.72,
    metalness: 0.06
  });
  const rwMesh = new THREE.Mesh(new THREE.PlaneGeometry(length, 9.6), rwMat);
  rwMesh.rotation.x = -Math.PI / 2;
  rwMesh.position.set(centerX, -3.43, 0);
  rwMesh.receiveShadow = true;
  rwGroup.add(rwMesh);

  // Realistic edge runway taxi/approach lights
  const lightGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const edgeLightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const endLightMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  for (let lx = centerX - length * 0.48; lx <= centerX + length * 0.48; lx += 5.5) {
    const l1 = new THREE.Mesh(lightGeo, edgeLightMat);
    l1.position.set(lx, -3.38, 4.9);
    const l2 = new THREE.Mesh(lightGeo, edgeLightMat);
    l2.position.set(lx, -3.38, -4.9);
    rwGroup.add(l1, l2);
  }
  for (let lz = -4.2; lz <= 4.2; lz += 1.4) {
    const e1 = new THREE.Mesh(lightGeo, endLightMat);
    e1.position.set(centerX - length * 0.49, -3.38, lz);
    const e2 = new THREE.Mesh(lightGeo, endLightMat);
    e2.position.set(centerX + length * 0.49, -3.38, lz);
    rwGroup.add(e1, e2);
  }

  worldGroup.add(rwGroup);
}

createAirportRunway(-6, 64);
createAirportRunway(GOPALGANJ_AIRPORT_X, 68);

const concreteTex = createConcreteTexture();
concreteTex.repeat.set(2, 1);
const concreteMat = new THREE.MeshStandardMaterial({
  color: 0xf1f5f9,
  map: concreteTex,
  roughness: 0.85,
  metalness: 0.02
});

export function buildAirportTerminal(xPos, signTextTop, signTextSub, accentMat, borderHex) {
  const termGroup = new THREE.Group();
  termGroup.position.set(xPos, -3.4, -10.5);

  const body = new THREE.Mesh(new THREE.BoxGeometry(16, 7.5, 6.5), concreteMat);
  body.position.y = 3.75;
  body.castShadow = true;
  body.receiveShadow = true;
  termGroup.add(body);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(17.2, 1.1, 7.8), accentMat);
  roof.position.y = 7.9;
  roof.castShadow = true;
  termGroup.add(roof);

  const winMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.12,
    metalness: 0.85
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
  signBoard.castShadow = true;
  termGroup.add(signBoard);

  const towerStem = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.5, 11, 16),
    concreteMat
  );
  towerStem.position.set(9.8, 5.5, -1);
  towerStem.castShadow = true;
  termGroup.add(towerStem);

  const towerCab = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 1.8, 2.6, 16),
    winMat
  );
  towerCab.position.set(9.8, 11.8, -1);
  towerCab.castShadow = true;
  termGroup.add(towerCab);

  const towerCap = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.5, 16), accentMat);
  towerCap.position.set(9.8, 13.8, -1);
  towerCap.castShadow = true;
  termGroup.add(towerCap);

  worldGroup.add(termGroup);
  return termGroup;
}

buildAirportTerminal(
  -5,
  "DELHI - APA'S HOUSE",
  "দিল্লি এয়ারপোর্ট • ফ্লাইট রেডি",
  matBDGreen,
  '#fbbf24'
);

buildAirportTerminal(
  GOPALGANJ_AIRPORT_X,
  "GOPALGANJ - WELCOME APA",
  "গোপালগঞ্জ বিমানবন্দর • অপেক্ষায় কর্মীবাহিনী",
  matBDGreen,
  '#4ade80'
);

// Populate Dhaka City Skyline, Small Villages, Ponds, and Trees via InstancedMesh
(function populateRealisticLandscapeProps() {
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  // A) Dhaka City Skyline in distance (dense concrete/brick/glass buildings beside Buriganga)
  const dhakaCount = 460;
  const bldgGeo = new THREE.BoxGeometry(1, 1, 1);
  const bldgMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.18
  });
  const dhakaMesh = new THREE.InstancedMesh(bldgGeo, bldgMat, dhakaCount);
  dhakaMesh.castShadow = true;
  dhakaMesh.receiveShadow = true;

  const dhakaColors = [0xb8c2cc, 0x94a3b8, 0xa89284, 0x7c8a99, 0x8ea3b8, 0xcbd5e1];
  let dIdx = 0;
  for (let i = 0; i < dhakaCount; i++) {
    const bx = 136 + hash2D(i, 11) * 44;
    const bz = -74 - hash2D(i, 23) * 110;
    // Keep out of Buriganga river channel
    const burX = getRiverCenterX('buriganga', bz);
    if (Math.abs(bx - burX) < getRiverHalfWidth('buriganga', bz) + 2.2) continue;

    const by = getTerrainHeight(bx, bz);
    const centerDist = Math.hypot((bx - 156) / 18, (bz + 125) / 40);
    const heightBoost = Math.max(0.25, 1.3 - centerDist * 0.7);
    const bw = 1.2 + hash2D(i, 37) * 2.2;
    const bd = 1.2 + hash2D(i, 41) * 2.2;
    const bh = (1.6 + Math.pow(hash2D(i, 53), 1.6) * 11.5) * heightBoost;

    dummy.position.set(bx, by + bh * 0.5 - 0.2, bz);
    dummy.scale.set(bw, bh, bd);
    dummy.rotation.y = (hash2D(i, 61) - 0.5) * 0.4;
    dummy.updateMatrix();
    dhakaMesh.setMatrixAt(dIdx, dummy.matrix);

    color.setHex(dhakaColors[i % dhakaColors.length]);
    dhakaMesh.setColorAt(dIdx, color);
    dIdx++;
  }
  dhakaMesh.count = dIdx;
  dhakaMesh.instanceMatrix.needsUpdate = true;
  if (dhakaMesh.instanceColor) dhakaMesh.instanceColor.needsUpdate = true;
  worldGroup.add(dhakaMesh);

  // B) Small Bangladesh Villages (tiny tin/clay houses + ponds)
  const houseCount = 1100;
  const houseGeo = new THREE.BoxGeometry(1, 1, 1);
  const houseMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.15 });
  const houseMesh = new THREE.InstancedMesh(houseGeo, houseMat, houseCount);
  houseMesh.castShadow = true;
  houseMesh.receiveShadow = true;

  const pondCount = 180;
  const pondGeo = new THREE.PlaneGeometry(1, 1);
  pondGeo.rotateX(-Math.PI / 2);
  const pondMat = new THREE.MeshStandardMaterial({
    color: 0x266573,
    roughness: 0.14,
    metalness: 0.35
  });
  const pondMesh = new THREE.InstancedMesh(pondGeo, pondMat, pondCount);

  const roofColors = [0x94a3b8, 0xb45309, 0x64748b, 0x3b82f6, 0x78716c, 0xcbd5e1];
  let hIdx = 0;
  let pIdx = 0;

  for (let v = 0; v < 180; v++) {
    const vx = 45 + hash2D(v, 101) * 720;
    const vz = -24 - hash2D(v, 202) * 195;
    // Skip Dhaka core & river channels
    if (vx > 134 && vx < 182 && vz < -70 && vz > -190) continue;
    const jDist = Math.abs(vx - getRiverCenterX('jamuna', vz));
    const pDist = Math.abs(vx - getRiverCenterX('padma', vz));
    const bDist = Math.abs(vx - getRiverCenterX('buriganga', vz));
    if (jDist < 12 || pDist < 13 || bDist < 7) continue;

    // Village pond
    if (pIdx < pondCount) {
      const py = getTerrainHeight(vx, vz) + 0.08;
      dummy.position.set(vx, py, vz);
      dummy.scale.set(2.2 + hash2D(v, 301) * 2.0, 1, 1.5 + hash2D(v, 302) * 1.4);
      dummy.rotation.y = hash2D(v, 303) * Math.PI;
      dummy.updateMatrix();
      pondMesh.setMatrixAt(pIdx++, dummy.matrix);
    }

    // 5-7 tiny houses around the village pond
    const housesInVillage = 5 + Math.floor(hash2D(v, 404) * 3);
    for (let h = 0; h < housesInVillage && hIdx < houseCount; h++) {
      const ang = (h / housesInVillage) * Math.PI * 2 + hash2D(v, h);
      const rad = 2.6 + hash2D(h, v * 7) * 4.5;
      const hx = vx + Math.cos(ang) * rad;
      const hz = vz + Math.sin(ang) * rad;
      const hy = getTerrainHeight(hx, hz);

      dummy.position.set(hx, hy + 0.35, hz);
      dummy.scale.set(1.0 + hash2D(hIdx, 9) * 0.7, 0.75, 0.75 + hash2D(hIdx, 13) * 0.5);
      dummy.rotation.y = hash2D(hIdx, 17) * Math.PI;
      dummy.updateMatrix();
      houseMesh.setMatrixAt(hIdx, dummy.matrix);

      color.setHex(roofColors[(v + h) % roofColors.length]);
      houseMesh.setColorAt(hIdx, color);
      hIdx++;
    }
  }
  houseMesh.count = hIdx;
  houseMesh.instanceMatrix.needsUpdate = true;
  if (houseMesh.instanceColor) houseMesh.instanceColor.needsUpdate = true;
  pondMesh.count = pIdx;
  pondMesh.instanceMatrix.needsUpdate = true;
  worldGroup.add(houseMesh, pondMesh);

  // C) Lush Trees across Bangladesh villages/fields & sparse dry trees in Delhi
  const treeCount = 3200;
  const treeGeo = new THREE.DodecahedronGeometry(0.65, 1);
  const treeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
  const treeMesh = new THREE.InstancedMesh(treeGeo, treeMat, treeCount);
  treeMesh.castShadow = true;
  treeMesh.receiveShadow = true;

  const bdTreePalette = [0x1b4d23, 0x265e2a, 0x357031, 0x2d6a32, 0x457b34];
  const delhiTreePalette = [0x4c5d2c, 0x5c6835, 0x3d5224];
  let tIdx = 0;
  for (let i = 0; i < treeCount; i++) {
    const tx = -95 + hash2D(i, 701) * 980;
    const tz = -18 - hash2D(i, 702) * 210;

    // Keep runways clear
    if (tx > -42 && tx < 28 && tz > -24) continue;
    if (tx > GOPALGANJ_AIRPORT_X - 35 && tx < GOPALGANJ_AIRPORT_X + 45 && tz > -24) continue;

    // Keep river channels clear
    if (
      Math.abs(tx - getRiverCenterX('jamuna', tz)) < getRiverHalfWidth('jamuna', tz) + 2 ||
      Math.abs(tx - getRiverCenterX('padma', tz)) < getRiverHalfWidth('padma', tz) + 2 ||
      Math.abs(tx - getRiverCenterX('buriganga', tz)) < getRiverHalfWidth('buriganga', tz) + 1.5
    ) {
      continue;
    }

    // Sparser on Delhi side
    if (tx < 52 && hash2D(i, 709) > 0.35) continue;

    const ty = getTerrainHeight(tx, tz);
    const sc = 0.7 + hash2D(i, 715) * 1.1;
    dummy.position.set(tx, ty + sc * 0.45, tz);
    dummy.scale.set(sc * 1.15, sc * 0.95, sc * 1.15);
    dummy.rotation.set(0, hash2D(i, 720) * Math.PI, 0);
    dummy.updateMatrix();
    treeMesh.setMatrixAt(tIdx, dummy.matrix);

    const pal = tx < 52 ? delhiTreePalette : bdTreePalette;
    color.setHex(pal[i % pal.length]);
    treeMesh.setColorAt(tIdx, color);
    tIdx++;
  }
  treeMesh.count = tIdx;
  treeMesh.instanceMatrix.needsUpdate = true;
  if (treeMesh.instanceColor) treeMesh.instanceColor.needsUpdate = true;
  worldGroup.add(treeMesh);
})();

// Tiny moving cars on Delhi highway (adds subtle living drone-footage realism)
export const highwayCars = [];
(function populateDelhiHighwayTraffic() {
  const carGeo = new THREE.BoxGeometry(0.65, 0.28, 0.36);
  const carColors = [0xfef08a, 0xffffff, 0xf87171, 0x94a3b8];
  for (let i = 0; i < 14; i++) {
    const car = new THREE.Mesh(
      carGeo,
      new THREE.MeshBasicMaterial({ color: carColors[i % carColors.length] })
    );
    const startX = -75 + i * 9.5;
    const dir = i % 2 === 0 ? 1 : -1;
    const hwyZ = -22 + Math.sin(startX * 0.03) * 8 + dir * 0.45;
    car.position.set(startX, getTerrainHeight(startX, hwyZ) + 0.22, hwyZ);
    worldGroup.add(car);
    highwayCars.push({ mesh: car, dir, speed: 3.8 + (i % 3) * 1.1 });
  }
})();

// ============================================================================
// 6. SCENE 1 & SCENE 3 CARTOON CROWD CHARACTERS
// ============================================================================
export const delhiOfficials = [];
const officialCoatColors = [0x1e3a8a, 0x0f766e, 0x4338ca];
for (let i = 0; i < 3; i++) {
  const off = createOfficialCharacter(officialCoatColors[i]);
  off.group.position.set(2.2 + i * 2.1, -3.4, 4.2 + (i % 2) * 0.9);
  worldGroup.add(off.group);
  delhiOfficials.push({ group: off.group, arm: off.arm, phase: i * 1.4 });
}

export const gopalganjSupporters = [];
const kormiShirtColors = [
  0x386b55, 0xc9575b, 0x658b63, 0xb85762, 0x2f6e5a,
  0xb98443, 0xe6d3b5, 0x485e73, 0x7d6c57
];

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
bannerMesh1.position.set(GOPALGANJ_AIRPORT_X - 8, 1.4, 5.2);
worldGroup.add(bannerMesh1);

const bannerTex2 = createSignTexture({
  width: 512,
  height: 130,
  bgTop: '#9f1239',
  bgBottom: '#881337',
  borderColor: '#4ade80',
  title: 'WELCOME APA',
  subtitle: 'গোপালগঞ্জে আপনাকে স্বাগতম',
  titleColor: '#ffffff',
  subtitleColor: '#86efac'
});
const bannerMesh2 = new THREE.Mesh(
  new THREE.PlaneGeometry(7.5, 1.9),
  new THREE.MeshBasicMaterial({ map: bannerTex2, side: THREE.DoubleSide })
);
bannerMesh2.position.set(GOPALGANJ_AIRPORT_X + 4, 1.4, 5.5);
worldGroup.add(bannerMesh2);

for (let k = 0; k < 32; k++) {
  const shirtColor = kormiShirtColors[k % kormiShirtColors.length];
  const kor = createKormiCharacter(shirtColor, k);
  const spreadX = (Math.random() - 0.5) * 26;
  const spreadZ = 2.6 + Math.random() * 5.8;
  kor.group.position.set(GOPALGANJ_AIRPORT_X - 2 + spreadX, -3.4, spreadZ);
  const sc = 0.72 + Math.random() * 0.25;
  kor.group.scale.multiplyScalar(sc);

  worldGroup.add(kor.group);
  gopalganjSupporters.push({
    group: kor.group,
    flower: kor.flower,
    sign: kor.sign,
    head: kor.head,
    rightArm: kor.rightArm,
    leftArm: kor.leftArm,
    rightArmBase: kor.rightArmBase,
    leftArmBase: kor.leftArmBase,
    legL: kor.legL,
    legR: kor.legR,
    action: kor.action,
    baseX: kor.group.position.x,
    baseY: -3.4,
    phase: Math.random() * Math.PI * 2,
    jumpHeight: 0.3 + (k % 5) * 0.055,
    jumpRate: 3.6 + (k % 6) * 0.62,
    sideHop: 0.035 + (k % 4) * 0.018,
    wobble: 0.1 + (k % 3) * 0.035
  });
}

// ============================================================================
// 7. VOLUMETRIC SOFT-PARTICLE CUMULUS CLOUDS, FOG PATCHES & TINY BIRDS
// ============================================================================
export const clouds = [];
export const passThroughClouds = [];
export const fogPatches = [];
export const birds = [];
export const smokeParticles = [];
export const confettiParticles = [];

export const cloudShaderSystem = createCloudShaderMaterial();

function createVolumetricCloudCluster(x, y, z, scale, puffCount = 12, isPassThrough = false) {
  const cluster = new THREE.Group();
  const puffs = [];

  for (let p = 0; p < puffCount; p++) {
    const quadGeo = new THREE.PlaneGeometry(4.4, 3.6);
    const count = quadGeo.attributes.position.count;
    const seedArr = new Float32Array(count).fill(hash2D(x + p, z - p) * 10.0);
    const oy = (hash2D(p, x * 0.3) - 0.35) * 1.7;
    const shadeArr = new Float32Array(count).fill(oy);
    quadGeo.setAttribute('aSeed', new THREE.BufferAttribute(seedArr, 1));
    quadGeo.setAttribute('aShade', new THREE.BufferAttribute(shadeArr, 1));

    const puff = new THREE.Mesh(quadGeo, cloudShaderSystem.material);
    const ox = (hash2D(p * 3, z) - 0.5) * 6.2;
    const oz = (hash2D(p * 7, x) - 0.5) * 2.8;
    const pScale = 0.7 + hash2D(p * 11, x + z) * 0.95;

    puff.position.set(ox, oy, oz);
    puff.scale.set(pScale * 1.25, pScale * 0.95, 1);
    cluster.add(puff);
    puffs.push(puff);
  }

  cluster.position.set(x, y, z);
  cluster.scale.setScalar(scale);
  worldGroup.add(cluster);

  const cloudEntry = {
    group: cluster,
    puffs,
    baseY: y,
    driftSpeed: 0.45 + hash2D(x, z) * 0.85,
    phase: hash2D(z, x) * Math.PI * 2,
    radius: 3.4 * scale,
    cooldown: 0,
    isPassThrough
  };
  clouds.push(cloudEntry);
  if (isPassThrough) {
    passThroughClouds.push(cloudEntry);
  }
}

// Background & mid-distance volumetric cumulus clouds (multi-altitude, drifting)
for (let c = 0; c < 85; c++) {
  const cx = -60 + c * 10.5 + (hash2D(c, 5) - 0.5) * 6;
  const cy = 2.0 + (c % 6) * 3.4 + hash2D(c, 9) * 2.2;
  const cz = -16 - (c % 5) * 22 - hash2D(c, 13) * 18;
  const sc = 0.9 + (c % 4) * 0.48;
  createVolumetricCloudCluster(cx, cy, cz, sc, 11 + (c % 4), false);
}

// Occasional low wispy clouds right in flight path (plane can fly through -> 1s whiteout)
const flightCloudCoords = [
  { x: 50, y: 5.5, z: -0.4, s: 1.05 },
  { x: 140, y: 4.2, z: 0.2, s: 1.15 },
  { x: 250, y: 6.4, z: -0.3, s: 1.1 },
  { x: 360, y: 4.8, z: 0.3, s: 1.2 },
  { x: 480, y: 6.0, z: -0.2, s: 1.08 },
  { x: 590, y: 5.2, z: 0.1, s: 1.12 },
  { x: 690, y: 5.8, z: -0.3, s: 1.15 }
];
flightCloudCoords.forEach((fc) => {
  createVolumetricCloudCluster(fc.x, fc.y, fc.z, fc.s, 10, true);
});

// Occasional thin fog patches plane flies through
for (let f = 0; f < 25; f++) {
  const quadGeo = new THREE.PlaneGeometry(14, 4.5);
  const count = quadGeo.attributes.position.count;
  quadGeo.setAttribute('aSeed', new THREE.BufferAttribute(new Float32Array(count).fill(f * 3.7), 1));
  quadGeo.setAttribute('aShade', new THREE.BufferAttribute(new Float32Array(count).fill(0.15), 1));
  const fogMesh = new THREE.Mesh(quadGeo, cloudShaderSystem.material);
  fogMesh.position.set(22 + f * 28, 2.2 + (f % 4) * 1.9, -2.5 + (f % 3) * 1.5);
  worldGroup.add(fogMesh);
  fogPatches.push({ mesh: fogMesh, speed: 1.1 + (f % 3) * 0.35 });
}

// Tiny natural distant birds (small realistic silhouettes in loose aerial flocks)
const birdWingMat = new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.DoubleSide });
for (let b = 0; b < 22; b++) {
  const birdGroup = new THREE.Group();
  const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.07), birdWingMat);
  wingL.position.set(-0.13, 0, 0);
  const wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.07), birdWingMat);
  wingR.position.set(0.13, 0, 0);
  birdGroup.add(wingL, wingR);

  const flockIdx = Math.floor(b / 5);
  const inFlock = b % 5;
  birdGroup.position.set(
    15 + flockIdx * 36 + inFlock * 1.2,
    1.5 + (flockIdx % 3) * 2.8 + (inFlock % 2) * 0.6,
    -18 - (flockIdx % 4) * 11 - inFlock * 0.9
  );
  birdGroup.scale.setScalar(0.65 + (b % 3) * 0.15);
  worldGroup.add(birdGroup);
  birds.push({
    group: birdGroup,
    wingL,
    wingR,
    speed: 1.8 + (b % 4) * 0.45,
    phase: b * 1.35
  });
}

// Faint realistic white contrail / engine exhaust wisp texture
function createSoftSmokeTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.75)');
  grad.addColorStop(0.45, 'rgba(241, 245, 249, 0.32)');
  grad.addColorStop(1.0, 'rgba(241, 245, 249, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const softSmokeTex = createSoftSmokeTexture();
export function spawnEngineSmoke(planePosition) {
  const mat = new THREE.SpriteMaterial({
    map: softSmokeTex,
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.22,
    depthWrite: false
  });
  const wisp = new THREE.Sprite(mat);
  wisp.position.set(
    planePosition.x - 3.6 + (Math.random() - 0.5) * 0.2,
    planePosition.y + (Math.random() - 0.5) * 0.18,
    planePosition.z + (Math.random() - 0.5) * 0.22
  );
  const startScale = 0.42 + Math.random() * 0.25;
  wisp.scale.set(startScale, startScale, 1);
  worldGroup.add(wisp);
  smokeParticles.push({
    mesh: wisp,
    vx: -2.2 - Math.random() * 1.0,
    vy: 0.18 + Math.random() * 0.35,
    vz: (Math.random() - 0.5) * 0.4,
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

const paperShredGeo = new THREE.PlaneGeometry(0.28, 0.28);
const paperShredMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });

export function spawnPaperShreds(centerX, centerY) {
  for (let i = 0; i < 35; i++) {
    const piece = new THREE.Mesh(paperShredGeo, paperShredMat);
    piece.position.set(
      centerX + (Math.random() - 0.5) * 1.6,
      centerY + (Math.random() - 0.5) * 1.6,
      (Math.random() - 0.5) * 2.0
    );
    worldGroup.add(piece);
    confettiParticles.push({
      mesh: piece,
      vx: (Math.random() - 0.5) * 9.0,
      vy: (Math.random() - 0.5) * 7.0,
      vz: (Math.random() - 0.5) * 7.0,
      rx: (Math.random() - 0.5) * 14.0,
      ry: (Math.random() - 0.5) * 14.0,
      life: 2.2 + Math.random() * 1.5
    });
  }
}

// ============================================================================
// 8. REALISTIC NATURAL SKY ATMOSPHERE & CLOUD WHITEOUT UPDATES
// ============================================================================
const goldenTop = new THREE.Color(0x1d4ed8); // Bright azure blue
const goldenMid = new THREE.Color(0x38bdf8); // Bright sky blue
const goldenHor = new THREE.Color(0xbae6fd); // Pale cyan horizon
const goldenFog = new THREE.Color(0x7dd3fc); // Soft sky blue fog

const sunsetTop = new THREE.Color(0x1e3a8a); // Royal blue
const sunsetMid = new THREE.Color(0x60a5fa); // Sky blue
const sunsetHor = new THREE.Color(0xfb923c); // Warm golden horizon
const sunsetFog = new THREE.Color(0xfed7aa); // Warm haze

const duskTop = new THREE.Color(0x0f172a); // Deep twilight navy
const duskMid = new THREE.Color(0x334155); // Slate blue (no purple!)
const duskHor = new THREE.Color(0xf97316); // Golden orange horizon
const duskFog = new THREE.Color(0xfed7aa); // Soft warm haze

let cloudWhiteoutTimer = 0;
let cloudWhiteoutEl = null;

export function triggerCloudWhiteout() {
  cloudWhiteoutTimer = 1.05; // ~1 second realistic cloud white-out
}

export function updateEnvironment(dt, t, planePos) {
  // Update shader clocks
  skyDome.uniforms.uTime.value = t;
  cloudShaderSystem.uniforms.uTime.value = t;
  waterSystem.uniforms.uTime.value = t;

  // Keep sky dome centered on camera
  skyDome.mesh.position.copy(camera.position);

  // Move directional sun shadow frustum smoothly with plane so shadows stay soft & crisp
  if (planePos) {
    const focusX = planePos.x + 8;
    dirLight.target.position.set(focusX, -2, -4);
    dirLight.position.set(
      focusX + sunDirection.x * 55,
      sunDirection.y * 55 + 14,
      sunDirection.z * 55
    );
    dirLight.target.updateMatrixWorld();
  }

  // Subtle aerial parallax on far distant ridge layer
  distantParallaxLayer.position.x = 105 + camera.position.x * 0.28;

  // Billboard volumetric cloud puffs gently toward camera + slow drift
  const camQuat = camera.quaternion;
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i];
    c.group.position.x -= c.driftSpeed * dt;
    c.group.position.y = c.baseY + Math.sin(t * 0.45 + c.phase) * 0.18;
    if (c.cooldown > 0) c.cooldown -= dt;

    for (let p = 0; p < c.puffs.length; p++) {
      c.puffs[p].quaternion.copy(camQuat);
    }
  }

  // Billboard & drift wispy fog patches
  for (let i = 0; i < fogPatches.length; i++) {
    const fp = fogPatches[i];
    fp.mesh.position.x -= fp.speed * dt;
    fp.mesh.quaternion.copy(camQuat);
  }

  // Move tiny highway traffic cars on Delhi side
  for (let i = 0; i < highwayCars.length; i++) {
    const car = highwayCars[i];
    car.mesh.position.x += car.dir * car.speed * dt;
    if (car.mesh.position.x > 54) car.mesh.position.x = -85;
    if (car.mesh.position.x < -85) car.mesh.position.x = 54;
    const cx = car.mesh.position.x;
    const cz = -22 + Math.sin(cx * 0.03) * 8 + car.dir * 0.45;
    car.mesh.position.z = cz;
    car.mesh.position.y = getTerrainHeight(cx, cz) + 0.22;
  }

  // Detect plane flying through pass-through clouds -> trigger 1-sec whiteout
  if (planePos) {
    for (let i = 0; i < passThroughClouds.length; i++) {
      const pc = passThroughClouds[i];
      if (pc.cooldown > 0) continue;
      const dx = planePos.x - pc.group.position.x;
      const dy = planePos.y - pc.group.position.y;
      const dz = planePos.z - pc.group.position.z;
      if (dx * dx + dy * dy + dz * dz < pc.radius * pc.radius) {
        pc.cooldown = 8.0;
        triggerCloudWhiteout();
        break;
      }
    }
  }

  // Update 1-sec whiteout screen overlay opacity
  if (!cloudWhiteoutEl) {
    cloudWhiteoutEl = document.getElementById('cloud-whiteout-overlay');
  }
  if (cloudWhiteoutEl) {
    if (cloudWhiteoutTimer > 0) {
      cloudWhiteoutTimer = Math.max(0, cloudWhiteoutTimer - dt);
      // Smooth bell curve: quick fade in (0.18s), hold milky white, smooth fade out
      const elapsed = 1.05 - cloudWhiteoutTimer;
      let alpha = 0;
      if (elapsed < 0.2) {
        alpha = smoothstep(0, 0.2, elapsed) * 0.92;
      } else if (elapsed < 0.6) {
        alpha = 0.92;
      } else {
        alpha = (1.0 - smoothstep(0.6, 1.05, elapsed)) * 0.92;
      }
      cloudWhiteoutEl.style.opacity = alpha.toFixed(3);
    } else if (cloudWhiteoutEl.style.opacity !== '0') {
      cloudWhiteoutEl.style.opacity = '0';
    }
  }

  // Update sun halo & optical lens flare
  const flareStrength = Math.max(0.45, dirLight.intensity / 1.55);
  sunSystem.update(camera, sunDirection, 0xfff1d6, flareStrength);
}

export function updateDayNightCycle(progress, hudElements = {}) {
  const { hudSkyIconEl, hudSkyLabelEl } = hudElements;
  const fogCol = new THREE.Color();

  if (progress < 0.48) {
    // 5 PM Golden Hour in Delhi/Bengal
    const t = progress / 0.48;
    skyDome.uniforms.uTopColor.value.lerpColors(goldenTop, sunsetTop, t * 0.35);
    skyDome.uniforms.uMidColor.value.lerpColors(goldenMid, sunsetMid, t * 0.35);
    skyDome.uniforms.uHorizonColor.value.lerpColors(goldenHor, sunsetHor, t * 0.35);
    fogCol.lerpColors(goldenFog, sunsetFog, t * 0.35);

    sunDirection.set(0.55, THREE.MathUtils.lerp(0.24, 0.18, t), -0.80).normalize();
    dirLight.color.setHex(0xffd9a0);
    dirLight.intensity = 1.25;
    hemiLight.intensity = 0.72;
    if (hudSkyIconEl) hudSkyIconEl.textContent = '🌤️';
    if (hudSkyLabelEl) hudSkyLabelEl.textContent = 'Golden Hour';
  } else if (progress < 0.82) {
    // Rich 5:30 PM Bengal Sunset over Padma & Dhaka
    const t = (progress - 0.48) / 0.34;
    skyDome.uniforms.uTopColor.value.lerpColors(goldenTop, sunsetTop, 0.35 + t * 0.65);
    skyDome.uniforms.uMidColor.value.lerpColors(goldenMid, sunsetMid, 0.35 + t * 0.65);
    skyDome.uniforms.uHorizonColor.value.lerpColors(goldenHor, sunsetHor, 0.35 + t * 0.65);
    fogCol.lerpColors(goldenFog, sunsetFog, 0.35 + t * 0.65);

    sunDirection.set(0.58, THREE.MathUtils.lerp(0.18, 0.11, t), -0.80).normalize();
    dirLight.color.setHex(0xffc988);
    dirLight.intensity = THREE.MathUtils.lerp(1.25, 1.05, t);
    hemiLight.intensity = THREE.MathUtils.lerp(0.72, 0.58, t);
    if (hudSkyIconEl) hudSkyIconEl.textContent = '🌅';
    if (hudSkyLabelEl) hudSkyLabelEl.textContent = '5 PM Sunset';
  } else {
    // Warm Twilight Dusk arriving over Gopalganj
    const t = Math.min(1, (progress - 0.82) / 0.18);
    skyDome.uniforms.uTopColor.value.lerpColors(sunsetTop, duskTop, t);
    skyDome.uniforms.uMidColor.value.lerpColors(sunsetMid, duskMid, t);
    skyDome.uniforms.uHorizonColor.value.lerpColors(sunsetHor, duskHor, t);
    fogCol.lerpColors(sunsetFog, duskFog, t);

    sunDirection.set(0.60, THREE.MathUtils.lerp(0.11, 0.06, t), -0.80).normalize();
    dirLight.color.setHex(0xffb570);
    dirLight.intensity = THREE.MathUtils.lerp(1.28, 0.95, t);
    hemiLight.intensity = THREE.MathUtils.lerp(0.58, 0.48, t);
    if (hudSkyIconEl) hudSkyIconEl.textContent = '🌇';
    if (hudSkyLabelEl) hudSkyLabelEl.textContent = 'Twilight Dusk';
  }

  skyDome.uniforms.uSunDir.value.copy(sunDirection);
  skyDome.uniforms.uGroundHazeColor.value.copy(fogCol);
  cloudShaderSystem.uniforms.uSunDir.value.copy(sunDirection);
  cloudShaderSystem.uniforms.uFogColor.value.copy(fogCol);
  waterSystem.uniforms.uSunDir.value.copy(sunDirection);
  waterSystem.uniforms.uSkyColor.value.copy(skyDome.uniforms.uMidColor.value);
  waterSystem.uniforms.uFogColor.value.copy(fogCol);

  scene.background = fogCol;
  if (scene.fog) {
    scene.fog.color.copy(fogCol);
  }
}

export function renderFrame() {
  dofProcessor.render();
}

export function handleEnvironmentResize(w, h) {
  const pr = Math.min(window.devicePixelRatio || 1, 2);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(pr);
  dofProcessor.resize(w, h, pr);
}
