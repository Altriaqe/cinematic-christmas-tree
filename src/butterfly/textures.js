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

export const PALETTES = {
  'ice-dream': {
    id: 'ice-dream',
    label: '冰蓝梦境',
    bgTop: '#020611',
    bgMid: '#051226',
    bgBottom: '#0a1f36',
    accent: '#7ce6ff',
    accentGlow: 'rgba(124, 230, 255, 0.48)',
    ribbonMain: '#9ae8ff',
    ribbonSoft: '#d8f6ff',
    ribbonEdge: '#4ebeff',
    dripColor: '#8ee6ff',
    butterflyA: '#82ebff',
    butterflyB: '#d9f8ff',
    butterflyEdge: '#46a8ff',
    treeLow: '#10355a',
    treeMid: '#3a86c8',
    treePink: '#c8b8ff',
    treeSnow: '#eef8ff',
    starCore: '#ffffff',
    starHalo: '#a8ebff',
    mist: '#5ab4e6',
    textMain: '#f0fbff',
    textGlow: '#6cdbff',
    snow: '#eef8ff',
    gifts: [['#1e4c7c', '#bfeaff'], ['#386ea8', '#fff0cc'], ['#1b365d', '#9ee6ff']]
  },
  'aurora-pink': {
    id: 'aurora-pink',
    label: '粉蓝极光',
    bgTop: '#060514',
    bgMid: '#110f2c',
    bgBottom: '#1c183c',
    accent: '#c4b5ff',
    accentGlow: 'rgba(196, 181, 255, 0.48)',
    ribbonMain: '#a6dcff',
    ribbonSoft: '#ffe2f3',
    ribbonEdge: '#ff96ce',
    dripColor: '#d0d8ff',
    butterflyA: '#9be4ff',
    butterflyB: '#ffc2e4',
    butterflyEdge: '#9b8aff',
    treeLow: '#1f3666',
    treeMid: '#689ee6',
    treePink: '#f5a9d0',
    treeSnow: '#f9f2ff',
    starCore: '#ffffff',
    starHalo: '#f4c8ff',
    mist: '#9486e6',
    textMain: '#fff4fb',
    textGlow: '#e89bff',
    snow: '#f8f2ff',
    gifts: [['#4d649c', '#ffe1ef'], ['#7d5594', '#c9ecff'], ['#2c3d6e', '#ffe8be']]
  },
  'gold-night': {
    id: 'gold-night',
    label: '鎏金星夜',
    bgTop: '#04060d',
    bgMid: '#0b1020',
    bgBottom: '#1b1614',
    accent: '#ffd984',
    accentGlow: 'rgba(255, 217, 132, 0.48)',
    ribbonMain: '#ffd98a',
    ribbonSoft: '#fff5d8',
    ribbonEdge: '#e6a042',
    dripColor: '#ffe099',
    butterflyA: '#ffe5a8',
    butterflyB: '#fff9e6',
    butterflyEdge: '#f0b34c',
    treeLow: '#173832',
    treeMid: '#2e6b54',
    treePink: '#ffd27a',
    treeSnow: '#fff5df',
    starCore: '#fffdf2',
    starHalo: '#ffd06b',
    mist: '#c89b52',
    textMain: '#fff7e2',
    textGlow: '#ffcb66',
    snow: '#fff6e3',
    gifts: [['#5e242a', '#ffe09e'], ['#1f3b4d', '#ffd784'], ['#3a2818', '#fff2cf']]
  }
};

function makeTex(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

import * as THREE from 'three';

/**
 * Painterly translucent silk-aurora ribbon tier with vertical dripping light threads (垂直光丝).
 */
export function createRibbonTierTexture(palette, tierIndex, seed = 100) {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const rand = mulberry32(seed + tierIndex * 97);

  ctx.clearRect(0, 0, w, h);

  // Subtle wavy horizontal ribbon path across upper-third of canvas
  const waveY = (x) => {
    const u = x / w;
    const arch = Math.sin(u * Math.PI) * 58; // gentle curved smile wrap
    const ripple = Math.sin(u * Math.PI * (2.6 + (tierIndex % 3) * 0.4) + tierIndex * 1.1) * 18;
    return 118 + arch + ripple;
  };

  // 1) Long vertical dripping glowing light threads (垂直光丝) hanging below the ribbon
  const threadCount = 58 + (tierIndex % 4) * 10;
  for (let i = 0; i < threadCount; i++) {
    const u = 0.06 + rand() * 0.88;
    const edgeFade = Math.sin(((u - 0.06) / 0.88) * Math.PI);
    if (edgeFade < 0.08) continue;
    const x = u * w;
    const y0 = waveY(x) + 4;
    const len = (75 + Math.pow(rand(), 1.3) * 290) * (0.45 + 0.55 * edgeFade);
    const width = 0.9 + rand() * 2.2;

    const grad = ctx.createLinearGradient(x, y0, x, y0 + len);
    grad.addColorStop(0.0, palette.ribbonSoft);
    grad.addColorStop(0.25, palette.dripColor);
    grad.addColorStop(1.0, 'rgba(0,0,0,0)');

    ctx.globalAlpha = (0.28 + rand() * 0.45) * edgeFade;
    ctx.strokeStyle = grad;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x + (rand() - 0.5) * 4, y0 + len);
    ctx.stroke();

    // Glowing droplet bead at the bottom tip of select threads
    if (rand() > 0.35) {
      const tipY = y0 + len * (0.65 + rand() * 0.3);
      const r = 2.0 + rand() * 3.8;
      const dg = ctx.createRadialGradient(x, tipY, 0, x, tipY, r * 2.2);
      dg.addColorStop(0, '#ffffff');
      dg.addColorStop(0.35, palette.dripColor);
      dg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = (0.55 + rand() * 0.4) * edgeFade;
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(x, tipY, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2) Wide soft translucent aurora glow cloud along the ribbon curve
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.filter = 'blur(18px)';
  ctx.strokeStyle = palette.ribbonEdge;
  ctx.lineWidth = 54;
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.48;
  ctx.beginPath();
  for (let x = 36; x <= w - 36; x += 12) {
    const y = waveY(x);
    if (x === 36) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // 3) Multiple painterly silk ribbon strokes layered together
  const strokes = [
    { width: 32, alpha: 0.34, color: palette.ribbonMain, dy: 6, blur: 6 },
    { width: 19, alpha: 0.62, color: palette.ribbonMain, dy: 0, blur: 2 },
    { width: 8, alpha: 0.92, color: palette.ribbonSoft, dy: -4, blur: 0 },
    { width: 3.5, alpha: 0.96, color: '#ffffff', dy: -6, blur: 0 }
  ];
  strokes.forEach((st) => {
    ctx.save();
    if (st.blur > 0) ctx.filter = `blur(${st.blur}px)`;
    ctx.strokeStyle = st.color;
    ctx.lineWidth = st.width;
    ctx.lineCap = 'round';
    ctx.globalAlpha = st.alpha;
    ctx.beginPath();
    for (let x = 44; x <= w - 44; x += 10) {
      const taper = Math.sin(((x - 44) / (w - 88)) * Math.PI);
      const y = waveY(x) + st.dy + (taper - 1) * -2;
      if (x === 44) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  });

  // 4) Fine feathery frosted brush flecks & glittering diamond dust along the ribbon
  for (let i = 0; i < 160; i++) {
    const u = 0.05 + rand() * 0.9;
    const edge = Math.sin(((u - 0.05) / 0.9) * Math.PI);
    const x = u * w;
    const y = waveY(x) + (rand() - 0.45) * 48;
    const r = 1.2 + rand() * 3.8;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.1);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, rand() > 0.35 ? palette.ribbonMain : palette.treePink);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = (0.35 + rand() * 0.65) * edge;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Taper alpha smoothly to zero at extreme left/right so no hard plane edges ever show
  ctx.globalCompositeOperation = 'destination-in';
  ctx.globalAlpha = 1;
  const mask = ctx.createLinearGradient(0, 0, w, 0);
  mask.addColorStop(0.0, 'rgba(255,255,255,0)');
  mask.addColorStop(0.11, 'rgba(255,255,255,1)');
  mask.addColorStop(0.89, 'rgba(255,255,255,1)');
  mask.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'source-over';
  return makeTex(c);
}

/**
 * Translucent luminous crystal single butterfly wing (used left + mirrored right in 3D!).
 */
export function createButterflyWingTexture(palette, variant = 0) {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const rand = mulberry32(3030 + variant * 111);

  ctx.clearRect(0, 0, s, s);

  // Wing anchored at left-center (x ~ 22, y ~ 256) pointing right (+X)
  const colA = variant % 2 === 0 ? palette.butterflyA : palette.butterflyB;
  const colEdge = palette.butterflyEdge;

  // Soft outer luminescence halo
  ctx.save();
  ctx.filter = 'blur(16px)';
  ctx.fillStyle = colEdge;
  ctx.globalAlpha = 0.42;
  ctx.beginPath();
  ctx.moveTo(28, 250);
  ctx.bezierCurveTo(100, 75, 420, 20, 470, 125);
  ctx.bezierCurveTo(495, 195, 365, 255, 250, 265);
  ctx.bezierCurveTo(375, 285, 430, 395, 320, 455);
  ctx.bezierCurveTo(210, 505, 85, 385, 28, 265);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Main upper wing + lower hindwing translucent crystal fill
  const drawWingShape = () => {
    ctx.beginPath();
    // Upper forewing
    ctx.moveTo(26, 252);
    ctx.bezierCurveTo(95, 85, 380, 24, 462, 118);
    ctx.bezierCurveTo(490, 152, 438, 232, 245, 260);
    // Lower hindwing
    ctx.bezierCurveTo(368, 280, 412, 378, 328, 444);
    ctx.bezierCurveTo(232, 500, 108, 415, 26, 266);
    ctx.closePath();
  };

  drawWingShape();
  const wg = ctx.createRadialGradient(90, 250, 18, 270, 230, 420);
  wg.addColorStop(0.0, '#e8fcff');
  wg.addColorStop(0.28, colA);
  wg.addColorStop(0.75, colEdge);
  wg.addColorStop(1.0, 'rgba(30,90,180,0.45)');
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = wg;
  ctx.fill();

  // Glowing wing rim
  ctx.strokeStyle = colA;
  ctx.lineWidth = 5;
  ctx.globalAlpha = 0.92;
  ctx.stroke();

  // Delicate luminous butterfly veins inside wing clip
  ctx.save();
  drawWingShape();
  ctx.clip();
  ctx.strokeStyle = 'rgba(20,50,95,0.52)';
  ctx.lineWidth = 3.2;
  const rays = [
    [40, 250, 430, 120],
    [40, 250, 445, 165],
    [40, 250, 395, 208],
    [40, 250, 340, 238],
    [40, 262, 365, 340],
    [40, 262, 315, 412],
    [40, 262, 215, 438]
  ];
  rays.forEach(([x0, y0, x1, y1]) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) * 0.55, (y0 + y1) * 0.45, x1, y1);
    ctx.stroke();
  });

  // Shimmering stardust sparkles along outer wing edge
  for (let i = 0; i < 65; i++) {
    const px = 140 + rand() * 310;
    const py = 75 + rand() * 355;
    const r = 1.6 + rand() * 4.5;
    const sg = ctx.createRadialGradient(px, py, 0, px, py, r * 2);
    sg.addColorStop(0, '#ffffff');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = 0.4 + rand() * 0.55;
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(px, py, r * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  return makeTex(c);
}

/**
 * Lush iridescent frosted painterly pine tree (used in 叮叮猫 6-wing hinged mode AND soft core).
 */
export function createHingedTreeWingTexture(palette, seed = 707) {
  const w = 1024;
  const h = 1536;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const rand = mulberry32(seed);
  const cx = w / 2;

  ctx.clearRect(0, 0, w, h);

  // Soft interior magical core glow
  const coreG = ctx.createRadialGradient(cx, h * 0.54, 40, cx, h * 0.54, 430);
  coreG.addColorStop(0, palette.ribbonSoft);
  coreG.addColorStop(0.35, palette.treeMid);
  coreG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = coreG;
  ctx.fillRect(0, 0, w, h);

  // Layered painterly pine branch strokes from bottom to top
  const rows = 26;
  for (let r = 0; r < rows; r++) {
    const u = r / (rows - 1); // 0 bottom -> 1 top
    const y = h * 0.88 - u * h * 0.76;
    const halfW = (1 - Math.pow(u, 0.92)) * 425 + 22;
    const strokes = Math.max(8, Math.round(38 * (1 - u * 0.72)));

    for (let s = 0; s < strokes; s++) {
      const f = (s / (strokes - 1)) * 2 - 1; // -1 to 1
      const x = cx + f * halfW * (0.85 + rand() * 0.24);
      const bx = x + f * (24 + rand() * 38) * (1 - u * 0.55);
      const by = y + 26 + rand() * 44;

      const mix = rand();
      let col = palette.treeLow;
      if (mix > 0.72) col = palette.treeSnow;
      else if (mix > 0.48) col = palette.treePink;
      else if (mix > 0.22) col = palette.treeMid;

      ctx.strokeStyle = col;
      ctx.lineWidth = 5 + rand() * 8;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.55 + rand() * 0.35;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + bx) * 0.5, y + 18, bx, by);
      ctx.stroke();
    }

    // Bright frosted snow highlights along branch crests
    for (let s = 0; s < Math.max(4, Math.round(14 * (1 - u * 0.65))); s++) {
      const f = (rand() * 2 - 1) * 0.92;
      const sx = cx + f * halfW;
      const sy = y + (rand() - 0.5) * 18;
      const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 28 + rand() * 30);
      rg.addColorStop(0, palette.treeSnow);
      rg.addColorStop(0.35, rand() > 0.45 ? palette.ribbonMain : palette.treePink);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.36 + rand() * 0.3;
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(sx, sy, 56, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sparkling micro-fairy lights & tiny hanging crystals
  for (let i = 0; i < 180; i++) {
    const u = Math.pow(rand(), 0.78);
    const y = h * 0.89 - u * h * 0.77;
    const halfW = (1 - Math.pow(u, 0.92)) * 410 + 18;
    const x = cx + (rand() * 2 - 1) * halfW;
    const r = 3 + rand() * 9;
    const lg = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
    lg.addColorStop(0, '#ffffff');
    lg.addColorStop(0.4, rand() > 0.4 ? palette.starHalo : '#ffeab8');
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  return makeTex(c);
}

/**
 * Spatial 3D luminous cursive greeting texture ("Merry Christmas" / "To Justin").
 */
export function createCursiveTextTexture(text, colorHex, glowHex, fontSize = 112) {
  const w = 1024;
  const h = 320;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  ctx.clearRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `italic 400 ${fontSize}px "Brush Script MT", "Segoe Script", "Apple Chancery", "Georgia", serif`;

  // Layered neon-soft starlight glow
  ctx.shadowColor = glowHex;
  ctx.shadowBlur = 32;
  ctx.fillStyle = colorHex;
  ctx.globalAlpha = 0.95;
  ctx.fillText(text, w / 2, h / 2);

  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.92;
  ctx.fillText(text, w / 2, h / 2);

  return makeTex(c);
}

/**
 * Razor-sharp tapered 4-point & 8-point crystal star flare (no boxy rectangles!).
 */
export function createCrossStarTexture(coreHex = '#ffffff', haloHex = '#a8ebff') {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const half = s / 2;

  ctx.clearRect(0, 0, s, s);
  const bg = ctx.createRadialGradient(half, half, 0, half, half, half * 0.62);
  bg.addColorStop(0.0, coreHex);
  bg.addColorStop(0.14, haloHex);
  bg.addColorStop(0.45, 'rgba(120,210,255,0.12)');
  bg.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  const spike = (angle, len, width, alpha) => {
    ctx.save();
    ctx.translate(half, half);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0.0, 'rgba(255,255,255,0)');
    g.addColorStop(0.42, haloHex);
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(0.58, haloHex);
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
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

  spike(0, half * 0.96, 8, 0.95);
  spike(Math.PI / 2, half * 0.96, 8, 0.95);
  spike(Math.PI / 4, half * 0.56, 4.5, 0.6);
  spike(-Math.PI / 4, half * 0.56, 4.5, 0.6);

  return makeTex(c);
}

/**
 * Soft drifting cold mist cloud texture.
 */
export function createMistTexture(colorHex) {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 10, s / 2, s / 2, s * 0.48);
  g.addColorStop(0.0, colorHex);
  g.addColorStop(0.45, colorHex);
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return makeTex(c);
}

/**
 * Shimmering satin-wrapped Christmas gift texture.
 */
export function createGiftWrapTexture(boxHex, ribbonHex) {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.fillStyle = boxHex;
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = ribbonHex;
  ctx.fillRect(s * 0.43, 0, s * 0.14, s);
  ctx.fillRect(0, s * 0.43, s, s * 0.14);
  return makeTex(c);
}

/**
 * Subtle central misty tree aura so the staggered Z-depth ribbon tiers feel lush & glowing.
 */
export function createCoreAuraTexture(palette) {
  const w = 512;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.filter = 'blur(38px)';
  const g = ctx.createLinearGradient(0, h * 0.1, 0, h * 0.92);
  g.addColorStop(0.0, palette.ribbonSoft);
  g.addColorStop(0.45, palette.ribbonMain);
  g.addColorStop(1.0, palette.treeLow);
  ctx.fillStyle = g;
  ctx.globalAlpha = 0.36;
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.12);
  ctx.lineTo(w * 0.86, h * 0.88);
  ctx.lineTo(w * 0.14, h * 0.88);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  return makeTex(c);
}
