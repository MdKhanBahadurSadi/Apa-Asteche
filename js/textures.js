const THREE = window.THREE;

export function createSignTexture(options) {
  const {
    width = 512,
    height = 160,
    bgTop = '#0f172a',
    bgBottom = '#1e293b',
    borderColor = '#fbbf24',
    title = '',
    subtitle = '',
    titleColor = '#ffffff',
    subtitleColor = '#fde047',
    titleFont = 'bold 44px Poppins, sans-serif',
    subtitleFont = 'bold 28px "Hind Siliguri", Poppins, sans-serif',
    stripeColor = null
  } = options;

  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Optional flag stripe accent
  if (stripeColor) {
    ctx.fillStyle = stripeColor;
    ctx.fillRect(0, 0, 18, height);
    ctx.fillRect(width - 18, 0, 18, height);
  }

  // Rounded border frame
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (title && subtitle) {
    ctx.font = titleFont;
    ctx.fillStyle = titleColor;
    ctx.fillText(title, width / 2, height * 0.38);

    ctx.font = subtitleFont;
    ctx.fillStyle = subtitleColor;
    ctx.fillText(subtitle, width / 2, height * 0.73);
  } else if (title) {
    ctx.font = titleFont;
    ctx.fillStyle = titleColor;
    ctx.fillText(title, width / 2, height * 0.52);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Shared Materials (Stylized Pixar-like satin/matte cartoon finish)
export const matOutlineDark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
export const matPlaneWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.08 });
export const matBDGreen = new THREE.MeshStandardMaterial({ color: 0x006a4e, roughness: 0.42 });
export const matBDRed = new THREE.MeshStandardMaterial({ color: 0xf42a41, roughness: 0.42 });
export const matGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.35 });
export const matSkinFair = new THREE.MeshStandardMaterial({ color: 0xf7c9a8, roughness: 0.55 });
export const matHairGreyBlack = new THREE.MeshStandardMaterial({ color: 0x2f3542, roughness: 0.65 });
export const matHairSilverHighlight = new THREE.MeshStandardMaterial({ color: 0x747d8c, roughness: 0.55 });
export const matSareeWhite = new THREE.MeshStandardMaterial({ color: 0xfdfdfd, roughness: 0.52 });
export const matSareeLightGreen = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.48 });
export const matSuitcaseBrown = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.5 });

// Compatibility helper for Three.js r128 Capsule Geometry
export function createCapsuleMesh(radius, length, mat, capSegments = 12, radialSegments = 16) {
  const capGroup = new THREE.Group();
  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, length, radialSegments),
    mat
  );
  const topCap = new THREE.Mesh(
    new THREE.SphereGeometry(radius, radialSegments, capSegments),
    mat
  );
  topCap.position.y = length * 0.5;
  const botCap = new THREE.Mesh(
    new THREE.SphereGeometry(radius, radialSegments, capSegments),
    mat
  );
  botCap.position.y = -length * 0.5;
  capGroup.add(cyl, topCap, botCap);
  return capGroup;
}
