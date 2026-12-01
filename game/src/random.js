// Deterministic seeded random so staged scenes and waves repeat exactly.
export function createRandom(seed) {
  let state = (seed >>> 0) || 123456789;
  return function nextRandom() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
}
export function randomRange(rand, min, max) { return min + rand() * (max - min); }
export function randomPick(rand, list) { return list[Math.floor(rand() * list.length)]; }
