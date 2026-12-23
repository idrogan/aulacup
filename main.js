// Draw the chart and map the first time they scroll into view.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      target.classList.add('is-arriving');
      target.classList.remove('is-waiting');
      // Drop the entrance delays so later selection feels instant.
      setTimeout(() => target.classList.remove('is-arriving'), 1600);
    }
  }, { threshold: 0.35 });

  for (const el of document.querySelectorAll('[data-reveal]')) {
    el.classList.add('is-waiting');
    observer.observe(el);
  }
}

// Run the loading bar whenever it is on screen; CSS skips it for reduced motion.
const loader = document.querySelector('.loader');
if (loader && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => loader.classList.toggle('is-loading', entry.isIntersecting)).observe(loader);
}

// Link the school list and the map dots.
const buttons = document.querySelectorAll('.school');
const cities = document.querySelectorAll('.city');

function select(key) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.city === key));
  for (const province of document.querySelectorAll('.province')) province.classList.remove('is-active');
  for (const city of cities) {
    const active = city.dataset.city === key;
    city.classList.toggle('is-active', active);
    if (!active) continue;
    document.getElementById(city.dataset.province).classList.add('is-active');
    city.parentNode.append(city); // paint the active label above its neighbours
  }
}

for (const el of [...buttons, ...cities]) {
  el.addEventListener('click', () => {
    const on = document.querySelector(`.school[data-city="${el.dataset.city}"]`).getAttribute('aria-pressed') === 'true';
    select(on ? null : el.dataset.city);
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') select(null);
});

// The trophy turns once every 20 seconds, or rests at three-quarters for reduced motion.
const trophy = document.querySelector('.trophy');
function turnTrophy() {
  trophy.toggleAttribute('auto-rotate', !reduceMotion.matches);
  if (reduceMotion.matches) trophy.resetTurntableRotation?.();
}
if (trophy) {
  turnTrophy();
  reduceMotion.addEventListener('change', turnTrophy);
}
