import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GalaxyTreeScene } from './GalaxyTreeScene.js';
import { CHAPTERS, TOTAL_DURATION } from './GalaxyDirector.js';
import { FestiveAudio } from '../audio/FestiveAudio.js';

const params = new URLSearchParams(window.location.search);
const isRenderMode = params.get('render') === '1';
const initialTheme = params.get('theme') || 'emerald-gold';
const initialAspect = params.get('aspect') || 'full';
const initialTitle = params.get('title') || 'Merry Christmas';
const initialFont = params.get('font') || 'font-french';

const appEl = document.getElementById('app');
const stageEl = document.getElementById('stage-wrapper');
const canvas = document.getElementById('scene-canvas');
const hudEl = document.getElementById('hud');
const titleOverlay = document.getElementById('title-overlay');
const titleTextEl = document.getElementById('title-text');
const inputTitle = document.getElementById('input-title');
const btnTitleToggle = document.getElementById('btn-title-toggle');

const shotIndexEl = document.getElementById('shot-index');
const shotNameEl = document.getElementById('shot-name');
const btnPlay = document.getElementById('btn-play');
const btnRestart = document.getElementById('btn-restart');
const slider = document.getElementById('timeline-slider');
const timecodeEl = document.getElementById('timecode');
const chaptersBar = document.getElementById('chapters-bar');
const btnCamera = document.getElementById('btn-camera');
const themeGroup = document.getElementById('theme-group');
const fontGroup = document.getElementById('font-group');
const aspectGroup = document.getElementById('aspect-group');
const btnAudio = document.getElementById('btn-audio');
const btnRecord = document.getElementById('btn-record');
const btnHideHud = document.getElementById('btn-hide-hud');
const btnShowHud = document.getElementById('btn-show-hud');
const recBadge = document.getElementById('rec-badge');
const recTimeEl = document.getElementById('rec-time');

if (isRenderMode) {
  appEl.classList.add('render-mode');
  if (initialAspect === '9:16') appEl.classList.add('portrait-render');
}

titleTextEl.textContent = initialTitle;
inputTitle.value = initialTitle;

const sceneApp = new GalaxyTreeScene(canvas, initialTheme);
const controls = new OrbitControls(sceneApp.camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 6.0;
controls.maxDistance = 32.0;
controls.target.set(0, 0.2, 0);
controls.enabled = false;

const audio = new FestiveAudio();
let isPlaying = true;
let directorMode = true;
let currentTime = 0;
let lastPerf = performance.now();
let hudHidden = false;
let showTitle = true;
let recorder = null;
let recChunks = [];
let recStartTime = 0;

function setAspect(mode) {
  appEl.classList.remove('aspect-full', 'aspect-16-9', 'aspect-9-16', 'portrait-render');
  if (mode === '16:9') appEl.classList.add('aspect-16-9');
  else if (mode === '9:16') {
    appEl.classList.add(isRenderMode ? 'portrait-render' : 'aspect-9-16');
  } else appEl.classList.add('aspect-full');

  aspectGroup.querySelectorAll('.pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.aspect === mode);
  });

  requestAnimationFrame(() => {
    sceneApp.resize(stageEl.clientWidth, stageEl.clientHeight, isRenderMode ? 1 : null);
    renderFrame(currentTime);
  });
}

function setTheme(key) {
  sceneApp.applyTheme(key);
  themeGroup.querySelectorAll('.pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.theme === key);
  });
  renderFrame(currentTime);
}

function setFont(fontClass) {
  titleOverlay.classList.remove('font-french', 'font-vivaldi', 'font-gabriola');
  titleOverlay.classList.add(fontClass);
  fontGroup.querySelectorAll('.pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.font === fontClass);
  });
}

const chapterChips = CHAPTERS.map((c) => {
  const el = document.createElement('button');
  el.className = 'chapter-chip';
  el.textContent = c.name;
  el.addEventListener('click', () => {
    currentTime = c.start + 0.05;
    renderFrame(currentTime);
  });
  chaptersBar.appendChild(el);
  return el;
});

function renderFrame(t) {
  if (!directorMode) controls.update();
  const state = sceneApp.renderAt(t, { directorMode });
  if (!isRenderMode) {
    shotIndexEl.textContent = state.shot.code;
    shotNameEl.textContent = state.shot.name;
    slider.value = state.t.toFixed(2);
    timecodeEl.textContent = `${state.t.toFixed(1).padStart(4, '0')} / ${TOTAL_DURATION.toFixed(1)}s`;
    chapterChips.forEach((chip, idx) => chip.classList.toggle('active', idx === state.shot.id));
  }
  return state;
}

btnPlay.addEventListener('click', () => {
  isPlaying = !isPlaying;
  btnPlay.textContent = isPlaying ? '⏸' : '▶';
});
btnRestart.addEventListener('click', () => {
  currentTime = 0;
  isPlaying = true;
  btnPlay.textContent = '⏸';
});
slider.addEventListener('input', (e) => {
  currentTime = parseFloat(e.target.value);
  renderFrame(currentTime);
});
btnCamera.addEventListener('click', () => {
  directorMode = !directorMode;
  controls.enabled = !directorMode;
  btnCamera.classList.toggle('active', directorMode);
  btnCamera.textContent = directorMode ? '🎬 电影运镜' : '🖐️ 自由环绕';
});
themeGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.pill-btn');
  if (btn) setTheme(btn.dataset.theme);
});
fontGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.pill-btn');
  if (btn) setFont(btn.dataset.font);
});
aspectGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.pill-btn');
  if (btn) setAspect(btn.dataset.aspect);
});
inputTitle.addEventListener('input', () => {
  titleTextEl.textContent = inputTitle.value || '';
});
btnTitleToggle.addEventListener('click', () => {
  showTitle = !showTitle;
  titleOverlay.style.opacity = showTitle ? '1' : '0';
  btnTitleToggle.classList.toggle('active', showTitle);
});
btnAudio.addEventListener('click', () => {
  const on = audio.toggle();
  btnAudio.classList.toggle('active', on);
  btnAudio.textContent = on ? '🔊 音乐' : '🎵 音乐';
});
btnHideHud.addEventListener('click', () => {
  hudHidden = true;
  hudEl.classList.add('hud-hidden');
  btnShowHud.classList.remove('hidden');
});
btnShowHud.addEventListener('click', () => {
  hudHidden = false;
  hudEl.classList.remove('hud-hidden');
  btnShowHud.classList.add('hidden');
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'h' || e.key === 'H') {
    hudHidden = !hudHidden;
    hudEl.classList.toggle('hud-hidden', hudHidden);
    btnShowHud.classList.toggle('hidden', !hudHidden);
  } else if (e.key === ' ') {
    e.preventDefault();
    isPlaying = !isPlaying;
    btnPlay.textContent = isPlaying ? '⏸' : '▶';
  } else if (e.key === 'r' || e.key === 'R') {
    currentTime = 0;
  }
});

btnRecord.addEventListener('click', () => {
  if (recorder && recorder.state === 'recording') {
    recorder.stop();
    return;
  }
  const stream = canvas.captureStream(30);
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
  recChunks = [];
  recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 });
  recorder.ondataavailable = (ev) => ev.data?.size > 0 && recChunks.push(ev.data);
  recorder.onstop = () => {
    const url = URL.createObjectURL(new Blob(recChunks, { type: mimeType }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `galaxy_christmas_tree_${sceneApp.themeKey}.webm`;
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
});

window.addEventListener('resize', () => {
  sceneApp.resize(stageEl.clientWidth, stageEl.clientHeight, isRenderMode ? 1 : null);
});

setTheme(initialTheme);
setFont(initialFont);
setAspect(isRenderMode ? (initialAspect === '9:16' ? '9:16' : 'full') : initialAspect);

window.__GALAXY_READY__ = false;
window.__GALAXY_API__ = {
  getDuration: () => TOTAL_DURATION,
  setTheme: (k) => setTheme(k),
  setFont: (f) => setFont(f),
  setAspect: (a) => setAspect(a),
  renderAt: (t) => {
    isPlaying = false;
    directorMode = true;
    currentTime = t;
    renderFrame(t);
    return true;
  }
};

function animate(now) {
  if (isRenderMode) return;
  const dt = Math.min(0.05, (now - lastPerf) / 1000);
  lastPerf = now;
  if (isPlaying) currentTime = (currentTime + dt) % TOTAL_DURATION;
  if (recorder && recorder.state === 'recording') {
    const elapsed = (now - recStartTime) / 1000;
    recTimeEl.textContent = `REC 00:${String(Math.floor(elapsed)).padStart(2, '0')}`;
    if (elapsed >= TOTAL_DURATION + 0.1) recorder.stop();
  }
  renderFrame(currentTime);
  requestAnimationFrame(animate);
}

sceneApp.resize(stageEl.clientWidth, stageEl.clientHeight, isRenderMode ? 1 : null);
renderFrame(0);
requestAnimationFrame(() => {
  renderFrame(0);
  window.__GALAXY_READY__ = true;
  if (!isRenderMode) {
    lastPerf = performance.now();
    requestAnimationFrame(animate);
  }
});
