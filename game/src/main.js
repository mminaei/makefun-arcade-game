// Tidebound main loop: state, collisions, scoring, waves and restart.
import { ARENA, BULLET, DANGER_RADIUS, PLAYER, SCORE, START_CORE_HP, START_LIVES } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createPlayer, distanceToCore, makeBurst, makeBullet, makePearl, spawnEnemy, steerEnemy } from './entities.js';
import { createRandom } from './random.js';
import { artSettled } from './art.js';
import { drawScene } from './render.js';
import { applyShot, shotNameFromUrl } from './shots.js';
import { planWave, waveBanner } from './waves.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const shot = shotNameFromUrl();
const rand = createRandom(shot.seed * 104729 + 7);

export function createState() {
  return {
    mode: 'title', score: 0, best: 0, lives: START_LIVES, coreHp: START_CORE_HP,
    wave: 1, elapsed: 0, player: createPlayer(), enemies: [], bullets: [], pearls: [], particles: [],
    spawned: 0, spawnAt: 0, wavePlan: planWave(1), flashText: '', flashUntil: 0,
    multiplierNote: '', deathReason: '', lastFire: 0,
  };
}
let state = createState();

function startGame() {
  const best = state.best;
  state = createState(); state.best = best; state.mode = 'play';
  flash(waveBanner(1) + ' · DEFEND THE CORE', 1800); audio.wave();
}
function flash(value, ms) { state.flashText = value; state.flashUntil = state.elapsed + ms; }
function endGame(reason) {
  state.mode = 'gameover'; state.deathReason = reason;
  state.best = Math.max(state.best, state.score); audio.coreHit();
}
function hurtPlayer(reason) {
  if (state.elapsed < state.player.invulnUntil) return;
  state.lives -= 1; state.player.invulnUntil = state.elapsed + 1400;
  makeBurst(state.particles, state.player.x, state.player.y, '#fda4af', 16, rand); audio.hurt();
  if (state.lives <= 0) endGame(reason);
  else flash('HIT · ' + reason, 1300);
}

function update(dtMs) {
  const dt = Math.min(0.033, dtMs / 1000);
  state.elapsed += dtMs;
  if (state.flashUntil && state.elapsed > state.flashUntil) state.flashText = '';
  if (input.takeRestart() && state.mode !== 'title') { startGame(); return; }
  if (state.mode === 'title') { if (input.mouse.down || input.takeRestart()) { audio.unlock(); startGame(); } return; }
  if (state.mode === 'gameover') return;
  const player = state.player;
  // Movement and dash
  const move = input.moveVector();
  const dashing = state.elapsed < player.dashUntil;
  const speed = dashing ? PLAYER.dashSpeed : PLAYER.speed;
  player.x += move.x * speed * dt; player.y += move.y * speed * dt;
  if (input.takeDash() && state.elapsed >= player.dashReadyAt && move.active) {
    player.dashUntil = state.elapsed + PLAYER.dashMs; player.dashReadyAt = state.elapsed + PLAYER.dashCooldownMs; audio.dash();
  }
  player.x = Math.max(20, Math.min(ARENA.width - 20, player.x));
  player.y = Math.max(70, Math.min(ARENA.height - 20, player.y));
  player.angle = Math.atan2(input.mouse.y - player.y, input.mouse.x - player.x);
  // Firing
  if (input.mouse.down && state.elapsed - state.lastFire > 150) {
    state.lastFire = state.elapsed; const bullet = makeBullet(player); bullet.bornAt = state.elapsed; state.bullets.push(bullet); audio.shoot();
  }
  // Spawning and wave progression
  if (state.spawned < state.wavePlan.total && state.elapsed >= state.spawnAt) {
    const enemy = spawnEnemy(rand, state.wave); enemy.bornAt = state.elapsed; state.enemies.push(enemy);
    state.spawned += 1; state.spawnAt = state.elapsed + state.wavePlan.spawnEveryMs;
  }
  if (state.spawned >= state.wavePlan.total && state.enemies.length === 0) {
    state.score += SCORE.waveClear; state.wave += 1; state.wavePlan = planWave(state.wave);
    state.spawned = 0; state.spawnAt = state.elapsed + 800; flash(waveBanner(state.wave) + ' · ' + state.wavePlan.label.toUpperCase(), 1700); audio.wave();
  }
  // Bullets
  for (const bullet of state.bullets) { bullet.x += bullet.vx * dt; bullet.y += bullet.vy * dt; }
  state.bullets = state.bullets.filter((b) => state.elapsed - b.bornAt < BULLET.lifeMs && b.x > 0 && b.x < ARENA.width && b.y > 0 && b.y < ARENA.height);
  // Enemies: steer, core hits, player hits, bullet hits
  const keptEnemies = [];
  for (const enemy of state.enemies) {
    const gap = steerEnemy(enemy, dt, state.elapsed);
    if (gap <= 0) {
      state.coreHp -= 1; makeBurst(state.particles, ARENA.coreX || 640, ARENA.coreY || 360, '#22d3ee', 18, rand); audio.coreHit();
      flash('A SHARD REACHED THE CORE · CORE ' + Math.max(0, state.coreHp) + ' LEFT', 1500);
      if (state.coreHp <= 0) { endGame('A tide shard reached the core and shattered it.'); return; }
      continue;
    }
    if (Math.hypot(enemy.x - player.x, enemy.y - player.y) < enemy.radius + 16 && state.elapsed >= player.dashUntil) {
      hurtPlayer('a ' + enemy.kind + ' shard rammed your skimmer.'); continue;
    }
    let dead = false;
    for (const bullet of state.bullets) {
      if (Math.hypot(enemy.x - bullet.x, enemy.y - bullet.y) < enemy.radius + BULLET.radius) {
        enemy.hp -= 1; bullet.bornAt = -99999; dead = enemy.hp <= 0; break;
      }
    }
    if (dead) {
      state.score += SCORE.kill; makeBurst(state.particles, enemy.x, enemy.y, '#f472b6', 14, rand); audio.kill();
      state.pearls.push(makePearl(enemy.x, enemy.y, rand));
    } else if (enemy.hp > 0) keptEnemies.push(enemy);
    else keptEnemies.push(enemy);
  }
  state.enemies = keptEnemies;
  state.bullets = state.bullets.filter((b) => b.bornAt > 0);
  // Pearls: the risk payout. Near the core pays triple.
  const keptPearls = [];
  for (const pearl of state.pearls) {
    pearl.x += pearl.vx * dt; pearl.y += pearl.vy * dt;
    if (Math.hypot(pearl.x - player.x, pearl.y - player.y) < 28) {
      const near = distanceToCore(pearl.x, pearl.y) < DANGER_RADIUS;
      const value = near ? SCORE.pearlNear : SCORE.pearlFar;
      state.score += value; state.multiplierNote = near ? 'DANGER ZONE PEARL x3 · +' + value : 'PEARL +' + value;
      audio.pearl(near);
    } else keptPearls.push(pearl);
  }
  state.pearls = keptPearls;
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.8; }
  state.particles = state.particles.filter((p) => p.life > 0);
}

let last = performance.now();
function frame(now) {
  update(now - last); last = now;
  drawScene(ctx, state);
  requestAnimationFrame(frame);
}
if (shot.name) {
  applyShot(state, shot.name, shot.seed);
  drawScene(ctx, state);
  // Wait until the painted art has loaded or failed before the final
  // paint, so a screenshot shows the backdrop rather than the fallback.
  artSettled().then(() => requestAnimationFrame(() => { drawScene(ctx, state); window.__shotReady = true; }));
} else {
  requestAnimationFrame(frame);
}
canvas.addEventListener('mousedown', () => audio.unlock());
