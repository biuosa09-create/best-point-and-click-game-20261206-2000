// The Clockmaker's Cottage: the story in the room — every line of dialogue,
// what each hotspot says when examined, and what each item does where.
// Wren is the clockmaker's apprentice. Miso the cat remembers what you did.
export const SPEAKERS = {
  wren: 'Wren',
  miso: 'Miso',
  clock: 'The Great Clock',
};

export const INTRO_LINE = {
  speaker: 'wren',
  text: 'The great clock stopped at midnight. Wind it before the night is over — but first, find what it needs.',
};

// What a hotspot says when the player clicks it with empty hands.
export const EXAMINE = {
  window: {
    speaker: 'wren',
    text: 'Dusk deepens over the rooftops. The first stars are out — midnight is not far.',
  },
  shelf: {
    speaker: 'wren',
    text: 'Jars of gears, springs and clock hands. And there — the oil can, half full.',
  },
  clockUnoiled: {
    speaker: 'wren',
    text: 'The great clock stopped at midnight. The keyhole is rusted shut — it needs oil first.',
  },
  clockOiled: {
    speaker: 'wren',
    text: 'The keyhole turns freely now. But the clock needs its brass key to wind.',
  },
  catHungry: {
    speaker: 'miso',
    text: 'Miso curls tight around the brass key. “A fish,” she purrs, “and the key is yours.”',
  },
  catFed: {
    speaker: 'miso',
    text: 'Miso stretches, yawns, and nudges the brass key toward you with one paw.',
  },
  catDone: {
    speaker: 'miso',
    text: 'Miso is asleep, dreaming of fish. She did her part.',
  },
  pantryFull: {
    speaker: 'wren',
    text: 'Inside the pantry: a dried fish, wrapped in paper. Miso would love this.',
  },
  pantryEmpty: {
    speaker: 'wren',
    text: 'The pantry holds only jars of nails and old clock hands now.',
  },
};

// What happens when the player uses an item on a hotspot.
// The first matching rule wins; the fallbacks catch everything else.
export const USE_RULES = [
  {
    item: 'oil',
    target: 'clock',
    needs: (flags) => !flags.oiled,
    apply: (flags) => { flags.oiled = true; },
    consume: true,
    speaker: 'wren',
    text: 'You work the oil into the keyhole. The rust loosens with a sigh.',
    sound: 'pour',
  },
  {
    item: 'oil',
    target: 'clock',
    needs: () => true,
    apply: () => {},
    consume: false,
    speaker: 'wren',
    text: 'The keyhole is already oiled and turning freely.',
    sound: 'blip',
  },
  {
    item: 'fish',
    target: 'cat',
    needs: (flags) => !flags.catFed,
    apply: (flags) => { flags.catFed = true; flags.hasKey = true; },
    consume: true,
    speaker: 'miso',
    text: 'Miso eats the fish in three gulps, then nudges the brass key toward you. It is yours now.',
    sound: 'purr',
  },
  {
    item: 'fish',
    target: 'cat',
    needs: () => true,
    apply: () => {},
    consume: false,
    speaker: 'miso',
    text: 'Miso is full. She ignores the fish and goes back to sleep.',
    sound: 'blip',
  },
  {
    item: 'key',
    target: 'clock',
    needs: (flags) => flags.oiled,
    apply: (flags) => { flags.wound = true; },
    consume: false,
    speaker: 'clock',
    text: 'The brass key turns. Tick… tock… TICK… TOCK! The great clock lives again!',
    sound: 'wind',
  },
  {
    item: 'key',
    target: 'clock',
    needs: () => true,
    apply: () => {},
    consume: false,
    speaker: 'wren',
    text: 'The key will not turn — the keyhole is rusted shut. It needs oil first.',
    sound: 'blip',
  },
];

// Fallbacks when no rule matches an item on a hotspot.
export const USE_FALLBACKS = {
  'oil:cat': { speaker: 'miso', text: 'Miso sniffs the oil can and sneezes. Not food, apparently.' },
  'oil:pantry': { speaker: 'wren', text: 'Nothing in the pantry needs oil.' },
  'oil:window': { speaker: 'wren', text: 'The window needs no oil — only the dark beyond it.' },
  'fish:clock': { speaker: 'wren', text: 'The clock does not eat fish. It eats time.' },
  'fish:pantry': { speaker: 'wren', text: 'The fish belongs in your pocket, not back on the shelf.' },
  'fish:window': { speaker: 'wren', text: 'You hold the fish up to the window. The stars do not answer.' },
  'key:cat': { speaker: 'miso', text: 'Miso bats at the key with one paw, then loses interest.' },
  'key:pantry': { speaker: 'wren', text: 'The key fits nothing in the pantry.' },
  'key:window': { speaker: 'wren', text: 'The key is for the clock, not the window.' },
  generic: { speaker: 'wren', text: 'That does not work here.' },
};

// Hints (H key): the next step, read from the state of the room.
export function hintFor(flags, inventory) {
  if (!flags.oiled && !inventory.includes('oil')) return { speaker: 'wren', text: 'Hint: something on the shelf could loosen a rusted keyhole.' };
  if (!flags.oiled) return { speaker: 'wren', text: 'Hint: use the oil can on the great clock.' };
  if (!flags.hasKey && !flags.catFed) return { speaker: 'miso', text: 'Hint: Miso guards the brass key — and Miso likes fish.' };
  if (!flags.hasKey) return { speaker: 'wren', text: 'Hint: the pantry held a dried fish. Offer it to Miso.' };
  return { speaker: 'wren', text: 'Hint: the brass key fits the great clock. Wind it!' };
}

export const WIN_LINE = {
  speaker: 'clock',
  text: 'The cottage glows again — wound before midnight, with time to spare.',
};
