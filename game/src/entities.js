// Entities: the skimmer, pulses, tide shards, pearls and particles.
import { ARENA, CORE_RADIUS, ENEMY_KINDS } from './config.js';

export function createPlayer() {
  return { x: ARENA.coreX, y: ARENA.coreY + 210, vx: 0, vy: 0, angle: -Math.PI / 2, dashUntil: 0, dashReadyAt: 0, invulnUntil: 0, fireReadyAt: 0 };
}
export function spawnEnemy(rand, wave) {
  const side = Math.floor(rand() * 4);
  let x = 0; let y = 0;
  if (side === 0) { x = rand() * ARENA.width; y = -30; }
  if (side === 1) { x = ARENA.width + 30; y = rand() * ARENA.height; }
  if (side === 2) { x = rand() * ARENA.width; y = ARENA.height + 30; }
  if (side === 3) { x = -30; y = rand() * ARENA.height; }
  let kind = 'drifter';
  const roll = rand();
  if (wave >= 2 && roll < 0.28) kind = 'weaver';
  if (wave >= 3 && roll > 0.86) kind = 'bulwark';
  const spec = ENEMY_KINDS[kind];
  return { x, y, kind, radius: spec.radius, hp: spec.hp, maxHp: spec.hp, speed: spec.speed * (1 + wave * 0.07), phase: rand() * Math.PI * 2, bornAt: 0 };
}
export function steerEnemy(enemy, dt, elapsed) {
  const dx = ARENA.coreX - enemy.x; const dy = ARENA.coreY - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;
  let mx = dx / dist; let my = dy / dist;
  if (enemy.kind === 'weaver') {
    const sway = Math.sin(elapsed / 280 + enemy.phase) * 0.75;
    const px = -my; const py = mx; mx += px * sway; my += py * sway;
    const l = Math.hypot(mx, my) || 1; mx /= l; my /= l;
  }
  enemy.x += mx * enemy.speed * dt; enemy.y += my * enemy.speed * dt;
  return dist - CORE_RADIUS - enemy.radius;
}
export function makeBullet(player) {
  return { x: player.x, y: player.y, vx: Math.cos(player.angle) * 760, vy: Math.sin(player.angle) * 760, bornAt: 0 };
}
export function makePearl(x, y, rand) { return { x, y, vx: (rand() - 0.5) * 40, vy: (rand() - 0.5) * 40, bornAt: 0 }; }
export function makeBurst(list, x, y, color, count, rand) {
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2; const s = 60 + rand() * 220;
    list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
  }
}
export function distanceToCore(x, y) { return Math.hypot(x - ARENA.coreX, y - ARENA.coreY); }
