import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { evaluateGalaxyDirector } from './GalaxyDirector.js';

export const GALAXY_THEMES = {
  'emerald-gold': {
    id: 'emerald-gold',
    label: '翡翠鎏金',
    accent: '#ffe082',
    accentGlow: 'rgba(255, 224, 130, 0.52)',
    gradTop: '#ffffff',
    gradMid: '#fff2c2',
    gradBot: '#c88f32',
    treeDeep: '#0d5e2e',
    treeMid: '#24bd5c',
    treeTip: '#b8f7be',
    treeGold: '#ffd978',
    garlandA: '#ffe599',
    garlandB: '#ffffff',
    seaGold: '#ffda7d',
    seaEmerald: '#33d17a',
    seaWhite: '#fff9ea',
    starCore: '#ffffff',
    starHalo: '#ffd466',
    fairy: ['#ffe184', '#ff5a5f', '#ffffff', '#72f2a2']
  },
  'black-gold': {
    id: 'black-gold',
    label: '黑金香槟',
    accent: '#f7d37c',
    accentGlow: 'rgba(247, 211, 124, 0.52)',
    gradTop: '#ffffff',
    gradMid: '#fff1c8',
    gradBot: '#be842d',
    treeDeep: '#5c3c12',
    treeMid: '#d6a042',
    treeTip: '#fff2c2',
    treeGold: '#ffe9a6',
    garlandA: '#fff0be',
    garlandB: '#ffba52',
    seaGold: '#ffd878',
    seaEmerald: '#d99e3d',
    seaWhite: '#fffaf0',
    starCore: '#ffffff',
    starHalo: '#ffc957',
    fairy: ['#ffe499', '#ff9b54', '#ffffff', '#ffd06b']
  },
  'ice-sapphire': {
    id: 'ice-sapphire',
    label: '冰蓝星河',
    accent: '#7de4ff',
    accentGlow: 'rgba(125, 228, 255, 0.52)',
    gradTop: '#ffffff',
    gradMid: '#e2f7ff',
    gradBot: '#46a4e6',
    treeDeep: '#0d3f75',
    treeMid: '#3bb5ff',
    treeTip: '#e0f8ff',
    treeGold: '#9ff0ff',
    garlandA: '#d4f7ff',
    garlandB: '#7ad8ff',
    seaGold: '#8ee6ff',
    seaEmerald: '#5c8cff',
    seaWhite: '#f4fcff',
    starCore: '#ffffff',
    starHalo: '#70dcff',
    fairy: ['#a6f0ff', '#ffffff', '#94aaff', '#68ffd8']
  },
  'rose-nebula': {
    id: 'rose-nebula',
    label: '玫瑰星云',
    accent: '#ffabd2',
    accentGlow: 'rgba(255, 171, 210, 0.52)',
    gradTop: '#ffffff',
    gradMid: '#ffe6f2',
    gradBot: '#d972a6',
    treeDeep: '#6b2248',
    treeMid: '#eb6da6',
    treeTip: '#ffe6f2',
    treeGold: '#ffd8a8',
    garlandA: '#ffe0ee',
    garlandB: '#ffd08f',
    seaGold: '#ffc9e2',
    seaEmerald: '#ffd296',
    seaWhite: '#fff7fb',
    starCore: '#ffffff',
    starHalo: '#ff96c8',
    fairy: ['#ffc4df', '#ffe29e', '#ffffff', '#e09eff']
  }
};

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

/**
 * Razor-sharp 8-ray golden diamond starburst crown texture.
 */
function createStarburstTexture(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const h = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Warm radiant inner bloom
  const glow = ctx.createRadialGradient(h, h, 0, h, h, h * 0.62);
  glow.addColorStop(0.0, 'rgba(255,255,255,1)');
  glow.addColorStop(0.1, 'rgba(255,244,195,0.92)');
  glow.addColorStop(0.28, 'rgba(255,210,105,0.34)');
  glow.addColorStop(0.65, 'rgba(255,180,60,0.06)');
  glow.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  const ray = (angle, len, width, alpha) => {
    ctx.save();
    ctx.translate(h, h);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0.0, 'rgba(255,220,120,0)');
    g.addColorStop(0.4, 'rgba(255,235,165,0.5)');
    g.addColorStop(0.5, 'rgba(255,255,255,1)');
    g.addColorStop(0.6, 'rgba(255,235,165,0.5)');
    g.addColorStop(1.0, 'rgba(255,220,120,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.quadraticCurveTo(0, -width, len, 0);
    ctx.quadraticCurveTo(0, width, -len, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  ray(0, h * 0.96, 10, 0.96);
  ray(Math.PI / 2, h * 0.96, 10, 0.96);
  ray(Math.PI / 4, h * 0.66, 6.5, 0.78);
  ray(-Math.PI / 4, h * 0.66, 6.5, 0.78);
  ray(Math.PI / 8, h * 0.42, 3.5, 0.42);
  ray(-Math.PI / 8, h * 0.42, 3.5, 0.42);
  ray((Math.PI * 3) / 8, h * 0.42, 3.5, 0.42);
  ray(-(Math.PI * 3) / 8, h * 0.42, 3.5, 0.42);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crisp 6-point dendritic crystalline snowflake texture matching the iconic car-screen icons!
 */
function createSnowflakeTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const half = size / 2;

  ctx.clearRect(0, 0, size, size);
  ctx.translate(half, half);

  ctx.shadowColor = 'rgba(205, 238, 255, 0.85)';
  ctx.shadowBlur = 12;
  ctx.strokeStyle = 'rgba(244, 251, 255, 0.95)';
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    // Main crystal arm
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -half * 0.82);
    ctx.stroke();

    // Dendritic side branches
    const branches = [
      [0.34, 0.2],
      [0.56, 0.24],
      [0.74, 0.14]
    ];
    ctx.lineWidth = 4.5;
    branches.forEach(([pos, len]) => {
      const y = -half * pos;
      const d = half * len;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(-d * 0.78, y - d * 0.62);
      ctx.moveTo(0, y);
      ctx.lineTo(d * 0.78, y - d * 0.62);
      ctx.stroke();
    });
    ctx.restore();
  }

  // Center tiny hexagonal core
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const a = (i * Math.PI) / 3;
    const x = Math.cos(a) * (half * 0.16);
    const y = Math.sin(a) * (half * 0.16);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class GalaxyTreeScene {
  constructor(canvas, initialTheme = 'emerald-gold') {
    this.canvas = canvas;
    this.themeKey = initialTheme in GALAXY_THEMES ? initialTheme : 'emerald-gold';
    this.theme = GALAXY_THEMES[this.themeKey];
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
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x010205);

    this.camera = new THREE.PerspectiveCamera(46, this.aspect, 0.1, 200);
    this.camera.position.set(0, 2.8, 16.4);

    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      0.56,
      0.34,
      0.46
    );
    this.outputPass = new OutputPass();
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.outputPass);

    this.treeGroup = new THREE.Group();
    this.scene.add(this.treeGroup);

    this.starburstTex = createStarburstTexture(512);
    this.snowflakeTex = createSnowflakeTexture(256);

    // Build all ~90,000 razor-crisp pinprick micro-particles + crown starburst + crystal snowflakes
    this.buildGalaxyFloor();       // 42,000 swirling stardust sea particles
    this.buildEmeraldPineTree();   // 36,000 lush layered emerald-gold pine particles
    this.buildStardustGarland();   // 10,000 glittering golden spiral garland particles
    this.buildFairyLights();       //  1,400 jewel-tone twinkling fairy bulbs
    this.buildCrownStarburst();    // Radiant 8-ray starburst + rising crown sparks
    this.buildCrystalSnowflakes(); //    165 crisp 6-point rotating snowflakes
    this.buildBackgroundStars();   //  2,500 deep void stars

    this.applyTheme(this.themeKey);
  }

  buildGalaxyFloor() {
    const rand = mulberry32(202601);
    const count = 42000;
    const pos = new Float32Array(count * 3);
    const mixVal = new Float32Array(count); // 0=gold, 0.5=emerald, 1=white diamond
    const sz = new Float32Array(count);
    const ph = new Float32Array(count);
    const radArr = new Float32Array(count);

    const arms = 6;
    for (let i = 0; i < count; i++) {
      // Dense bright inner collar under the tree fading organically into a vast cosmic stardust sea
      const u = rand();
      const r = u < 0.28
        ? Math.pow(rand(), 0.72) * 5.8
        : 2.2 + Math.pow(rand(), 0.85) * 26.0;

      const armIdx = i % arms;
      const baseAngle = (armIdx / arms) * Math.PI * 2;
      const swirl = r * 0.29;
      const spread = (rand() - 0.5) * (0.45 + r * 0.09);
      const a = rand() < 0.7 ? baseAngle + swirl + spread : rand() * Math.PI * 2;

      const waveY = Math.sin(r * 0.72 - a * 1.5) * 0.14 * Math.exp(-r * 0.06);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = -5.45 + waveY + (rand() - 0.5) * 0.28;
      pos[i * 3 + 2] = Math.sin(a) * r;

      const cRand = rand();
      mixVal[i] = cRand > 0.72 ? 1.0 : (cRand > 0.22 ? 0.0 : 0.5);
      // Pinprick sharp diamond specks + occasional slightly brighter glitter dots
      sz[i] = (cRand > 0.94 ? 0.34 : 0.1 + rand() * 0.145) * (r < 7.0 ? 1.25 : 1.05);
      ph[i] = rand() * Math.PI * 2;
      radArr[i] = r;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aMix', new THREE.BufferAttribute(mixVal, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    geo.setAttribute('aRadius', new THREE.BufferAttribute(radArr, 1));

    this.seaMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPR: { value: this.pixelRatio },
        uGold: { value: new THREE.Color(this.theme.seaGold) },
        uEmerald: { value: new THREE.Color(this.theme.seaEmerald) },
        uWhite: { value: new THREE.Color(this.theme.seaWhite) }
      },
      vertexShader: `
        attribute float aMix;
        attribute float aSize;
        attribute float aPhase;
        attribute float aRadius;
        uniform float uTime;
        uniform float uPR;
        varying float vMix;
        varying float vAlpha;
        void main() {
          // Gentle continuous galaxy rotation (inner slightly faster than outer!)
          float speed = 0.045 + 0.09 / (1.0 + aRadius * 0.22);
          float ang = uTime * speed;
          float c = cos(ang);
          float s = sin(ang);
          vec3 p = vec3(
            position.x * c - position.z * s,
            position.y + sin(uTime * 1.1 + aRadius * 0.55) * 0.06,
            position.x * s + position.z * c
          );
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float tw = 0.45 + 0.55 * sin(uTime * 3.2 + aPhase * 5.0);
          float ripple = 0.72 + 0.28 * sin(aRadius * 1.15 - uTime * 1.8);
          float edgeFade = smoothstep(28.5, 4.5, aRadius);
          gl_PointSize = clamp(aSize * uPR * (260.0 / max(1.0, -mv.z)) * (0.8 + 0.55 * tw), 1.1, 8.5);
          vMix = aMix;
          vAlpha = edgeFade * (0.34 + 0.54 * tw) * ripple * (aRadius < 6.5 ? 0.78 : 0.92);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uGold;
        uniform vec3 uEmerald;
        uniform vec3 uWhite;
        varying float vMix;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float core = exp(-d * d * 28.0);
          float halo = pow(max(0.0, 1.0 - d * 2.0), 2.5);
          vec3 col = vMix > 0.8 ? uWhite : (vMix > 0.25 ? uEmerald : uGold);
          gl_FragColor = vec4(col * (1.12 + core * 0.88), (core * 1.0 + halo * 0.28) * vAlpha);
        }
      `
    });
    this.seaPoints = new THREE.Points(geo, this.seaMat);
    this.scene.add(this.seaPoints);
  }

  buildEmeraldPineTree() {
    const rand = mulberry32(202602);
    const count = 36000;
    const pos = new Float32Array(count * 3);
    const colMix = new Float32Array(count); // 0=deep, 0.45=mid, 0.8=tip, 1.0=gold frost
    const sz = new Float32Array(count);
    const ph = new Float32Array(count);
    const hArr = new Float32Array(count);

    const tiers = 11;
    const yMin = -5.35;
    const yMax = 6.6;

    for (let i = 0; i < count; i++) {
      // Rich dense bottom boughs tapering elegantly to the sparkling crown
      const u = Math.pow(rand(), 0.76);
      const y = yMin + u * (yMax - yMin);
      const coneR = Math.pow(1.0 - u, 1.01) * 4.35;

      const tProg = (u * tiers) % 1.0;
      const tierWave = 0.56 + 0.5 * Math.pow(1.0 - tProg, 0.7);
      const angle = rand() * Math.PI * 2;
      const lobes = Math.max(5, Math.round(12 - u * 6));
      const lobe = 0.78 + 0.26 * Math.sin(angle * lobes + Math.floor(u * tiers) * 1.45);

      // Dense inner evergreen body + bright frosted outer needles
      const shell = rand() < 0.3 ? 0.28 + rand() * 0.55 : 0.7 + Math.pow(rand(), 0.55) * 0.32;
      const r = coneR * tierWave * lobe * shell;
      const droop = -Math.pow(shell, 2.0) * (1.0 - u) * 0.46;

      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = y + droop + (rand() - 0.5) * 0.14;
      pos[i * 3 + 2] = Math.sin(angle) * r;

      const roll = rand();
      colMix[i] = roll > 0.86 ? 1.0 : Math.min(0.84, shell * 0.7 + u * 0.16);
      sz[i] = (colMix[i] > 0.9 ? 0.16 : 0.085 + rand() * 0.095) * (1.06 - u * 0.18);
      ph[i] = rand() * Math.PI * 2;
      hArr[i] = u;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColorMix', new THREE.BufferAttribute(colMix, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    geo.setAttribute('aHeight', new THREE.BufferAttribute(hArr, 1));

    this.treeMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 1 },
        uPR: { value: this.pixelRatio },
        uDeep: { value: new THREE.Color(this.theme.treeDeep) },
        uMid: { value: new THREE.Color(this.theme.treeMid) },
        uTip: { value: new THREE.Color(this.theme.treeTip) },
        uGold: { value: new THREE.Color(this.theme.treeGold) }
      },
      vertexShader: `
        attribute float aColorMix;
        attribute float aSize;
        attribute float aPhase;
        attribute float aHeight;
        uniform float uTime;
        uniform float uReveal;
        uniform float uPR;
        varying float vMix;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.85 + aPhase + aHeight * 3.0) * 0.025;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float tw = 0.58 + 0.42 * sin(uTime * 3.4 + aPhase * 4.2);
          float wave = 0.72 + 0.35 * smoothstep(0.18, 0.0, abs(aHeight - uReveal));
          float lit = mix(0.62, 1.0, smoothstep(aHeight - 0.15, aHeight + 0.05, uReveal + 0.12));
          gl_PointSize = clamp(aSize * uPR * (230.0 / max(1.0, -mv.z)) * (0.85 + 0.32 * tw), 1.0, 8.5);
          vMix = aColorMix;
          vAlpha = (0.34 + 0.36 * tw) * wave * lit;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uDeep;
        uniform vec3 uMid;
        uniform vec3 uTip;
        uniform vec3 uGold;
        varying float vMix;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float core = exp(-d * d * 26.0);
          float halo = pow(max(0.0, 1.0 - d * 2.0), 2.3);
          vec3 col;
          if (vMix > 0.9) col = uGold;
          else if (vMix > 0.48) col = mix(uMid, uTip, (vMix - 0.48) / 0.38);
          else col = mix(uDeep, uMid, vMix / 0.48);
          gl_FragColor = vec4(col * (0.72 + core * 0.65), (core * 0.65 + halo * 0.15) * vAlpha);
        }
      `
    });
    this.treePoints = new THREE.Points(geo, this.treeMat);
    this.treeGroup.add(this.treePoints);
  }

  buildStardustGarland() {
    // 10,000 tightly clustered golden-white stardust micro-particles spiraling around the tree (NO thick tubes!)
    const rand = mulberry32(202603);
    const count = 10000;
    const pos = new Float32Array(count * 3);
    const mixVal = new Float32Array(count);
    const sz = new Float32Array(count);
    const ph = new Float32Array(count);
    const uArr = new Float32Array(count);

    const turns = 6.5;
    const yMin = -5.25;
    const yMax = 6.65;

    for (let i = 0; i < count; i++) {
      const strand = i % 2;
      const u = Math.pow(rand(), 0.85);
      const y = yMin + u * (yMax - yMin) + (rand() - 0.5) * 0.24;
      const r = Math.pow(1.0 - u, 1.0) * 4.46 + 0.16 + (rand() - 0.5) * 0.26;
      const a = u * Math.PI * 2 * turns + strand * Math.PI + (rand() - 0.5) * 0.12;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(a) * r;
      mixVal[i] = rand();
      sz[i] = 0.08 + rand() * 0.16;
      ph[i] = rand() * Math.PI * 2;
      uArr[i] = u;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aMix', new THREE.BufferAttribute(mixVal, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    geo.setAttribute('aU', new THREE.BufferAttribute(uArr, 1));

    this.garlandMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPR: { value: this.pixelRatio },
        uA: { value: new THREE.Color(this.theme.garlandA) },
        uB: { value: new THREE.Color(this.theme.garlandB) }
      },
      vertexShader: `
        attribute float aMix;
        attribute float aSize;
        attribute float aPhase;
        attribute float aU;
        uniform float uTime;
        uniform float uPR;
        varying float vMix;
        varying float vAlpha;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float pulse = 0.55 + 0.45 * sin(aU * 28.0 - uTime * 3.8 + aPhase * 0.6);
          float tw = 0.6 + 0.4 * sin(uTime * 4.5 + aPhase * 5.0);
          gl_PointSize = clamp(aSize * uPR * (250.0 / max(1.0, -mv.z)) * (0.75 + 0.55 * pulse), 1.0, 9.5);
          vMix = aMix;
          vAlpha = (0.38 + 0.52 * pulse) * tw;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uA;
        uniform vec3 uB;
        varying float vMix;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float core = exp(-d * d * 24.0);
          vec3 col = mix(uA, uB, vMix);
          gl_FragColor = vec4(col * (1.05 + core * 0.7), core * vAlpha);
        }
      `
    });
    this.garlandPoints = new THREE.Points(geo, this.garlandMat);
    this.treeGroup.add(this.garlandPoints);
  }

  buildFairyLights() {
    const rand = mulberry32(202604);
    const count = 1400;
    const pos = new Float32Array(count * 3);
    const colIdx = new Float32Array(count);
    const ph = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const u = Math.pow(rand(), 0.8);
      const y = -5.1 + u * 11.4;
      const r = Math.pow(1.0 - u, 1.0) * 4.35 * (0.74 + rand() * 0.28);
      const a = rand() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(a) * r;
      colIdx[i] = Math.floor(rand() * 4);
      ph[i] = rand() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColorIdx', new THREE.BufferAttribute(colIdx, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));

    this.fairyMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPR: { value: this.pixelRatio },
        uC0: { value: new THREE.Color(this.theme.fairy[0]) },
        uC1: { value: new THREE.Color(this.theme.fairy[1]) },
        uC2: { value: new THREE.Color(this.theme.fairy[2]) },
        uC3: { value: new THREE.Color(this.theme.fairy[3]) }
      },
      vertexShader: `
        attribute float aColorIdx;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPR;
        varying float vIdx;
        varying float vTw;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float tw = 0.45 + 0.55 * sin(uTime * 3.8 + aPhase * 5.0);
          gl_PointSize = clamp((0.18 + 0.18 * tw) * uPR * (250.0 / max(1.0, -mv.z)), 1.5, 11.0);
          vIdx = aColorIdx;
          vTw = tw;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
        varying float vIdx;
        varying float vTw;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float g = exp(-d * d * 18.0);
          vec3 col = vIdx < 0.5 ? uC0 : (vIdx < 1.5 ? uC1 : (vIdx < 2.5 ? uC2 : uC3));
          gl_FragColor = vec4(col * 1.4, g * (0.45 + 0.55 * vTw));
        }
      `
    });
    this.fairyPoints = new THREE.Points(geo, this.fairyMat);
    this.treeGroup.add(this.fairyPoints);
  }

  buildCrownStarburst() {
    this.starSpriteMat = new THREE.SpriteMaterial({
      map: this.starburstTex,
      color: new THREE.Color(this.theme.starHalo),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.starSprite = new THREE.Sprite(this.starSpriteMat);
    this.starSprite.position.set(0, 6.95, 0);
    this.starSprite.scale.set(4.1, 4.1, 1);
    this.treeGroup.add(this.starSprite);

    this.starCoreMat = new THREE.SpriteMaterial({
      map: this.starburstTex,
      color: new THREE.Color(this.theme.starCore),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.starCore = new THREE.Sprite(this.starCoreMat);
    this.starCore.position.set(0, 6.95, 0);
    this.starCore.scale.set(2.15, 2.15, 1);
    this.treeGroup.add(this.starCore);
  }

  buildCrystalSnowflakes() {
    // 165 crisp 6-point hexagonal dendritic snowflakes drifting and rotating gently in 3D space
    const rand = mulberry32(202605);
    this.snowflakes = [];
    const count = 165;

    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.snowflakeTex,
        color: 0xeef7ff,
        transparent: true,
        opacity: 0.35 + rand() * 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat);
      const isHero = i < 24;
      const s = isHero ? 0.42 + rand() * 0.36 : 0.14 + rand() * 0.24;
      sp.scale.set(s, s, 1);

      const x = (rand() - 0.5) * 32;
      const y = -5 + rand() * 19;
      const z = (rand() - 0.5) * 28;
      // Keep hero snowflakes nicely framing the left/right edges rather than blocking the star
      const fx = isHero && Math.abs(x) < 4.5 ? (x >= 0 ? x + 5.0 : x - 5.0) : x;
      sp.position.set(fx, y, z);

      this.snowflakes.push({
        sp,
        baseX: fx,
        baseY: y,
        baseZ: z,
        speed: 0.28 + rand() * 0.65,
        rotSpeed: (rand() - 0.5) * 0.65,
        phase: rand() * Math.PI * 2
      });
      this.scene.add(sp);
    }
  }

  buildBackgroundStars() {
    const rand = mulberry32(202606);
    const count = 2500;
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    const ph = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const th = rand() * Math.PI * 2;
      const phA = Math.acos(2 * rand() - 1);
      const r = 36 + rand() * 54;
      pos[i * 3] = Math.sin(phA) * Math.cos(th) * r;
      pos[i * 3 + 1] = Math.cos(phA) * r * 0.72 + 8.0;
      pos[i * 3 + 2] = Math.sin(phA) * Math.sin(th) * r;
      sz[i] = 0.08 + rand() * 0.22;
      ph[i] = rand() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));

    this.bgStarMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPR: { value: this.pixelRatio } },
      vertexShader: `
        attribute float aSize; attribute float aPhase;
        uniform float uTime; uniform float uPR;
        varying float vTw;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float tw = 0.4 + 0.6 * sin(uTime * 1.8 + aPhase * 5.0);
          gl_PointSize = clamp(aSize * uPR * (320.0 / max(1.0, -mv.z)) * (0.7 + 0.5 * tw), 1.0, 5.0);
          vTw = tw;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vTw;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(0.95, 0.96, 1.0, exp(-d * d * 24.0) * (0.28 + 0.72 * vTw));
        }
      `
    });
    this.scene.add(new THREE.Points(geo, this.bgStarMat));
  }

  applyTheme(themeKey) {
    if (!(themeKey in GALAXY_THEMES)) return;
    this.themeKey = themeKey;
    const th = GALAXY_THEMES[themeKey];
    this.theme = th;

    document.documentElement.style.setProperty('--accent', th.accent);
    document.documentElement.style.setProperty('--accent-glow', th.accentGlow);
    document.documentElement.style.setProperty('--title-grad-top', th.gradTop);
    document.documentElement.style.setProperty('--title-grad-mid', th.gradMid);
    document.documentElement.style.setProperty('--title-grad-bot', th.gradBot);

    this.seaMat.uniforms.uGold.value.set(th.seaGold);
    this.seaMat.uniforms.uEmerald.value.set(th.seaEmerald);
    this.seaMat.uniforms.uWhite.value.set(th.seaWhite);

    this.treeMat.uniforms.uDeep.value.set(th.treeDeep);
    this.treeMat.uniforms.uMid.value.set(th.treeMid);
    this.treeMat.uniforms.uTip.value.set(th.treeTip);
    this.treeMat.uniforms.uGold.value.set(th.treeGold);

    this.garlandMat.uniforms.uA.value.set(th.garlandA);
    this.garlandMat.uniforms.uB.value.set(th.garlandB);

    this.fairyMat.uniforms.uC0.value.set(th.fairy[0]);
    this.fairyMat.uniforms.uC1.value.set(th.fairy[1]);
    this.fairyMat.uniforms.uC2.value.set(th.fairy[2]);
    this.fairyMat.uniforms.uC3.value.set(th.fairy[3]);

    this.starSpriteMat.color.set(th.starHalo);
    this.starCoreMat.color.set(th.starCore);
  }

  resize(width, height, forcePixelRatio = null) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.aspect = this.width / this.height;
    this.pixelRatio = forcePixelRatio ?? Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(this.width, this.height);
    this.bloomPass.setSize(this.width, this.height);

    [this.seaMat, this.treeMat, this.garlandMat, this.fairyMat, this.bgStarMat].forEach((m) => {
      if (m?.uniforms?.uPR) m.uniforms.uPR.value = this.pixelRatio;
    });
  }

  renderAt(t, { directorMode = true } = {}) {
    const state = evaluateGalaxyDirector(t, this.aspect);

    this.seaMat.uniforms.uTime.value = t;
    this.treeMat.uniforms.uTime.value = t;
    this.treeMat.uniforms.uReveal.value = state.revealWave;
    this.garlandMat.uniforms.uTime.value = t;
    this.fairyMat.uniforms.uTime.value = t;
    this.bgStarMat.uniforms.uTime.value = t;

    // Gentle tree spin
    this.treeGroup.rotation.y = t * 0.16;

    // Radiant crown starburst breathing
    const sPulse = 1.0 + Math.sin(t * 2.8) * 0.08;
    this.starSprite.scale.set(4.1 * sPulse, 4.1 * sPulse, 1);
    this.starCore.scale.set(2.15 * sPulse, 2.15 * sPulse, 1);

    // Drifting & rotating crisp 6-point crystalline snowflakes
    this.snowflakes.forEach((f) => {
      const y = ((f.baseY - t * f.speed + 5.0) % 19.0 + 19.0) % 19.0 - 5.0;
      f.sp.position.set(
        f.baseX + Math.sin(t * 0.38 + f.phase) * 0.65,
        y,
        f.baseZ + Math.cos(t * 0.31 + f.phase) * 0.65
      );
      f.sp.material.rotation = t * f.rotSpeed + f.phase;
    });

    if (directorMode) {
      this.camera.position.set(state.cameraPos[0], state.cameraPos[1], state.cameraPos[2]);
      if (Math.abs(this.camera.fov - state.fov) > 0.01) {
        this.camera.fov = state.fov;
        this.camera.updateProjectionMatrix();
      }
      this.camera.lookAt(state.target[0], state.target[1], state.target[2]);
      if (Math.abs(state.roll) > 0.0001) this.camera.rotateZ(state.roll);
    }

    this.composer.render();
    return state;
  }

  dispose() {
    this.composer.dispose();
    this.renderer.dispose();
  }
}
