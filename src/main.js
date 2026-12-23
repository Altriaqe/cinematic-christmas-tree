import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ChristmasTreeScene } from './scene/ChristmasTreeScene.js';
import { SHOTS, TOTAL_DURATION } from './scene/DirectorCamera.js';
import { FestiveAudio } from './audio/FestiveAudio.js';

const params = new URLSearchParams(window.location.search);
const isRenderMode = params.get('render') === '1';
const initialAspect = params.get('aspect') || 'full';
const initialTheme = params.get('theme') || 'black-gold';
const hideHudParam = params.get('hud') === '0';

const appEl = document.getElementById('app');
const stageEl = document.getElementById('stage-wrapper');
const canvas = document.getElementById('scene-canvas');
const hudEl = document.getElementById('hud');
const heroOverlay = document.getElementById('hero-overlay');
const heroTitleEl = document.getElementById('hero-title');
const heroSubtitleEl = document.getElementById('hero-subtitle');

const shotIndexEl = document.getElementById('shot-index');
const shotNameEl = document.getElementById('shot-name');
const btnPlay = document.getElementById('btn-play');
const btnRestart = document.getElementById('btn-restart');
const slider = document.getElementById('timeline-slider');
const timecodeEl = document.getElementById('timecode');
const chaptersBar = document.getElementById('chapters-bar');

const btnMode = document.getElementById('btn-mode');
const btnExplode = document.getElementById('btn-explode');
const themeGroup = document.getElementById('theme-group');
const aspectGroup = document.getElementById('aspect-group');
const inputPhotos = document.getElementById('input-photos');
const btnText = document.getElementById('btn-text');
const textPopover = document.getElementById('text-popover');
const inputTitle = document.getElementById('input-title');
const inputSubtitle = document.getElementById('input-subtitle');
const inputAlwaysTitle = document.getElementById('input-always-title');
const btnAudio = document.getElementById('btn-audio');
const btnRecord = document.getElementById('btn-record');
const btnHideHud = document.getElementById('btn-hide-hud');
const btnShowHud = document.getElementById('btn-show-hud');
const recBadge = document.getElementById('rec-badge');
const recTimeEl = document.getElementById('rec-time');

if (isRenderMode) {
  appEl.classList.add('render-mode');
}

const sceneApp = new ChristmasTreeScene(canvas, initialTheme);
const controls = new OrbitControls(sceneApp.camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4.2;
controls.maxDistance = 30.0;
controls.target.set(0, 1.0, 0);
controls.enabled = false;

const audio = new FestiveAudio();

let isPlaying = true;
let directorMode = true;
let currentTime = 0;
let lastPerf = performance.now();
let manualExplodeTarget = 0;
let manualExplodeValue = 0;
let alwaysShowTitle = false;
let hudHidden = hideHudParam;
let recorder = null;
let recChunks = [];
let recStartTime = 0;

function setAspect(mode) {
  appEl.classList.remove('aspect-full', 'aspect-9-16', 'aspect-16-9');
  if (mode === '9:16') appEl.classList.add('aspect-9-16');
  else if (mode === '16:9') appEl.classList.add('aspect-16-9');
  else appEl.classList.add('aspect-full');

  aspectGroup.querySelectorAll('.pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.aspect === mode);
  });

  // Re-measure stage after layout flush
  requestAnimationFrame(() => {
    sceneApp.resize(stageEl.clientWidth, stageEl.clientHeight);
    renderFrame(currentTime);
  });
}

function setTheme(themeKey) {
  sceneApp.applyTheme(themeKey);
  themeGroup.querySelectorAll('.pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.theme === themeKey);
  });
}

function setHudHidden(hidden) {
  hudHidden = hidden;
  hudEl.classList.toggle('hud-hidden', hidden);
  btnShowHud.classList.toggle('hidden', !hidden);
  if (hidden) textPopover.classList.add('hidden');
}

// Build clickable 6-chapter bar
const chapterChips = SHOTS.map((shot) => {
  const el = document.createElement('button');
  el.className = 'chapter-chip';
  el.textContent = shot.name;
  el.title = `${shot.code} ${shot.name} (${shot.start.toFixed(1)}s)`;
  el.addEventListener('click', () => {
    currentTime = shot.start + 0.05;
    renderFrame(currentTime);
  });
  chaptersBar.appendChild(el);
  return el;
});

function updateHeroOverlay(state) {
  const op = alwaysShowTitle ? 1 : state.titleOpacity;
  heroOverlay.style.opacity = op.toFixed(3);
  const ty = (1 - op) * 18;
  heroOverlay.style.transform = `translateY(${ty.toFixed(2)}px)`;
}

function renderFrame(t) {
  if (!directorMode) {
    controls.update();
  }
  const state = sceneApp.renderAt(t, {
    directorMode,
    manualExplode: manualExplodeValue
  });

  updateHeroOverlay(state);

  if (!isRenderMode) {
    shotIndexEl.textContent = state.shot.code;
    shotNameEl.textContent = state.shot.name;
    slider.value = state.t.toFixed(2);
    timecodeEl.textContent = `${state.t.toFixed(1).padStart(4, '0')} / ${TOTAL_DURATION.toFixed(1)}s`;
    chapterChips.forEach((chip, idx) => chip.classList.toggle('active', idx === state.shot.id));
  }
  return state;
}

// Wire controls
btnPlay.addEventListener('click', () => {
  isPlaying = !isPlaying;
  btnPlay.textContent = isPlaying ? '⏸' : '▶';
});

btnRestart.addEventListener('click', () => {
  currentTime = 0;
  manualExplodeTarget = 0;
  isPlaying = true;
  btnPlay.textContent = '⏸';
});

slider.addEventListener('input', (e) => {
  currentTime = parseFloat(e.target.value);
  renderFrame(currentTime);
});

btnMode.addEventListener('click', () => {
  directorMode = !directorMode;
  controls.enabled = !directorMode;
  btnMode.classList.toggle('active', directorMode);
  btnMode.textContent = directorMode ? '🎬 导演运镜' : '🖐️ 自由拖拽';
});

btnExplode.addEventListener('click', () => {
  manualExplodeTarget = manualExplodeTarget > 0.5 ? 0 : 0.92;
  btnExplode.classList.toggle('active', manualExplodeTarget > 0.5);
  btnExplode.textContent = manualExplodeTarget > 0.5 ? '✨ 聚合还原' : '💥 星海炸裂';
});

themeGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.pill-btn');
  if (btn) setTheme(btn.dataset.theme);
});

aspectGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.pill-btn');
  if (btn) setAspect(btn.dataset.aspect);
});

inputPhotos.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  if (files.length === 0) return;
  const urls = files.map((f) => URL.createObjectURL(f));
  await sceneApp.setCustomPhotos(urls);
});

btnText.addEventListener('click', () => {
  textPopover.classList.toggle('hidden');
});

inputTitle.addEventListener('input', () => {
  heroTitleEl.textContent = inputTitle.value || 'Merry Christmas';
});

inputSubtitle.addEventListener('input', () => {
  heroSubtitleEl.textContent = inputSubtitle.value || '';
});

inputAlwaysTitle.addEventListener('change', () => {
  alwaysShowTitle = inputAlwaysTitle.checked;
});

btnAudio.addEventListener('click', () => {
  const on = audio.toggle();
  btnAudio.classList.toggle('active', on);
  btnAudio.textContent = on ? '🔊 音乐盒' : '🎵 音乐盒';
});

btnHideHud.addEventListener('click', () => setHudHidden(true));
btnShowHud.addEventListener('click', () => setHudHidden(false));

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'h' || e.key === 'H') setHudHidden(!hudHidden);
  else if (e.key === ' ') {
    e.preventDefault();
    isPlaying = !isPlaying;
    btnPlay.textContent = isPlaying ? '⏸' : '▶';
  } else if (e.key === 'r' || e.key === 'R') {
    currentTime = 0;
  }
});

// Built-in WebM Video Recording via canvas.captureStream
function toggleRecording() {
  if (recorder && recorder.state === 'recording') {
    recorder.stop();
    return;
  }
  const stream = canvas.captureStream(30);
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';
  recChunks = [];
  recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
  };
  recorder.onstop = () => {
    const blob = new Blob(recChunks, { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `christmas_tree_${sceneApp.themeKey}.webm`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    btnRecord.classList.remove('recording');
    btnRecord.textContent = '🎥 录制视频';
    recBadge.classList.add('hidden');
  };
  currentTime = 0;
  isPlaying = true;
  directorMode = true;
  controls.enabled = false;
  recStartTime = performance.now();
  recorder.start();
  btnRecord.classList.add('recording');
  btnRecord.textContent = '⏹ 停止录制';
  recBadge.classList.remove('hidden');
}

btnRecord.addEventListener('click', toggleRecording);

window.addEventListener('resize', () => {
  sceneApp.resize(stageEl.clientWidth, stageEl.clientHeight);
});

// Apply initial URL state
setTheme(initialTheme);
setAspect(isRenderMode ? 'full' : initialAspect);
if (hideHudParam && !isRenderMode) setHudHidden(true);

// Expose deterministic Cinema API for Playwright frame-by-frame capture
window.__CINEMA_READY__ = false;
window.__CINEMA_API__ = {
  getDuration: () => TOTAL_DURATION,
  setTheme: (k) => {
    setTheme(k);
    renderFrame(currentTime);
  },
  setPolaroidsVisible: (v) => {
    sceneApp.polaroidGroup.visible = !!v;
  },
  setAspect: (a) => setAspect(a),
  renderAt: (t) => {
    isPlaying = false;
    directorMode = true;
    manualExplodeValue = 0;
    currentTime = t;
    renderFrame(t);
    return true;
  }
};

// Interactive animation loop
function animate(now) {
  if (isRenderMode) return;
  const dt = Math.min(0.05, (now - lastPerf) / 1000);
  lastPerf = now;

  manualExplodeValue += (manualExplodeTarget - manualExplodeValue) * Math.min(1, dt * 4.5);

  if (isPlaying) {
    currentTime = (currentTime + dt) % TOTAL_DURATION;
  }

  if (recorder && recorder.state === 'recording') {
    const elapsed = (now - recStartTime) / 1000;
    const sec = Math.floor(elapsed);
    recTimeEl.textContent = `REC 00:${String(sec).padStart(2, '0')}`;
    if (elapsed >= TOTAL_DURATION + 0.1) {
      recorder.stop();
    }
  }

  renderFrame(currentTime);
  requestAnimationFrame(animate);
}

// Mark ready once default poster textures settle and first frame renders
sceneApp.textureReadyPromise.finally(() => {
  sceneApp.resize(stageEl.clientWidth, stageEl.clientHeight);
  renderFrame(isRenderMode ? 0 : 0.6);
  requestAnimationFrame(() => {
    renderFrame(isRenderMode ? 0 : 0.6);
    window.__CINEMA_READY__ = true;
    if (!isRenderMode) {
      lastPerf = performance.now();
      requestAnimationFrame(animate);
    }
  });
});
