import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { THEMES } from '../themes.js';
import { evaluateDirector } from './DirectorCamera.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createRadialGlowTexture(size = 128, inner = 'rgba(255,255,255,1)', mid = 'rgba(255,245,220,0.45)') {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, inner);
  g.addColorStop(0.28, mid);
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrossFlareTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const half = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft radial core halo
  const core = ctx.createRadialGradient(half, half, 0, half, half, half * 0.58);
  core.addColorStop(0.0, 'rgba(255,255,255,1)');
  core.addColorStop(0.12, 'rgba(255,248,225,0.82)');
  core.addColorStop(0.32, 'rgba(255,220,165,0.22)');
  core.addColorStop(0.75, 'rgba(255,200,120,0.04)');
  core.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  // Tapered diamond spike helper (razor-sharp tips, no blocky rectangle)
  const drawSpike = (angle, length, width, alpha) => {
    ctx.save();
    ctx.translate(half, half);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(-length, 0, length, 0);
    g.addColorStop(0.0, 'rgba(255,255,255,0)');
    g.addColorStop(0.38, `rgba(255,248,228,${(alpha * 0.4).toFixed(2)})`);
    g.addColorStop(0.5, `rgba(255,255,255,${alpha.toFixed(2)})`);
    g.addColorStop(0.62, `rgba(255,248,228,${(alpha * 0.4).toFixed(2)})`);
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-length, 0);
    ctx.quadraticCurveTo(0, -width, length, 0);
    ctx.quadraticCurveTo(0, width, -length, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawSpike(0, half * 0.96, 4.5, 0.92);
  drawSpike(Math.PI / 2, half * 0.92, 4.0, 0.88);
  drawSpike(Math.PI / 4, half * 0.56, 2.8, 0.55);
  drawSpike(-Math.PI / 4, half * 0.56, 2.8, 0.55);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlaceholderPosterTexture(title, c1, c2) {
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 540;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  // Minimalist glowing triangle tree
  ctx.strokeStyle = 'rgba(255,240,200,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(180, 120);
  ctx.lineTo(90, 410);
  ctx.lineTo(270, 410);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(180, 112, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,250,235,0.82)';
  ctx.font = 'italic 22px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(title, 180, 470);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPolaroidFrameTexture(photoTex) {
  // We attach photoTex directly onto an inner plane and keep a luminous ivory outer frame
  return photoTex;
}

function buildStarGeometry(outerR = 0.58, innerR = 0.22, depth = 0.04) {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 1
  });
  geo.center();
  return geo;
}

const DEFAULT_POSTERS = [
  './posters/poster_black_gold.png',
  './posters/poster_rose_dream.png',
  './posters/poster_aurora_ice.png'
];

export class ChristmasTreeScene {
  constructor(canvas, initialTheme = 'black-gold') {
    this.canvas = canvas;
    this.themeKey = initialTheme in THEMES ? initialTheme : 'black-gold';
    this.theme = THEMES[this.themeKey];
    this.width = canvas.clientWidth || window.innerWidth;
    this.height = canvas.clientHeight || window.innerHeight;
    this.aspect = this.width / Math.max(1, this.height);
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(this.theme.bgMid, 0.012);

    this.camera = new THREE.PerspectiveCamera(46, this.aspect, 0.1, 180);
    this.camera.position.set(0, 1, 15.5);

    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      this.theme.bloom.strength,
      this.theme.bloom.radius,
      this.theme.bloom.threshold
    );
    this.outputPass = new OutputPass();
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.outputPass);

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.sharedGlowTex = createRadialGlowTexture(128);
    this.crossFlareTex = createCrossFlareTexture(256);

    // Build all layers deterministically
    this.buildBackdrop();
    this.buildFloorAndReflection();
    this.buildFoliageParticles();
    this.buildDualRibbons();
    this.buildBaublesAndFairyLights();
    this.buildCrownStar();
    this.buildPolaroids();
    this.buildSnowAndStars();
    this.buildFireworks();

    // Lighting for jewel baubles & star
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    this.scene.add(this.ambientLight);
    this.topLight = new THREE.PointLight(this.theme.crownHalo, 22, 26, 1.4);
    this.topLight.position.set(0, 7.6, 0);
    this.scene.add(this.topLight);
    this.warmLight = new THREE.PointLight(this.theme.foliageMid, 16, 28, 1.5);
    this.warmLight.position.set(4, 1.0, 5);
    this.scene.add(this.warmLight);
    this.rimLight = new THREE.PointLight(this.theme.ribbonB, 14, 28, 1.5);
    this.rimLight.position.set(-5, 2.5, -5);
    this.scene.add(this.rimLight);

    this.applyTheme(this.themeKey);
    this.textureReadyPromise = this.loadDefaultPosters();
  }

  buildBackdrop() {
    const geo = new THREE.SphereGeometry(95, 32, 24);
    this.bgMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(this.theme.bgTop) },
        uMid: { value: new THREE.Color(this.theme.bgMid) },
        uBottom: { value: new THREE.Color(this.theme.bgBottom) },
        uGlow: { value: new THREE.Color(this.theme.floorCore) }
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBottom;
        uniform vec3 uGlow;
        varying vec3 vPos;
        void main() {
          float h = clamp(vPos.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 col = mix(uBottom, uMid, smoothstep(0.0, 0.48, h));
          col = mix(col, uTop, smoothstep(0.45, 1.0, h));
          // Subtle horizon atmospheric glow
          float band = exp(-pow((vPos.y + 0.08) * 5.2, 2.0));
          col += uGlow * band * 0.075;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.bgMesh = new THREE.Mesh(geo, this.bgMaterial);
    this.scene.add(this.bgMesh);
  }

  buildFloorAndReflection() {
    const geo = new THREE.CircleGeometry(32, 96);
    geo.rotateX(-Math.PI / 2);

    this.floorMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uCore: { value: new THREE.Color(this.theme.floorCore) },
        uEdge: { value: new THREE.Color(this.theme.floorEdge) },
        uShockwave: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vDist;
        void main() {
          vUv = uv;
          vDist = length(position.xz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uCore;
        uniform vec3 uEdge;
        uniform float uShockwave;
        varying float vDist;

        void main() {
          float fade = smoothstep(24.0, 2.0, vDist);
          float centerGlow = exp(-vDist * vDist * 0.065) * 0.65;

          // Concentric animated luminous ripples
          float r1 = smoothstep(0.08, 0.0, abs(fract(vDist * 0.36 - uTime * 0.14) - 0.5) - 0.02);
          float r2 = smoothstep(0.18, 0.0, abs(vDist - 4.85));
          float r3 = smoothstep(0.22, 0.0, abs(vDist - 6.9));
          float shock = uShockwave > 0.01 && uShockwave < 0.99
            ? smoothstep(0.85, 0.0, abs(vDist - (1.0 + uShockwave * 17.5))) * (1.0 - uShockwave) * 1.4
            : 0.0;

          // Fine polar starlight rays
          vec3 col = mix(uEdge, uCore, clamp(centerGlow + r1 * 0.25 + r2 * 0.45 + r3 * 0.3 + shock, 0.0, 1.0));
          float alpha = fade * (0.28 + centerGlow * 0.55 + r1 * 0.16 + r2 * 0.32 + r3 * 0.18 + shock * 0.55);
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
        }
      `
    });
    this.floorMesh = new THREE.Mesh(geo, this.floorMaterial);
    this.floorMesh.position.y = -6.05;
    this.scene.add(this.floorMesh);

    // Mirrored particle shimmer beneath the reflective floor
    const rand = mulberry32(9901);
    const count = 2200;
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const h = rand();
      const y = -6.2 - h * 5.2;
      const r = (1 - h * 0.72) * 4.4 * (0.4 + 0.6 * rand());
      const a = rand() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(a) * r;
      sz[i] = 0.09 + rand() * 0.16;
    }
    const reflGeo = new THREE.BufferGeometry();
    reflGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    reflGeo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    this.reflMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(this.theme.foliageMid) },
        uOpacity: { value: 0.22 },
        uPR: { value: this.pixelRatio }
      },
      vertexShader: `
        attribute float aSize;
        uniform float uPR;
        varying float vDepthFade;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPR * (210.0 / max(1.0, -mv.z));
          vDepthFade = smoothstep(-11.2, -6.2, position.y);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vDepthFade;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = pow(1.0 - d * 2.0, 2.2);
          gl_FragColor = vec4(uColor, g * uOpacity * vDepthFade);
        }
      `
    });
    this.reflPoints = new THREE.Points(reflGeo, this.reflMat);
    this.scene.add(this.reflPoints);
  }

  buildFoliageParticles() {
    const rand = mulberry32(20261225);
    const count = 18000;
    const positions = new Float32Array(count * 3);
    const explodePos = new Float32Array(count * 3);
    const colorsMix = new Float32Array(count); // 0=core, 0.5=mid, 0.9=tip, >0.92=sparkle
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const heightsNorm = new Float32Array(count);

    const tiers = 9;
    const yMin = -5.75;
    const yMax = 6.9;

    for (let i = 0; i < count; i++) {
      // Bias slightly more particles near lower wider tiers for lush density
      const u = Math.pow(rand(), 0.78);
      const y = yMin + u * (yMax - yMin);
      const baseConeR = Math.pow(1.0 - u, 1.03) * 4.55;

      // Scalloped pine branch tiers
      const tierProgress = (u * tiers) % 1.0;
      const tierWave = 0.62 + 0.44 * Math.pow(1.0 - tierProgress, 0.72);
      const angle = rand() * Math.PI * 2;
      const lobeCount = Math.max(5, Math.round(11 - u * 5));
      const lobe = 0.8 + 0.24 * Math.sin(angle * lobeCount + Math.floor(u * tiers) * 1.3);

      // Push most particles to the outer illuminated shell with soft inner depth
      const radialRand = rand();
      const shell = radialRand < 0.22 ? 0.35 + rand() * 0.5 : 0.72 + Math.pow(rand(), 0.6) * 0.32;
      const r = baseConeR * tierWave * lobe * shell;

      // Gentle branch droop at tips
      const droop = -Math.pow(shell, 2.0) * (1.0 - u) * 0.42;

      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const fy = y + droop + (rand() - 0.5) * 0.16;

      positions[i * 3] = x;
      positions[i * 3 + 1] = fy;
      positions[i * 3 + 2] = z;

      // Swirling cosmic nebula scatter target
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const dist = 7.5 + rand() * 14.5;
      explodePos[i * 3] = Math.sin(phi) * Math.cos(theta) * dist;
      explodePos[i * 3 + 1] = Math.cos(phi) * dist * 0.7 + 0.6;
      explodePos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * dist;

      // Rich radial gradient from core to outer sparkling tips
      const cMix = rand() > 0.94 ? 0.96 : Math.min(0.89, shell * 0.72 + u * 0.2);
      colorsMix[i] = cMix;
      sizes[i] = (cMix > 0.92 ? 0.25 : 0.12 + rand() * 0.13) * (1.05 - u * 0.16);
      phases[i] = rand() * Math.PI * 2;
      heightsNorm[i] = u;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aExplode', new THREE.BufferAttribute(explodePos, 3));
    geo.setAttribute('aColorMix', new THREE.BufferAttribute(colorsMix, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aHeight', new THREE.BufferAttribute(heightsNorm, 1));

    this.foliageMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAssemble: { value: 1 },
        uExplode: { value: 0 },
        uPR: { value: this.pixelRatio },
        uCore: { value: new THREE.Color(this.theme.foliageCore) },
        uMid: { value: new THREE.Color(this.theme.foliageMid) },
        uTip: { value: new THREE.Color(this.theme.foliageTip) },
        uSparkle: { value: new THREE.Color(this.theme.foliageSparkle) }
      },
      vertexShader: `
        attribute vec3 aExplode;
        attribute float aColorMix;
        attribute float aSize;
        attribute float aPhase;
        attribute float aHeight;

        uniform float uTime;
        uniform float uAssemble;
        uniform float uExplode;
        uniform float uPR;

        varying float vColorMix;
        varying float vTwinkle;
        varying float vAlpha;

        void main() {
          // Bottom-to-top spiral swirl assembly
          float revealStart = aHeight * 0.72;
          float localP = clamp((uAssemble - revealStart) / 0.28, 0.0, 1.0);
          float ease = 1.0 - pow(1.0 - localP, 3.0);

          float swirlAngle = (1.0 - ease) * (4.2 + aHeight * 3.0);
          float c = cos(swirlAngle);
          float s = sin(swirlAngle);

          vec3 baseP = position;
          // Gently pull unassembled particles outward & downward into incoming stardust stream
          float streamR = (1.0 - ease) * (2.6 + (1.0 - aHeight) * 2.0);
          vec3 assembledPos = vec3(
            baseP.x * c - baseP.z * s,
            baseP.y - (1.0 - ease) * 3.2,
            baseP.x * s + baseP.z * c
          );
          vec2 dirXZ = normalize(baseP.xz + vec2(0.0001));
          assembledPos.xz += dirXZ * streamR;

          // Subtle living breeze sway
          assembledPos.x += sin(uTime * 0.9 + aPhase + aHeight * 4.0) * 0.04 * ease;
          assembledPos.y += cos(uTime * 1.1 + aPhase) * 0.03 * ease;

          // Nebula explosion morph
          float expAngle = uExplode * 0.95;
          float ec = cos(expAngle);
          float es = sin(expAngle);
          vec3 swirledExp = vec3(
            aExplode.x * ec - aExplode.z * es,
            aExplode.y,
            aExplode.x * es + aExplode.z * ec
          );
          vec3 finalPos = mix(assembledPos, swirledExp, uExplode);

          vec4 mv = modelViewMatrix * vec4(finalPos, 1.0);
          float twinkle = 0.62 + 0.38 * sin(uTime * 3.2 + aPhase * 3.7);
          float sparkleBoost = aColorMix > 0.92 ? (1.15 + 0.5 * twinkle) : (0.85 + 0.25 * twinkle);
          gl_PointSize = aSize * sparkleBoost * uPR * (220.0 / max(1.0, -mv.z)) * (0.25 + 0.75 * ease);

          vColorMix = aColorMix;
          vTwinkle = twinkle;
          vAlpha = smoothstep(0.0, 0.2, localP) * (1.0 - uExplode * 0.16);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uCore;
        uniform vec3 uMid;
        uniform vec3 uTip;
        uniform vec3 uSparkle;

        varying float vColorMix;
        varying float vTwinkle;
        varying float vAlpha;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;

          float core = exp(-d * d * 24.0);
          float halo = pow(max(0.0, 1.0 - d * 2.0), 2.1);

          vec3 col;
          if (vColorMix > 0.92) {
            col = mix(uTip, uSparkle, 0.75);
          } else if (vColorMix > 0.52) {
            col = mix(uMid, uTip, (vColorMix - 0.52) / 0.38);
          } else {
            col = mix(uCore, uMid, vColorMix / 0.52);
          }

          float alpha = (core * 0.78 + halo * 0.2) * vAlpha * (0.66 + 0.34 * vTwinkle);
          float boost = vColorMix > 0.92 ? 1.65 : (0.9 + core * 0.62);
          gl_FragColor = vec4(col * boost, alpha);
        }
      `
    });

    this.foliagePoints = new THREE.Points(geo, this.foliageMat);
    this.rootGroup.add(this.foliagePoints);
  }

  buildDualRibbons() {
    this.ribbonMats = [];
    this.ribbonMeshes = [];

    const turns = 4.6;
    const yStart = -5.85;
    const yEnd = 7.05;

    for (let k = 0; k < 2; k++) {
      const phaseOffset = k * Math.PI;
      const pts = [];
      const segs = 220;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const y = yStart + u * (yEnd - yStart);
        const r = Math.pow(1.0 - u, 0.95) * 4.78 + 0.16;
        const a = u * Math.PI * 2 * turns + phaseOffset;
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 260, k === 0 ? 0.052 : 0.036, 8, false);

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 1 },
          uExplode: { value: 0 },
          uColor: { value: new THREE.Color(k === 0 ? this.theme.ribbonA : this.theme.ribbonB) }
        },
        vertexShader: `
          varying vec2 vUv;
          uniform float uExplode;
          void main() {
            vUv = uv;
            vec3 p = position * (1.0 + uExplode * 1.4);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uProgress;
          uniform float uExplode;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            if (vUv.x > uProgress) discard;
            float headGlow = smoothstep(0.14, 0.0, abs(uProgress - vUv.x)) * (uProgress < 0.99 ? 2.2 : 0.0);
            float pulse = 0.6 + 0.4 * sin(vUv.x * 38.0 - uTime * 4.2);
            float tipFade = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
            float edge = sin(vUv.y * 3.1415926);
            vec3 col = uColor * (0.95 + pulse * 0.45 + headGlow) + vec3(headGlow * 0.35);
            float alpha = (0.42 + pulse * 0.28 + headGlow * 0.42) * tipFade * pow(edge, 0.85) * (1.0 - uExplode * 0.92);
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
          }
        `
      });
      const mesh = new THREE.Mesh(geo, mat);
      this.ribbonMats.push(mat);
      this.ribbonMeshes.push(mesh);
      this.rootGroup.add(mesh);
    }

    // Trailing ribbon stardust (3,000 particles clinging along the twin helices)
    const rand = mulberry32(445566);
    const tCount = 3000;
    const tPos = new Float32Array(tCount * 3);
    const tExp = new Float32Array(tCount * 3);
    const tU = new Float32Array(tCount);
    const tSize = new Float32Array(tCount);
    const tPhase = new Float32Array(tCount);

    for (let i = 0; i < tCount; i++) {
      const k = i % 2;
      const u = rand();
      const y = yStart + u * (yEnd - yStart) + (rand() - 0.5) * 0.38;
      const r = Math.pow(1.0 - u, 0.95) * 4.78 + 0.16 + (rand() - 0.5) * 0.34;
      const a = u * Math.PI * 2 * turns + k * Math.PI + (rand() - 0.5) * 0.14;
      tPos[i * 3] = Math.cos(a) * r;
      tPos[i * 3 + 1] = y;
      tPos[i * 3 + 2] = Math.sin(a) * r;

      tExp[i * 3] = tPos[i * 3] * (2.2 + rand() * 1.8);
      tExp[i * 3 + 1] = tPos[i * 3 + 1] + (rand() - 0.5) * 6.0;
      tExp[i * 3 + 2] = tPos[i * 3 + 2] * (2.2 + rand() * 1.8);

      tU[i] = u;
      tSize[i] = 0.09 + rand() * 0.18;
      tPhase[i] = rand() * Math.PI * 2;
    }

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
    trailGeo.setAttribute('aExplode', new THREE.BufferAttribute(tExp, 3));
    trailGeo.setAttribute('aU', new THREE.BufferAttribute(tU, 1));
    trailGeo.setAttribute('aSize', new THREE.BufferAttribute(tSize, 1));
    trailGeo.setAttribute('aPhase', new THREE.BufferAttribute(tPhase, 1));

    this.ribbonTrailMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 1 },
        uExplode: { value: 0 },
        uPR: { value: this.pixelRatio },
        uColor: { value: new THREE.Color(this.theme.ribbonTrail) }
      },
      vertexShader: `
        attribute vec3 aExplode;
        attribute float aU;
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uProgress;
        uniform float uExplode;
        uniform float uPR;
        varying float vAlpha;
        void main() {
          float visible = step(aU, uProgress + 0.01);
          vec3 p = mix(position, aExplode, uExplode);
          p.y += sin(uTime * 2.0 + aPhase) * 0.06;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float tw = 0.55 + 0.45 * sin(uTime * 4.5 + aPhase * 3.0);
          gl_PointSize = aSize * uPR * (215.0 / max(1.0, -mv.z)) * visible * (0.7 + 0.6 * tw);
          vAlpha = visible * tw * smoothstep(uProgress + 0.01, uProgress - 0.12, aU) * (1.0 - uExplode * 0.25) * 0.62;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = exp(-d * d * 20.0);
          gl_FragColor = vec4(uColor * 1.35, g * vAlpha);
        }
      `
    });
    this.ribbonTrailPoints = new THREE.Points(trailGeo, this.ribbonTrailMat);
    this.rootGroup.add(this.ribbonTrailPoints);
  }

  buildBaublesAndFairyLights() {
    const rand = mulberry32(778899);
    const baubleCount = 156;
    const geo = new THREE.IcosahedronGeometry(0.095, 2);
    this.baubleMat = new THREE.MeshStandardMaterial({
      metalness: 0.9,
      roughness: 0.14,
      emissive: new THREE.Color(this.theme.foliageMid),
      emissiveIntensity: 0.4
    });

    this.baubleInst = new THREE.InstancedMesh(geo, this.baubleMat, baubleCount);
    this.baubleData = [];
    const dummy = new THREE.Object3D();
    const yMin = -5.4;
    const yMax = 6.2;

    for (let i = 0; i < baubleCount; i++) {
      const u = Math.pow(rand(), 0.85);
      const y = yMin + u * (yMax - yMin);
      const r = Math.pow(1.0 - u, 1.0) * 4.45 * (0.86 + rand() * 0.18);
      const a = rand() * Math.PI * 2;
      const basePos = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      const expPos = basePos.clone().multiplyScalar(2.4 + rand() * 1.5);
      expPos.y += (rand() - 0.5) * 4.0;
      const scale = (0.72 + rand() * 0.72) * (1.0 - u * 0.3);
      const colorIdx = Math.floor(rand() * 4);
      this.baubleData.push({ basePos, expPos, scale, u, colorIdx, phase: rand() * Math.PI * 2 });
      dummy.position.copy(basePos);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      this.baubleInst.setMatrixAt(i, dummy.matrix);
    }
    this.baubleInst.instanceMatrix.needsUpdate = true;
    this.rootGroup.add(this.baubleInst);

    // Warm fairy lights
    const fCount = 460;
    const fPos = new Float32Array(fCount * 3);
    const fExp = new Float32Array(fCount * 3);
    const fPhase = new Float32Array(fCount);
    const fU = new Float32Array(fCount);
    for (let i = 0; i < fCount; i++) {
      const u = Math.pow(rand(), 0.82);
      const y = yMin + u * (yMax - yMin);
      const r = Math.pow(1.0 - u, 1.0) * 4.42 * (0.78 + rand() * 0.25);
      const a = rand() * Math.PI * 2;
      fPos[i * 3] = Math.cos(a) * r;
      fPos[i * 3 + 1] = y;
      fPos[i * 3 + 2] = Math.sin(a) * r;
      fExp[i * 3] = fPos[i * 3] * 2.7;
      fExp[i * 3 + 1] = fPos[i * 3 + 1] + (rand() - 0.5) * 5.0;
      fExp[i * 3 + 2] = fPos[i * 3 + 2] * 2.7;
      fPhase[i] = rand() * Math.PI * 2;
      fU[i] = u;
    }
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    fGeo.setAttribute('aExplode', new THREE.BufferAttribute(fExp, 3));
    fGeo.setAttribute('aPhase', new THREE.BufferAttribute(fPhase, 1));
    fGeo.setAttribute('aHeight', new THREE.BufferAttribute(fU, 1));

    this.fairyMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uAssemble: { value: 1 },
        uExplode: { value: 0 },
        uPR: { value: this.pixelRatio },
        uColor: { value: new THREE.Color(this.theme.fairyLight) }
      },
      vertexShader: `
        attribute vec3 aExplode;
        attribute float aPhase;
        attribute float aHeight;
        uniform float uTime;
        uniform float uAssemble;
        uniform float uExplode;
        uniform float uPR;
        varying float vGlow;
        void main() {
          float rev = smoothstep(aHeight * 0.72, aHeight * 0.72 + 0.25, uAssemble);
          vec3 p = mix(position, aExplode, uExplode);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float pulse = 0.55 + 0.45 * sin(uTime * 3.8 + aPhase * 4.0);
          gl_PointSize = (0.24 + 0.14 * pulse) * uPR * (220.0 / max(1.0, -mv.z)) * rev;
          vGlow = rev * (0.48 + 0.48 * pulse);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vGlow;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = exp(-d * d * 14.0);
          gl_FragColor = vec4(uColor * 1.65, g * vGlow);
        }
      `
    });
    this.fairyPoints = new THREE.Points(fGeo, this.fairyMat);
    this.rootGroup.add(this.fairyPoints);
  }

  buildCrownStar() {
    this.starGroup = new THREE.Group();
    this.starGroup.position.set(0, 7.22, 0);

    // Faceted 3D multi-axis crystal star so it looks sharp from EVERY camera angle
    this.starMat = new THREE.MeshStandardMaterial({
      color: this.theme.crownStar,
      emissive: new THREE.Color(this.theme.crownHalo),
      emissiveIntensity: 1.0,
      metalness: 0.8,
      roughness: 0.15
    });
    this.starMesh = new THREE.Group();
    const starA = new THREE.Mesh(buildStarGeometry(0.56, 0.2, 0.04), this.starMat);
    const starB = new THREE.Mesh(buildStarGeometry(0.56, 0.2, 0.04), this.starMat);
    starB.rotation.y = Math.PI / 2;
    const starCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), this.starMat);
    starCore.scale.set(0.85, 1.35, 0.85);
    this.starMesh.add(starA, starB, starCore);
    this.starGroup.add(this.starMesh);

    this.flareMat = new THREE.SpriteMaterial({
      map: this.crossFlareTex,
      color: new THREE.Color(this.theme.crownStar),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.85
    });
    this.flareSprite = new THREE.Sprite(this.flareMat);
    this.flareSprite.scale.set(3.2, 3.2, 1);
    this.starGroup.add(this.flareSprite);

    // Expanding horizontal shockwave ring upon star ignition
    const ringGeo = new THREE.RingGeometry(0.65, 0.92, 64);
    ringGeo.rotateX(-Math.PI / 2);
    this.shockMat = new THREE.MeshBasicMaterial({
      color: this.theme.crownHalo,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.shockRing = new THREE.Mesh(ringGeo, this.shockMat);
    this.shockRing.position.set(0, 7.38, 0);
    this.rootGroup.add(this.shockRing);

    this.rootGroup.add(this.starGroup);
  }

  buildPolaroids() {
    this.polaroidGroup = new THREE.Group();
    this.polaroids = [];
    this.polaroidFrameMat = new THREE.MeshBasicMaterial({
      color: 0xbcb5a8,
      transparent: true,
      opacity: 0.88
    });
    this.polaroidBorderMat = new THREE.MeshBasicMaterial({
      color: this.theme.accent,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending
    });

    const fallbacks = [
      createPlaceholderPosterTexture('Black Gold', '#0d0c16', '#422c10'),
      createPlaceholderPosterTexture('Rose Dream', '#1e0e28', '#5e2348'),
      createPlaceholderPosterTexture('Aurora Ice', '#061529', '#124a6b')
    ];

    const count = 6;
    for (let i = 0; i < count; i++) {
      const card = new THREE.Group();

      // Luminous outer Polaroid card
      const frame = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.54), this.polaroidFrameMat);
      card.add(frame);

      // Subtle glowing backing edge
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.62), this.polaroidBorderMat);
      glow.position.z = -0.015;
      card.add(glow);

      // Photo plane
      const photoMat = new THREE.MeshBasicMaterial({
        map: fallbacks[i % fallbacks.length],
        color: 0xc8c8c8,
        transparent: true,
        opacity: 0.96
      });
      const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.24), photoMat);
      photoMesh.position.set(0, 0.08, 0.012);
      card.add(photoMesh);

      const angle = (i / count) * Math.PI * 2 + 0.45;
      const y = -2.4 + (i % 3) * 2.25 + (i >= 3 ? 0.75 : 0);
      const radius = 6.2 - Math.max(0, y) * 0.24;

      this.polaroids.push({
        group: card,
        photoMat,
        baseAngle: angle,
        baseY: y,
        baseR: radius,
        phase: i * 1.1
      });
      this.polaroidGroup.add(card);
    }

    this.rootGroup.add(this.polaroidGroup);
  }

  loadTextureSafe(url) {
    return new Promise((resolve) => {
      const loader = new THREE.TextureLoader();
      loader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          resolve(tex);
        },
        undefined,
        () => resolve(null)
      );
    });
  }

  async loadDefaultPosters() {
    const loaded = (await Promise.all(DEFAULT_POSTERS.map((u) => this.loadTextureSafe(u)))).filter(Boolean);
    if (loaded.length > 0) {
      this.polaroids.forEach((p, idx) => {
        p.photoMat.map = loaded[idx % loaded.length];
        p.photoMat.needsUpdate = true;
      });
    }
  }

  async setCustomPhotos(urls) {
    const loaded = (await Promise.all(urls.map((u) => this.loadTextureSafe(u)))).filter(Boolean);
    if (loaded.length > 0) {
      this.polaroids.forEach((p, idx) => {
        p.photoMat.map = loaded[idx % loaded.length];
        p.photoMat.needsUpdate = true;
      });
    }
  }

  buildSnowAndStars() {
    const rand = mulberry32(314159);
    // Falling snow with soft bokeh depth
    const snowCount = 2200;
    const sPos = new Float32Array(snowCount * 3);
    const sSpeed = new Float32Array(snowCount);
    const sSize = new Float32Array(snowCount);
    const sPhase = new Float32Array(snowCount);

    for (let i = 0; i < snowCount; i++) {
      sPos[i * 3] = (rand() - 0.5) * 42;
      sPos[i * 3 + 1] = -8 + rand() * 30;
      sPos[i * 3 + 2] = (rand() - 0.5) * 42;
      sSpeed[i] = 0.55 + rand() * 1.1;
      sSize[i] = 0.1 + Math.pow(rand(), 2.2) * 0.45;
      sPhase[i] = rand() * Math.PI * 2;
    }

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    sGeo.setAttribute('aSpeed', new THREE.BufferAttribute(sSpeed, 1));
    sGeo.setAttribute('aSize', new THREE.BufferAttribute(sSize, 1));
    sGeo.setAttribute('aPhase', new THREE.BufferAttribute(sPhase, 1));

    this.snowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPR: { value: this.pixelRatio },
        uColor: { value: new THREE.Color(this.theme.snow) }
      },
      vertexShader: `
        attribute float aSpeed;
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPR;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          float hSpan = 30.0;
          p.y = mod(p.y - uTime * aSpeed + 8.0, hSpan) - 8.0;
          p.x += sin(uTime * 0.45 + aPhase) * 0.9;
          p.z += cos(uTime * 0.35 + aPhase * 1.3) * 0.9;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * uPR * (230.0 / max(1.0, -mv.z));
          vAlpha = smoothstep(-8.0, -5.0, p.y) * smoothstep(22.0, 14.0, p.y) * (0.28 + 0.38 * (1.0 - smoothstep(0.1, 0.45, aSize)));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = smoothstep(0.5, 0.08, d);
          gl_FragColor = vec4(uColor, g * vAlpha);
        }
      `
    });
    this.snowPoints = new THREE.Points(sGeo, this.snowMat);
    this.scene.add(this.snowPoints);

    // Distant cosmic starfield
    const stCount = 1600;
    const stPos = new Float32Array(stCount * 3);
    const stSize = new Float32Array(stCount);
    const stPhase = new Float32Array(stCount);
    for (let i = 0; i < stCount; i++) {
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      const r = 42 + rand() * 38;
      stPos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
      stPos[i * 3 + 1] = Math.cos(ph) * r * 0.7 + 8.0;
      stPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r;
      stSize[i] = 0.08 + rand() * 0.22;
      stPhase[i] = rand() * Math.PI * 2;
    }
    const stGeo = new THREE.BufferGeometry();
    stGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
    stGeo.setAttribute('aSize', new THREE.BufferAttribute(stSize, 1));
    stGeo.setAttribute('aPhase', new THREE.BufferAttribute(stPhase, 1));

    this.starfieldMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPR: { value: this.pixelRatio }
      },
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPR;
        varying float vTw;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float tw = 0.45 + 0.55 * sin(uTime * 1.9 + aPhase * 5.0);
          gl_PointSize = aSize * uPR * (340.0 / max(1.0, -mv.z)) * (0.7 + 0.5 * tw);
          vTw = tw;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vTw;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = exp(-d * d * 24.0);
          gl_FragColor = vec4(vec3(0.95, 0.96, 1.0), g * (0.35 + 0.65 * vTw));
        }
      `
    });
    this.starfield = new THREE.Points(stGeo, this.starfieldMat);
    this.scene.add(this.starfield);
  }

  buildFireworks() {
    const rand = mulberry32(808808);
    this.fireworkBursts = [];
    const origins = [
      { pos: [-7.5, 9.5, -13], delay: 0.0 },
      { pos: [8.0, 10.2, -14], delay: 0.75 },
      { pos: [-4.5, 11.4, -18], delay: 1.55 },
      { pos: [6.2, 8.8, -11], delay: 2.35 }
    ];
    const perBurst = 300;

    origins.forEach((origin, bIdx) => {
      const dirs = new Float32Array(perBurst * 3);
      const speeds = new Float32Array(perBurst);
      const sizes = new Float32Array(perBurst);
      const dummyPos = new Float32Array(perBurst * 3);

      for (let i = 0; i < perBurst; i++) {
        const th = rand() * Math.PI * 2;
        const ph = Math.acos(2 * rand() - 1);
        dirs[i * 3] = Math.sin(ph) * Math.cos(th);
        dirs[i * 3 + 1] = Math.cos(ph);
        dirs[i * 3 + 2] = Math.sin(ph) * Math.sin(th);
        speeds[i] = 2.6 + rand() * 3.8;
        sizes[i] = 0.16 + rand() * 0.24;
        dummyPos[i * 3] = origin.pos[0];
        dummyPos[i * 3 + 1] = origin.pos[1];
        dummyPos[i * 3 + 2] = origin.pos[2];
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(dummyPos, 3));
      geo.setAttribute('aDir', new THREE.BufferAttribute(dirs, 3));
      geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
      geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uAge: { value: -1 },
          uPR: { value: this.pixelRatio },
          uColor: { value: new THREE.Color(this.theme.fireworks[bIdx % this.theme.fireworks.length]) }
        },
        vertexShader: `
          attribute vec3 aDir;
          attribute float aSpeed;
          attribute float aSize;
          uniform float uAge;
          uniform float uPR;
          varying float vAlpha;
          void main() {
            if (uAge < 0.0 || uAge > 2.6) {
              gl_PointSize = 0.0;
              vAlpha = 0.0;
              gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
              return;
            }
            float drag = 1.0 - exp(-uAge * 1.9);
            vec3 offset = aDir * aSpeed * drag * 1.65;
            offset.y -= uAge * uAge * 0.72; // gentle gravity droop
            vec4 mv = modelViewMatrix * vec4(position + offset, 1.0);
            float fade = (1.0 - smoothstep(1.1, 2.6, uAge)) * smoothstep(0.0, 0.12, uAge);
            gl_PointSize = aSize * uPR * (340.0 / max(1.0, -mv.z)) * (0.4 + 0.6 * fade);
            vAlpha = fade;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float g = exp(-d * d * 18.0);
            gl_FragColor = vec4(uColor * 1.8, g * vAlpha);
          }
        `
      });

      const pts = new THREE.Points(geo, mat);
      this.fireworkBursts.push({ pts, mat, delay: origin.delay, idx: bIdx });
      this.scene.add(pts);
    });
  }

  applyTheme(themeKey) {
    if (!(themeKey in THEMES)) return;
    this.themeKey = themeKey;
    const th = THEMES[themeKey];
    this.theme = th;

    document.documentElement.style.setProperty('--accent', th.accent);
    document.documentElement.style.setProperty('--accent-glow', th.accentGlow);

    this.scene.fog.color.set(th.bgMid);
    this.bgMaterial.uniforms.uTop.value.set(th.bgTop);
    this.bgMaterial.uniforms.uMid.value.set(th.bgMid);
    this.bgMaterial.uniforms.uBottom.value.set(th.bgBottom);
    this.bgMaterial.uniforms.uGlow.value.set(th.floorCore);

    this.floorMaterial.uniforms.uCore.value.set(th.floorCore);
    this.floorMaterial.uniforms.uEdge.value.set(th.floorEdge);
    this.reflMat.uniforms.uColor.value.set(th.foliageMid);

    this.foliageMat.uniforms.uCore.value.set(th.foliageCore);
    this.foliageMat.uniforms.uMid.value.set(th.foliageMid);
    this.foliageMat.uniforms.uTip.value.set(th.foliageTip);
    this.foliageMat.uniforms.uSparkle.value.set(th.foliageSparkle);

    this.ribbonMats[0].uniforms.uColor.value.set(th.ribbonA);
    this.ribbonMats[1].uniforms.uColor.value.set(th.ribbonB);
    this.ribbonTrailMat.uniforms.uColor.value.set(th.ribbonTrail);

    this.baubleMat.emissive.set(th.foliageMid);
    const tmpColor = new THREE.Color();
    this.baubleData.forEach((d, idx) => {
      tmpColor.set(th.baubles[d.colorIdx % th.baubles.length]);
      this.baubleInst.setColorAt(idx, tmpColor);
    });
    if (this.baubleInst.instanceColor) {
      this.baubleInst.instanceColor.needsUpdate = true;
    }

    this.fairyMat.uniforms.uColor.value.set(th.fairyLight);
    this.starMat.color.set(th.crownStar);
    this.starMat.emissive.set(th.crownHalo);
    this.flareMat.color.set(th.crownStar);
    this.shockMat.color.set(th.crownHalo);
    this.polaroidBorderMat.color.set(th.accent);
    this.snowMat.uniforms.uColor.value.set(th.snow);

    this.fireworkBursts.forEach((fb) => {
      fb.mat.uniforms.uColor.value.set(th.fireworks[fb.idx % th.fireworks.length]);
    });

    this.topLight.color.set(th.crownHalo);
    this.warmLight.color.set(th.foliageMid);
    this.rimLight.color.set(th.ribbonB);

    this.bloomPass.strength = th.bloom.strength;
    this.bloomPass.radius = th.bloom.radius;
    this.bloomPass.threshold = th.bloom.threshold;
  }

  resize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.aspect = this.width / this.height;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = this.aspect;
    // Check camera height slightly lower so crown star stays safely below top edge
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(this.width, this.height);
    this.bloomPass.setSize(this.width, this.height);

    // Keep particle point sizes crisp across DPI changes
    [
      this.foliageMat,
      this.ribbonTrailMat,
      this.fairyMat,
      this.snowMat,
      this.starfieldMat,
      this.reflMat
    ].forEach((m) => {
      if (m?.uniforms?.uPR) m.uniforms.uPR.value = this.pixelRatio;
    });
    this.fireworkBursts.forEach((fb) => {
      fb.mat.uniforms.uPR.value = this.pixelRatio;
    });
  }

  /**
   * Deterministic single-frame render at timeline time t.
   * When directorMode is false, caller controls camera via OrbitControls.
   */
  renderAt(t, { directorMode = true, manualExplode = 0 } = {}) {
    const state = evaluateDirector(t, this.aspect);
    const explode = Math.max(state.explode, manualExplode);

    // Update shaders
    this.foliageMat.uniforms.uTime.value = t;
    this.foliageMat.uniforms.uAssemble.value = state.assemble;
    this.foliageMat.uniforms.uExplode.value = explode;

    this.ribbonMats.forEach((m) => {
      m.uniforms.uTime.value = t;
      m.uniforms.uProgress.value = state.ribbonProgress;
      m.uniforms.uExplode.value = explode;
    });
    this.ribbonTrailMat.uniforms.uTime.value = t;
    this.ribbonTrailMat.uniforms.uProgress.value = state.ribbonProgress;
    this.ribbonTrailMat.uniforms.uExplode.value = explode;

    this.fairyMat.uniforms.uTime.value = t;
    this.fairyMat.uniforms.uAssemble.value = state.assemble;
    this.fairyMat.uniforms.uExplode.value = explode;

    this.floorMaterial.uniforms.uTime.value = t;
    this.floorMaterial.uniforms.uShockwave.value = state.shockwave;
    this.reflMat.uniforms.uOpacity.value = 0.22 * state.assemble * (1.0 - explode * 0.7);

    this.snowMat.uniforms.uTime.value = t;
    this.starfieldMat.uniforms.uTime.value = t;

    // Gentle tree spin
    this.rootGroup.rotation.y = t * 0.14;

    // Update instanced jewel baubles
    const dummy = new THREE.Object3D();
    for (let i = 0; i < this.baubleData.length; i++) {
      const d = this.baubleData[i];
      const rev = Math.max(0, Math.min(1, (state.assemble - d.u * 0.72) / 0.28));
      dummy.position.lerpVectors(d.basePos, d.expPos, explode);
      dummy.position.y += Math.sin(t * 1.4 + d.phase) * 0.04;
      dummy.scale.setScalar(d.scale * rev * (1.0 - explode * 0.35));
      dummy.updateMatrix();
      this.baubleInst.setMatrixAt(i, dummy.matrix);
    }
    this.baubleInst.instanceMatrix.needsUpdate = true;

    // Crown star ignition & rotation
    const starShow = Math.max(0, Math.min(1, (state.assemble - 0.68) / 0.32));
    const ign = state.starIgnition;
    this.starGroup.scale.setScalar(Math.max(0.001, starShow * (0.95 + ign * 0.25)));
    this.starMesh.rotation.y = t * 0.75;
    this.starMat.emissiveIntensity = 0.95 + ign * 0.85 + Math.sin(t * 4.0) * 0.12;
    this.flareSprite.scale.setScalar(2.6 + ign * 1.85 + Math.sin(t * 3.0) * 0.2);
    this.flareMat.opacity = starShow * (0.68 + ign * 0.22);
    this.topLight.intensity = 8 + ign * 16;

    // Expanding shockwave ring
    if (state.shockwave > 0.01 && state.shockwave < 0.99) {
      this.shockRing.visible = true;
      this.shockRing.scale.setScalar(0.8 + state.shockwave * 15.0);
      this.shockMat.opacity = (1.0 - state.shockwave) * 0.85;
    } else {
      this.shockRing.visible = false;
    }

    // Fireworks bursts
    this.fireworkBursts.forEach((fb) => {
      const age = state.fireworksTime >= 0 ? state.fireworksTime - fb.delay : -1;
      fb.mat.uniforms.uAge.value = age;
    });

    // Camera choreography (before orienting Polaroids toward camera!)
    if (directorMode) {
      this.camera.position.set(state.cameraPos[0], state.cameraPos[1], state.cameraPos[2]);
      if (Math.abs(this.camera.fov - state.fov) > 0.01) {
        this.camera.fov = state.fov;
        // Check camera height slightly lower so crown star stays safely below top edge
    this.camera.updateProjectionMatrix();
      }
      this.camera.lookAt(state.target[0], state.target[1], state.target[2]);
      if (Math.abs(state.roll) > 0.0001) {
        this.camera.rotateZ(state.roll);
      }
    }

    // Floating Polaroid cards orbiting & facing the camera gracefully
    const polaroidShow = Math.max(0, Math.min(1, (state.assemble - 0.52) / 0.45));
    this.polaroids.forEach((p) => {
      const a = p.baseAngle + t * 0.1;
      const r = p.baseR + explode * 6.5;
      p.group.position.set(
        Math.cos(a) * r,
        p.baseY + Math.sin(t * 1.15 + p.phase) * 0.25 + explode * Math.sin(p.phase) * 2.0,
        Math.sin(a) * r
      );
      p.group.scale.setScalar(Math.max(0.001, polaroidShow * (1.0 - explode * 0.25)));
      p.group.lookAt(this.camera.position);
    });

    this.composer.render();
    return state;
  }

  dispose() {
    this.composer.dispose();
    this.renderer.dispose();
  }
}
