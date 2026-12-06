const versionButtons = [...document.querySelectorAll('.switch button')];
const switcher = document.querySelector('.switch');

function showVersion(selected) {
  for (const button of versionButtons) {
    const active = button === selected;
    button.setAttribute('aria-pressed', String(active));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
  }
}

for (const button of versionButtons) {
  button.addEventListener('click', () => showVersion(button));
}
showVersion(versionButtons.find(button => button.getAttribute('aria-pressed') === 'true'));
switcher.hidden = false;

const printButton = document.querySelector('.print-button');
printButton.hidden = false;
printButton.addEventListener('click', () => window.print());

const timeline = document.querySelector('.steps');
const milestones = [...timeline.querySelectorAll('.step')];
const chapterLinks = [...document.querySelectorAll('.index nav a')];
let framePending = false;
let activeIndex = -1;

function updateTimeline() {
  framePending = false;
  const guide = window.innerHeight * 0.42;
  const bounds = timeline.getBoundingClientRect();
  const progress = Math.max(0, Math.min(bounds.height - 11, guide - bounds.top));
  timeline.style.setProperty('--progress', progress + 'px');

  const index = milestones.findLastIndex(step => step.getBoundingClientRect().top <= guide);
  if (index === activeIndex) return;
  if (activeIndex >= 0) {
    chapterLinks[activeIndex].removeAttribute('aria-current');
    milestones[activeIndex].classList.remove('is-current');
  }
  if (index >= 0) {
    chapterLinks[index].setAttribute('aria-current', 'location');
    milestones[index].classList.add('is-current');
  }
  activeIndex = index;
}

function scheduleUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(updateTimeline);
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
if ('ResizeObserver' in window) new ResizeObserver(scheduleUpdate).observe(timeline);
scheduleUpdate();

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-entering');
      reveal.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  milestones.forEach(step => reveal.observe(step));
}
