// The screenshot scenes behind ?shot=cover|play|combo|win. Each one plays the
// real rules forward from a fresh room by calling the same clickAt the player
// uses, so every frame is what a short game really looks like — and the same
// seed always gives the same frame (animations are frozen at time 0).
import { HOTSPOTS } from './config.js';
import { SCREEN_PLAY, SCREEN_WIN, clickAt, resetWorld } from './world.js';

function clickHotspot(world, id) {
  const box = HOTSPOTS[id];
  clickAt(world, box.x + box.w / 2, box.y + box.h / 2);
}

function clickInventory(world, index) {
  const startX = 640 - (world.inventory.length * 56) / 2;
  clickAt(world, startX + index * 56 + 24, 692);
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * cover: oil can and fish in hand, Miso asking for her fish.
 * play: the clock oiled, the key won from Miso, fish gone, key in hand.
 * combo: the brass key selected, hovering the great clock.
 * win: the clock wound, lanterns lit, the cottage glowing again.
 */
export function stageShot(name, world) {
  resetWorld(world);
  world.screen = SCREEN_PLAY;
  world.startedAt = Date.now();
  world.frozen = true;
  clickHotspot(world, 'oilcan');
  if (name === 'cover') {
    clickHotspot(world, 'pantry');
    clickHotspot(world, 'cat');
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'play') {
    clickInventory(world, 0);
    clickHotspot(world, 'clock');
    clickHotspot(world, 'pantry');
    clickInventory(world, 0);
    clickHotspot(world, 'cat');
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'combo') {
    clickInventory(world, 0);
    clickHotspot(world, 'clock');
    clickHotspot(world, 'pantry');
    clickInventory(world, 0);
    clickHotspot(world, 'cat');
    clickInventory(world, 0);
    world.hover = 'clock';
    world.mouse = { x: 1065, y: 150 };
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'win') {
    clickInventory(world, 0);
    clickHotspot(world, 'clock');
    clickHotspot(world, 'pantry');
    clickInventory(world, 0);
    clickHotspot(world, 'cat');
    clickInventory(world, 0);
    clickHotspot(world, 'clock');
    world.elapsedSeconds = 96;
    return { screen: SCREEN_WIN, best: 904 };
  }
  return { screen: SCREEN_PLAY, best: 0 };
}
