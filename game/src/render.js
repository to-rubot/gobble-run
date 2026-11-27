// Every drawing in Gobble Run: the harvest farm, the turkey, the farmer, the
// hazards and the HUD. Plain canvas shapes, no images — so the game is only
// code, loads nothing, and its screenshots are its own real renders.
//
// Layout: a side-on track. The turkey holds the left third of the screen and
// the farm scrolls past; lanes are three horizontal bands lower = closer lane.

import { CONFIG } from './config.js';
import { isAirborne, isDucking } from './world.js';

const P = CONFIG.palette;

export const VIEW = { width: 1280, height: 720, groundY: 588, laneY: [472, 530, 588] };

function laneScreenY(lane) {
  return VIEW.laneY[lane];
}

function itemScreenX(item) {
  // Items are stored as metres ahead of the turkey; 9 px a metre on screen.
  return 330 + item.x * 9;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawSky(ctx, world) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, P.skyTop);
  gradient.addColorStop(0.45, P.skyMid);
  gradient.addColorStop(0.72, P.skyLow);
  gradient.addColorStop(0.73, P.hillNear);
  gradient.addColorStop(1, P.fieldDark);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // A low harvest sun, and drifting clouds that scroll slowly.
  ctx.fillStyle = P.sun;
  ctx.beginPath(); ctx.arc(1080, 150, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 340 - world.distance * 6) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + (i % 3) * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 38, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHillsAndBarn(ctx, world) {
  ctx.fillStyle = P.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 430);
  for (let x = 0; x <= VIEW.width; x += 80) {
    ctx.lineTo(x, 400 + Math.sin((x + world.distance * 10) * 0.01) * 22);
  }
  ctx.lineTo(VIEW.width, 526); ctx.lineTo(0, 526); ctx.closePath(); ctx.fill();

  // The farmhouse and barn slide past slowly (parallax), looping every 260 m.
  const loop = 260 * 9;
  const barnX = VIEW.width - ((world.distance * 9) % loop);
  drawBarn(ctx, barnX, 300);
  drawBarn(ctx, barnX - loop, 300);
  drawTree(ctx, barnX + 420, 452);
  drawTree(ctx, barnX - 500, 452);
}

function drawBarn(ctx, x, baseY) {
  ctx.fillStyle = P.barnRed;
  ctx.fillRect(x, baseY, 170, 120);
  ctx.fillStyle = P.barnRoof;
  ctx.beginPath();
  ctx.moveTo(x - 14, baseY); ctx.lineTo(x + 85, baseY - 62); ctx.lineTo(x + 184, baseY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.cream;
  ctx.fillRect(x + 58, baseY + 44, 54, 76);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4;
  ctx.strokeRect(x + 58, baseY + 44, 54, 76);
  ctx.beginPath(); ctx.moveTo(x + 58, baseY + 44); ctx.lineTo(x + 112, baseY + 120); ctx.moveTo(x + 112, baseY + 44); ctx.lineTo(x + 58, baseY + 120); ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(x + 72, baseY - 34, 26, 26); // hayloft window, lit
}

function drawTree(ctx, x, baseY) {
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x - 7, baseY - 64, 14, 64);
  ctx.fillStyle = '#c85a1e';
  ctx.beginPath(); ctx.arc(x, baseY - 92, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8873a';
  ctx.beginPath(); ctx.arc(x - 26, baseY - 66, 28, 0, Math.PI * 2); ctx.arc(x + 28, baseY - 70, 30, 0, Math.PI * 2); ctx.fill();
}

function drawTrack(ctx, world) {
  // The dirt track: three lanes, scrolling dashes, corn stubble at the edges.
  ctx.fillStyle = P.field;
  ctx.fillRect(0, 438, VIEW.width, VIEW.height - 438);
  ctx.fillStyle = P.road;
  ctx.fillRect(0, 448, VIEW.width, 196);
  ctx.fillStyle = P.roadEdge;
  ctx.fillRect(0, 448, VIEW.width, 6);
  ctx.fillRect(0, 638, VIEW.width, 6);
  ctx.strokeStyle = 'rgba(255,243,214,0.55)';
  ctx.lineWidth = 4;
  ctx.setLineDash([46, 38]);
  ctx.lineDashOffset = world.distance * 9;
  for (const y of [498, 556]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
  }
  ctx.setLineDash([]);
  // Corn stalks whipping past in the foreground.
  ctx.strokeStyle = P.cornHusk; ctx.lineWidth = 5;
  for (let i = 0; i < 9; i += 1) {
    const x = ((i * 173 - world.distance * 22) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath(); ctx.moveTo(x, 720); ctx.quadraticCurveTo(x + 8, 668, x - 4, 636); ctx.stroke();
    ctx.fillStyle = P.corn;
    ctx.beginPath(); ctx.ellipse(x - 2, 648, 7, 13, 0.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawGate(ctx, world) {
  const remaining = CONFIG.goalDistance - world.distance;
  if (remaining > 95) return;
  const x = 330 + remaining * 9;
  ctx.fillStyle = P.gate;
  ctx.fillRect(x, 300, 16, 344);
  ctx.fillRect(x + 210, 300, 16, 344);
  ctx.fillRect(x - 8, 284, 242, 22);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 25px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM GATE', x + 113, 272);
  ctx.font = '30px system-ui, sans-serif';
  ctx.fillText('🌽', x + 40, 340); ctx.fillText('🌽', x + 186, 340);
}

export function drawTurkey(ctx, world, x, y) {
  const turkey = world.turkey;
  const ducking = isDucking(world);
  const airborne = isAirborne(world);
  const blink = turkey.invincibleTimer > 0 && Math.floor(world.time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(x, y - turkey.y * 26);
  if (blink) ctx.globalAlpha = 0.35;
  const squash = ducking ? 0.62 : 1;
  ctx.scale(1, squash);

  // Tail fan: three big feathers, red-orange-gold.
  const fan = [P.featherRed, P.featherOrange, P.featherGold, P.featherOrange, P.featherRed];
  fan.forEach((colour, i) => {
    const angle = -1.25 + i * 0.32;
    ctx.save();
    ctx.translate(-34, -44);
    ctx.rotate(angle);
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.ellipse(0, -30, 13, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });

  // Legs: running cycle unless airborne (tucked) or ducking (folded).
  ctx.strokeStyle = '#e8a13a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const phase = turkey.runPhase;
  for (const side of [0, 1]) {
    const lift = airborne ? -8 : Math.sin(phase + side * Math.PI) * (ducking ? 2 : 10);
    ctx.beginPath();
    ctx.moveTo(-6 + side * 16, -6);
    ctx.lineTo(-10 + side * 20 + Math.cos(phase + side * Math.PI) * 8, 12 + Math.min(0, lift));
    ctx.stroke();
  }

  // Body and wing.
  ctx.fillStyle = P.turkeyBody;
  ctx.beginPath(); ctx.ellipse(0, -38, 44, 32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.turkeyWing;
  ctx.beginPath(); ctx.ellipse(-4, -36, 26, 18, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.turkeyDark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-4, -36, 26, 18, -0.3, 0, Math.PI * 2); ctx.stroke();

  // Neck, head, beak, wattle and a very determined eye.
  ctx.strokeStyle = '#7a9cc4'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(30, -52); ctx.quadraticCurveTo(46, -66, 48, -78); ctx.stroke();
  ctx.fillStyle = '#8fb2d9';
  ctx.beginPath(); ctx.arc(50, -82, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2b33d';
  ctx.beginPath(); ctx.moveTo(64, -86); ctx.lineTo(84, -80); ctx.lineTo(64, -74); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d63b2a';
  ctx.beginPath(); ctx.ellipse(58, -68, 6, 11, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(55, -86, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.ink;
  ctx.beginPath(); ctx.arc(57, -86, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, world) {
  // The farmer enters from the left; the closer his gap, the bigger he looms.
  const closeness = 1 - (world.farmerGap - CONFIG.farmerMinGap) / (CONFIG.farmerMaxGap - CONFIG.farmerMinGap);
  const scale = 0.55 + closeness * 0.85;
  const x = 26 + closeness * 150;
  const y = laneScreenY(world.turkey.lane) + Math.sin(world.farmerBob) * 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Legs pumping.
  ctx.strokeStyle = '#374151'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const side of [0, 1]) {
    const lift = Math.sin(world.farmerBob + side * Math.PI) * 13;
    ctx.beginPath(); ctx.moveTo(side * 14 - 7, -34); ctx.lineTo(side * 20 - 10, -4 + Math.min(0, lift)); ctx.stroke();
  }
  // Coat, head, straw hat — and the carving fork raised high.
  ctx.fillStyle = P.farmerCoat;
  roundRect(ctx, -24, -96, 48, 66, 10); ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(0, -112, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.farmerHat;
  ctx.fillRect(-28, -126, 56, 9);
  ctx.fillRect(-15, -140, 30, 15);
  ctx.strokeStyle = P.knifeBlade; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(28, -84); ctx.lineTo(52, -122); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(52, -122); ctx.lineTo(52, -138); ctx.moveTo(52, -122); ctx.lineTo(44, -136); ctx.moveTo(52, -122); ctx.lineTo(60, -136); ctx.stroke();
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('COME BACK, DINNER!', 6, -152);
  ctx.restore();
}

function drawOven(ctx, x, y) {
  ctx.fillStyle = P.ovenBody;
  roundRect(ctx, x - 40, y - 108, 80, 108, 8); ctx.fill();
  ctx.fillStyle = P.ovenDoor;
  roundRect(ctx, x - 30, y - 78, 60, 56, 6); ctx.fill();
  ctx.fillStyle = P.ovenGlow;
  roundRect(ctx, x - 24, y - 70, 48, 40, 4); ctx.fill();
  ctx.fillStyle = '#ffb066';
  ctx.beginPath(); ctx.moveTo(x - 10, y - 34); ctx.quadraticCurveTo(x, y - 58, x + 10, y - 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#111';
  for (const dx of [-22, 0, 22]) { ctx.beginPath(); ctx.arc(x + dx, y - 92, 6, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = P.cream; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('OVEN', x, y + 22);
}

function drawKnife(ctx, x, y, world) {
  // A carving knife cartwheeling at head height — duck!
  ctx.save();
  ctx.translate(x, y - 86);
  ctx.rotate(world.time * 5);
  ctx.fillStyle = P.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(0, -7); ctx.lineTo(52, -3); ctx.quadraticCurveTo(58, 0, 52, 4); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.knifeHandle;
  roundRect(ctx, -30, -6, 30, 12, 5); ctx.fill();
  ctx.restore();
  ctx.fillStyle = P.cream; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('DUCK!', x, y + 22);
}

function drawFence(ctx, x, y) {
  ctx.fillStyle = P.wood;
  for (const dx of [-34, 0, 34]) ctx.fillRect(x + dx - 5, y - 52, 10, 52);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(x - 46, y - 46, 92, 10);
  ctx.fillRect(x - 46, y - 24, 92, 10);
  ctx.fillStyle = P.cream; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('JUMP!', x, y + 22);
}

function drawHay(ctx, x, y, world) {
  ctx.save();
  ctx.translate(x, y - 30);
  ctx.rotate(world.time * 3 + x * 0.01);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(0, 0, 31, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b9822e'; ctx.lineWidth = 4;
  for (const r of [22, 13]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}

function drawCorn(ctx, x, y, world) {
  const bob = Math.sin(world.time * 4 + x * 0.05) * 5;
  ctx.save();
  ctx.translate(x, y - 44 + bob);
  ctx.fillStyle = P.cornHusk;
  ctx.beginPath(); ctx.ellipse(-9, 12, 6, 16, -0.5, 0, Math.PI * 2); ctx.ellipse(9, 12, 6, 16, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.corn;
  ctx.beginPath(); ctx.ellipse(0, 0, 11, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d99a16'; ctx.lineWidth = 2;
  for (let row = -14; row <= 14; row += 7) { ctx.beginPath(); ctx.moveTo(-10, row); ctx.lineTo(10, row); ctx.stroke(); }
  ctx.restore();
}

function drawItem(ctx, world, item) {
  if (item.hit && item.kind === 'corn') return;
  const x = itemScreenX(item);
  if (x < -80 || x > VIEW.width + 80) return;
  const y = laneScreenY(item.lane);
  if (item.kind === 'oven') drawOven(ctx, x, y);
  else if (item.kind === 'knife') drawKnife(ctx, x, y, world);
  else if (item.kind === 'fence') drawFence(ctx, x, y);
  else if (item.kind === 'hay') drawHay(ctx, x, y, world);
  else drawCorn(ctx, x, y, world);
}

function drawPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24,14,6,0.78)';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,214,0.35)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
}

export function drawHUD(ctx, world) {
  drawPanel(ctx, 18, 16, 520, 64);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 27px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 36, 57);
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(`🌽 × ${world.corn}`, 268, 57);

  // Hearts.
  for (let i = 0; i < CONFIG.lives; i += 1) {
    ctx.font = '30px system-ui, sans-serif';
    ctx.globalAlpha = i < world.lives ? 1 : 0.22;
    ctx.fillText('❤️', 420 + i * 38, 58);
  }
  ctx.globalAlpha = 1;

  // Distance to the gate, as a progress bar with a turkey on it.
  drawPanel(ctx, 742, 16, 520, 64);
  ctx.fillStyle = P.cream; ctx.font = 'bold 20px system-ui, sans-serif';
  const remaining = Math.max(0, Math.ceil(CONFIG.goalDistance - world.distance));
  ctx.fillText(`FREEDOM GATE: ${remaining} m`, 760, 44);
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  roundRect(ctx, 760, 54, 484, 14, 7); ctx.fill();
  ctx.fillStyle = P.corn;
  roundRect(ctx, 760, 54, 484 * Math.min(1, world.distance / CONFIG.goalDistance), 14, 7); ctx.fill();
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('🦃', 752 + 484 * Math.min(1, world.distance / CONFIG.goalDistance), 70);

  // Farmer gap + stamina, bottom left.
  drawPanel(ctx, 18, 636, 520, 68);
  ctx.fillStyle = P.cream; ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(`FARMER: ${Math.max(0, Math.round(world.farmerGap))} m behind`, 36, 662);
  ctx.fillStyle = world.farmerGap < 10 ? '#ff5a3c' : '#8fd14f';
  roundRect(ctx, 36, 672, 220 * Math.min(1, world.farmerGap / CONFIG.farmerMaxGap), 12, 6); ctx.fill();
  ctx.fillStyle = P.cream;
  ctx.fillText('SPRINT', 292, 662);
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  roundRect(ctx, 292, 672, 220, 12, 6); ctx.fill();
  ctx.fillStyle = '#57b6ff';
  roundRect(ctx, 292, 672, 220 * (world.stamina / CONFIG.staminaMax), 12, 6); ctx.fill();

  if (world.messageTimer > 0) {
    ctx.fillStyle = '#ffdf6b';
    ctx.font = 'bold 44px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(world.message, VIEW.width / 2, 170);
    ctx.textAlign = 'left';
  }
}

export function drawWorld(ctx, world, showHUD = true) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake * 22, (Math.random() - 0.5) * world.shake * 14);
  }
  drawSky(ctx, world);
  drawHillsAndBarn(ctx, world);
  drawTrack(ctx, world);
  drawGate(ctx, world);
  // Far lanes first, so nearer things overlap them.
  const sorted = [...world.items].sort((a, b) => a.lane - b.lane);
  for (const item of sorted) drawItem(ctx, world, item);
  drawFarmer(ctx, world);
  drawTurkey(ctx, world, 330, laneScreenY(world.turkey.lane) + (world.turkey.laneFloat - world.turkey.lane) * 58);
  ctx.restore();

  if (world.flashTimer > 0) {
    ctx.fillStyle = `rgba(230,40,20,${world.flashTimer * 0.55})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (showHUD) drawHUD(ctx, world);
}

export function drawTitle(ctx, world) {
  drawWorld(ctx, { ...world, items: [], farmerGap: 30 }, false);
  ctx.fillStyle = 'rgba(20,10,4,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffdf6b';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillText('GOBBLE RUN', 640, 190);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('THE GREAT CORNFIELD BREAKOUT', 640, 238);
  ctx.font = '23px system-ui, sans-serif';
  ctx.fillText('Thanksgiving is coming — and you are NOT the main course.', 640, 292);
  ctx.fillText('Outrun the farmer, dodge the oven and the carving knife,', 640, 326);
  ctx.fillText('grab corn, and reach the Freedom Gate 900 m away!', 640, 360);
  drawPanel(ctx, 340, 500, 600, 118);
  ctx.fillStyle = P.cream; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('← →  change lane      ↑  jump      ↓  duck', 640, 542);
  ctx.fillText('SHIFT  sprint      P  pause      M  mute', 640, 578);
  ctx.fillStyle = '#ffdf6b'; ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('PRESS ANY KEY OR CLICK TO RUN!', 640, 676);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, world) {
  drawWorld(ctx, world);
  ctx.fillStyle = world.state === 'escaped' ? 'rgba(24,60,16,0.62)' : 'rgba(70,10,4,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px system-ui, sans-serif';
  if (world.state === 'escaped') {
    ctx.fillStyle = '#b6ff7a';
    ctx.fillText('YOU ESCAPED! 🦃💨', 640, 240);
    drawTurkey(ctx, world, 640, 470);
  } else {
    ctx.fillStyle = '#ff8a70';
    ctx.fillText('CAUGHT! 🍗', 640, 240);
    ctx.fillStyle = P.cream; ctx.font = '60px system-ui, sans-serif';
    ctx.fillText('🍽️', 640, 380);
    ctx.font = 'bold 84px system-ui, sans-serif';
  }
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.fillText(world.endReason, 640, 310);
  ctx.font = 'bold 31px system-ui, sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}   ·   🌽 ${world.corn} corn   ·   ${world.dodged} dodged   ·   ${Math.floor(world.distance)} m`, 640, 540);
  const best = Number(localStorage.getItem('gobble-run-best') || 0);
  ctx.font = '23px system-ui, sans-serif';
  ctx.fillText(`BEST ${Math.max(best, Math.floor(world.score))}`, 640, 582);
  ctx.fillStyle = '#ffdf6b'; ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, 624);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx, world) {
  drawWorld(ctx, world);
  ctx.fillStyle = 'rgba(15,8,3,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 64px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 350);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('The turkey catches its breath. Press P to keep running.', 640, 400);
  ctx.textAlign = 'left';
}
