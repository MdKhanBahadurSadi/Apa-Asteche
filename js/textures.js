import { perlin2D, fbm2D, hash2D, smoothstep } from './noise.js';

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

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  if (stripeColor) {
    ctx.fillStyle = stripeColor;
    ctx.fillRect(0, 0, 18, height);
    ctx.fillRect(width - 18, 0, 18, height);
  }

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Crisp text drop-shadow for high contrast and readability
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;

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

  // Reset shadow
  ctx.shadowColor = 'transparent';

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 16;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// Procedural realistic weathered asphalt texture for airport runways
export function createRunwayTexture() {
  const w = 1024;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const centerDist = Math.abs(y / h - 0.5) * 2.0;
    const tireZone = Math.exp(-Math.pow((centerDist - 0.22) * 5.0, 2.0)) * 18;
    for (let x = 0; x < w; x++) {
      const grain = fbm2D(x * 0.12, y * 0.12, 3) * 24;
      const fine = (hash2D(x, y) - 0.5) * 14;
      const base = 54 + grain + fine - tireZone;
      const idx = (y * w + x) * 4;
      d[idx] = Math.max(22, Math.min(95, base));
      d[idx + 1] = Math.max(24, Math.min(98, base + 2));
      d[idx + 2] = Math.max(28, Math.min(106, base + 6));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Subtle runway shoulder lines
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.fillRect(0, 12, w, 5);
  ctx.fillRect(0, h - 17, w, 5);

  // Centerline dashed markings
  ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
  for (let x = 32; x < w - 32; x += 64) {
    ctx.fillRect(x, h / 2 - 4, 34, 8);
  }

  // Threshold piano keys on both ends
  for (let i = 0; i < 6; i++) {
    const ky = 30 + i * 34;
    ctx.fillRect(14, ky, 36, 16);
    ctx.fillRect(w - 50, ky, 36, 16);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Procedural concrete/stucco texture for real airport terminals & towers
export function createConcreteTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm2D(x * 0.06, y * 0.06, 4);
      const speckle = (hash2D(x * 1.3, y * 1.7) - 0.5) * 14;
      const streak = perlin2D(x * 0.14, y * 0.018) * 10;
      const val = 198 + n * 28 + speckle + streak;
      const idx = (y * size + x) * 4;
      d[idx] = Math.max(120, Math.min(242, val));
      d[idx + 1] = Math.max(120, Math.min(240, val - 2));
      d[idx + 2] = Math.max(118, Math.min(235, val - 6));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Subtle architectural panel seams
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.18)';
  ctx.lineWidth = 2;
  for (let i = 64; i < size; i += 64) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Procedural Saree Pallu cloth texture (white cotton with light-green woven border)
export function createSareeClothTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#fdfdfd';
  ctx.fillRect(0, 0, 256, 128);

  // Subtle cotton weave stripes
  ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
  for (let x = 0; x < 256; x += 12) {
    ctx.fillRect(x, 0, 2, 128);
  }

  // Light-green saree border (top & bottom edge + golden trim)
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(0, 0, 256, 18);
  ctx.fillRect(0, 110, 256, 18);

  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, 18, 256, 4);
  ctx.fillRect(0, 106, 256, 4);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// River path evaluators (shared between terrain baking, water ribbons & object placement)
export function getRiverCenterX(riverId, z) {
  if (riverId === 'jamuna') {
    return 82 + Math.sin(z * 0.024) * 14 + Math.cos(z * 0.011) * 7;
  }
  if (riverId === 'padma') {
    return 126 + Math.cos(z * 0.02) * 17 + Math.sin(z * 0.045) * 5;
  }
  // Buriganga near Dhaka
  return 164 + Math.sin(z * 0.032 + 0.8) * 9.5;
}

export function getRiverHalfWidth(riverId, z) {
  if (riverId === 'jamuna') return 7.2 + Math.sin(z * 0.05) * 1.8;
  if (riverId === 'padma') return 8.8 + Math.cos(z * 0.04) * 2.2;
  return 3.6 + Math.sin(z * 0.06) * 0.7;
}

// Generates a photorealistic 10,000-ft satellite terrain texture (Delhi -> Bangladesh)
export function createSatelliteTerrainTextures(bounds) {
  const { minX, maxX, minZ, maxZ } = bounds;
  const w = 1536;
  const h = 768;

  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = w;
  diffCanvas.height = h;
  const diffCtx = diffCanvas.getContext('2d');
  const diffImg = diffCtx.createImageData(w, h);
  const dd = diffImg.data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const roughCtx = roughCanvas.getContext('2d');
  const roughImg = roughCtx.createImageData(w, h);
  const rd = roughImg.data;

  const banglaPalette = [
    [34, 84, 38],   // deep paddy green
    [52, 108, 44],  // rich Bengal green
    [74, 128, 48],  // bright lime paddy
    [118, 138, 52], // yellow-green ripening rice
    [45, 78, 46],   // irrigated dark paddy
    [92, 124, 54]   // sunny chartreuse plot
  ];

  const delhiPalette = [
    [138, 114, 72], // dry ochre field
    [116, 104, 62], // muted olive-brown
    [154, 128, 84], // dusty wheat stubble
    [88, 96, 54],   // irrigated dry-zone green
    [126, 98, 66]   // warm clay earth
  ];

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const wz = minZ + v * (maxZ - minZ);

    const jamX = getRiverCenterX('jamuna', wz);
    const jamW = getRiverHalfWidth('jamuna', wz);
    const padX = getRiverCenterX('padma', wz);
    const padW = getRiverHalfWidth('padma', wz);
    const burX = getRiverCenterX('buriganga', wz);
    const burW = getRiverHalfWidth('buriganga', wz);

    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const wx = minX + u * (maxX - minX);

      // Regional blend: 0 = Delhi dry plains, 1 = Bangladesh lush paddy delta
      const bdBlend = smoothstep(42, 74, wx + perlin2D(wx * 0.03, wz * 0.03) * 14);

      // Multi-scale agricultural patchwork grid warped by Perlin noise
      const warpX = wx + perlin2D(wx * 0.04, wz * 0.04) * 4.5;
      const warpZ = wz + perlin2D(wx * 0.04 + 51.2, wz * 0.04 - 19.3) * 4.5;

      const cellScaleX = 0.14;
      const cellScaleZ = 0.19;
      const gx = warpX * cellScaleX;
      const gz = warpZ * cellScaleZ;
      const ix = Math.floor(gx);
      const iz = Math.floor(gz);
      const fx = gx - ix;
      const fz = gz - iz;

      const cellHash = hash2D(ix, iz);
      const cellHash2 = hash2D(ix * 3 + 7, iz * 5 - 11);

      // Secondary sub-plot variation
      const subX = Math.floor(warpX * 0.34);
      const subZ = Math.floor(warpZ * 0.34);
      const subHash = hash2D(subX, subZ);

      // Pick Bangladesh paddy color + micro-texture noise
      const bCol = banglaPalette[Math.floor(cellHash * banglaPalette.length) % banglaPalette.length];
      const dCol = delhiPalette[Math.floor(cellHash * delhiPalette.length) % delhiPalette.length];

      const microNoise = fbm2D(wx * 0.22, wz * 0.22, 3) * 24;
      const cropRows = Math.sin((warpX + warpZ * 0.3) * 2.8) * 5;

      let r = bCol[0] * bdBlend + dCol[0] * (1 - bdBlend) + microNoise + cropRows;
      let g = bCol[1] * bdBlend + dCol[1] * (1 - bdBlend) + microNoise + cropRows;
      let b = bCol[2] * bdBlend + dCol[2] * (1 - bdBlend) + microNoise * 0.7;

      // Subtle flooded/wet paddy field shimmer on ~20% of Bangladesh plots
      let rough = 225 - bdBlend * 18;
      if (bdBlend > 0.5 && subHash > 0.78) {
        r = r * 0.72 + 24;
        g = g * 0.78 + 34;
        b = b * 0.8 + 42;
        rough = 92;
      }

      // Thin earthen bunds / borders between paddy fields
      const edgeDist = Math.min(fx, 1 - fx, fz, 1 - fz);
      if (edgeDist < 0.055 && cellHash2 > 0.22) {
        const bundMix = 1 - edgeDist / 0.055;
        r = r * (1 - bundMix * 0.45) + 74 * bundMix * 0.45;
        g = g * (1 - bundMix * 0.45) + 84 * bundMix * 0.45;
        b = b * (1 - bundMix * 0.45) + 46 * bundMix * 0.45;
      }

      // Dhaka city urban ground footprint (dense concrete/brick satellite patch)
      const dhakaDist = Math.hypot((wx - 156) / 24, (wz + 126) / 48);
      if (dhakaDist < 1.15) {
        const urbanMask = smoothstep(1.15, 0.55, dhakaDist);
        const cityGrid = (Math.abs((wx * 0.45) % 1 - 0.5) < 0.08 || Math.abs((wz * 0.45) % 1 - 0.5) < 0.08) ? 0.78 : 1.0;
        const urbanTone = (118 + fbm2D(wx * 0.3, wz * 0.3, 3) * 35) * cityGrid;
        r = r * (1 - urbanMask) + (urbanTone + 10) * urbanMask;
        g = g * (1 - urbanMask) + (urbanTone + 4) * urbanMask;
        b = b * (1 - urbanMask) + (urbanTone - 2) * urbanMask;
        rough = rough * (1 - urbanMask) + 185 * urbanMask;
      }

      // Delhi-side & Gopalganj highways
      const delhiHwyZ = -22 + Math.sin(wx * 0.03) * 8;
      const onDelhiHwy = wx < 58 && Math.abs(wz - delhiHwyZ) < 1.35;
      const bdHwyZ = -34 + Math.cos(wx * 0.022) * 14;
      const onBdHwy = wx > 95 && wx < 235 && Math.abs(wz - bdHwyZ) < 1.15;

      if (onDelhiHwy || onBdHwy) {
        const centerLine = Math.abs(wz - (onDelhiHwy ? delhiHwyZ : bdHwyZ)) < 0.14 && ((Math.floor(wx * 0.6) % 2) === 0);
        if (centerLine) {
          r = 225; g = 212; b = 175;
        } else {
          r = 58; g = 62; b = 68;
        }
        rough = 155;
      }

      // Riverbanks, sandy chars & riverbeds for Jamuna, Padma, Buriganga
      const dJam = Math.abs(wx - jamX);
      const dPad = Math.abs(wx - padX);
      const dBur = Math.abs(wx - burX);

      const riverInfos = [
        { dist: dJam, halfW: jamW },
        { dist: dPad, halfW: padW },
        { dist: dBur, halfW: burW }
      ];

      for (let ri = 0; ri < riverInfos.length; ri++) {
        const info = riverInfos[ri];
        const bankOuter = info.halfW + 3.4;
        if (info.dist < bankOuter) {
          const sandNoise = perlin2D(wx * 0.18, wz * 0.18) * 1.4;
          if (info.dist < info.halfW - 0.6) {
            // Submerged silt bed under transparent water shader
            r = 32; g = 68; b = 74;
            rough = 60;
          } else {
            // Alluvial sandy riverbank
            const tBank = smoothstep(bankOuter, info.halfW - 0.4, info.dist + sandNoise * 0.4);
            const sandR = 176 + microNoise * 0.5;
            const sandG = 156 + microNoise * 0.45;
            const sandB = 118 + microNoise * 0.3;
            r = r * (1 - tBank) + sandR * tBank;
            g = g * (1 - tBank) + sandG * tBank;
            b = b * (1 - tBank) + sandB * tBank;
            rough = rough * (1 - tBank) + 210 * tBank;
          }
        }
      }

      // Airport grass verges around Delhi & Gopalganj runways
      const nearDelhiApt = wx > -38 && wx < 24 && wz > -20 && wz < 16;
      const nearGopApt = wx > 186 && wx < 252 && wz > -20 && wz < 16;
      if (nearDelhiApt || nearGopApt) {
        const grassN = fbm2D(wx * 0.35, wz * 0.35, 3) * 18;
        if (nearDelhiApt) {
          r = 92 + grassN; g = 104 + grassN; b = 56 + grassN * 0.5;
        } else {
          r = 44 + grassN; g = 98 + grassN; b = 44 + grassN * 0.5;
        }
        rough = 220;
      }

      const idx = (py * w + px) * 4;
      dd[idx] = Math.max(0, Math.min(255, r));
      dd[idx + 1] = Math.max(0, Math.min(255, g));
      dd[idx + 2] = Math.max(0, Math.min(255, b));
      dd[idx + 3] = 255;

      rd[idx] = rough;
      rd[idx + 1] = rough;
      rd[idx + 2] = rough;
      rd[idx + 3] = 255;
    }
  }

  diffCtx.putImageData(diffImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(diffCanvas);
  map.anisotropy = 8;
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;
  roughnessMap.needsUpdate = true;

  return { map, roughnessMap };
}

// Shared Materials
export const matOutlineDark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
export const matPlaneWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.12 });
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
