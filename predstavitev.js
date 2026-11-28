'use strict';

const viewer = document.querySelector('#viewer');
viewer.tabIndex = -1;
const total = Number(viewer.dataset.total);
const slide = document.querySelector('#slide');
const counter = document.querySelector('#counter');
const previous = document.querySelector('#prev');
const next = document.querySelector('#next');
const fullscreen = document.querySelector('#fullscreen');
const title = document.querySelector('h1').textContent;
const preload = new Image();
let current = 0;

function show(number) {
  const index = Math.min(total, Math.max(1, number));
  if (index === current) return;
  current = index;
  slide.src = index + '.' + viewer.dataset.ext;
  slide.alt = title + ', diapozitiv ' + index + ' od ' + total;
  counter.textContent = index + ' / ' + total;
  previous.disabled = index === 1;
  next.disabled = index === total;
  history.replaceState(null, '', '#' + index);
  if (index < total) preload.src = (index + 1) + '.' + viewer.dataset.ext;
}

function fromHash() {
  const hash = location.hash.slice(1);
  show(/^\d+$/.test(hash) ? Number(hash) : 1);
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await viewer.requestFullscreen();
  } catch {
    fullscreen.textContent = 'Cel zaslon ni na voljo';
  }
}

previous.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
fullscreen.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', () => {
  fullscreen.textContent = document.fullscreenElement ? 'Izhod iz celega zaslona' : 'Cel zaslon';
  if (document.fullscreenElement) viewer.focus({ preventScroll: true });
});
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
  if ((event.key === ' ' || event.key === 'Enter') && event.target.closest('button, a')) return;
  switch (event.key) {
    case 'PageDown': case 'ArrowRight': case 'ArrowDown': case 'Enter':
      show(current + 1); break;
    case ' ':
      show(current + (event.shiftKey ? -1 : 1)); break;
    case 'PageUp': case 'ArrowLeft': case 'ArrowUp': case 'Backspace':
      show(current - 1); break;
    case 'Home': show(1); break;
    case 'End': show(total); break;
    case 'F5':
      if (!document.fullscreenElement) toggleFullscreen();
      break;
    default: return;
  }
  event.preventDefault();
});
window.addEventListener('hashchange', fromHash);
fromHash();
