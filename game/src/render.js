// The Clockmaker's Cottage: everything the player sees, painted on one canvas.
// The room is drawn fresh every frame from the world state: the clock's hands,
// the cat, the lantern light and the inventory strip all answer to the flags.
import { CANVAS_HEIGHT, CANVAS_WIDTH, DIALOGUE_HEIGHT, DIALOGUE_Y, HOTSPOTS, INVENTORY_HEIGHT, INVENTORY_Y, ITEMS, PALETTE, RUG, WREN } from './config.js';
import { makeRandom } from './random.js';
import { SPEAKERS } from './story.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, hotspotAt, inventorySlotAt, scoreOf } from './world.js';

const stars = [];
{
  const rng = makeRandom(20261206);
  for (let index = 0; index < 46; index += 1) {
    stars.push({ x: 82 + rng() * 206, y: 72 + rng() * 150, r: 0.6 + rng() * 1.3, twinkle: rng() * Math.PI * 2 });
  }
}

const dust = [];
{
  const rng = makeRandom(77);
  for (let index = 0; index < 26; index += 1) {
    dust.push({ x: 120 + rng() * 1040, y: 80 + rng() * 420, r: 0.8 + rng() * 1.6, drift: rng() * Math.PI * 2 });
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawWall(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 520);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 520);
  // Wainscot band.
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, 470, CANVAS_WIDTH, 50);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 470, CANVAS_WIDTH, 4);
  // Floor planks.
  for (let row = 0; row < 4; row += 1) {
    ctx.fillStyle = row % 2 === 0 ? PALETTE.floorLight : PALETTE.floorDark;
    ctx.fillRect(0, 520 + row * 50, CANVAS_WIDTH, 50);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 520 + row * 50, CANVAS_WIDTH, 2);
  }
  for (let plank = 0; plank < 8; plank += 1) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(60 + plank * 160, 520, 2, 200);
  }
}

function drawWindow(ctx, time) {
  const box = HOTSPOTS.window;
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
  sky.addColorStop(0, '#2c3e6e');
  sky.addColorStop(0.6, '#7a5a8e');
  sky.addColorStop(1, '#e08a4e');
  ctx.fillStyle = sky;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  for (const star of stars) {
    const alpha = 0.45 + 0.4 * Math.sin(time * 0.001 + star.twinkle);
    ctx.fillStyle = `rgba(255, 244, 200, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Moon.
  ctx.fillStyle = '#f4e6c8';
  ctx.beginPath();
  ctx.arc(245, 105, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(44,62,110,0.55)';
  ctx.beginPath();
  ctx.arc(238, 100, 18, 0, Math.PI * 2);
  ctx.fill();
  // Rooftops and hills.
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.moveTo(box.x, box.y + 210);
  ctx.lineTo(box.x + 70, box.y + 170);
  ctx.lineTo(box.x + 140, box.y + 205);
  ctx.lineTo(box.x + 190, box.y + 180);
  ctx.lineTo(box.x + box.w, box.y + 215);
  ctx.lineTo(box.x + box.w, box.y + box.h);
  ctx.lineTo(box.x, box.y + box.h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Frame and sill.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.beginPath();
  ctx.moveTo(box.x + box.w / 2, box.y);
  ctx.lineTo(box.x + box.w / 2, box.y + box.h);
  ctx.moveTo(box.x, box.y + box.h / 2);
  ctx.lineTo(box.x + box.w, box.y + box.h / 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(box.x - 8, box.y + box.h, box.w + 16, 12);
}

function drawShelf(ctx, world) {
  const box = HOTSPOTS.shelf;
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(box.x, box.y + box.h - 12, box.w, 12);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(box.x, box.y + box.h - 12, box.w, 3);
  // Jars of gears and springs.
  const jars = [
    { x: 590, color: '#8fae9a' },
    { x: 640, color: '#b08a4e' },
    { x: 690, color: '#7d8fb5' },
    { x: 920, color: '#a87d9b' },
  ];
  for (const jar of jars) {
    ctx.fillStyle = jar.color;
    roundRect(ctx, jar.x, box.y + 58, 34, 40, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(jar.x + 5, box.y + 63, 6, 30);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(jar.x + 4, box.y + 52, 26, 8);
  }
  // The oil can, until Wren takes it.
  if (!world.flags.tookOil) {
    const can = HOTSPOTS.oilcan;
    ctx.fillStyle = '#7fae8e';
    roundRect(ctx, can.x, can.y + 14, 52, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#5d8a6d';
    ctx.beginPath();
    ctx.moveTo(can.x + 52, can.y + 22);
    ctx.lineTo(can.x + 72, can.y + 8);
    ctx.lineTo(can.x + 76, can.y + 16);
    ctx.lineTo(can.x + 56, can.y + 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d8a6d';
    ctx.fillRect(can.x + 8, can.y + 2, 22, 12);
  }
}

function drawClock(ctx, world, time) {
  const box = HOTSPOTS.clock;
  const cx = box.x + box.w / 2;
  // Wooden case.
  const caseGrad = ctx.createLinearGradient(box.x, 0, box.x + box.w, 0);
  caseGrad.addColorStop(0, '#4a2c17');
  caseGrad.addColorStop(0.5, '#6b4423');
  caseGrad.addColorStop(1, '#3a2415');
  ctx.fillStyle = caseGrad;
  roundRect(ctx, box.x + 20, box.y, box.w - 40, 380, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(box.x + 8, box.y - 6, box.w - 16, 14);
  // Face.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(cx, 150, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let hour = 1; hour <= 12; hour += 1) {
    const angle = (hour / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(hour), cx + Math.cos(angle) * 60, 150 + Math.sin(angle) * 60);
  }
  // Hands: stopped at 11:58 until wound, then 12:00 and ticking.
  const wound = world.flags.wound;
  const minuteAngle = wound ? (time * 0.0002) % (Math.PI * 2) - Math.PI / 2 : (58 / 60) * Math.PI * 2 - Math.PI / 2;
  const hourAngle = wound ? -Math.PI / 2 + (time * 0.00002) % (Math.PI * 2) : (11.97 / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, 150);
  ctx.lineTo(cx + Math.cos(hourAngle) * 38, 150 + Math.sin(hourAngle) * 38);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, 150);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 62, 150 + Math.sin(minuteAngle) * 62);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, 150, 5, 0, Math.PI * 2);
  ctx.fill();
  // Keyhole and pendulum window.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(cx, 250, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, 250, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,14,8,0.85)';
  roundRect(ctx, cx - 45, 280, 90, 80, 8);
  ctx.fill();
  const swing = wound ? Math.sin(time * 0.004) * 0.35 : 0;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 280);
  ctx.lineTo(cx + Math.sin(swing) * 34, 280 + Math.cos(swing) * 52);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx + Math.sin(swing) * 34, 280 + Math.cos(swing) * 52, 13, 0, Math.PI * 2);
  ctx.fill();
  if (world.flags.wound) {
    const glow = ctx.createRadialGradient(cx, 150, 10, cx, 150, 220);
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.28)');
    glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(box.x - 40, box.y - 40, box.w + 80, 460);
  }
}

function drawPantry(ctx) {
  const box = HOTSPOTS.pantry;
  ctx.fillStyle = PALETTE.woodMid;
  roundRect(ctx, box.x, box.y, box.w, box.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(box.x + 12, box.y + 90);
  ctx.lineTo(box.x + box.w - 12, box.y + 90);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(box.x + box.w - 28, box.y + 95, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('pantry', box.x + box.w / 2, box.y + 30);
}

function drawRugAndCat(ctx, world, time) {
  ctx.fillStyle = PALETTE.rugRed;
  ctx.beginPath();
  ctx.ellipse(RUG.x, RUG.y, RUG.rx, RUG.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(RUG.x, RUG.y, RUG.rx - 16, RUG.ry - 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Miso, curled on the rug: a sleeping loaf with ears and a tail.
  const breathe = 1 + 0.02 * Math.sin(time * 0.002);
  ctx.save();
  ctx.translate(640, 528);
  ctx.scale(breathe, breathe);
  ctx.fillStyle = '#3a3a44';
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-52, -14, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-70, -30);
  ctx.lineTo(-64, -48);
  ctx.lineTo(-54, -32);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-44, -34);
  ctx.lineTo(-38, -50);
  ctx.lineTo(-30, -32);
  ctx.closePath();
  ctx.fill();
  // Stripes.
  ctx.strokeStyle = '#23232c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-20, -24);
  ctx.quadraticCurveTo(-10, -14, 0, -22);
  ctx.moveTo(10, -26);
  ctx.quadraticCurveTo(20, -16, 30, -24);
  ctx.stroke();
  // Tail curling around the key.
  ctx.strokeStyle = '#3a3a44';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(66, 6);
  ctx.quadraticCurveTo(96, 2, 92, -18);
  ctx.stroke();
  ctx.restore();
  // The brass key glints beside her until she gives it up.
  if (!world.flags.hasKey) {
    const glint = 0.5 + 0.5 * Math.sin(time * 0.003);
    ctx.fillStyle = `rgba(217, 164, 65, ${0.55 + 0.45 * glint})`;
    ctx.beginPath();
    ctx.arc(742, 512, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(742, 510, 16, 4);
  }
}

function drawWren(ctx, time) {
  const x = WREN.x;
  const y = WREN.y;
  const sway = Math.sin(time * 0.0012) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  // Lantern glow.
  const glow = ctx.createRadialGradient(28, -58, 4, 28, -58, 90);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.5)');
  glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(28, -58, 90, 0, Math.PI * 2);
  ctx.fill();
  // Dress and apron.
  ctx.fillStyle = '#5a6e8e';
  ctx.beginPath();
  ctx.moveTo(-26, 120);
  ctx.lineTo(-16, 10);
  ctx.lineTo(16, 10);
  ctx.lineTo(26, 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(-14, 118);
  ctx.lineTo(-8, 22);
  ctx.lineTo(8, 22);
  ctx.lineTo(14, 118);
  ctx.closePath();
  ctx.fill();
  // Head, cap and hair.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -12, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e4a2f';
  ctx.beginPath();
  ctx.arc(0, -16, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a6e8e';
  ctx.beginPath();
  ctx.arc(0, -22, 15, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  // Arm holding the lantern.
  ctx.strokeStyle = '#5a6e8e';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, 30);
  ctx.lineTo(26, -46);
  ctx.stroke();
  // The lantern itself.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(18, -72, 20, 26);
  ctx.fillStyle = '#ffd682';
  ctx.fillRect(21, -68, 14, 18);
  ctx.restore();
}

function drawDust(ctx, time) {
  for (const mote of dust) {
    const y = mote.y + Math.sin(time * 0.0004 + mote.drift) * 8;
    ctx.fillStyle = 'rgba(244, 230, 200, 0.28)';
    ctx.beginPath();
    ctx.arc(mote.x, y, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHotspotGlow(ctx, world, time) {
  const hovered = world.hover;
  if (!hovered) return;
  const box = HOTSPOTS[hovered];
  if (!box) return;
  const pulse = 0.45 + 0.3 * Math.sin(time * 0.005);
  ctx.save();
  ctx.strokeStyle = `rgba(217, 164, 65, ${pulse.toFixed(2)})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  roundRect(ctx, box.x - 6, box.y - 6, box.w + 12, box.h + 12, 12);
  ctx.stroke();
  ctx.restore();
}

function drawCursorLabel(ctx, world) {
  const { x, y } = world.mouse;
  if (x < 0 || world.screen !== SCREEN_PLAY) return;
  let label = null;
  if (world.hover) {
    const spot = HOTSPOTS[world.hover];
    const item = ITEMS[world.hover];
    if (spot) {
      label = world.selected
        ? `Use ${ITEMS[world.selected].name} on ${spot.label}`
        : spot.label;
    } else if (item) {
      label = world.selected === world.hover ? `${item.name} — selected` : item.name;
    }
  } else if (world.selected) {
    label = `${ITEMS[world.selected].name} — click a hotspot`;
  }
  if (!label) return;
  ctx.font = 'bold 15px Georgia, serif';
  const width = ctx.measureText(label).width + 18;
  const lx = Math.min(Math.max(8, x + 16), CANVAS_WIDTH - width - 8);
  const ly = Math.max(8, y - 34);
  ctx.fillStyle = 'rgba(24, 16, 10, 0.9)';
  roundRect(ctx, lx, ly, width, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#f4e6c8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + 9, ly + 14);
}

function drawObjective(ctx, world) {
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(244, 230, 200, 0.92)';
  ctx.fillText('Wind the great clock before midnight.', 24, 26);
  const steps = [
    { label: 'Oil', done: world.flags.oiled },
    { label: 'Key', done: world.flags.hasKey },
    { label: 'Wind', done: world.flags.wound },
  ];
  let x = 24;
  ctx.font = '13px Georgia, serif';
  for (const step of steps) {
    ctx.fillStyle = step.done ? '#8fd6a0' : 'rgba(244,230,200,0.55)';
    ctx.beginPath();
    ctx.arc(x + 7, 48, 6, 0, Math.PI * 2);
    ctx.fill();
    if (step.done) {
      ctx.strokeStyle = '#1d3a24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 4, 48);
      ctx.lineTo(x + 6, 51);
      ctx.lineTo(x + 11, 44);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(244,230,200,0.85)';
    ctx.fillText(step.label, x + 16, 48);
    x += 62;
  }
}

function drawDialogue(ctx, world) {
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_WIDTH, DIALOGUE_HEIGHT);
  ctx.fillStyle = PALETTE.dialogueLine;
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_WIDTH, 3);
  const speaker = SPEAKERS[world.dialogue.speaker] ?? world.dialogue.speaker;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // Row one: speaker name, then the first wrapped line of dialogue.
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = PALETTE.brass;
  const speakerLabel = `${speaker}: `;
  ctx.fillText(speakerLabel, 28, DIALOGUE_Y + 27);
  const speakerWidth = ctx.measureText(speakerLabel).width;
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f4e6c8';
  const lines = wrapText(ctx, world.dialogue.text, CANVAS_WIDTH - 56 - speakerWidth);
  ctx.fillText(lines[0] ?? '', 28 + speakerWidth, DIALOGUE_Y + 27);
  // Row two: the wrapped second line, if the text ran long.
  if (lines.length > 1) ctx.fillText(lines[1], 28, DIALOGUE_Y + 52);
}

/** A small painted icon for an inventory item (emoji fonts are unreliable headless). */
function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'oil') {
    ctx.fillStyle = '#7fae8e';
    roundRect(ctx, -11, -7, 22, 15, 4);
    ctx.fill();
    ctx.fillStyle = '#5d8a6d';
    ctx.beginPath();
    ctx.moveTo(11, -3);
    ctx.lineTo(19, -9);
    ctx.lineTo(21, -5);
    ctx.lineTo(13, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-6, -12, 10, 5);
  } else if (id === 'fish') {
    ctx.fillStyle = '#c98f5f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-19, -6);
    ctx.lineTo(-19, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(7, -2, 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.fillStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-8, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillRect(-2, -1.5, 18, 3);
    ctx.fillRect(11, -1.5, 3, 7);
    ctx.fillRect(16, -1.5, 3, 5);
  }
  ctx.restore();
}

function drawInventory(ctx, world) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.92)';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = PALETTE.dialogueLine;
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, 2);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(244,230,200,0.8)';
  ctx.fillText('INVENTORY', 28, INVENTORY_Y + INVENTORY_HEIGHT / 2);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = 'rgba(244,230,200,0.5)';
  ctx.fillText('click an item, then a hotspot  ·  1/2/3 select  ·  H hint', 1180 - ctx.measureText('click an item, then a hotspot  ·  1/2/3 select  ·  H hint').width, INVENTORY_Y + INVENTORY_HEIGHT / 2);
  const count = world.inventory.length;
  const startX = 640 - (count * 56) / 2;
  world.inventory.forEach((id, index) => {
    const item = ITEMS[id];
    const x = startX + index * 56;
    const selected = world.selected === id;
    ctx.fillStyle = selected ? 'rgba(217, 164, 65, 0.35)' : 'rgba(244, 230, 200, 0.08)';
    roundRect(ctx, x, INVENTORY_Y + 6, 48, 36, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brass : 'rgba(244,230,200,0.35)';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    drawItemIcon(ctx, id, x + 24, INVENTORY_Y + 17);
    ctx.font = '10px Georgia, serif';
    ctx.fillStyle = '#f4e6c8';
    ctx.fillText(item.name, x + 24, INVENTORY_Y + 40);
  });
  if (count === 0) {
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillStyle = 'rgba(244,230,200,0.45)';
    ctx.textAlign = 'center';
    ctx.fillText('empty — click the oil can on the shelf to begin', 640, INVENTORY_Y + 24);
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(18, 12, 24, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('The Clockmaker’s Cottage', 640, 240);
  ctx.fillStyle = '#f4e6c8';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Wren must wind the great clock before midnight.', 640, 292);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = 'rgba(244,230,200,0.85)';
  ctx.fillText('A point-and-click adventure: click what catches your eye,', 640, 360);
  ctx.fillText('pick things up, and use them where the story asks.', 640, 388);
  const pulse = 0.6 + 0.4 * Math.sin(Date.now() * 0.004);
  ctx.fillStyle = `rgba(255, 214, 130, ${pulse.toFixed(2)})`;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('— Click to begin —', 640, 470);
  ctx.fillStyle = 'rgba(244,230,200,0.6)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse to explore · 1/2/3 select items · H hint · M mute · R restart after winning', 640, 530);
  if (world.best > 0) {
    ctx.fillStyle = PALETTE.brass;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(`Best score: ${world.best}`, 640, 566);
  }
}

function drawWin(ctx, world) {
  const glow = ctx.createRadialGradient(640, 360, 60, 640, 360, 700);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.30)');
  glow.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = 'rgba(18, 12, 8, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd682';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('The cottage glows again!', 640, 250);
  ctx.fillStyle = '#f4e6c8';
  ctx.font = 'italic 23px Georgia, serif';
  ctx.fillText('Wound before midnight, with time to spare.', 640, 300);
  const score = scoreOf(world);
  ctx.font = '21px Georgia, serif';
  ctx.fillText(`Clicks: ${world.clicks}   ·   Time: ${Math.floor(world.elapsedSeconds)}s   ·   Score: ${score}`, 640, 360);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`Best score: ${world.best}`, 640, 398);
  ctx.fillStyle = 'rgba(244,230,200,0.85)';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Press R to play again', 640, 460);
}

/** Paint one frame. `time` is milliseconds; in shot mode it is frozen at 0. */
export function render(ctx, world, time) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawWall(ctx);
  drawWindow(ctx, time);
  drawShelf(ctx, world);
  drawClock(ctx, world, time);
  drawPantry(ctx);
  drawRugAndCat(ctx, world, time);
  drawWren(ctx, time);
  drawDust(ctx, time);
  if (world.screen === SCREEN_PLAY) {
    drawHotspotGlow(ctx, world, time);
    drawObjective(ctx, world);
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
    drawCursorLabel(ctx, world);
  } else if (world.screen === SCREEN_TITLE) {
    drawTitle(ctx, world);
  } else if (world.screen === SCREEN_WIN) {
    drawObjective(ctx, world);
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
    drawWin(ctx, world);
  }
}
