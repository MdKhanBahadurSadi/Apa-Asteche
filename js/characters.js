import {
  matOutlineDark,
  matGold,
  matSkinFair,
  matHairGreyBlack,
  matHairSilverHighlight,
  matSareeWhite,
  matSareeLightGreen,
  matSuitcaseBrown,
  createCapsuleMesh,
  createSareeClothTexture
} from './textures.js';

const THREE = window.THREE;

export function createApaCharacter() {
  const apaRoot = new THREE.Group();
  apaRoot.name = 'ApaCharacter';

  // 1. TRANSFORMATION: Chibi proportions (big head, cute compact body, slightly chubby)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0, 0);
  apaRoot.add(bodyGroup);

  // Seated white saree draped lower body + light green border trim
  const sareeSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.64, 0.56, 20),
    matSareeWhite
  );
  sareeSkirt.position.set(0, 0.28, 0);
  sareeSkirt.scale.set(1.12, 1.0, 0.95);
  sareeSkirt.castShadow = true;
  bodyGroup.add(sareeSkirt);

  // Light green saree border band along bottom & wrap edge
  const greenHemBorder = new THREE.Mesh(
    new THREE.TorusGeometry(0.59, 0.055, 10, 24),
    matSareeLightGreen
  );
  greenHemBorder.rotation.x = Math.PI / 2;
  greenHemBorder.position.set(0, 0.05, 0);
  greenHemBorder.scale.set(1.12, 0.95, 1);
  bodyGroup.add(greenHemBorder);

  // Upper torso draped in white saree with light green anchal/border sash
  const torso = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 20, 18),
    matSareeWhite
  );
  torso.position.set(0, 0.72, 0.02);
  torso.scale.set(1.16, 0.96, 0.96);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Diagonal light green saree border (anchal) across shoulder & torso
  const anchalSash = new THREE.Mesh(
    new THREE.TorusGeometry(0.43, 0.052, 10, 22, Math.PI * 1.15),
    matSareeLightGreen
  );
  anchalSash.position.set(0.02, 0.76, 0.05);
  anchalSash.rotation.set(0.45, 0.35, -0.75);
  bodyGroup.add(anchalSash);

  // Flowing saree pallu/end fabric (subdivided cloth mesh for natural wind wave physics)
  const sareeFlowGroup = new THREE.Group();
  sareeFlowGroup.position.set(-0.34, 0.85, -0.1);
  const sareeClothTex = createSareeClothTexture();
  const sareeClothGeo = new THREE.PlaneGeometry(1.05, 0.52, 14, 4);
  // Shift geometry so X=0 is pinned at shoulder and extends to -1.05 behind her
  sareeClothGeo.translate(-0.525, 0, 0);
  sareeClothGeo.rotateX(Math.PI / 2);
  const sareeClothBasePos = new Float32Array(sareeClothGeo.attributes.position.array);
  const sareeClothMat = new THREE.MeshStandardMaterial({
    map: sareeClothTex,
    roughness: 0.55,
    side: THREE.DoubleSide
  });
  const palluMesh = new THREE.Mesh(sareeClothGeo, sareeClothMat);
  palluMesh.position.set(0, -0.02, -0.06);
  palluMesh.rotation.z = 0.16;
  palluMesh.castShadow = true;
  sareeFlowGroup.add(palluMesh);
  bodyGroup.add(sareeFlowGroup);

  // Left arm (holding small brown suitcase)
  const leftArmGroup = new THREE.Group();
  leftArmGroup.position.set(0.46, 0.82, 0.14);
  const leftSleeve = createCapsuleMesh(0.13, 0.28, matSareeWhite, 8, 10);
  leftSleeve.position.set(0.06, -0.14, 0.1);
  leftSleeve.rotation.set(0.55, 0.2, -0.25);
  leftArmGroup.add(leftSleeve);

  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), matSkinFair);
  leftHand.position.set(0.12, -0.32, 0.25);
  leftArmGroup.add(leftHand);

  // Small brown suitcase held in hand
  const suitcaseGroup = new THREE.Group();
  suitcaseGroup.position.set(0.14, -0.48, 0.38);
  const suitcaseBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.3, 0.22),
    matSuitcaseBrown
  );
  suitcaseBox.castShadow = true;
  suitcaseGroup.add(suitcaseBox);

  // Gold suitcase latches & handle
  const latchL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.24), matGold);
  latchL.position.set(-0.1, 0.06, 0);
  const latchR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.24), matGold);
  latchR.position.set(0.1, 0.06, 0);
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.022, 8, 14, Math.PI),
    matOutlineDark
  );
  handle.position.set(0, 0.15, 0);
  suitcaseGroup.add(latchL, latchR, handle);
  leftArmGroup.add(suitcaseGroup);
  bodyGroup.add(leftArmGroup);

  // Right arm (waving warmly to supporters!)
  const rightWaveGroup = new THREE.Group();
  rightWaveGroup.position.set(-0.46, 0.84, 0.12);
  const rightSleeve = createCapsuleMesh(0.13, 0.32, matSareeWhite, 8, 10);
  rightSleeve.position.set(-0.12, 0.18, 0.12);
  rightSleeve.rotation.set(-0.4, -0.2, 0.65);
  rightWaveGroup.add(rightSleeve);

  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), matSkinFair);
  rightHand.position.set(-0.26, 0.42, 0.22);
  rightWaveGroup.add(rightHand);
  bodyGroup.add(rightWaveGroup);

  // 2. HEAD GROUP: Chibi big round head with recognizable likeness
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.46, 0.05);
  apaRoot.add(headGroup);

  // Round fair-skinned head
  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.64, 28, 24),
    matSkinFair
  );
  cranium.scale.set(1.06, 0.98, 0.98);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Soft rosy cheeks for cute Pixar charm
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.28 });
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), cheekMat);
  cheekL.position.set(-0.34, -0.1, 0.53);
  cheekL.scale.set(1.2, 0.75, 0.3);
  const cheekR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), cheekMat);
  cheekR.position.set(0.34, -0.1, 0.53);
  cheekR.scale.set(1.2, 0.75, 0.3);
  headGroup.add(cheekL, cheekR);

  // Small pearl earrings on both ears
  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xfffef7,
    roughness: 0.15,
    metalness: 0.25
  });
  const pearlL = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), pearlMat);
  pearlL.position.set(-0.68, -0.1, 0.02);
  const pearlR = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), pearlMat);
  pearlR.position.set(0.68, -0.1, 0.02);
  headGroup.add(pearlL, pearlR);

  // Signature short, neat, side-parted grey-black hair
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.67, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.58),
    matHairGreyBlack
  );
  hairCap.position.set(0, 0.05, -0.04);
  hairCap.rotation.x = -0.12;
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  // Side-parted neat bangs & back bob contour (grey-black with subtle silver streaks)
  const sidePartSweep = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.22, 0.25),
    matHairGreyBlack
  );
  sidePartSweep.position.set(0.12, 0.34, 0.53);
  sidePartSweep.rotation.set(0.2, 0.1, -0.14);
  headGroup.add(sidePartSweep);

  const silverStreak = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.12, 0.12),
    matHairSilverHighlight
  );
  silverStreak.position.set(-0.35, 0.28, 0.45);
  silverStreak.rotation.z = 0.25;
  headGroup.add(silverStreak);

  const backBob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.64, 0.56, 0.42, 20),
    matHairGreyBlack
  );
  backBob.position.set(0, 0.05, -0.16);
  backBob.rotation.x = 0.14;
  backBob.castShadow = true;
  headGroup.add(backBob);

  // Subtle wind-fluttering back hair strands
  const hairFlowGeo = new THREE.PlaneGeometry(0.56, 0.34, 8, 3);
  hairFlowGeo.translate(-0.28, 0, 0);
  const hairFlowBasePos = new Float32Array(hairFlowGeo.attributes.position.array);
  const hairFlowMat = new THREE.MeshStandardMaterial({
    color: 0x2f3542,
    roughness: 0.65,
    side: THREE.DoubleSide
  });
  const hairFlowMesh = new THREE.Mesh(hairFlowGeo, hairFlowMat);
  hairFlowMesh.position.set(-0.32, -0.05, -0.32);
  hairFlowMesh.rotation.y = 0.45;
  hairFlowMesh.castShadow = true;
  headGroup.add(hairFlowMesh);

  // Eyebrows (expressive, warm, confident arch)
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.04), matHairGreyBlack);
  browL.position.set(-0.22, 0.14, 0.61);
  browL.rotation.z = 0.06;
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.04), matHairGreyBlack);
  browR.position.set(0.22, 0.14, 0.61);
  browR.rotation.z = -0.06;
  headGroup.add(browL, browR);

  // Eyes behind glasses
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111827 });

  const eyeWhiteL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), eyeWhiteMat);
  eyeWhiteL.position.set(-0.22, 0.02, 0.59);
  eyeWhiteL.scale.set(1.15, 0.95, 0.45);

  const pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), pupilMat);
  pupilL.position.set(-0.22, 0.02, 0.62);

  const eyeWhiteR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), eyeWhiteMat);
  eyeWhiteR.position.set(0.22, 0.02, 0.59);
  eyeWhiteR.scale.set(1.15, 0.95, 0.45);

  const pupilR = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), pupilMat);
  pupilR.position.set(0.22, 0.02, 0.62);
  headGroup.add(eyeWhiteL, pupilL, eyeWhiteR, pupilR);

  // Thin black rectangular frame glasses
  const glassesFrameGroup = new THREE.Group();
  glassesFrameGroup.position.set(0, 0.02, 0.63);

  const lensBorderMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
  const lensGlassMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.22
  });

  // Left rectangular rim & lens
  const rimTopL = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.026, 0.03), lensBorderMat);
  rimTopL.position.set(-0.22, 0.075, 0);
  const rimBotL = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.026, 0.03), lensBorderMat);
  rimBotL.position.set(-0.22, -0.065, 0);
  const rimLeftL = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.16, 0.03), lensBorderMat);
  rimLeftL.position.set(-0.345, 0.005, 0);
  const rimRightL = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.16, 0.03), lensBorderMat);
  rimRightL.position.set(-0.095, 0.005, 0);
  const glassPaneL = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.12), lensGlassMat);
  glassPaneL.position.set(-0.22, 0.005, -0.005);

  // Right rectangular rim & lens
  const rimTopR = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.026, 0.03), lensBorderMat);
  rimTopR.position.set(0.22, 0.075, 0);
  const rimBotR = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.026, 0.03), lensBorderMat);
  rimBotR.position.set(0.22, -0.065, 0);
  const rimLeftR = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.16, 0.03), lensBorderMat);
  rimLeftR.position.set(0.095, 0.005, 0);
  const rimRightR = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.16, 0.03), lensBorderMat);
  rimRightR.position.set(0.345, 0.005, 0);
  const glassPaneR = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.12), lensGlassMat);
  glassPaneR.position.set(0.22, 0.005, -0.005);

  // Nose bridge
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.022, 0.025), lensBorderMat);
  bridge.position.set(0, 0.035, 0);

  // Temple arms extending back to ears
  const templeL = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.56), lensBorderMat);
  templeL.position.set(-0.35, 0.03, -0.28);
  const templeR = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.56), lensBorderMat);
  templeR.position.set(0.35, 0.03, -0.28);

  glassesFrameGroup.add(
    rimTopL, rimBotL, rimLeftL, rimRightL, glassPaneL,
    rimTopR, rimBotR, rimLeftR, rimRightR, glassPaneR,
    bridge, templeL, templeR
  );
  headGroup.add(glassesFrameGroup);

  // Soft rounded nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), matSkinFair);
  nose.position.set(0, -0.08, 0.65);
  nose.scale.set(0.95, 0.85, 1.1);
  headGroup.add(nose);

  // Confident slight smile
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.15, -0.24, 0.61),
    new THREE.Vector3(0.0, -0.29, 0.64),
    new THREE.Vector3(0.15, -0.24, 0.61)
  ]);
  const smileTube = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 12, 0.024, 8, false),
    new THREE.MeshBasicMaterial({ color: 0x9f1239 })
  );
  headGroup.add(smileTube);

  // Face APA toward right (+X) flight direction while keeping eyes/smile visible in 2.5D view
  apaRoot.rotation.y = Math.PI * 0.36;

  return {
    root: apaRoot,
    head: headGroup,
    waveArm: rightWaveGroup,
    sareeFlow: sareeFlowGroup,
    sareeClothGeo,
    sareeClothBasePos,
    hairFlowGeo,
    hairFlowBasePos,
    suitcase: suitcaseGroup
  };
}

const crowdSkinColors = [0x7b4932, 0x925b3b, 0xa96f4c, 0xc1845e, 0xd29a73];
const crowdHairColors = [0x171614, 0x29231f, 0x3a3029, 0x77746d];

function makeHandheldWelcomeSign() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#006a4e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#f4d06f';
  ctx.lineWidth = 7;
  ctx.strokeRect(5, 5, 246, 118);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px "Hind Siliguri", sans-serif';
  ctx.fillText('আপাকে স্বাগতম', 128, 65);
  const sign = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.39),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), side: THREE.DoubleSide })
  );
  board.castShadow = true;
  board.position.set(0, 1.15, 0.31);
  sign.add(board);
  return sign;
}

function makeClothingMaterial(color, roughness = 0.82) {
  return new THREE.MeshStandardMaterial({ color, roughness });
}

function addSmilingFace(person, skinMat, hairMat, isOlder, isWoman) {
  const head = new THREE.Group();
  head.position.set(0, 1.62, 0.02);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 14), skinMat);
  face.scale.set(0.91, 1.05, 0.85);
  face.castShadow = true;
  head.add(face);

  const earGeo = new THREE.SphereGeometry(0.075, 9, 8);
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.position.set(-0.27, -0.015, 0.015);
  const earR = earL.clone();
  earR.position.x = 0.27;
  head.add(earL, earR);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.53),
    hairMat
  );
  hairCap.position.set(0, 0.035, -0.015);
  head.add(hairCap);

  if (isWoman) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 9), hairMat);
    bun.position.set(0, 0.02, -0.23);
    head.add(bun);
    const sideLock = new THREE.Mesh(new THREE.SphereGeometry(0.095, 9, 8), hairMat);
    sideLock.scale.set(0.75, 1.7, 0.8);
    sideLock.position.set(-0.22, -0.12, 0.04);
    head.add(sideLock);
  } else if (isOlder) {
    // Short silver sideburns give some older men a distinct silhouette.
    for (const side of [-1, 1]) {
      const sideburn = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.17, 0.08), hairMat);
      sideburn.position.set(side * 0.24, -0.12, 0.12);
      head.add(sideburn);
    }
  }

  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xfff7e9 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x211915 });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeWhiteMat);
    eye.scale.set(1.15, 0.85, 0.45);
    eye.position.set(side * 0.095, -0.015, 0.238);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 7, 7), pupilMat);
    pupil.position.set(side * 0.095, -0.017, 0.258);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.025), hairMat);
    brow.position.set(side * 0.097, 0.067, 0.235);
    brow.rotation.z = side * -0.08;
    head.add(eye, pupil, brow);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.047, 8, 7), skinMat);
  nose.scale.set(0.8, 0.9, 0.75);
  nose.position.set(0, -0.075, 0.25);
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.075, -0.145, 0.239),
    new THREE.Vector3(0, -0.175, 0.255),
    new THREE.Vector3(0.075, -0.145, 0.239)
  ]);
  const smile = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 8, 0.012, 5, false),
    new THREE.MeshBasicMaterial({ color: 0x6b2c2c })
  );
  head.add(nose, smile);
  person.add(head);
  return head;
}

// Helper to create 3D shoes for realistic human figures
function createHumanShoes(person, shoeColor = 0x171614) {
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.4 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });

  for (const side of [-1, 1]) {
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(side * 0.13, 0.04, 0.06);

    // Shoe body
    const shoeBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.32), shoeMat);
    shoeBody.castShadow = true;

    // Rounded toe tip
    const toeTip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 10), shoeMat);
    toeTip.rotation.x = Math.PI / 2;
    toeTip.position.set(0, 0, 0.12);

    // Sole
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.35), soleMat);
    sole.position.y = -0.05;

    shoeGroup.add(shoeBody, toeTip, sole);
    person.add(shoeGroup);
  }
}

export function createKormiCharacter(shirtColor, variant = 0) {
  const person = new THREE.Group();
  const isWoman = variant % 2 === 1;
  const age = variant % 7 === 0 ? 'older' : variant % 5 === 0 ? 'young' : 'adult';
  const isOlder = age === 'older';
  const hasMujibCoat = !isWoman && variant % 3 === 0;
  const hasCap = !isWoman && variant % 4 === 1;

  const hairColor = crowdHairColors[isOlder ? 3 : (variant * 3) % 3];
  const skinMat = new THREE.MeshStandardMaterial({
    color: crowdSkinColors[(variant * 3 + 1) % crowdSkinColors.length],
    roughness: 0.72
  });
  const hairMat = makeClothingMaterial(hairColor, 0.9);
  const shirtMat = makeClothingMaterial(shirtColor);
  const lowerMat = makeClothingMaterial(isWoman ? [0x315d48, 0x693f5f, 0x8a4b32, 0x34556a][variant % 4] : [0x33463f, 0x554a3e, 0x3a4c63][variant % 3]);

  // 1. Realistic Legs & Pants
  const legs = new THREE.Group();
  const legL = new THREE.Group();
  legL.position.set(-0.13, 0.62, 0);
  const leftShin = createCapsuleMesh(0.09, 0.52, lowerMat, 8, 10);
  leftShin.position.y = -0.22;
  legL.add(leftShin);

  const legR = new THREE.Group();
  legR.position.set(0.13, 0.62, 0);
  const rightShin = createCapsuleMesh(0.09, 0.52, lowerMat, 8, 10);
  rightShin.position.y = -0.22;
  legR.add(rightShin);
  legs.add(legL, legR);
  person.add(legs);

  // 3D Leather Shoes / Sandals
  createHumanShoes(person, isWoman ? 0x451a03 : 0x171614);

  // 2. Torso & Upper Body
  const lowerBody = new THREE.Mesh(
    new THREE.CylinderGeometry(isWoman ? 0.3 : 0.25, isWoman ? 0.36 : 0.31, isWoman ? 0.78 : 0.68, 14),
    isWoman && variant % 4 < 2 ? shirtMat : lowerMat
  );
  lowerBody.position.y = isWoman ? 0.49 : 0.43;
  lowerBody.castShadow = true;
  person.add(lowerBody);

  const torsoLength = isWoman ? 0.5 : 0.58;
  const torso = createCapsuleMesh(isWoman ? 0.24 : 0.255, torsoLength, shirtMat, 8, 11);
  torso.position.set(0, 1.02, 0.01);
  torso.traverse((mesh) => { if (mesh.isMesh) mesh.castShadow = true; });
  person.add(torso);

  // Iconic Mujib Coat (Sleeveless black/dark vest over panjabi) or Collar/Dupatta
  if (hasMujibCoat) {
    const vestMat = makeClothingMaterial(0x18181b, 0.45);
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.64, 0.42), vestMat);
    vest.position.set(0, 1.05, 0.02);
    vest.castShadow = true;
    person.add(vest);

    // Silver Buttons on Vest
    for (let b = 0; b < 3; b++) {
      const button = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), matGold);
      button.position.set(0.04, 0.88 + b * 0.14, 0.23);
      person.add(button);
    }
  }

  if (!isWoman) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.025, 6, 12), shirtMat);
    collar.position.set(0, 1.31, 0.025);
    collar.rotation.x = Math.PI / 2;
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.25, 0.018), makeClothingMaterial(0xe8dcc8));
    placket.position.set(0, 1.13, 0.29);
    person.add(collar, placket);
  } else {
    const drapeMat = makeClothingMaterial(variant % 3 === 1 ? 0x006a4e : (variant % 3 === 0 ? 0xc94c5c : 0xe4bd72));
    if (variant % 4 < 2) {
      const pallu = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 0.025), drapeMat);
      pallu.position.set(-0.16, 1.02, 0.3);
      pallu.rotation.z = -0.25;
      person.add(pallu);
      const waistBand = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 5, 16), drapeMat);
      waistBand.position.y = 0.78;
      waistBand.rotation.x = Math.PI / 2;
      person.add(waistBand);
    } else {
      const dupatta = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.73, 0.035), drapeMat);
      dupatta.position.set(0.17, 1.0, 0.3);
      dupatta.rotation.z = 0.28;
      person.add(dupatta);
    }
  }

  // 3. Neck & Face Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.16, 10), skinMat);
  neck.position.set(0, 1.38, 0.01);
  person.add(neck);

  const head = addSmilingFace(person, skinMat, hairMat, isOlder, isWoman);
  if (age === 'young') person.scale.setScalar(0.88);
  if (isOlder) person.scale.setScalar(0.94);

  // 4. Arms & Hands
  const armMat = hasMujibCoat ? makeClothingMaterial(shirtColor) : shirtMat;
  function makeArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.29, 1.22, 0.02);
    const upper = createCapsuleMesh(0.085, 0.28, armMat, 7, 8);
    upper.position.set(0, -0.17, 0);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.32, 0);
    const forearm = createCapsuleMesh(0.067, 0.25, armMat, 7, 8);
    forearm.position.y = -0.13;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.078, 9, 8), skinMat);
    hand.position.y = -0.29;
    pivot.add(upper, elbow);
    elbow.add(forearm, hand);
    person.add(pivot);
    return { pivot, elbow, hand };
  }

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  const actionCycle = ['wave', 'wave', 'flower', 'banner', 'cheer', 'wave', 'flower', 'wave'];
  const action = actionCycle[variant % actionCycle.length];
  const rightProp = new THREE.Group();
  rightProp.position.set(0, -0.29, 0.01);
  rightArm.elbow.add(rightProp);

  let flower = null;
  let sign = null;
  if (action === 'flower') {
    flower = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.33, 6), makeClothingMaterial(0x2c7a48));
    stem.position.y = 0.16;
    const bloomColor = variant % 2 ? 0xe5a83c : 0xc94e62;
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), makeClothingMaterial(bloomColor));
    bloom.position.y = 0.34;
    flower.add(stem, bloom);
    flower.rotation.z = -2.45;
    rightProp.add(flower);
  } else if (action === 'banner') {
    sign = makeHandheldWelcomeSign();
    person.add(sign);
  }

  if (action === 'banner') {
    leftArm.pivot.rotation.z = 0.9;
    rightArm.pivot.rotation.z = -0.9;
  } else {
    leftArm.pivot.rotation.z = action === 'cheer' ? -2.25 : -0.12;
  }
  rightArm.pivot.rotation.z = ['flower', 'cheer', 'wave'].includes(action) ? 2.42 : 0.1;

  return {
    group: person,
    head,
    flower,
    sign,
    leftArm: leftArm.pivot,
    rightArm: rightArm.pivot,
    leftElbow: leftArm.elbow,
    rightElbow: rightArm.elbow,
    legL,
    legR,
    action,
    rightArmBase: rightArm.pivot.rotation.z,
    leftArmBase: leftArm.pivot.rotation.z,
    age,
    gender: isWoman ? 'woman' : 'man'
  };
}

export function createOfficialCharacter(coatColor) {
  const person = new THREE.Group();
  const skinMat = matSkinFair;

  // 1. Realistic Pants & Formal Shoes
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const legL = new THREE.Group();
  legL.position.set(-0.16, 0.65, 0);
  const shinL = createCapsuleMesh(0.1, 0.58, legMat, 8, 10);
  shinL.position.y = -0.26;
  legL.add(shinL);

  const legR = new THREE.Group();
  legR.position.set(0.16, 0.65, 0);
  const shinR = createCapsuleMesh(0.1, 0.58, legMat, 8, 10);
  shinR.position.y = -0.26;
  legR.add(shinR);
  person.add(legL, legR);

  // Black 3D Formal Dress Shoes
  createHumanShoes(person, 0x0f172a);

  // 2. Realistic Suit Torso, Shirt & Tie
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.45 });
  const coat = createCapsuleMesh(0.32, 0.72, coatMat, 10, 14);
  coat.position.set(0, 1.28, 0);
  coat.castShadow = true;
  person.add(coat);

  // Inner White Dress Shirt
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, 0.12), makeClothingMaterial(0xffffff));
  shirt.position.set(0, 1.28, 0.18);
  person.add(shirt);

  // Suit Lapels (Left & Right)
  const lapelMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.3 });
  const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.06), lapelMat);
  lapelL.position.set(-0.14, 1.34, 0.22);
  lapelL.rotation.z = -0.15;
  const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.06), lapelMat);
  lapelR.position.set(0.14, 1.34, 0.22);
  lapelR.rotation.z = 0.15;
  person.add(lapelL, lapelR);

  // Red/Gold Formal Tie
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.38, 0.025), makeClothingMaterial(0xd97706));
  tie.position.set(0, 1.24, 0.25);
  person.add(tie);

  // Silver Suit Buttons & Belt Buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.36), makeClothingMaterial(0x18181b));
  belt.position.set(0, 0.92, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.38), matGold);
  buckle.position.set(0, 0.92, 0.01);
  person.add(belt, buckle);

  // 3. Defined Neck & Realistic Face Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.18, 12), skinMat);
  neck.position.set(0, 1.68, 0);
  person.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.95, 0);

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), skinMat);
  face.scale.set(0.92, 1.06, 0.88);
  face.castShadow = true;
  headGroup.add(face);

  // Ears
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), skinMat);
  earL.position.set(-0.29, 0, 0.02);
  const earR = earL.clone();
  earR.position.x = 0.29;
  headGroup.add(earL, earR);

  // Styled Hair
  const hairMat = matOutlineDark;
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.33, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hairCap.position.set(0, 0.04, -0.02);
  headGroup.add(hairCap);

  // Eyes, Pupils & Eyebrows
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xfff7e9 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x171614 });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), eyeWhiteMat);
    eye.scale.set(1.15, 0.85, 0.45);
    eye.position.set(side * 0.1, -0.015, 0.26);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.024, 7, 7), pupilMat);
    pupil.position.set(side * 0.1, -0.017, 0.28);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.02, 0.025), hairMat);
    brow.position.set(side * 0.1, 0.07, 0.25);
    brow.rotation.z = side * -0.08;
    headGroup.add(eye, pupil, brow);
  }

  // Defined Nose & Smile
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 9, 8), skinMat);
  nose.position.set(0, -0.075, 0.27);
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, -0.15, 0.26),
    new THREE.Vector3(0, -0.18, 0.28),
    new THREE.Vector3(0.08, -0.15, 0.26)
  ]);
  const smile = new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 8, 0.014, 5, false),
    new THREE.MeshBasicMaterial({ color: 0x6b2c2c })
  );
  headGroup.add(nose, smile);
  person.add(headGroup);

  // 4. Arms & Waving Hand
  // Left arm at side
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.36, 1.48, 0);
  const upperL = createCapsuleMesh(0.09, 0.32, coatMat, 7, 8);
  upperL.position.y = -0.18;
  const forearmL = createCapsuleMesh(0.075, 0.28, coatMat, 7, 8);
  forearmL.position.y = -0.42;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 9, 8), skinMat);
  handL.position.y = -0.58;
  leftArmPivot.add(upperL, forearmL, handL);
  person.add(leftArmPivot);

  // Waving Right Arm
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.36, 1.48, 0);
  rightArmPivot.rotation.z = -2.2; // Initial wave angle
  const upperR = createCapsuleMesh(0.09, 0.32, coatMat, 7, 8);
  upperR.position.y = -0.18;
  const forearmR = createCapsuleMesh(0.075, 0.28, coatMat, 7, 8);
  forearmR.position.y = -0.42;
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.08, 9, 8), skinMat);
  handR.position.y = -0.58;
  rightArmPivot.add(upperR, forearmR, handR);
  person.add(rightArmPivot);

  return { group: person, arm: rightArmPivot };
}
