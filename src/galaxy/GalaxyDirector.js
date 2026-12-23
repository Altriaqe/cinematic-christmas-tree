export const TOTAL_DURATION = 15.0;

export const CHAPTERS = [
  { id: 0, code: '01/04', name: '星海点亮', start: 0.0, end: 3.5 },
  { id: 1, code: '02/04', name: '流光环绕', start: 3.5, end: 8.0 },
  { id: 2, code: '03/04', name: '星冠微距', start: 8.0, end: 11.2 },
  { id: 3, code: '04/04', name: '全景星河', start: 11.2, end: 15.0 }
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const quintic = (t) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const easeRange = (a, b, x) => quintic((x - a) / (b - a));

/**
 * Evaluates seamless 4-chapter cinema orbit choreography (15s loop) for both 16:9 and 9:16.
 * Always keeps the lush galaxy stardust sea & full tree richly visible right from t=0!
 */
export function evaluateGalaxyDirector(rawTime, aspect = 16 / 9) {
  const t = ((rawTime % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
  const isPortrait = aspect < 0.85;
  const heroR = isPortrait ? 28.5 : 23.0;
  const heroY = isPortrait ? 3.4 : 3.9;
  const heroTgtY = isPortrait ? 1.85 : 0.65;

  let shot = CHAPTERS[CHAPTERS.length - 1];
  for (const c of CHAPTERS) {
    if (t >= c.start && t < c.end) {
      shot = c;
      break;
    }
  }

  let radius = heroR;
  let camY = heroY;
  let angle = 0;
  let targetY = heroTgtY;
  let fov = isPortrait ? 50 : 46;
  let roll = 0;

  if (t < 3.5) {
    // Low graceful glide skimming over the glittering stardust galaxy sea
    const p = easeRange(0.0, 3.5, t);
    radius = lerp(heroR * 0.98, heroR * 1.0, p);
    camY = lerp(isPortrait ? 2.4 : 1.6, isPortrait ? 3.8 : 4.2, p);
    angle = lerp(-0.12, 0.55, p);
    targetY = lerp(heroTgtY, heroTgtY + 0.25, p);
    fov = lerp(isPortrait ? 50 : 47, isPortrait ? 49 : 46, p);
  } else if (t < 8.0) {
    // Sweeping cinematic orbit around the lush emerald-gold stardust tree & vast galaxy sea
    const p = easeRange(3.5, 8.0, t);
    const wave = Math.sin(p * Math.PI);
    radius = lerp(heroR * 1.0, heroR * 0.88, p);
    camY = lerp(isPortrait ? 3.8 : 4.2, isPortrait ? 4.4 : 4.6, p) + wave * 1.8;
    angle = lerp(0.55, Math.PI * 1.25, p);
    targetY = lerp(heroTgtY + 0.25, heroTgtY + 0.35, p);
    fov = lerp(isPortrait ? 49 : 46, isPortrait ? 48 : 45, p);
    roll = wave * 0.022;
  } else if (t < 11.2) {
    // Intimate push-in up toward the radiant golden-white starburst crown
    const p = easeRange(8.0, 11.2, t);
    radius = lerp(heroR * 0.88, isPortrait ? 19.5 : 14.2, p);
    camY = lerp(isPortrait ? 4.4 : 4.6, isPortrait ? 6.2 : 6.4, p);
    angle = lerp(Math.PI * 1.25, Math.PI * 1.68, p);
    targetY = lerp(heroTgtY + 0.35, isPortrait ? 4.8 : 3.9, p);
    fov = lerp(isPortrait ? 48 : 45, isPortrait ? 46 : 42, p);
    roll = Math.sin(p * Math.PI) * -0.018;
  } else {
    // Grand pull-back returning smoothly to iconic car-display hero framing (seamless loop to t=0)
    const p = easeRange(11.2, 15.0, t);
    radius = lerp(isPortrait ? 19.5 : 14.2, heroR * 0.98, p);
    camY = lerp(isPortrait ? 6.2 : 6.4, isPortrait ? 2.4 : 1.6, p);
    angle = lerp(Math.PI * 1.68, Math.PI * 2.0 - 0.12, p);
    targetY = lerp(isPortrait ? 4.8 : 3.9, heroTgtY, p);
    fov = lerp(isPortrait ? 46 : 42, isPortrait ? 50 : 47, p);
    roll = 0;
  }

  // Subtle living camera breath
  const breathY = Math.sin(t * 1.05) * 0.12;
  const camX = Math.sin(angle) * radius;
  const camZ = Math.cos(angle) * radius;

  // Golden wave illumination racing up the tree (starts at 0.42 so t=0 is already lush & gorgeous!)
  const revealWave = 0.45 + 0.55 * easeRange(0.0, 2.2, t);
  const pulse = Math.sin(t * 2.4) * 0.5 + 0.5;

  return {
    t,
    shot,
    cameraPos: [camX, camY + breathY, camZ],
    target: [0, targetY, 0],
    fov,
    roll,
    revealWave,
    pulse
  };
}
