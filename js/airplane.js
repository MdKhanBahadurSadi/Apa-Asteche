import {
  matOutlineDark,
  matPlaneWhite,
  matBDGreen,
  matBDRed,
  matGold,
  createSignTexture,
  createCapsuleMesh
} from './textures.js';
import { createApaCharacter } from './characters.js';

const THREE = window.THREE;

export function createHeroAirplane() {
  const planeGroup = new THREE.Group();
  planeGroup.name = 'ApaPlane';

  // Main fuselage (oriented along +X nose forward)
  const fuselage = createCapsuleMesh(1.18, 4.4, matPlaneWhite, 16, 24);
  fuselage.rotation.z = Math.PI / 2;
  fuselage.scale.set(1.0, 1.0, 0.96);
  fuselage.traverse((child) => { if (child.isMesh) child.castShadow = true; });
  planeGroup.add(fuselage);

  // Bangladesh Flag Stripes along fuselage sides: Green & Red
  const greenStripeGeo = new THREE.CylinderGeometry(1.205, 1.205, 4.5, 24, 1, true, -0.22, 0.24);
  const greenStripe = new THREE.Mesh(greenStripeGeo, matBDGreen);
  greenStripe.rotation.z = Math.PI / 2;
  greenStripe.rotation.x = Math.PI * 0.42;
  planeGroup.add(greenStripe);

  const redStripeGeo = new THREE.CylinderGeometry(1.21, 1.21, 4.5, 24, 1, true, -0.22, 0.15);
  const redStripe = new THREE.Mesh(redStripeGeo, matBDRed);
  redStripe.rotation.z = Math.PI / 2;
  redStripe.rotation.x = Math.PI * 0.26;
  planeGroup.add(redStripe);

  // Bold "APA ASTECHE" / "আপা আসতেছে" sign/label on both sides of fuselage
  const sideTextTex = createSignTexture({
    width: 512,
    height: 128,
    bgTop: '#ffffff',
    bgBottom: '#f1f5f9',
    borderColor: '#006a4e',
    title: 'আপা আসতেছে',
    titleColor: '#f42a41',
    titleFont: 'bold 52px "Hind Siliguri", Poppins, sans-serif',
    stripeColor: '#006a4e'
  });
  const sideSignMat = new THREE.MeshBasicMaterial({ map: sideTextTex, side: THREE.DoubleSide });

  const textPlateFront = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), sideSignMat);
  textPlateFront.position.set(0.15, 0.25, 1.21);
  planeGroup.add(textPlateFront);

  const textPlateBack = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), sideSignMat);
  textPlateBack.position.set(0.15, 0.25, -1.21);
  textPlateBack.rotation.y = Math.PI;
  planeGroup.add(textPlateBack);

  // Cute smiling face on front nose (+X end)
  const faceGroup = new THREE.Group();
  faceGroup.position.set(3.25, 0.05, 0);

  const noseEyeL = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  noseEyeL.position.set(0.12, 0.22, 0.42);

  const noseEyeR = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  noseEyeR.position.set(0.12, 0.22, -0.42);

  // Cute rosy cheeks on plane nose
  const planeCheekMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.55 });
  const noseCheekL = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), planeCheekMat);
  noseCheekL.position.set(0.1, -0.02, 0.62);
  const noseCheekR = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), planeCheekMat);
  noseCheekR.position.set(0.1, -0.02, -0.62);

  // Smiling mouth curve on nose
  const noseSmileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, -0.16, 0.36),
    new THREE.Vector3(0.22, -0.32, 0.0),
    new THREE.Vector3(0.12, -0.16, -0.36)
  ]);
  const noseSmile = new THREE.Mesh(
    new THREE.TubeGeometry(noseSmileCurve, 12, 0.045, 8, false),
    new THREE.MeshBasicMaterial({ color: 0xf42a41 })
  );
  faceGroup.add(noseEyeL, noseEyeR, noseCheekL, noseCheekR, noseSmile);
  planeGroup.add(faceGroup);

  // Cartoon Propeller assembly at front nose (+X)
  const propGroup = new THREE.Group();
  propGroup.position.set(3.48, 0, 0);

  const spinner = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.55, 14),
    matGold
  );
  spinner.rotation.z = -Math.PI / 2;
  propGroup.add(spinner);

  const bladeGeo = new THREE.BoxGeometry(0.08, 1.85, 0.34);
  const blade1 = new THREE.Mesh(bladeGeo, matOutlineDark);
  blade1.position.x = 0.08;
  const blade2 = new THREE.Mesh(bladeGeo, matOutlineDark);
  blade2.position.x = 0.08;
  blade2.rotation.x = Math.PI / 2;
  propGroup.add(blade1, blade2);
  planeGroup.add(propGroup);

  // Main Wings (Green & White stylized cartoon wings)
  const mainWing = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.18, 7.6),
    matPlaneWhite
  );
  mainWing.position.set(0.25, -0.12, 0);
  mainWing.castShadow = true;
  planeGroup.add(mainWing);

  const wingTipGreenL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.2, 1.1), matBDGreen);
  wingTipGreenL.position.set(0.25, -0.12, 3.3);
  const wingTipGreenR = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.2, 1.1), matBDGreen);
  wingTipGreenR.position.set(0.25, -0.12, -3.3);
  planeGroup.add(wingTipGreenL, wingTipGreenR);

  // Tail Fin (Vertical stabilizer in BD Green with Red disc emblem)
  const tailFin = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 1.75, 0.18),
    matBDGreen
  );
  tailFin.position.set(-2.95, 0.85, 0);
  tailFin.rotation.z = -0.25;
  tailFin.castShadow = true;
  planeGroup.add(tailFin);

  const tailRedDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16),
    matBDRed
  );
  tailRedDisc.rotation.x = Math.PI / 2;
  tailRedDisc.position.set(-2.92, 0.92, 0);
  planeGroup.add(tailRedDisc);

  // Horizontal stabilizers
  const hTail = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.14, 2.8),
    matPlaneWhite
  );
  hTail.position.set(-3.05, 0.25, 0);
  planeGroup.add(hTail);

  // Landing gear wheels (visible when parked/landing)
  const wheelGroup = new THREE.Group();
  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelPositions = [
    [1.2, -1.32, 1.05],
    [1.2, -1.32, -1.05],
    [-1.3, -1.32, 0.9],
    [-1.3, -1.32, -0.9]
  ];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, matOutlineDark);
    w.position.set(wx, wy, wz);
    const strut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
    );
    strut.position.set(wx, wy + 0.28, wz);
    wheelGroup.add(w, strut);
  });
  planeGroup.add(wheelGroup);

  // Mount APA ON TOP of the fuselage so she is clearly visible at all times
  const apa = createApaCharacter();
  apa.root.position.set(-0.15, 1.16, 0.05);
  apa.root.scale.setScalar(0.88);
  planeGroup.add(apa.root);

  return {
    group: planeGroup,
    propeller: propGroup,
    wheels: wheelGroup,
    apa
  };
}

export const createCartoonPlane = createHeroAirplane;
