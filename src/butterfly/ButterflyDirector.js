export const TOTAL_DURATION = 16.0;

export const BOOKMARKS = [
  { id: 0, code: '01/05', name: '全景初见', start: 0.0, end: 3.0 },
  { id: 1, code: '02/05', name: '轻推上探', start: 3.0, end: 6.0 },
  { id: 2, code: '03/05', name: '侧偏视差', start: 6.0, end: 10.0 },
  { id: 3, code: '04/05', name: '蝶影落款', start: 10.0, end: 13.0 },
  { id: 4, code: '05/05', name: '温柔定格', start: 13.0, end: 16.0 }
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const quintic = (t) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const easeRange = (a, b, x) => quintic((x - a) / (b - a));

/**
 * Evaluates Mental Canvas style 5-bookmark camera choreography.
 * Signature shot (03/05): dramatic 48°-55° off-axis lateral push-in that fans out
 * staggered Z-depth glowing ribbon tiers & dripping light threads into 3D parallax!
 */
export function evaluateButterflyDirector(rawTime, aspect = 9 / 16, mode = 'parallax') {
  const t = ((rawTime % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
  const isPortrait = aspect < 0.85;
  const distScale = isPortrait ? 1.24 : 1.0;

  let shot = BOOKMARKS[BOOKMARKS.length - 1];
  for (const b of BOOKMARKS) {
    if (t >= b.start && t < b.end) {
      shot = b;
      break;
    }
  }

  let camX = 0;
  let camY = 0.6;
  let camZ = 16.0;
  let tgtX = 0;
  let tgtY = 0.4;
  let tgtZ = 0;
  let fov = isPortrait ? 48 : 44;
  let roll = 0;

  if (mode === 'hinged') {
    // 叮叮猫 style: starts inside worm's-eye looking up through iridescent 6-wing tree, then orbits out!
    if (t < 3.5) {
      const p = easeRange(0.0, 3.5, t);
      camX = lerp(0.0, 2.2, p);
      camY = lerp(-4.2, -1.6, p);
      camZ = lerp(2.8, 7.6, p) * distScale;
      tgtX = 0;
      tgtY = lerp(5.2, 2.2, p);
      tgtZ = 0;
      fov = lerp(64, 48, p);
      roll = Math.sin(p * Math.PI) * 0.04;
    } else if (t < 9.5) {
      const p = easeRange(3.5, 9.5, t);
      const ang = lerp(0.28, Math.PI * 1.45, p);
      const r = lerp(7.8, 12.6, p) * distScale;
      camX = Math.sin(ang) * r;
      camZ = Math.cos(ang) * r;
      camY = lerp(-1.6, 2.2, Math.sin(p * Math.PI));
      tgtY = lerp(2.2, 0.8, p);
      fov = lerp(48, 44, p);
      roll = Math.sin(p * Math.PI) * -0.03;
    } else if (t < 13.0) {
      const p = easeRange(9.5, 13.0, t);
      const ang = lerp(Math.PI * 1.45, Math.PI * 1.92, p);
      const r = lerp(12.6, 15.8, p) * distScale;
      camX = Math.sin(ang) * r;
      camZ = Math.cos(ang) * r;
      camY = lerp(0.6, 0.8, p);
      tgtY = lerp(0.8, 0.5, p);
      fov = lerp(44, 48, p);
    } else {
      const p = easeRange(13.0, 16.0, t);
      const ang = lerp(Math.PI * 1.92, Math.PI * 2.0, p);
      const r = lerp(15.8, 16.8, p) * distScale;
      camX = Math.sin(ang) * r;
      camZ = Math.cos(ang) * r;
      camY = lerp(0.8, 0.5, p);
      tgtY = 0.5;
      fov = isPortrait ? 48 : 44;
    }
  } else {
    // 涂鸦 Justin / Mental Canvas 5-bookmark Z-depth parallax signature
    if (t < 3.0) {
      // Bookmark 1 -> 2: Wide frontal establishing shot gently floating forward
      const p = easeRange(0.0, 3.0, t);
      camX = lerp(-0.3, 0.8, p);
      camY = lerp(0.55, 1.3, p);
      camZ = lerp(16.6, 14.0, p) * distScale;
      tgtX = lerp(0.0, 0.35, p);
      tgtY = lerp(0.55, 1.45, p);
      tgtZ = lerp(0.0, -0.4, p);
      fov = lerp(isPortrait ? 49 : 44, isPortrait ? 46 : 42, p);
    } else if (t < 6.0) {
      // Bookmark 2: Push-in & tilt up toward upper glowing aurora tiers & Merry Christmas
      const p = easeRange(3.0, 6.0, t);
      camX = lerp(0.8, 4.2, p);
      camY = lerp(1.3, 2.55, p);
      camZ = lerp(14.0, 10.6, p) * distScale;
      tgtX = lerp(0.35, 0.5, p);
      tgtY = lerp(1.45, 2.55, p);
      tgtZ = lerp(-0.4, -0.8, p);
      fov = lerp(isPortrait ? 46 : 42, isPortrait ? 44 : 40, p);
      roll = Math.sin(p * Math.PI) * 0.025;
    } else if (t < 10.0) {
      // Bookmark 3: SIGNATURE 48°-55° OFF-AXIS ORBIT — staggered Z layers fan out dramatically!
      const p = easeRange(6.0, 10.0, t);
      const wave = Math.sin(p * Math.PI);
      camX = lerp(4.2, 10.2, p) * (isPortrait ? 0.92 : 1.0);
      camY = lerp(2.55, 0.45, p) + wave * 0.5;
      camZ = (lerp(10.6, 9.2, p) - wave * 1.1) * distScale;
      tgtX = lerp(0.5, -0.2, p);
      tgtY = lerp(2.55, 0.75, p);
      tgtZ = lerp(-0.8, 0.6, p);
      fov = lerp(isPortrait ? 44 : 40, isPortrait ? 46 : 42, p);
      roll = -wave * 0.038;
    } else if (t < 13.0) {
      // Bookmark 4: Swoop to lower-right foreground grazing hero butterfly & framing "To You"
      const p = easeRange(10.0, 13.0, t);
      camX = lerp(10.2 * (isPortrait ? 0.92 : 1.0), 4.8, p);
      camY = lerp(0.45, -1.35, p);
      camZ = lerp(9.2, 11.4, p) * distScale;
      tgtX = lerp(-0.2, 1.05, p);
      tgtY = lerp(0.75, -1.2, p);
      tgtZ = lerp(0.6, 1.6, p);
      fov = lerp(isPortrait ? 46 : 42, isPortrait ? 45 : 41, p);
      roll = Math.sin(p * Math.PI) * 0.022;
    } else {
      // Bookmark 5: Pull back to slightly angled hero full-tree portrait (clean loop to t=0)
      const p = easeRange(13.0, 16.0, t);
      camX = lerp(4.8, -0.3, p);
      camY = lerp(-1.35, 0.55, p);
      camZ = lerp(11.4, 16.6, p) * distScale;
      tgtX = lerp(1.05, 0.0, p);
      tgtY = lerp(-1.2, 0.55, p);
      tgtZ = lerp(1.6, 0.0, p);
      fov = lerp(isPortrait ? 45 : 41, isPortrait ? 49 : 44, p);
      roll = 0;
    }
  }

  // Gentle organic floating breath
  const bx = Math.sin(t * 0.9) * 0.08;
  const by = Math.cos(t * 1.15) * 0.1;

  return {
    t,
    shot,
    cameraPos: [camX + bx, camY + by, camZ],
    target: [tgtX, tgtY, tgtZ],
    fov,
    roll
  };
}
