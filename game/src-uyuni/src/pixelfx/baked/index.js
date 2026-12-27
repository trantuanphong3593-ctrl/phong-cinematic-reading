/* Hiệu ứng dựng sẵn từ pixelfx (MIT, xem ../README.md) — tạo bằng tools/pixelfx/bake.mjs, đừng sửa tay */
import hitSpark from './hitSpark.png';
import iceLance from './iceLance.png';
import snowBurst from './snowBurst.png';
import freeze from './freeze.png';
import fireball from './fireball.png';
import burn from './burn.png';
import boom from './boom.png';
import chain from './chain.png';
import zap from './zap.png';
import plasmaShot from './plasmaShot.png';
import laser from './laser.png';
import rocket from './rocket.png';
import muzzle from './muzzle.png';
import slash from './slash.png';
import strike from './strike.png';
import bulletHit from './bulletHit.png';
export const SHEETS = {
  hitSpark: { src: hitSpark, id: 'impacts/hit-spark', w: 40, h: 20, n: 10, cols: 3, fps: 20, loop: false, px: 9.1, py: 16.1 },
  iceLance: { src: iceLance, id: 'ice/ice-lance', w: 33, h: 8, n: 16, cols: 2, fps: 20, loop: true, px: 30.1, py: 3.3 },
  snowBurst: { src: snowBurst, id: 'ice/snowflake-burst', w: 29, h: 29, n: 14, cols: 4, fps: 15, loop: false, px: 14.7, py: 29.1 },
  freeze: { src: freeze, id: 'ice/freeze', w: 44, h: 40, n: 24, cols: 5, fps: 12, loop: false, px: 21.8, py: 32.8 },
  fireball: { src: fireball, id: 'fire/fireball', w: 36, h: 14, n: 24, cols: 4, fps: 20, loop: true, px: 29.4, py: 7.2 },
  burn: { src: burn, id: 'fire/fire-tornado', w: 16, h: 22, n: 24, cols: 6, fps: 12, loop: true, px: 8.2, py: 20.5 },
  boom: { src: boom, id: 'explosions/big-explosion', w: 55, h: 39, n: 18, cols: 4, fps: 15, loop: false, px: 27.8, py: 33.6 },
  chain: { src: chain, id: 'lightning/chain-lightning', w: 93, h: 40, n: 9, cols: 2, fps: 15, loop: false, px: 6.8, py: 31.9 },
  zap: { src: zap, id: 'lightning/zap-hit', w: 35, h: 25, n: 18, cols: 4, fps: 20, loop: false, px: 22.2, py: 12.3 },
  plasmaShot: { src: plasmaShot, id: 'projectiles/plasma-shot', w: 30, h: 15, n: 16, cols: 3, fps: 20, loop: true, px: 22.8, py: 7.2 },
  laser: { src: laser, id: 'projectiles/laser-bolt', w: 29, h: 7, n: 10, cols: 2, fps: 20, loop: true, px: 24.9, py: 3.6 },
  rocket: { src: rocket, id: 'projectiles/rocket', w: 71, h: 20, n: 14, cols: 2, fps: 12, loop: true, px: 65.7, py: 11.1 },
  muzzle: { src: muzzle, id: 'projectiles/muzzle-pistol', w: 33, h: 26, n: 12, cols: 4, fps: 20, loop: false, px: 11.7, py: 24.3 },
  slash: { src: slash, id: 'melee/double-slash', w: 38, h: 46, n: 16, cols: 5, fps: 20, loop: false, px: 0.9, py: 40.1 },
  strike: { src: strike, id: 'lightning/lightning-strike', w: 80, h: 93, n: 12, cols: 4, fps: 12, loop: false, px: 40, py: 81.4 },
  bulletHit: { src: bulletHit, id: 'impacts/bullet-impact', w: 54, h: 34, n: 16, cols: 4, fps: 20, loop: false, px: 42.8, py: 31.5 },
};
