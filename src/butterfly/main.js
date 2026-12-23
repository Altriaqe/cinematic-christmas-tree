import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ButterflyTreeScene } from './ButterflyTreeScene.js';
import { BOOKMARKS, TOTAL_DURATION } from './ButterflyDirector.js';
import { FestiveAudio } from '../audio/FestiveAudio.js';

const params = new URLSearchParams(window.location.search);
const isRenderMode = params.get('render') === '1';
const initialMode = params.get('mode') || 'parallax';
const initialPalette = params.get('palette') || 'ice-dream';
const initialAspect = params.get('aspect') || 'full';
const initialTo = params.get('to') || 'To You';

const appEl = document.getElementById('app');
const stageEl = document.getElementById('stage-wrapper');
const canvas = document.getElementById('scene-canvas');
const hudEl = document.getElementById('hud');
const shotIndexEl = document.getElementById('shot-index');
const shotNameEl = document.getElementById('shot-name');
const btnPlay = document.getElementById('btn-play');
const btnRestart = document.getElementById('btn-restart');
const slider = document.getElementById('timeline-slider');
const timecodeEl = document.getElementById('timecode');
const chaptersBar = document.getElementById('chapters-bar');
const btnCamera = document.getElementById('btn-camera');
const btnModeParallax = document.getElementById('btn-mode-parallax');
const btnModeHinged = document.getElementById('btn-mode-hinged');
const paletteGroup = document.getElementById('palette-group');
const inputTo = document.getElementById('input-to-text');
const btnAspect916 = document.getElementById('btn-aspect-916');
const btnAspectFull = document.getElementById('btn-aspect-full');
const btnAudio = document.getElementById('btn-audio');
const btnRecord = document.getElementById('btn-record');
const btnHideHud = document.getElementById('btn-hide-hud');
const btnShowHud = document.getElementById('btn-show-hud');
const recBadge = document.getElementById('rec-badge');
const recTimeEl = document.getElementById('rec-time');

if (isRenderMode) appEl.classList.add('render-mode');

const sceneApp = new ButterflyTreeScene(canvas, initialPalette, initialMode);
sceneApp.setToText(initialTo);
inputTo.value = initialTo;

const controls = new OrbitControls(sceneApp.camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 2.8;
controls.maxDistance = 28;
controls.target.set(0, 0.5, 0);
controls.enabled = false;

const audio = new FestiveAudio();
let isPlaying = true;
let directorMode = true;
let currentTime = 0;
let lastPerf = performance.now();
let hudHidden = false;
let recorder = null;
let recChunks = [];
let recStartTime = 0;

function setAspect(mode) {
  appEl.classList.remove('aspect-full', 'aspect-9-16');
  appEl.classList.add(mode === '9:16' ? 'aspect-9-16' : 'aspect-full');
  btnAspect916.classList.toggle('active', mode === '9:16');
  btnAspectFull.classList.toggle('active', mode !== '9:16');
  requestAnimationFrame(() => {
    sceneApp.resize(stageEl.clientWidth, stageEl.clientHeight);
    renderFrame(currentTime);
  });
}

function setMode(mode) {
  sceneApp.setMode(mode);
  btnModeParallax.classList.toggle('active', mode === 'parallax');
  btnModeHinged.classList.toggle('active', mode === 'hinged');
  renderFrame(currentTime);
}

function setPalette(key) {
  sceneApp.setPalette(key);
  paletteGroup.querySelectorAll('.pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.palette === key);
  });
  renderFrame(currentTime);
}

const chapterChips = BOOKMARKS.map((b) => {
  const el = document.createElement('button');
  el.className = 'chapter-chip';
  el.textContent = b.name;
  el.addEventListener('click', () => {
    currentTime = b.start + 0.04;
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
    chapterChips.forEach((c, idx) => c.classList.toggle('active', idx === state.shot.id));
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
  btnCamera.textContent = directorMode ? '🎬 书签运镜' : '🖐️ 自由拖拽';
});
btnModeParallax.addEventListener('click', () => setMode('parallax'));
btnModeHinged.addEventListener('click', () => setMode('hinged'));
paletteGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('.pill-btn');
  if (btn) setPalette(btn.dataset.palette);
});
inputTo.addEventListener('input', () => sceneApp.setToText(inputTo.value));
btnAspect916.addEventListener('click', () => setAspect('9:16'));
btnAspectFull.addEventListener('click', () => setAspect('full'));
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
  recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
  recorder.ondataavailable = (ev) => ev.data?.size > 0 && recChunks.push(ev.data);
  recorder.onstop = () => {
    const url = URL.createObjectURL(new Blob(recChunks, { type: mimeType }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `butterfly_christmas_tree_${sceneApp.mode}_${sceneApp.paletteKey}.webm`;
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

window.addEventListener('resize', () => sceneApp.resize(stageEl.clientWidth, stageEl.clientHeight));

setMode(initialMode);
setPalette(initialPalette);
setAspect(isRenderMode ? 'full' : initialAspect);

window.__BUTTERFLY_READY__ = false;
window.__BUTTERFLY_API__ = {
  getDuration: () => TOTAL_DURATION,
  setMode: (m) => setMode(m),
  setPalette: (p) => setPalette(p),
  setToText: (s) => sceneApp.setToText(s),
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

sceneApp.resize(stageEl.clientWidth, stageEl.clientHeight);
renderFrame(0);
requestAnimationFrame(() => {
  renderFrame(0);
  window.__BUTTERFLY_READY__ = true;
  if (!isRenderMode) {
    lastPerf = performance.now();
    requestAnimationFrame(animate);
  }
});
