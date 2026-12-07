// The Clockmaker's Cottage: bootstrap — canvas, game loop, screens.
// A ?shot=cover|play|combo|win query stages one scene for a screenshot and
// freezes the animation, so the frame is the same on every load.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { SCREEN_PLAY, createWorld, resetWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = createWorld();

// Best score, kept across plays on this machine.
try {
  const saved = window.localStorage.getItem('clockmaker-best');
  if (saved !== null) world.best = Number(saved) || 0;
} catch {
  // No storage: the best simply starts at 0.
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let shotScreen = null;
if (shot !== null) {
  const staged = stageShot(shot, world);
  shotScreen = staged.screen;
  world.best = staged.best;
  world.frozen = true;
} else {
  attachInput(canvas, world);
}

function frame(now) {
  if (world.screen === SCREEN_PLAY && world.startedAt > 0 && !world.frozen) {
    world.elapsedSeconds = (Date.now() - world.startedAt) / 1000;
  }
  const time = world.frozen ? 0 : now;
  render(ctx, world, time);
  if (shot === null) requestAnimationFrame(frame);
}

// One frame now (so ?shot= paints before the screenshot), then the loop.
frame(0);
window.__ready = true;
window.__world = world;
