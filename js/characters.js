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

export function createKormiCharacter(shirtColor) {
  const kormi = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirtColor,
    roughness: 0.55
  });

  // Chibi body
  const torso = createCapsuleMesh(0.28, 0.42, shirtMat, 8, 10);
  torso.position.y = 0.85;
  kormi.add(torso);

  // Chibi head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), matSkinFair);
  head.position.y = 1.45;
  kormi.add(head);

  // Hair cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    matOutlineDark
  );
  hair.position.set(0, 1.5, -0.03);
  kormi.add(hair);

  // Raised arm holding a colorful flower
  const flowerGroup = new THREE.Group();
  flowerGroup.position.set(0.38, 1.25, 0.15);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.35, 6),
    new THREE.MeshStandardMaterial({ color: 0x16a34a })
  );
  stem.position.y = 0.15;
  const bloom = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 10),
    new THREE.MeshStandardMaterial({
      color: Math.random() < 0.5 ? 0xfbbf24 : 0xf42a41,
      emissive: 0x331100
    })
  );
  bloom.position.y = 0.34;
  flowerGroup.add(stem, bloom);
  kormi.add(flowerGroup);

  return { group: kormi, flower: flowerGroup };
}

export function createOfficialCharacter(coatColor) {
  const person = new THREE.Group();

  // Legs
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 8), legMat);
  legL.position.set(-0.2, 0.45, 0);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 8), legMat);
  legR.position.set(0.2, 0.45, 0);
  person.add(legL, legR);

  // Jacket / Suit torso
  const coat = createCapsuleMesh(0.38, 0.65, new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.5 }), 8, 12);
  coat.position.y = 1.35;
  coat.traverse((child) => { if (child.isMesh) child.castShadow = true; });
  person.add(coat);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), matSkinFair);
  head.position.y = 2.15;
  person.add(head);

  // Hair
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.44, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
    matOutlineDark
  );
  hair.position.set(0, 2.2, -0.04);
  person.add(hair);

  // Waving right arm
  const armWave = createCapsuleMesh(0.11, 0.55, new THREE.MeshStandardMaterial({ color: coatColor }), 6, 8);
  armWave.position.set(0.55, 1.85, 0.15);
  armWave.rotation.z = -2.2;
  person.add(armWave);

  return { group: person, arm: armWave };
}
