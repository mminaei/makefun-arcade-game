// All drawing: arena, core, danger ring, sprites, HUD and overlays.
import { ARENA, CORE_RADIUS, DANGER_RADIUS, COLORS, ENEMY_KINDS } from './config.js';
import { seaBackdropImage, titleArtImage } from './art.js';

function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function text(ctx, value, x, y, size, color, align = 'left', bold = true) {
  ctx.font = (bold ? '700 ' : '400 ') + size + 'px Arial, sans-serif';
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(value, x, y);
}

export function drawScene(ctx, state) {
  ctx.fillStyle = COLORS.bg; ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  // Painted backdrops over the flat fill: the title art behind the title
  // and game-over screens, the sea backdrop behind the arena. Until an
  // image has loaded (or if it fails) the flat fill alone shows.
  const onOverlayScreen = state.mode === 'title' || state.mode === 'gameover';
  const titleArt = onOverlayScreen ? titleArtImage() : null;
  if (titleArt) {
    ctx.drawImage(titleArt, 0, 0, ARENA.width, ARENA.height);
  } else {
    const sea = seaBackdropImage();
    if (sea) {
      // Dimmed so entities, pearls and the danger ring stay readable.
      ctx.save(); ctx.globalAlpha = 0.55;
      ctx.drawImage(sea, 0, 0, ARENA.width, ARENA.height);
      ctx.restore();
    }
  }
  // Tide rings around the core give the arena its signature look.
  for (let i = 5; i >= 1; i--) {
    ctx.beginPath(); ctx.arc(ARENA.coreX, ARENA.coreY, CORE_RADIUS + i * 34 + Math.sin(state.elapsed / 600) * 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(34,211,238,' + (0.05 + i * 0.02) + ')'; ctx.lineWidth = 10; ctx.stroke();
  }
  // Danger ring: pearls inside it pay triple, and the ring says so.
  ctx.beginPath(); ctx.arc(ARENA.coreX, ARENA.coreY, DANGER_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = COLORS.danger; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, 'DANGER ZONE  x3 PEARLS', ARENA.coreX, ARENA.coreY - DANGER_RADIUS - 16, 17, COLORS.danger, 'center');
  // Core with HP pips baked into its glow.
  circle(ctx, ARENA.coreX, ARENA.coreY, CORE_RADIUS + 10, 'rgba(34,211,238,0.22)');
  circle(ctx, ARENA.coreX, ARENA.coreY, CORE_RADIUS, COLORS.core);
  circle(ctx, ARENA.coreX, ARENA.coreY, CORE_RADIUS - 14, '#0e7490');
  text(ctx, 'CORE', ARENA.coreX, ARENA.coreY, 18, '#ecfeff', 'center');
  // Pearls
  for (const pearl of state.pearls) { circle(ctx, pearl.x, pearl.y, 10, COLORS.pearl); circle(ctx, pearl.x - 3, pearl.y - 3, 3, '#fff7ed'); }
  // Enemies: bold shapes, weavers diamond, bulwarks hexagon-ish circles with HP arc.
  for (const enemy of state.enemies) {
    ctx.save(); ctx.translate(enemy.x, enemy.y); ctx.rotate(state.elapsed / 500 + enemy.phase);
    ctx.fillStyle = ENEMY_KINDS[enemy.kind].color;
    if (enemy.kind === 'weaver') { ctx.beginPath(); ctx.moveTo(0, -enemy.radius); ctx.lineTo(enemy.radius, 0); ctx.lineTo(0, enemy.radius); ctx.lineTo(-enemy.radius, 0); ctx.closePath(); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    circle(ctx, enemy.x, enemy.y, 5, '#1e1b4b');
    if (enemy.maxHp > 1) text(ctx, String(enemy.hp), enemy.x, enemy.y - enemy.radius - 12, 15, '#fecdd3', 'center');
  }
  // Bullets and particles
  for (const b of state.bullets) circle(ctx, b.x, b.y, 5, COLORS.bullet);
  for (const p of state.particles) { ctx.globalAlpha = Math.max(0, p.life); circle(ctx, p.x, p.y, 4, p.color); ctx.globalAlpha = 1; }
  // Player skimmer: bright triangle aimed at the mouse.
  const pl = state.player;
  const blink = state.elapsed < pl.invulnUntil && Math.floor(state.elapsed / 90) % 2 === 0;
  if (!blink) {
    ctx.save(); ctx.translate(pl.x, pl.y); ctx.rotate(pl.angle);
    ctx.fillStyle = COLORS.player; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-14, 13); ctx.lineTo(-8, 0); ctx.lineTo(-14, -13); ctx.closePath(); ctx.fill();
    ctx.restore(); circle(ctx, pl.x, pl.y, 5, '#164e63');
  }
  drawHud(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'gameover') drawGameOver(ctx, state);
  if (state.flashText) text(ctx, state.flashText, ARENA.coreX, 96, 30, '#fef08a', 'center');
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(2,6,23,0.72)'; ctx.fillRect(0, 0, ARENA.width, 58);
  text(ctx, 'SCORE  ' + state.score, ARENA.coreX, 29, 30, COLORS.text, 'center');
  text(ctx, 'WAVE ' + state.wave, 24, 29, 24, COLORS.muted, 'left');
  text(ctx, 'BEST ' + state.best, 250, 29, 20, COLORS.muted, 'left');
  // Lives counted in the top-right corner, core HP beside them.
  text(ctx, 'LIVES ' + '♥'.repeat(Math.max(0, state.lives)), ARENA.width - 24, 22, 24, '#fda4af', 'right');
  text(ctx, 'CORE ' + '●'.repeat(Math.max(0, state.coreHp)) + '○'.repeat(Math.max(0, 5 - state.coreHp)), ARENA.width - 24, 46, 16, COLORS.core, 'right');
  if (state.multiplierNote) text(ctx, state.multiplierNote, ARENA.coreX, 76, 19, COLORS.pearl, 'center');
  text(ctx, 'WASD move · Mouse aim · Click shoot · Space dash · R restart', ARENA.coreX, ARENA.height - 18, 16, '#7dd3fc', 'center', false);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(2,6,23,0.66)'; ctx.fillRect(190, 150, 900, 400);
  text(ctx, 'TIDEBOUND', ARENA.coreX, 235, 72, COLORS.core, 'center');
  text(ctx, 'Defend the whirlpool core. Shards spiral in with the tide.', ARENA.coreX, 305, 24, COLORS.text, 'center', false);
  text(ctx, 'Shoot shards, grab their pearls. Pearls inside the orange', ARENA.coreX, 345, 22, COLORS.text, 'center', false);
  text(ctx, 'DANGER ZONE pay TRIPLE, if you dare skim that close.', ARENA.coreX, 375, 22, COLORS.pearl, 'center');
  text(ctx, 'If a shard reaches the core, the core bleeds. If one hits you, you lose a life.', ARENA.coreX, 420, 19, COLORS.dangerText, 'center', false);
  text(ctx, 'CLICK OR PRESS ENTER TO START', ARENA.coreX, 485, 28, '#fef08a', 'center');
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(2,6,23,0.78)'; ctx.fillRect(240, 170, 800, 380);
  text(ctx, 'GAME OVER', ARENA.coreX, 250, 64, '#fb7185', 'center');
  text(ctx, 'FINAL SCORE  ' + state.score, ARENA.coreX, 330, 38, COLORS.text, 'center');
  text(ctx, 'Reached wave ' + state.wave + ' · Best ' + state.best, ARENA.coreX, 380, 24, COLORS.muted, 'center', false);
  text(ctx, state.deathReason || 'The tide took the core.', ARENA.coreX, 425, 22, COLORS.dangerText, 'center', false);
  text(ctx, 'PRESS R FOR INSTANT RESTART', ARENA.coreX, 485, 27, '#fef08a', 'center');
}
