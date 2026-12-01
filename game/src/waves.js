// Wave planning: how many shards, how fast they arrive, how patterns escalate.
export function planWave(wave) {
  return {
    total: 6 + wave * 4,
    spawnEveryMs: Math.max(420, 1150 - wave * 110),
    label: wave === 1 ? 'Drifters approach the core' : wave === 2 ? 'Weavers join the tide' : wave === 3 ? 'Bulwarks in the current' : 'The tide turns faster',
  };
}
export function waveBanner(wave) { return 'WAVE ' + wave; }
