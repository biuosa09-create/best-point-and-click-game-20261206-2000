// The Clockmaker's Cottage: the room's state and what a click does in it.
// The world holds the puzzle flags, the inventory, the selected item, the
// dialogue line, the screen (title / play / win) and the score. Every click
// goes through clickAt, so the screenshot stager and the playtester use the
// same rules the player does.
import { HOTSPOTS, ITEMS } from './config.js';
import { EXAMINE, INTRO_LINE, USE_FALLBACKS, USE_RULES, WIN_LINE, hintFor } from './story.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

// The fewest clicks a perfect run needs: clock, oil can, oil on clock,
// pantry, fish on cat, key on clock — six, plus the click that starts.
export const PAR_CLICKS = 7;

export function createWorld() {
  return {
    screen: SCREEN_TITLE,
    flags: { oiled: false, catFed: false, hasKey: false, wound: false, tookOil: false },
    inventory: [],
    selected: null,
    dialogue: { ...INTRO_LINE },
    clicks: 0,
    startedAt: 0,
    elapsedSeconds: 0,
    best: 0,
    hover: null,
    mouse: { x: -1, y: -1 },
    muted: false,
    frozen: false,
  };
}

export function resetWorld(world) {
  const fresh = createWorld();
  fresh.best = world.best;
  fresh.muted = world.muted;
  Object.assign(world, fresh);
  world.dialogue = { ...INTRO_LINE };
}

function addItem(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
}

function removeItem(world, id) {
  world.inventory = world.inventory.filter((item) => item !== id);
  if (world.selected === id) world.selected = null;
}

function say(world, line) {
  world.dialogue = { speaker: line.speaker, text: line.text };
}

/** The hotspot whose rectangle holds (x, y), or null. Oil can hides once taken. */
export function hotspotAt(world, x, y) {
  const order = ['oilcan', 'cat', 'clock', 'pantry', 'shelf', 'window'];
  for (const id of order) {
    const box = HOTSPOTS[id];
    if (id === 'oilcan' && world.inventory.includes('oil')) continue;
    if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) return id;
  }
  return null;
}

/** The inventory slot whose rectangle holds (x, y), or null. */
export function inventorySlotAt(world, x, y) {
  if (y < 668 || y > 716) return null;
  const startX = 640 - (world.inventory.length * 56) / 2;
  for (let index = 0; index < world.inventory.length; index += 1) {
    const slotX = startX + index * 56;
    if (x >= slotX && x <= slotX + 48) return world.inventory[index];
  }
  return null;
}

function examine(world, id) {
  switch (id) {
    case 'oilcan':
      addItem(world, 'oil');
      world.flags.tookOil = true;
      say(world, { speaker: 'wren', text: 'You take the oil can. It sloshes, half full — just enough.' });
      return 'pickup';
    case 'pantry':
      if (!world.inventory.includes('fish') && !world.flags.catFed) {
        addItem(world, 'fish');
        say(world, EXAMINE.pantryFull);
        return 'pickup';
      }
      say(world, EXAMINE.pantryEmpty);
      return 'blip';
    case 'cat':
      if (!world.flags.catFed) {
        say(world, EXAMINE.catHungry);
        return 'blip';
      }
      if (world.flags.hasKey) {
        say(world, EXAMINE.catDone);
        return 'blip';
      }
      say(world, EXAMINE.catFed);
      return 'purr';
    case 'clock':
      say(world, world.flags.oiled ? EXAMINE.clockOiled : EXAMINE.clockUnoiled);
      return 'blip';
    case 'shelf':
      say(world, EXAMINE.shelf);
      return 'blip';
    case 'window':
      say(world, EXAMINE.window);
      return 'blip';
    default:
      return 'blip';
  }
}

function useItemOn(world, itemId, targetId) {
  for (const rule of USE_RULES) {
    if (rule.item !== itemId || rule.target !== targetId) continue;
    if (!rule.needs(world.flags)) continue;
    rule.apply(world.flags);
    if (rule.consume) removeItem(world, itemId);
    // A rule that wins the brass key from Miso puts it in the inventory.
    if (world.flags.hasKey && !world.inventory.includes('key')) addItem(world, 'key');
    world.selected = null;
    say(world, { speaker: rule.speaker, text: rule.text });
    if (world.flags.wound) finishWin(world);
    return rule.sound;
  }
  const fallback = USE_FALLBACKS[`${itemId}:${targetId}`] ?? USE_FALLBACKS.generic;
  world.selected = null;
  say(world, fallback);
  return 'blip';
}

/** Score: 1000 base, minus 20 for each click past par, minus 1 a second. */
export function scoreOf(world) {
  const overClicks = Math.max(0, world.clicks - PAR_CLICKS);
  return Math.max(50, 1000 - overClicks * 20 - Math.floor(world.elapsedSeconds));
}

function finishWin(world) {
  world.screen = SCREEN_WIN;
  const score = scoreOf(world);
  if (score > world.best) {
    world.best = score;
    try {
      window.localStorage.setItem('clockmaker-best', String(score));
    } catch {
      // No storage (private mode, file://): the best simply does not persist.
    }
  }
  say(world, WIN_LINE);
}

/**
 * Handle a click at canvas coordinates (x, y). Returns the sound to play:
 * 'blip' | 'pickup' | 'pour' | 'purr' | 'wind' | null (no sound).
 * Clicking the title screen starts the game; clicking the win screen does nothing.
 */
export function clickAt(world, x, y) {
  if (world.screen === SCREEN_TITLE) {
    world.screen = SCREEN_PLAY;
    world.startedAt = Date.now();
    world.clicks = 0;
    say(world, INTRO_LINE);
    return 'blip';
  }
  if (world.screen === SCREEN_WIN) return null;
  world.clicks += 1;

  const slot = inventorySlotAt(world, x, y);
  if (slot !== null) {
    world.selected = world.selected === slot ? null : slot;
    return 'blip';
  }

  const hotspot = hotspotAt(world, x, y);
  if (hotspot === null) {
    world.selected = null;
    return null;
  }
  if (world.selected !== null) return useItemOn(world, world.selected, hotspot);
  return examine(world, hotspot);
}

/** Keyboard: 1/2/3 pick an inventory item, Esc clears, H hints, R restarts, M mutes. */
export function keyPress(world, key) {
  if (world.screen === SCREEN_TITLE && (key === ' ' || key === 'Enter')) {
    return clickAt(world, 640, 360);
  }
  if (world.screen === SCREEN_WIN) {
    if (key === 'r' || key === 'R') {
      resetWorld(world);
      world.screen = SCREEN_PLAY;
      world.startedAt = Date.now();
      return 'blip';
    }
    return null;
  }
  if (key === 'Escape') {
    world.selected = null;
    return null;
  }
  if (key === 'm' || key === 'M') {
    world.muted = !world.muted;
    return null;
  }
  if (key === 'h' || key === 'H') {
    say(world, hintFor(world.flags, world.inventory));
    return 'blip';
  }
  const item = Object.values(ITEMS).find((entry) => entry.key === key);
  if (item && world.inventory.includes(item.id)) {
    world.selected = world.selected === item.id ? null : item.id;
    return 'blip';
  }
  return null;
}
