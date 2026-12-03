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
