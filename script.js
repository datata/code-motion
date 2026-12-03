const canvas = document.querySelector('.particles');
const ctx = canvas.getContext('2d');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let width = 0;
let height = 0;
let particles = [];
let pointer = { x: -1000, y: -1000 };

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const count = Math.min(115, Math.floor(width / 11));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.5 + 0.3,
    speed: Math.random() * 0.24 + 0.04,
    hue: Math.random() > 0.7 ? 185 : Math.random() > 0.5 ? 315 : 75,
    phase: Math.random() * Math.PI * 2,
  }));
}

function drawParticles(time = 0) {
  ctx.clearRect(0, 0, width, height);
  particles.forEach((particle) => {
    if (!reduceMotion) particle.y -= particle.speed;
    if (particle.y < -4) {
      particle.y = height + 4;
      particle.x = Math.random() * width;
    }
    const dx = pointer.x - particle.x;
    const dy = pointer.y - particle.y;
    const distance = Math.hypot(dx, dy);
    const glow = Math.max(0, 1 - distance / 190);
    const twinkle = 0.45 + Math.sin(time / 650 + particle.phase) * 0.25;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius + glow * 2, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${particle.hue}, 100%, 75%, ${twinkle + glow * 0.5})`;
    ctx.shadowColor = `hsla(${particle.hue}, 100%, 65%, ${glow})`;
    ctx.shadowBlur = 12 + glow * 16;
    ctx.fill();
  });
  ctx.shadowBlur = 0;
  if (!reduceMotion) requestAnimationFrame(drawParticles);
}

resizeCanvas();
requestAnimationFrame(drawParticles);
window.addEventListener('resize', resizeCanvas);
window.addEventListener('pointermove', (event) => {
  pointer = { x: event.clientX, y: event.clientY };
});

const card = document.querySelector('.card-tilt');
const shape = document.querySelector('.tilt-shape');
card.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch') return;
  const bounds = card.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  shape.style.transform = `rotateY(${x * 30}deg) rotateX(${-y * 30}deg) translateZ(18px)`;
});
card.addEventListener('pointerleave', () => { shape.style.transform = ''; });

const player = document.querySelector('.reel-player');
const reelScenes = [...player.querySelectorAll('.reel-scene')];
const sceneButtons = [...player.querySelectorAll('.timeline-scene')];
const progress = player.querySelector('.timeline-progress');
const playToggle = player.querySelector('.play-toggle');
const currentTime = document.querySelector('#time-current');
const sceneCount = document.querySelector('#scene-count');
const sceneLabel = document.querySelector('#scene-label');
const sceneTitle = document.querySelector('#scene-title');
const sceneDescription = document.querySelector('#scene-description');
const scenes = [
  { label: '01 / THE BIG IDEA', title: 'Haz que se sienta.', description: 'Luz, ritmo, escala. Una idea convertida en impacto.' },
  { label: '02 / OBJECT STUDY', title: 'Un producto. Otro universo.', description: 'Volumen, reflejos y una órbita hecha para mirar.' },
  { label: '03 / TYPE IN MOTION', title: 'Rompe el encuadre.', description: 'Tipografía cinética con algo que decir.' },
];
const sceneDuration = 6000;
let activeScene = 0;
let elapsed = 0;
let playing = !reduceMotion;
let lastFrame = 0;

function showScene(index) {
  activeScene = (index + reelScenes.length) % reelScenes.length;
  player.dataset.scene = String(activeScene);
  reelScenes.forEach((scene, sceneIndex) => scene.classList.toggle('active', sceneIndex === activeScene));
  sceneButtons.forEach((button, sceneIndex) => button.classList.toggle('selected', sceneIndex === activeScene));
  sceneCount.textContent = `0${activeScene + 1} — 0${reelScenes.length}`;
  sceneLabel.textContent = scenes[activeScene].label;
  sceneTitle.textContent = scenes[activeScene].title;
  sceneDescription.textContent = scenes[activeScene].description;
}

function updateReel(timestamp) {
  if (playing && lastFrame) elapsed += timestamp - lastFrame;
  lastFrame = timestamp;
  if (elapsed >= sceneDuration * reelScenes.length) elapsed %= sceneDuration * reelScenes.length;
  const nextScene = Math.floor(elapsed / sceneDuration);
  if (nextScene !== activeScene) showScene(nextScene);
  progress.style.width = `${(elapsed / (sceneDuration * reelScenes.length)) * 100}%`;
  currentTime.textContent = String(Math.floor(elapsed / 1000)).padStart(2, '0');
  requestAnimationFrame(updateReel);
}

playToggle.addEventListener('click', () => {
  playing = !playing;
  playToggle.innerHTML = playing ? '<span>Ⅱ</span>' : '<span>▶</span>';
  playToggle.setAttribute('aria-label', playing ? 'Pausar reel' : 'Reproducir reel');
  lastFrame = 0;
});
sceneButtons.forEach((button) => {
  button.addEventListener('click', () => {
    elapsed = Number(button.dataset.index) * sceneDuration;
    showScene(Number(button.dataset.index));
    lastFrame = 0;
  });
});
showScene(0);
requestAnimationFrame(updateReel);
