// Tidebound tuning: arena, player, scoring and danger-zone constants.
export const ARENA = { width: 1280, height: 720, coreX: 640, coreY: 360 };
export const CORE_RADIUS = 46;
export const DANGER_RADIUS = 150;
export const PLAYER = { radius: 16, speed: 340, dashSpeed: 820, dashMs: 160, dashCooldownMs: 900 };
export const BULLET = { radius: 5, speed: 760, lifeMs: 900 };
export const START_LIVES = 3;
export const START_CORE_HP = 5;
export const SCORE = { kill: 100, pearlFar: 50, pearlNear: 150, waveClear: 250 };
export const COLORS = {
  bg: '#071a2e', deep: '#0a2a4a', core: '#22d3ee', danger: '#f59e0b',
  player: '#a5f3fc', bullet: '#fde68a', pearl: '#fbbf24', text: '#f8fafc',
  muted: '#93c5fd', dangerText: '#fca5a5',
};
export const ENEMY_KINDS = {
  drifter: { radius: 18, hp: 1, speed: 62, color: '#f472b6', scoreKind: 'kill' },
  weaver: { radius: 15, hp: 1, speed: 88, color: '#c084fc', scoreKind: 'kill' },
  bulwark: { radius: 26, hp: 3, speed: 38, color: '#fb7185', scoreKind: 'kill' },
};
