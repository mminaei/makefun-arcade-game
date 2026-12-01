// Staged deterministic scenes for screenshots, selected by ?shot=<name>.
// Each scene builds real game state through the same spawn helpers the
// live game uses, so a screenshot is a render of actual gameplay state.
import { spawnEnemy, makePearl } from './entities.js';
import { createRandom } from './random.js';

export function applyShot(state, name, seed) {
  const rand = createRandom(seed * 7919 + 17);
  if (name === 'start') {
    state.mode = 'play'; state.wave = 1; state.score = 1250; state.lives = 3; state.coreHp = 5;
    for (let i = 0; i < 5; i++) state.enemies.push(spawnEnemy(rand, 1));
    state.enemies.forEach((e, i) => { const spots = [[180, 150], [1080, 140], [330, 250], [980, 260], [180, 470]]; e.x = spots[i][0]; e.y = spots[i][1]; });
    state.pearls.push(makePearl(560, 300, rand));
    state.player.x = 500; state.player.y = 500;
    state.flashText = 'WAVE 1 · DEFEND THE CORE';
  }
  if (name === 'danger') {
    state.mode = 'play'; state.wave = 3; state.score = 6850; state.lives = 2; state.coreHp = 4;
    for (let i = 0; i < 9; i++) state.enemies.push(spawnEnemy(rand, 3));
    state.enemies.forEach((e, i) => { const a = i / 9 * Math.PI * 2; e.x = 640 + Math.cos(a) * (230 + (i % 3) * 90); e.y = 360 + Math.sin(a) * (170 + (i % 2) * 70); });
    state.pearls.push(makePearl(610, 300, rand)); state.pearls.push(makePearl(690, 400, rand));
    state.player.x = 600; state.player.y = 300;
    state.multiplierNote = 'DANGER ZONE PEARL x3 · +150';
    state.flashText = 'WAVE 3 · RISKY PEARLS PAY TRIPLE';
  }
  if (name === 'intense') {
    state.mode = 'play'; state.wave = 6; state.score = 18400; state.lives = 1; state.coreHp = 2;
    for (let i = 0; i < 15; i++) state.enemies.push(spawnEnemy(rand, 6));
    state.enemies.forEach((e, i) => { const a = i / 15 * Math.PI * 2; e.x = 640 + Math.cos(a) * (260 + (i % 4) * 80); e.y = 360 + Math.sin(a) * (190 + (i % 3) * 60); });
    state.player.x = 760; state.player.y = 470;
    state.flashText = 'WAVE 6 · THE TIDE TURNS FAST';
  }
  if (name === 'end') {
    state.mode = 'gameover'; state.wave = 6; state.score = 19750; state.best = 19750; state.lives = 0; state.coreHp = 0;
    state.deathReason = 'A bulwark shard reached the core and shattered it.';
  }
  if (name === 'title') { state.mode = 'title'; }
}
export function shotNameFromUrl() {
  const params = new URLSearchParams(location.search);
  return { name: params.get('shot'), seed: Number(params.get('seed') || 1) };
}
