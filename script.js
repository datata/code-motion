const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });
document.querySelectorAll('.reveal').forEach((item) => revealObserver.observe(item));

const card = document.querySelector('.card-tilt');
const shape = document.querySelector('.tilt-shape');
card.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch') return;
  const bounds = card.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  shape.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 22}deg) translateZ(12px)`;
});
card.addEventListener('pointerleave', () => { shape.style.transform = ''; });
