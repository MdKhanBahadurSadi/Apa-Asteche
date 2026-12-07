const THREE = window.THREE;

// Shared GLSL 2D value noise + FBM for Sky, Clouds, and Water
const GLSL_NOISE_CHUNK = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise2D(p);
      p = rot * p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }
`;

// ============================================================================
// 1. REAL ATMOSPHERIC SKY SHADER (Deep Blue -> Light Blue -> Warm Orange)
// ============================================================================
export function createSkyDome() {
  const skyGeo = new THREE.SphereGeometry(420, 48, 32);
  const uniforms = {
    uTopColor: { value: new THREE.Color(0x0b2d6b) },
    uMidColor: { value: new THREE.Color(0x529be0) },
    uHorizonColor: { value: new THREE.Color(0xff944d) },
    uGroundHazeColor: { value: new THREE.Color(0xd99b6c) },
    uSunDir: { value: new THREE.Vector3(0.55, 0.22, -0.80).normalize() },
    uSunColor: { value: new THREE.Color(0xffdf9e) },
    uTime: { value: 0 },
    uCirrusOpacity: { value: 0.26 }
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uGroundHazeColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uTime;
      uniform float uCirrusOpacity;
      varying vec3 vWorldDir;

      ${GLSL_NOISE_CHUNK}

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = dir.y;

        // Multi-stop vertical Rayleigh gradient
        vec3 col;
        if (h >= 0.0) {
          float midT = smoothstep(0.0, 0.24, h);
          float topT = smoothstep(0.18, 0.78, h);
          col = mix(uHorizonColor, uMidColor, midT);
          col = mix(col, uTopColor, topT);
        } else {
          float belowT = smoothstep(0.0, -0.22, h);
          col = mix(uHorizonColor, uGroundHazeColor, belowT);
        }

        // Mie forward scattering / warm atmospheric glow around the sun
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float mieWide = pow(sunDot, 4.0) * 0.34;
        float mieTight = pow(sunDot, 36.0) * 0.65;
        float horizonBoost = 1.0 - smoothstep(0.0, 0.45, abs(h));
        col += uSunColor * (mieWide * (0.65 + 0.55 * horizonBoost) + mieTight);

        // Subtle realistic high-altitude cirrus wisps
        if (h > 0.03) {
          vec2 cirrusUV = dir.xz / (h + 0.16) * 1.15;
          cirrusUV += vec2(uTime * 0.004, uTime * 0.0015);
          float c1 = fbm(cirrusUV * vec2(1.4, 2.8));
          float c2 = fbm(cirrusUV * 3.1 - vec2(uTime * 0.003, 0.0));
          float wisps = smoothstep(0.52, 0.84, c1 * 0.7 + c2 * 0.3);
          float fadeEdge = smoothstep(0.03, 0.22, h) * (1.0 - smoothstep(0.65, 0.98, h));
          vec3 cirrusCol = mix(vec3(0.95, 0.96, 1.0), uSunColor * 1.15, 0.45 + 0.45 * pow(sunDot, 2.0));
          col = mix(col, cirrusCol, wisps * uCirrusOpacity * fadeEdge);
        }

        // Soft horizon atmospheric haze band
        float hazeBand = exp(-abs(h) * 14.0) * 0.22;
        col = mix(col, uHorizonColor * 1.05, hazeBand);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const mesh = new THREE.Mesh(skyGeo, skyMat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}

// ============================================================================
// 2. REALISTIC SUN HALO & OPTICAL LENS FLARE SYSTEM
// ============================================================================
function createRadialGlowTexture(innerRGBA, midRGBA, outerRGBA, size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, innerRGBA);
  grad.addColorStop(0.22, midRGBA);
  grad.addColorStop(0.58, outerRGBA);
  grad.addColorStop(1.0, 'rgba(255, 200, 140, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createAnamorphicStreakTexture(width = 512, height = 128) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  const cx = width / 2;
  const cy = height / 2;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
  grad.addColorStop(0.0, 'rgba(255, 245, 220, 0.65)');
  grad.addColorStop(0.25, 'rgba(255, 210, 145, 0.26)');
  grad.addColorStop(0.65, 'rgba(255, 165, 95, 0.06)');
  grad.addColorStop(1.0, 'rgba(255, 140, 70, 0.0)');
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1.0, 0.16);
  ctx.translate(-cx, -cy);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height * 6);
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createHexGhostTexture(colorStr, size = 128) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.42;

  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
  grad.addColorStop(0.0, 'rgba(255,255,255,0.04)');
  grad.addColorStop(0.72, colorStr);
  grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = grad;
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createSunSystem(scene) {
  const sunGroup = new THREE.Group();

  const coreTex = createRadialGlowTexture(
    'rgba(255, 255, 248, 1.0)',
    'rgba(255, 232, 175, 0.92)',
    'rgba(255, 175, 95, 0.25)',
    256
  );
  const haloTex = createRadialGlowTexture(
    'rgba(255, 228, 170, 0.65)',
    'rgba(255, 165, 90, 0.28)',
    'rgba(255, 120, 55, 0.08)',
    256
  );
  const streakTex = createAnamorphicStreakTexture();

  const sunCore = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: coreTex,
      color: 0xfff8e7,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  sunCore.scale.set(22, 22, 1);

  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTex,
      color: 0xffb366,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  sunHalo.scale.set(68, 68, 1);

  const sunStreak = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: streakTex,
      color: 0xffd29d,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  sunStreak.scale.set(96, 20, 1);

  sunGroup.add(sunHalo, sunStreak, sunCore);
  scene.add(sunGroup);

  // Optical lens flare ghosts projected along sun->center vector in world space
  const ghostConfigs = [
    { distFactor: 0.35, scale: 8, tex: createHexGhostTexture('rgba(255, 200, 120, 0.16)') },
    { distFactor: 0.62, scale: 14, tex: createHexGhostTexture('rgba(160, 215, 255, 0.12)') },
    { distFactor: 0.88, scale: 6, tex: createHexGhostTexture('rgba(255, 165, 110, 0.18)') },
    { distFactor: 1.25, scale: 18, tex: createHexGhostTexture('rgba(255, 215, 150, 0.10)') }
  ];

  const ghosts = ghostConfigs.map((cfg) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: cfg.tex,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        fog: false
      })
    );
    sp.scale.set(cfg.scale, cfg.scale, 1);
    sp.renderOrder = 20;
    scene.add(sp);
    return { sprite: sp, distFactor: cfg.distFactor };
  });

  const tmpSunNDC = new THREE.Vector3();
  const tmpGhostNDC = new THREE.Vector3();
  const tmpCamFwd = new THREE.Vector3();
  const tmpToSun = new THREE.Vector3();

  function update(camera, sunDir, sunColorHex, intensity = 1.0) {
    const sunDist = 340;
    sunGroup.position.copy(camera.position).addScaledVector(sunDir, sunDist);
    sunCore.material.color.setHex(sunColorHex);
    sunHalo.material.opacity = 0.65 * intensity;
    sunStreak.material.opacity = 0.48 * intensity;

    camera.getWorldDirection(tmpCamFwd);
    tmpToSun.copy(sunDir).normalize();
    const facing = tmpCamFwd.dot(tmpToSun);

    tmpSunNDC.copy(sunGroup.position).project(camera);
    const onScreen = facing > 0.15 && Math.abs(tmpSunNDC.x) < 1.35 && Math.abs(tmpSunNDC.y) < 1.35;

    ghosts.forEach((g) => {
      g.sprite.visible = onScreen;
      if (!onScreen) return;
      // Mirror across screen center (0,0) for realistic optical flare axis
      tmpGhostNDC.set(
        tmpSunNDC.x * (1.0 - g.distFactor * 1.45),
        tmpSunNDC.y * (1.0 - g.distFactor * 1.45),
        0.5
      );
      tmpGhostNDC.unproject(camera);
      // Place slightly in front of near plane along camera ray
      const dir = tmpGhostNDC.sub(camera.position).normalize();
      g.sprite.position.copy(camera.position).addScaledVector(dir, 22);
      const edgeFade = Math.max(0, 1.0 - Math.hypot(tmpSunNDC.x, tmpSunNDC.y) * 0.62);
      g.sprite.material.opacity = 0.52 * edgeFade * intensity;
    });
  }

  return { sunGroup, update };
}

// ============================================================================
// 3. CUSTOM VOLUMETRIC SOFT-PARTICLE CLOUD SHADER
// ============================================================================
export function createCloudShaderMaterial() {
  const uniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.55, 0.22, -0.80).normalize() },
    uSunColor: { value: new THREE.Color(0xffd9a0) },
    uShadowColor: { value: new THREE.Color(0x647a99) },
    uBaseColor: { value: new THREE.Color(0xfafcff) },
    uFogColor: { value: new THREE.Color(0xf2a674) },
    uFogDensity: { value: 0.0042 }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aSeed;
      attribute float aShade;
      varying vec2 vUv;
      varying float vSeed;
      varying float vShade;
      varying float vDist;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vSeed = aSeed;
        vShade = aShade;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 mvPos = viewMatrix * worldPos;
        vDist = -mvPos.z;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uShadowColor;
      uniform vec3 uBaseColor;
      uniform vec3 uFogColor;
      uniform float uFogDensity;

      varying vec2 vUv;
      varying float vSeed;
      varying float vShade;
      varying float vDist;
      varying vec3 vWorldPos;

      ${GLSL_NOISE_CHUNK}

      void main() {
        vec2 centered = (vUv - 0.5) * 2.0;
        float radial = length(centered);
        if (radial > 1.0) discard;

        // Organic billowing cumulus silhouette via FBM noise
        vec2 noiseUV = vUv * 2.8 + vec2(vSeed * 7.3 + uTime * 0.015, vSeed * 3.1);
        float n = fbm(noiseUV);
        float edgeMask = 1.0 - smoothstep(0.28, 0.98, radial + (n - 0.5) * 0.45);
        float alpha = edgeMask * (0.48 + 0.44 * n);
        if (alpha < 0.015) discard;

        // Directional sun lighting on cumulus puff (top-lit + silver/golden lining)
        float topLight = clamp(centered.y * 0.5 + 0.55 + (n - 0.5) * 0.35, 0.0, 1.0);
        float sunWrap = clamp(vShade * 0.5 + 0.5, 0.0, 1.0);
        float lightMix = clamp(topLight * 0.65 + sunWrap * 0.35, 0.0, 1.0);

        vec3 litCol = mix(uShadowColor, uBaseColor, smoothstep(0.15, 0.85, lightMix));
        // Golden hour rim glow near outer wispy edges facing sun
        float rim = (1.0 - smoothstep(0.15, 0.72, alpha)) * pow(lightMix, 1.5);
        litCol += uSunColor * rim * 0.45;
        litCol = mix(litCol, litCol * uSunColor * 1.15, 0.28 * lightMix);

        // Exponential atmospheric aerial perspective haze
        float fogFactor = 1.0 - exp(-pow(vDist * uFogDensity, 2.0));
        litCol = mix(litCol, uFogColor, clamp(fogFactor, 0.0, 0.92));

        // Soft near-camera fade so passing through clouds feels smooth
        float nearFade = smoothstep(2.0, 8.5, vDist);
        gl_FragColor = vec4(litCol, alpha * 0.84 * nearFade);
      }
    `
  });

  return { material: mat, uniforms };
}

// ============================================================================
// 4. REALISTIC ANIMATED RIVER WATER SHADER (Padma, Jamuna, Buriganga)
// ============================================================================
export function createWaterMaterial() {
  const uniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.55, 0.22, -0.80).normalize() },
    uSunColor: { value: new THREE.Color(0xffd599) },
    uSkyColor: { value: new THREE.Color(0x529be0) },
    uWaterDeep: { value: new THREE.Color(0x16495c) },
    uWaterShallow: { value: new THREE.Color(0x2a6f75) },
    uFogColor: { value: new THREE.Color(0xf2a674) },
    uFogDensity: { value: 0.0042 }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vDist;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 mvPos = viewMatrix * worldPos;
        vDist = -mvPos.z;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform vec3 uWaterDeep;
      uniform vec3 uWaterShallow;
      uniform vec3 uFogColor;
      uniform float uFogDensity;

      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vDist;

      ${GLSL_NOISE_CHUNK}

      void main() {
        // Dual-layer animated river current ripples
        vec2 p1 = vWorldPos.xz * 0.24 + vec2(uTime * 0.28, uTime * 0.42);
        vec2 p2 = vWorldPos.xz * 0.58 - vec2(uTime * 0.19, uTime * 0.31);
        float r1 = fbm(p1);
        float r2 = fbm(p2);
        float ripple = (r1 * 0.6 + r2 * 0.4) - 0.5;

        // Perturbed normal for sunlight reflection
        float dx = fbm(p1 + vec2(0.08, 0.0)) - r1;
        float dz = fbm(p1 + vec2(0.0, 0.08)) - r1;
        vec3 normal = normalize(vec3(-dx * 3.4, 1.0, -dz * 3.4));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.2);
        fresnel = clamp(0.14 + fresnel * 0.82, 0.0, 1.0);

        // Bank edge feathering + shallow silt tint near shores
        float bankDist = abs(vUv.x - 0.5) * 2.0;
        float bankAlpha = 1.0 - smoothstep(0.76, 1.0, bankDist);
        vec3 baseWater = mix(uWaterDeep, uWaterShallow, smoothstep(0.45, 0.92, bankDist) + ripple * 0.15);

        vec3 col = mix(baseWater, uSkyColor, fresnel * 0.62);

        // Specular sun glare / golden glitter path across river
        vec3 sunDir = normalize(uSunDir);
        vec3 halfVec = normalize(sunDir + viewDir);
        float specTight = pow(max(dot(normal, halfVec), 0.0), 140.0) * 2.2;
        float specBroad = pow(max(dot(normal, halfVec), 0.0), 22.0) * 0.42;
        col += uSunColor * (specTight + specBroad);

        // Distance atmospheric fog
        float fogFactor = 1.0 - exp(-pow(vDist * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 0.95));

        gl_FragColor = vec4(col, bankAlpha * 0.95);
      }
    `
  });

  return { material: mat, uniforms };
}

// ============================================================================
// 5. POST-PROCESSING DEPTH OF FIELD & ACES CINEMATIC COLOR GRADING
// ============================================================================
export function createDoFPostProcessor(renderer, scene, camera) {
  const supportsDepthTex =
    renderer.capabilities.isWebGL2 || !!renderer.extensions.get('WEBGL_depth_texture');

  if (!supportsDepthTex) {
    return {
      enabled: false,
      resize() {},
      render() {
        renderer.render(scene, camera);
      }
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  const renderTarget = new THREE.WebGLRenderTarget(
    Math.floor(width * pixelRatio),
    Math.floor(height * pixelRatio),
    {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat
    }
  );
  renderTarget.depthBuffer = true;
  renderTarget.depthTexture = new THREE.DepthTexture();
  renderTarget.depthTexture.type = THREE.UnsignedShortType;

  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    tDiffuse: { value: renderTarget.texture },
    tDepth: { value: renderTarget.depthTexture },
    uResolution: { value: new THREE.Vector2(width * pixelRatio, height * pixelRatio) },
    uCameraNear: { value: camera.near },
    uCameraFar: { value: camera.far },
    uFocusDist: { value: 25.0 },
    uBlurAmount: { value: 2.2 }
  };

  const quadMat = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      #include <packing>
      uniform sampler2D tDiffuse;
      uniform sampler2D tDepth;
      uniform vec2 uResolution;
      uniform float uCameraNear;
      uniform float uCameraFar;
      uniform float uFocusDist;
      uniform float uBlurAmount;
      varying vec2 vUv;

      float getLinearDepth(vec2 uv) {
        float fragCoordZ = texture2D(tDepth, uv).x;
        float viewZ = perspectiveDepthToViewZ(fragCoordZ, uCameraNear, uCameraFar);
        return -viewZ;
      }

      vec3 acesFilm(vec3 x) {
        float a = 2.51;
        float b = 0.03;
        float c = 2.43;
        float d = 0.59;
        float e = 0.14;
        return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
      }

      void main() {
        float depth = getLinearDepth(vUv);

        // Keep foreground plane, APA, and gameplay obstacles (12..46) sharp.
        // Gently blur distant terrain, Dhaka skyline, and far horizon (> 52).
        float coc = smoothstep(50.0, 195.0, depth);
        // Subtle near-plane blur only if extremely close (< 7)
        coc = max(coc, smoothstep(8.0, 2.0, depth) * 0.35);

        vec2 texel = (1.0 / uResolution) * (coc * uBlurAmount);
        vec3 col = texture2D(tDiffuse, vUv).rgb;

        if (coc > 0.02) {
          vec3 acc = col * 0.22;
          acc += texture2D(tDiffuse, vUv + vec2( 1.0,  0.0) * texel).rgb * 0.11;
          acc += texture2D(tDiffuse, vUv + vec2(-1.0,  0.0) * texel).rgb * 0.11;
          acc += texture2D(tDiffuse, vUv + vec2( 0.0,  1.0) * texel).rgb * 0.11;
          acc += texture2D(tDiffuse, vUv + vec2( 0.0, -1.0) * texel).rgb * 0.11;
          acc += texture2D(tDiffuse, vUv + vec2( 0.707,  0.707) * texel * 1.45).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2(-0.707,  0.707) * texel * 1.45).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2( 0.707, -0.707) * texel * 1.45).rgb * 0.085;
          acc += texture2D(tDiffuse, vUv + vec2(-0.707, -0.707) * texel * 1.45).rgb * 0.085;
          col = acc;
        }

        // Subtle cinematic vignette (drone / plane window feel)
        vec2 vigUV = vUv - 0.5;
        float vig = 1.0 - dot(vigUV, vigUV) * 0.28;
        col *= vig;

        // Subtle ACES Filmic exposure grading
        col = acesFilm(col * 1.06);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMat);
  postScene.add(quad);

  return {
    enabled: true,
    uniforms,
    resize(w, h, pr) {
      const rw = Math.max(1, Math.floor(w * pr));
      const rh = Math.max(1, Math.floor(h * pr));
      renderTarget.setSize(rw, rh);
      uniforms.uResolution.value.set(rw, rh);
    },
    render() {
      renderer.setRenderTarget(renderTarget);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(postScene, postCam);
    }
  };
}
