/**
 * Writes assets/lottie/celebration.json: the short confetti burst on the result screen (PRD 6.3).
 * Made by this script, so there is no third-party licence. The colours come from the theme
 * (src/theme/colors.ts); run `node scripts/make-celebration.mjs` again after changing them.
 * A fixed seed makes the output the same on every run.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const WIDTH = 390;
const HEIGHT = 844;
const FPS = 60;
const FRAMES = 96; // 1.6 s
const PIECES = 60;
/** Where the burst starts: around the impostor's avatar. */
const ORIGIN = { x: WIDTH / 2, y: HEIGHT * 0.36 };
const GRAVITY = 900; // points per second squared
const COLOR_TOKENS = ['accent', 'impostor', 'crewCard', 'crewBadge', 'onImpostorLabel'];

const source = readFileSync(new URL('../src/theme/colors.ts', import.meta.url), 'utf8');
const colors = COLOR_TOKENS.map((token) => {
  const match = source.match(new RegExp(`\\b${token}: '#([0-9A-Fa-f]{6})'`));
  if (!match) throw new Error(`Colour token ${token} not found in src/theme/colors.ts`);
  const hex = match[1];
  return [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255).concat(1);
});

/** Small deterministic random numbers (mulberry32). */
let seed = 20261209;
function random() {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (min, max) => min + random() * (max - min);
const round = (n) => Math.round(n * 10) / 10;

const linear = { o: { x: [0], y: [0] }, i: { x: [1], y: [1] } };
const keyframes = (frames) =>
  frames.map(([t, s], i) => (i < frames.length - 1 ? { t, s, ...linear } : { t, s }));

function piece(index) {
  const angle = between(-Math.PI * 0.95, -Math.PI * 0.05); // up and out
  const speed = between(380, 760);
  const vx = Math.cos(angle) * speed;
  const vy = Math.sin(angle) * speed;
  const start = Math.round(between(0, 8));
  const life = Math.round(between(70, FRAMES - start));
  const end = start + life;
  const position = [];
  for (let t = start; t <= end; t += 6) {
    const s = (t - start) / FPS;
    position.push([
      t,
      [round(ORIGIN.x + vx * s), round(ORIGIN.y + vy * s + (GRAVITY * s * s) / 2), 0],
    ]);
  }
  const wide = random() < 0.5;
  const size = wide ? [between(9, 13), between(4, 6)] : [between(5, 8), between(5, 8)];
  const spin = between(-720, 720);
  const color = colors[index % colors.length];

  return {
    ddd: 0,
    ind: index + 1,
    ty: 4,
    nm: `piece ${index + 1}`,
    sr: 1,
    ks: {
      o: {
        a: 1,
        k: keyframes([
          [start, [100]],
          [end - 18, [100]],
          [end, [0]],
        ]),
      },
      r: {
        a: 1,
        k: keyframes([
          [start, [0]],
          [end, [round(spin)]],
        ]),
      },
      p: { a: 1, k: keyframes(position) },
      a: { a: 0, k: [0, 0, 0] },
      s: { a: 0, k: [100, 100, 100] },
    },
    ao: 0,
    shapes: [
      {
        ty: 'gr',
        nm: 'paper',
        it: [
          {
            ty: 'rc',
            d: 1,
            nm: 'shape',
            s: { a: 0, k: size.map(round) },
            p: { a: 0, k: [0, 0] },
            r: { a: 0, k: 1.5 },
          },
          { ty: 'fl', nm: 'colour', c: { a: 0, k: color }, o: { a: 0, k: 100 }, r: 1 },
          {
            ty: 'tr',
            p: { a: 0, k: [0, 0] },
            a: { a: 0, k: [0, 0] },
            s: { a: 0, k: [100, 100] },
            r: { a: 0, k: 0 },
            o: { a: 0, k: 100 },
          },
        ],
      },
    ],
    ip: start,
    op: end,
    st: 0,
    bm: 0,
  };
}

const animation = {
  v: '5.7.4',
  fr: FPS,
  ip: 0,
  op: FRAMES,
  w: WIDTH,
  h: HEIGHT,
  nm: 'Impostor League celebration',
  ddd: 0,
  assets: [],
  layers: Array.from({ length: PIECES }, (_, i) => piece(i)),
};

const out = new URL('../assets/lottie/celebration.json', import.meta.url);
writeFileSync(out, `${JSON.stringify(animation)}\n`);
process.stdout.write(`Wrote ${out.pathname} (${PIECES} pieces, ${FRAMES} frames)\n`);
