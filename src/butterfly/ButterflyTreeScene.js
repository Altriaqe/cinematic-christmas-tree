import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  PALETTES,
  createButterflyWingTexture,
  createCoreAuraTexture,
  createCrossStarTexture,
  createCursiveTextTexture,
  createGiftWrapTexture,
  createHingedTreeWingTexture,
  createMistTexture,
  createRibbonTierTexture
} from './textures.js';
import { evaluateButterflyDirector } from './ButterflyDirector.js';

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

export class ButterflyTreeScene {
  constructor(canvas, initialPalette = 'ice-dream', initialMode = 'parallax') {
    this.canvas = canvas;
    this.paletteKey = initialPalette in PALETTES ? initialPalette : 'ice-dream';
    this.palette = PALETTES[this.paletteKey];
    this.mode = initialMode === 'hinged' ? 'hinged' : 'parallax';
    this.toText = 'To You';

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
    this.renderer.toneMappingExposure = 0.86;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(48, this.aspect, 0.1, 140);
    this.camera.position.set(0, 0.6, 17);

    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(this.width, this.height),
      0.36,
      0.32,
      0.66
    );
    this.outputPass = new OutputPass();
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.outputPass);

    this.contentGroup = new THREE.Group();
    this.scene.add(this.contentGroup);

    this.buildBackdrop();
    this.buildAmbientAndGround();
    this.buildStarlightCurtains();
    this.buildSnowAndStars();
    this.rebuildPaletteContent();
  }

  buildBackdrop() {
    const geo = new THREE.SphereGeometry(85, 32, 24);
    this.bgMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(this.palette.bgTop) },
        uMid: { value: new THREE.Color(this.palette.bgMid) },
        uBot: { value: new THREE.Color(this.palette.bgBottom) },
        uMist: { value: new THREE.Color(this.palette.mist) }
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBot;
        uniform vec3 uMist;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 col = mix(uBot, uMid, smoothstep(0.0, 0.5, h));
          col = mix(col, uTop, smoothstep(0.45, 1.0, h));
          float aura = exp(-pow((vDir.y + 0.05) * 4.0, 2.0));
          col += uMist * aura * 0.08;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.bgMesh = new THREE.Mesh(geo, this.bgMat);
    this.scene.add(this.bgMesh);
  }

  buildAmbientAndGround() {
    this.ambient = new THREE.AmbientLight(0xdaf0ff, 0.65);
    this.scene.add(this.ambient);
    this.keyLight = new THREE.PointLight(0xaeeaff, 24, 30, 1.4);
    this.keyLight.position.set(0, 6.2, 4.0);
    this.scene.add(this.keyLight);

    // Ethereal glowing snowdrift floor plane
    const gGeo = new THREE.CircleGeometry(22, 64);
    gGeo.rotateX(-Math.PI / 2);
    this.groundMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uCore: { value: new THREE.Color(this.palette.mist) },
        uSnow: { value: new THREE.Color(this.palette.treeSnow) }
      },
      vertexShader: `
        varying float vD;
        void main() {
          vD = length(position.xz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uCore;
        uniform vec3 uSnow;
        varying float vD;
        void main() {
          float fade = smoothstep(14.0, 1.5, vD);
          float glow = exp(-vD * vD * 0.085);
          vec3 col = mix(uCore * 0.25, uSnow * 0.42, glow);
          gl_FragColor = vec4(col, fade * (0.28 + glow * 0.45));
        }
      `
    });
    this.ground = new THREE.Mesh(gGeo, this.groundMat);
    this.ground.position.y = -5.15;
    this.scene.add(this.ground);
  }

  buildStarlightCurtains() {
    // Long shimmering vertical background light threads cascading down from the sky
    const rand = mulberry32(441122);
    const count = 44;
    this.curtainMeshes = [];
    const geo = new THREE.PlaneGeometry(0.022, 16.0);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: rand() * Math.PI * 2 },
          uColor: { value: new THREE.Color(this.palette.dripColor) }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uPhase;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            float hor = sin(vUv.x * 3.1415926);
            float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
            float drop = 0.55 + 0.45 * sin(vUv.y * 18.0 + uTime * 2.2 + uPhase);
            gl_FragColor = vec4(uColor * 0.9, hor * vert * drop * 0.24);
          }
        `
      });
      const m = new THREE.Mesh(geo, mat);
      const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const r = 5.4 + rand() * 8.5;
      m.position.set(Math.cos(angle) * r, 2.2 + (rand() - 0.5) * 3.2, Math.sin(angle) * r - 1.5);
      m.scale.set(0.6 + rand() * 0.9, 0.65 + rand() * 0.55, 1);
      this.curtainMeshes.push({ mesh: m, mat });
      this.scene.add(m);
    }
  }

  buildSnowAndStars() {
    const rand = mulberry32(918273);
    // Twinkling stars
    const stCount = 1400;
    const stPos = new Float32Array(stCount * 3);
    const stSize = new Float32Array(stCount);
    const stPhase = new Float32Array(stCount);
    for (let i = 0; i < stCount; i++) {
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      const r = 28 + rand() * 38;
      stPos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
      stPos[i * 3 + 1] = Math.cos(ph) * r * 0.75 + 4;
      stPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r;
      stSize[i] = 0.08 + rand() * 0.22;
      stPhase[i] = rand() * Math.PI * 2;
    }
    const stGeo = new THREE.BufferGeometry();
    stGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
    stGeo.setAttribute('aSize', new THREE.BufferAttribute(stSize, 1));
    stGeo.setAttribute('aPhase', new THREE.BufferAttribute(stPhase, 1));
    this.starMat = new THREE.ShaderMaterial({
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
          float tw = 0.45 + 0.55 * sin(uTime * 1.9 + aPhase * 5.0);
          gl_PointSize = aSize * uPR * (290.0 / max(1.0, -mv.z)) * (0.7 + 0.5 * tw);
          vTw = tw;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vTw;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(0.92, 0.96, 1.0, exp(-d * d * 24.0) * (0.3 + 0.7 * vTw));
        }
      `
    });
    this.scene.add(new THREE.Points(stGeo, this.starMat));

    // Soft floating bokeh snow
    const snCount = 1500;
    const snPos = new Float32Array(snCount * 3);
    const snSpeed = new Float32Array(snCount);
    const snSize = new Float32Array(snCount);
    const snPhase = new Float32Array(snCount);
    for (let i = 0; i < snCount; i++) {
      snPos[i * 3] = (rand() - 0.5) * 32;
      snPos[i * 3 + 1] = -6 + rand() * 24;
      snPos[i * 3 + 2] = (rand() - 0.5) * 28;
      snSpeed[i] = 0.35 + rand() * 0.85;
      snSize[i] = 0.08 + Math.pow(rand(), 2.2) * 0.38;
      snPhase[i] = rand() * Math.PI * 2;
    }
    const snGeo = new THREE.BufferGeometry();
    snGeo.setAttribute('position', new THREE.BufferAttribute(snPos, 3));
    snGeo.setAttribute('aSpeed', new THREE.BufferAttribute(snSpeed, 1));
    snGeo.setAttribute('aSize', new THREE.BufferAttribute(snSize, 1));
    snGeo.setAttribute('aPhase', new THREE.BufferAttribute(snPhase, 1));
    this.snowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPR: { value: this.pixelRatio },
        uColor: { value: new THREE.Color(this.palette.snow) }
      },
      vertexShader: `
        attribute float aSpeed; attribute float aSize; attribute float aPhase;
        uniform float uTime; uniform float uPR;
        varying float vA;
        void main() {
          vec3 p = position;
          p.y = mod(p.y - uTime * aSpeed + 6.0, 24.0) - 6.0;
          p.x += sin(uTime * 0.4 + aPhase) * 0.7;
          p.z += cos(uTime * 0.32 + aPhase) * 0.7;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * uPR * (220.0 / max(1.0, -mv.z));
          vA = smoothstep(-6.0, -3.0, p.y) * smoothstep(18.0, 12.0, p.y) * 0.55;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor; varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(uColor, smoothstep(0.5, 0.08, d) * vA);
        }
      `
    });
    this.scene.add(new THREE.Points(snGeo, this.snowMat));
  }

  clearContentGroup() {
    while (this.contentGroup.children.length > 0) {
      const ch = this.contentGroup.children[0];
      this.contentGroup.remove(ch);
    }
    this.butterflies = [];
    this.mistSprites = [];
  }

  rebuildPaletteContent() {
    this.clearContentGroup();
    const p = this.palette;

    document.documentElement.style.setProperty('--accent', p.accent);
    document.documentElement.style.setProperty('--accent-glow', p.accentGlow);

    this.bgMat.uniforms.uTop.value.set(p.bgTop);
    this.bgMat.uniforms.uMid.value.set(p.bgMid);
    this.bgMat.uniforms.uBot.value.set(p.bgBottom);
    this.bgMat.uniforms.uMist.value.set(p.mist);
    this.groundMat.uniforms.uCore.value.set(p.mist);
    this.groundMat.uniforms.uSnow.value.set(p.treeSnow);
    this.snowMat.uniforms.uColor.value.set(p.snow);
    this.keyLight.color.set(p.starHalo);
    this.curtainMeshes.forEach((c) => c.mat.uniforms.uColor.value.set(p.dripColor));

    // ---- 1. PARALLAX GROUP (涂鸦 Justin signature: 14 staggered Z-depth silk ribbon & light-thread layers!) ----
    this.parallaxGroup = new THREE.Group();
    const auraTex = createCoreAuraTexture(p);
    const auraMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(8.8, 12.6),
      new THREE.MeshBasicMaterial({
        map: auraTex,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    auraMesh.position.set(0, 0.35, -0.35);
    this.parallaxGroup.add(auraMesh);

    const tierCount = 14;
    for (let i = 0; i < tierCount; i++) {
      const u = i / (tierCount - 1); // 0 bottom -> 1 top
      const y = -3.85 + u * 8.9;
      const width = Math.pow(1 - u, 0.88) * 7.8 + 1.2;
      const height = width * 0.56 + 0.9;
      // Staggered Z-depths so 45°-60° lateral orbit fans out like a 3D parallax crystal accordion!
      const zWave = Math.sin(i * 1.45) * 2.15 * (1 - u * 0.32);
      const xWave = Math.cos(i * 1.1) * 0.32 * (1 - u * 0.4);
      const tex = createRibbonTierTexture(p, i, 500);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.84,
        blending: THREE.NormalBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
      plane.position.set(xWave, y, zWave);
      plane.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.08;
      this.parallaxGroup.add(plane);
    }

    // Subtle glowing spatial dust sparkles interspersed across staggered Z-planes
    const rand = mulberry32(55123);
    const spCount = 900;
    const spPos = new Float32Array(spCount * 3);
    const spSize = new Float32Array(spCount);
    for (let i = 0; i < spCount; i++) {
      const u = Math.pow(rand(), 0.78);
      const y = -4.6 + u * 10.6;
      const r = (1 - u * 0.9) * 3.8 * (0.25 + 0.85 * rand());
      const a = rand() * Math.PI * 2;
      spPos[i * 3] = Math.cos(a) * r;
      spPos[i * 3 + 1] = y;
      spPos[i * 3 + 2] = Math.sin(a) * r;
      spSize[i] = 0.08 + rand() * 0.16;
    }
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    spGeo.setAttribute('aSize', new THREE.BufferAttribute(spSize, 1));
    this.treeSparkleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPR: { value: this.pixelRatio },
        uColor: { value: new THREE.Color(p.ribbonSoft) }
      },
      vertexShader: `
        attribute float aSize; uniform float uTime; uniform float uPR;
        varying float vA;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          float tw = 0.55 + 0.45 * sin(uTime * 3.5 + position.y * 2.2 + position.x * 3.1);
          gl_PointSize = aSize * uPR * (270.0 / max(1.0, -mv.z)) * (0.8 + 0.5 * tw);
          vA = tw * 0.9;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor; varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(uColor * 1.4, exp(-d * d * 20.0) * vA);
        }
      `
    });
    this.parallaxGroup.add(new THREE.Points(spGeo, this.treeSparkleMat));
    this.contentGroup.add(this.parallaxGroup);

    // ---- 2. HINGED GROUP (叮叮猫 signature: 3 intersecting frosted iridescent pine wings = 6-wing 3D tree!) ----
    this.hingedGroup = new THREE.Group();
    const wingTreeTex = createHingedTreeWingTexture(p, 707);
    const wingTreeMat = new THREE.MeshBasicMaterial({
      map: wingTreeTex,
      transparent: true,
      opacity: 0.78,
      blending: THREE.NormalBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    for (let k = 0; k < 3; k++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 12.6), wingTreeMat);
      m.position.y = 0.65;
      m.rotation.y = (k / 3) * Math.PI;
      this.hingedGroup.add(m);
    }
    this.contentGroup.add(this.hingedGroup);

    // ---- 3. RADIANT CROWN STAR (always visible in both modes!) ----
    const starTex = createCrossStarTexture(p.starCore, p.starHalo);
    this.crownStar = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: starTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.crownStar.position.set(0, 5.75, 0);
    this.crownStar.scale.set(3.4, 3.4, 1);
    this.contentGroup.add(this.crownStar);

    // ---- 4. 16 ARTICULATED 3D GLOWING CRYSTAL BUTTERFLIES (FG / MG / BG staggered Z-planes!) ----
    const bfTexA = createButterflyWingTexture(p, 0);
    const bfTexB = createButterflyWingTexture(p, 1);
    const wingGeo = new THREE.PlaneGeometry(1.0, 1.0);
    wingGeo.translate(0.5, 0, 0); // hinge at body edge!

    const bfConfigs = [
      // Foreground hero butterflies (sweeping dramatically in front of lens during Bookmark 3 & 4!)
      { x: 2.3, y: -1.65, z: 3.3, s: 1.55, speed: 6.2, rx: -0.15, ry: -0.35, rz: 0.28, v: 0 },
      { x: -2.4, y: 1.85, z: 2.85, s: 1.25, speed: 5.5, rx: 0.12, ry: 0.42, rz: -0.22, v: 1 },
      { x: 3.1, y: 2.55, z: 2.1, s: 1.05, speed: 6.8, rx: 0.08, ry: -0.5, rz: 0.35, v: 0 },
      // Midground butterflies woven BETWEEN the tree tiers!
      { x: -1.45, y: 0.45, z: 1.35, s: 0.85, speed: 7.2, rx: -0.1, ry: 0.3, rz: 0.18, v: 1 },
      { x: 1.6, y: 0.9, z: -0.55, s: 0.92, speed: 6.0, rx: 0.16, ry: -0.25, rz: -0.28, v: 0 },
      { x: -2.2, y: -1.1, z: -0.85, s: 0.78, speed: 5.8, rx: 0.05, ry: 0.55, rz: 0.32, v: 1 },
      { x: 0.95, y: 3.6, z: 0.85, s: 0.74, speed: 7.6, rx: -0.12, ry: -0.4, rz: 0.15, v: 1 },
      { x: -0.85, y: 4.15, z: -1.15, s: 0.68, speed: 6.5, rx: 0.1, ry: 0.2, rz: -0.2, v: 0 },
      // Background delicate twinkling butterflies
      { x: -3.5, y: 3.1, z: -2.8, s: 0.85, speed: 5.0, rx: 0.14, ry: 0.22, rz: 0.18, v: 0 },
      { x: 3.65, y: 0.25, z: -3.1, s: 0.78, speed: 5.4, rx: -0.08, ry: -0.35, rz: -0.18, v: 1 },
      { x: -2.8, y: -2.85, z: 1.75, s: 0.65, speed: 6.9, rx: 0.1, ry: 0.45, rz: 0.24, v: 0 },
      { x: 2.85, y: -2.9, z: -1.65, s: 0.62, speed: 7.1, rx: -0.12, ry: -0.4, rz: -0.22, v: 1 },
      { x: -0.2, y: -2.35, z: 2.25, s: 0.72, speed: 6.3, rx: 0.15, ry: 0.15, rz: 0.2, v: 0 },
      { x: 1.45, y: 4.8, z: -2.4, s: 0.66, speed: 5.9, rx: -0.05, ry: -0.3, rz: 0.25, v: 1 }
    ];

    bfConfigs.forEach((cfg, idx) => {
      const bf = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        map: cfg.v === 0 ? bfTexA : bfTexB,
        transparent: true,
        opacity: 0.9,
        blending: THREE.NormalBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const rightWing = new THREE.Mesh(wingGeo, mat);
      const leftWing = new THREE.Mesh(wingGeo, mat);
      leftWing.scale.x = -1; // mirror cleanly!
      bf.add(rightWing, leftWing);

      // Tiny luminous body glow
      const body = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: starTex,
          color: p.starCore,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0.85
        })
      );
      body.scale.set(0.32, 0.32, 1);
      bf.add(body);

      bf.position.set(cfg.x, cfg.y, cfg.z);
      bf.scale.setScalar(cfg.s);
      bf.rotation.set(cfg.rx, cfg.ry, cfg.rz);

      this.butterflies.push({ group: bf, leftWing, rightWing, cfg, phase: idx * 0.83 });
      this.contentGroup.add(bf);
    });

    // ---- 5. SPATIAL 3D CURSIVE TYPOGRAPHY ("Merry Christmas" deep Z + editable "To You" foreground Z!) ----
    const merryTex = createCursiveTextTexture('Merry Christmas', p.textMain, p.textGlow, 104);
    this.merryMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 1.75),
      new THREE.MeshBasicMaterial({
        map: merryTex,
        transparent: true,
        opacity: 0.95,
        blending: THREE.NormalBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    this.merryMesh.position.set(2.3, 4.65, -2.5);
    this.contentGroup.add(this.merryMesh);

    this.toMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 1.08),
      new THREE.MeshBasicMaterial({
        map: createCursiveTextTexture(this.toText, p.textMain, p.textGlow, 122),
        transparent: true,
        opacity: 0.98,
        blending: THREE.NormalBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    this.toMesh.position.set(2.35, -3.15, 3.05);
    this.contentGroup.add(this.toMesh);

    // ---- 6. SOFT DRIFTING ETHEREAL COLD MIST CLOUDS ----
    const mistTex = createMistTexture(p.mist);
    const mistCoords = [
      [-3.8, -3.4, -2.8, 9.5],
      [3.9, -2.8, -3.5, 9.0],
      [-2.5, 1.2, -4.6, 10.5],
      [2.8, 2.2, -4.2, 9.8],
      [0.0, -4.4, 1.4, 8.8]
    ];
    mistCoords.forEach(([x, y, z, s], idx) => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: mistTex,
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      sp.position.set(x, y, z);
      sp.scale.set(s, s * 0.65, 1);
      this.mistSprites.push({ sp, baseX: x, phase: idx * 1.4 });
      this.contentGroup.add(sp);
    });

    // ---- 7. DREAMY WRAPPED CHRISTMAS GIFT BOXES AT THE SNOWDRIFT BASE ----
    const giftSpecs = [
      [-2.1, -4.75, 1.2, 0.92, 0.72, 0.92, 0.35, 0],
      [-1.15, -4.82, 1.85, 0.72, 0.62, 0.72, -0.22, 1],
      [1.85, -4.78, 1.15, 0.88, 0.68, 0.88, -0.4, 2],
      [0.85, -4.86, 1.95, 0.66, 0.54, 0.66, 0.28, 0],
      [-0.3, -4.82, -1.6, 0.82, 0.66, 0.82, 0.18, 1]
    ];
    giftSpecs.forEach(([x, y, z, w, h, d, ry, gi]) => {
      const [boxC, ribC] = p.gifts[gi % p.gifts.length];
      const tex = createGiftWrapTexture(boxC, ribC);
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.35,
          metalness: 0.38,
          emissive: new THREE.Color(boxC),
          emissiveIntensity: 0.25
        })
      );
      box.position.set(x, y + h * 0.02, z);
      box.rotation.y = ry;
      this.contentGroup.add(box);
    });

    this.setMode(this.mode);
  }

  setMode(mode) {
    this.mode = mode === 'hinged' ? 'hinged' : 'parallax';
    if (this.parallaxGroup) this.parallaxGroup.visible = this.mode === 'parallax';
    if (this.hingedGroup) this.hingedGroup.visible = this.mode === 'hinged';
  }

  setPalette(paletteKey) {
    if (!(paletteKey in PALETTES)) return;
    this.paletteKey = paletteKey;
    this.palette = PALETTES[paletteKey];
    this.rebuildPaletteContent();
  }

  setToText(text) {
    this.toText = (text || 'To You').trim() || 'To You';
    if (this.toMesh) {
      this.toMesh.material.map = createCursiveTextTexture(
        this.toText,
        this.palette.textMain,
        this.palette.textGlow,
        128
      );
      this.toMesh.material.needsUpdate = true;
    }
  }

  resize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.aspect = this.width / this.height;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(this.width, this.height);
    this.bloomPass.setSize(this.width, this.height);
  }

  renderAt(t, { directorMode = true } = {}) {
    const state = evaluateButterflyDirector(t, this.aspect, this.mode);

    this.starMat.uniforms.uTime.value = t;
    this.snowMat.uniforms.uTime.value = t;
    if (this.treeSparkleMat) this.treeSparkleMat.uniforms.uTime.value = t;

    this.curtainMeshes.forEach((c) => {
      c.mat.uniforms.uTime.value = t;
      c.mesh.lookAt(this.camera.position.x, c.mesh.position.y, this.camera.position.z);
    });

    // Crown star breathing pulse
    const pulse = 1.0 + Math.sin(t * 2.8) * 0.08;
    this.crownStar.scale.set(3.4 * pulse, 3.4 * pulse, 1);

    // Flapping articulated crystal butterflies gently floating in their own Z-plane!
    this.butterflies.forEach((b) => {
      const flap = Math.sin(t * b.cfg.speed + b.phase) * 0.85 + 0.12;
      b.rightWing.rotation.y = flap;
      b.leftWing.rotation.y = -flap;
      b.group.position.x = b.cfg.x + Math.sin(t * 0.7 + b.phase) * 0.28;
      b.group.position.y = b.cfg.y + Math.cos(t * 0.9 + b.phase * 1.2) * 0.22;
      b.group.position.z = b.cfg.z + Math.sin(t * 0.55 + b.phase) * 0.14;
    });

    // Subtle mist drift
    this.mistSprites.forEach((m) => {
      m.sp.position.x = m.baseX + Math.sin(t * 0.25 + m.phase) * 0.65;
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
