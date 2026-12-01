// Rule checks: screenshot caps, vendor hash, owner file, local references.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const kitVendor = process.env.KIT_VENDOR;
let failures = 0;
function check(label, ok, detail) { console.log((ok ? 'PASS ' : 'FAIL ') + label + (detail ? ' · ' + detail : '')); if (!ok) failures++; }
const owner = JSON.parse(readFileSync(join(root, '.makefun/owner.json'), 'utf8'));
check('owner wallet', owner.wallet === '3KjCaQ5thGyvV74vMazybSfYs79Da2AVK8Vi4oqLUFdo');
if (kitVendor) {
  const hash = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
  check('vendor identical to kit', hash(join(root, 'vendor/makefun-game.ts')) === hash(kitVendor), hash(join(root, 'vendor/makefun-game.ts')));
}
const shots = readdirSync(join(root, 'screenshots')).filter((n) => !n.startsWith('.'));
check('screenshot count 3-4', shots.length >= 3 && shots.length <= 4, String(shots.length));
for (const name of shots) {
  const bytes = statSync(join(root, 'screenshots', name)).size;
  check('screenshot size ' + name, bytes <= 262144, bytes + ' bytes');
  const head = readFileSync(join(root, 'screenshots', name));
  check('screenshot jpeg ' + name, head[0] === 0xff && head[1] === 0xd8);
}
const html = readFileSync(join(root, 'game/index.html'), 'utf8');
check('no external urls in index', !/https?:\/\//.test(html));
const gameFiles = [];
(function walk(dir) { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) walk(p); else gameFiles.push(p); } })(join(root, 'game'));
check('game file count under cap', gameFiles.length <= 993, String(gameFiles.length));
for (const file of gameFiles.filter((f) => f.endsWith('.js'))) {
  const src = readFileSync(file, 'utf8');
  check('no network url in ' + file.split('/game/')[1], !/https?:\/\//.test(src));
}
console.log(failures === 0 ? 'ALL RULE CHECKS PASS' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
