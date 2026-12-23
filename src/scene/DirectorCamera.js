export const TOTAL_DURATION = 18.0;

export const SHOTS = [
  { id: 0, code: '01/06', name: '星尘唤醒', start: 0.0, end: 3.5 },
  { id: 1, code: '02/06', name: '螺旋攀升', start: 3.5, end: 7.0 },
  { id: 2, code: '03/06', name: '微距穿行', start: 7.0, end: 9.8 },
  { id: 3, code: '04/06', name: '树顶星芒', start: 9.8, end: 12.2 },
  { id: 4, code: '05/06', name: '全景定格', start: 12.2, end: 15.2 },
  { id: 5, code: '06/06', name: '星海绽放', start: 15.2, end: 18.0 }
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const quintic = (t) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const rangeQuintic = (a, b, x) => quintic((x - a) / (b - a));

/**
 * Evaluates deterministic 6-shot Director Cut camera & FX state for time t in [0, 18].
 */
export function evaluateDirector(rawTime, aspect = 16 / 9) {
  const t = ((rawTime % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
  const isPortrait = aspect < 0.85;
  const distScale = isPortrait ? 1.24 : 1.0;

  // Determine current chapter
  let shot = SHOTS[SHOTS.length - 1];
  for (const s of SHOTS) {
    if (t >= s.start && t < s.end) {
      shot = s;
      break;
    }
  }

  let radius = 15.5;
  let camY = 1.0;
  let angle = 0;
  let targetY = 1.0;
  let targetX = 0;
  let targetZ = 0;
  let fov = 46;
  let roll = 0;

  if (t < 3.5) {
    // Shot 1: 低机位星尘唤醒
    const p = rangeQuintic(0.0, 3.5, t);
    radius = lerp(12.2, 13.8, p);
    camY = lerp(-4.4, -1.2, p);
    angle = lerp(0.0, Math.PI * 0.55, p);
    targetY = lerp(-1.5, 1.2, p);
    fov = lerp(50, 46, p);
    roll = Math.sin(p * Math.PI) * 0.03;
  } else if (t < 7.0) {
    // Shot 2: 丝滑螺旋攀升
    const p = rangeQuintic(3.5, 7.0, t);
    radius = lerp(13.8, 9.4, p);
    camY = lerp(-1.2, 4.6, p);
    angle = lerp(Math.PI * 0.55, Math.PI * 1.85, p);
    targetY = lerp(1.2, 2.8, p);
    fov = lerp(46, 42, p);
    roll = Math.sin(p * Math.PI) * 0.06;
  } else if (t < 9.8) {
    // Shot 3: 微距枝叶穿行
    const p = (t - 7.0) / 2.8;
    const pEase = quintic(p);
    // Dip inward at midpoint for dramatic parallax skim past ornaments & polaroids
    const dip = Math.sin(p * Math.PI);
    radius = lerp(9.4, 8.0, pEase) - dip * 2.1;
    camY = lerp(4.6, 5.0, pEase) - dip * 2.3;
    angle = lerp(Math.PI * 1.85, Math.PI * 2.45, pEase);
    targetY = lerp(2.8, 3.6, pEase);
    fov = lerp(42, 38, pEase);
    roll = -Math.sin(p * Math.PI) * 0.055;
  } else if (t < 12.2) {
    // Shot 4: 树顶星芒爆亮
    const p = rangeQuintic(9.8, 12.2, t);
    radius = lerp(8.0, 6.2, p);
    camY = lerp(5.0, 7.6, p);
    angle = lerp(Math.PI * 2.45, Math.PI * 2.95, p);
    targetY = lerp(3.6, 7.1, p);
    fov = lerp(38, 40, p);
    roll = Math.sin(p * Math.PI) * 0.025;
  } else if (t < 15.2) {
    // Shot 5: 史诗全景拉远定格
    const p = rangeQuintic(12.2, 15.2, t);
    const heroR = isPortrait ? 21.8 / distScale : 16.0;
    radius = lerp(6.2, heroR, p);
    camY = lerp(7.6, isPortrait ? 0.65 : 1.0, p);
    angle = lerp(Math.PI * 2.95, Math.PI * 3.65, p);
    targetY = lerp(7.1, isPortrait ? 0.55 : 0.45, p);
    fov = lerp(40, isPortrait ? 52 : 47, p);
    roll = 0;
  } else {
    // Shot 6: 星海炸裂与循环重组
    const p = rangeQuintic(15.2, 18.0, t);
    const heroR = isPortrait ? 21.8 / distScale : 16.0;
    radius = lerp(heroR, 12.2, p);
    camY = lerp(isPortrait ? 0.65 : 1.0, -4.4, p);
    angle = lerp(Math.PI * 3.65, Math.PI * 4.0, p);
    targetY = lerp(isPortrait ? 0.55 : 0.45, -1.5, p);
    fov = lerp(isPortrait ? 52 : 47, 50, p);
    roll = Math.sin(p * Math.PI) * -0.035;
  }

  // Subtle handheld breathing feel
  const breath = Math.sin(t * 1.15) * 0.14;
  const scaledR = radius * distScale;

  const camX = Math.sin(angle) * scaledR;
  const camZ = Math.cos(angle) * scaledR;
  const finalCamY = camY + breath * 0.55;

  // Assembly & Ribbon race
  const assemble = rangeQuintic(0.05, 3.25, t);
  const ribbonProgress = rangeQuintic(0.1, 3.4, t);

  // Crown Star Ignition & Shockwave at t = 10.2 -> 12.0
  const starIgnition = smoothstep(9.9, 10.6, t) * (1.0 - 0.32 * smoothstep(11.6, 13.0, t));
  const shockwave = clamp01((t - 10.25) / 2.2);

  // Fireworks burst progress active from 10.35s to 15.3s
  const fireworksTime = t >= 10.35 && t <= 15.4 ? t - 10.35 : -1;

  // Nebula explode & reassemble in Shot 6
  let explode = 0;
  if (t >= 15.25 && t < 16.5) {
    explode = rangeQuintic(15.25, 16.4, t) * 0.88;
  } else if (t >= 16.5) {
    explode = (1.0 - rangeQuintic(16.5, 17.92, t)) * 0.88;
  }

  // Greeting overlay typography opacity (peaks during Shot 5 hero framing)
  const titleIn = smoothstep(12.6, 13.85, t);
  const titleOut = 1.0 - smoothstep(15.25, 15.9, t);
  const titleOpacity = titleIn * titleOut;

  return {
    t,
    shot,
    cameraPos: [camX, finalCamY, camZ],
    target: [targetX, targetY, targetZ],
    fov,
    roll,
    assemble,
    ribbonProgress,
    starIgnition,
    shockwave,
    fireworksTime,
    explode,
    titleOpacity
  };
}
