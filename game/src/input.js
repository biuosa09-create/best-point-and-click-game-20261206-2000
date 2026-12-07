// The Clockmaker's Cottage: mouse and keyboard input.
// Clicks are translated into canvas coordinates and handed to the world;
// hovering a hotspot shows its name, and the cursor answers at once.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { clickAt, hotspotAt, inventorySlotAt, keyPress } from './world.js';
import { playSound, unlockAudio } from './sound.js';

function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_WIDTH / rect.width;
  const scaleY = CANVAS_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function cursorFor(world) {
  if (world.screen !== 'play') return 'pointer';
  if (world.hover !== null) return 'pointer';
  if (world.selected !== null) return 'crosshair';
  return 'default';
}

/** Wire the canvas and the keyboard to the world. Returns nothing. */
export function attachInput(canvas, world) {
  canvas.addEventListener('mousemove', (event) => {
    const point = toCanvas(canvas, event);
    world.mouse = point;
    world.hover = hotspotAt(world, point.x, point.y) ?? inventorySlotAt(world, point.x, point.y);
    canvas.style.cursor = cursorFor(world);
  });
  canvas.addEventListener('mouseleave', () => {
    world.mouse = { x: -1, y: -1 };
    world.hover = null;
  });
  canvas.addEventListener('click', (event) => {
    unlockAudio();
    const point = toCanvas(canvas, event);
    const sound = clickAt(world, point.x, point.y);
    if (sound !== null) playSound(sound, world.muted);
    canvas.style.cursor = cursorFor(world);
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const sound = keyPress(world, event.key);
    if (sound !== null) playSound(sound, world.muted);
    if ([' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
  });
}
