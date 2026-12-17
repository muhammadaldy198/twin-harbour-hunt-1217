// Twin Harbour Hunt: game state, clicking, timer, hint and scoring.
import { THEMES, buildScene, drawScene } from './scenes.js';

const params = new URLSearchParams(location.search);
let sceneIndex = Number(params.get('scene') || 0) % THEMES.length;
let scene = buildScene(sceneIndex);
let found = new Set();
let hintIndex = -1;
let score = 0;
let secondsLeft = 120;
let timerId = null;

const left = document.getElementById('leftBoard');
const right = document.getElementById('rightBoard');
const message = document.getElementById('message');

function render() {
  drawScene(left.getContext('2d'), scene, 'left', found, hintIndex);
  drawScene(right.getContext('2d'), scene, 'right', found, hintIndex);
  document.getElementById('sceneName').textContent =
    `Scene ${sceneIndex + 1}/${THEMES.length}: ${scene.theme.name}`;
  document.getElementById('remainingCount').textContent =
    String(scene.diffs.length - found.size);
  document.getElementById('foundCount').textContent = String(found.size);
  document.getElementById('score').textContent = String(score);
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  document.getElementById('timer').textContent = `${mm}:${ss}`;
}

function startTimer() {
  clearInterval(timerId);
  timerId = setInterval(() => {
    if (secondsLeft > 0 && found.size < scene.diffs.length) {
      secondsLeft--;
      render();
      if (secondsLeft === 0) {
        message.textContent = 'Time up! Press N for the next scene or R to retry this one.';
      }
    }
  }, 1000);
}

function loadScene(index, keepScore) {
  sceneIndex = ((index % THEMES.length) + THEMES.length) % THEMES.length;
  scene = buildScene(sceneIndex);
  found = new Set();
  hintIndex = -1;
  secondsLeft = 120;
  if (!keepScore) score = 0;
  message.textContent =
    'Twelve differences hide in each scene. Found ones get a gold ring on both pictures.';
  render();
  startTimer();
}

function clickBoard(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - rect.left) * 600 / rect.width;
  const y = (event.clientY - rect.top) * 560 / rect.height;
  const hit = scene.diffs.findIndex((d, i) =>
    !found.has(i) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit >= 0) {
    found.add(hit);
    hintIndex = -1;
    score += 100 + secondsLeft;
    message.textContent = found.size === scene.diffs.length
      ? `Scene complete! Every difference found. Press N for ${THEMES[(sceneIndex + 1) % THEMES.length].name}.`
      : `Found one! ${scene.diffs.length - found.size} differences remain.`;
  } else {
    score = Math.max(0, score - 25);
    secondsLeft = Math.max(0, secondsLeft - 3);
    message.textContent = 'Not there — minus 3 seconds. Keep hunting.';
  }
  render();
}

function hint() {
  const remaining = scene.diffs.map((_, i) => i).filter((i) => !found.has(i));
  if (!remaining.length) return;
  hintIndex = remaining[0];
  score = Math.max(0, score - 50);
  message.textContent = 'Hint: one difference is inside the dashed white ring.';
  render();
}

left.addEventListener('click', clickBoard);
right.addEventListener('click', clickBoard);
document.getElementById('hintBtn').addEventListener('click', hint);
document.getElementById('nextBtn').addEventListener('click', () => loadScene(sceneIndex + 1, true));
document.getElementById('restartBtn').addEventListener('click', () => loadScene(sceneIndex, false));
addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') hint();
  if (key === 'n') loadScene(sceneIndex + 1, true);
  if (key === 'r') loadScene(sceneIndex, false);
});

loadScene(sceneIndex, false);
const preFound = Number(params.get('found') || 0);
for (let i = 0; i < Math.min(preFound, scene.diffs.length); i++) found.add(i);
if (preFound) {
  score = preFound * 180;
  secondsLeft = 120 - preFound * 7;
  message.textContent =
    `Found ${found.size} of 12 — ${scene.diffs.length - found.size} differences remain.`;
  render();
}
