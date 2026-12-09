// Plate III, "Sip the sweet life": two lattes on their saucers, a heart poured
// in each, a honey spoon on the near saucer. Two cups rather than one, for the
// guests, and for how Sweet June started (a latte, a heart, two people).
// Built from the engraved-plates pour, in Sweet June's colours.
import { camera, engrave, save, hex, clamp, smooth, noise2, norm } from "./lib.mjs";
import { cup, saucer, saucerTop, heart, table, spoon, rings, circles, across, meridians } from "./parts.mjs";
import { PAPER, INK, GILT, S, SPACING, CONTOUR, sheetVignette } from "./common.mjs";

const out = process.argv[2] || "out/sip";
const W = 1200 * S, H = 840 * S;

const cam = camera({ target: [0, 3, 0], dist: 110, elev: (33 * Math.PI) / 180, azim: (-6 * Math.PI) / 180, fov: 15, W, H });
const L = norm([-0.62, 0.78, 0.42]);
const s = 0.18 * SPACING;
const front = norm([cam.eye[0], 0, cam.eye[2]]);

const ceramic = (extra = {}) => ({ albedo: 1, ka: 0.3, kd: 0.85, ks: 0.6, gloss: 80, ...extra });
const fams = (main, crossPhase, o = {}) => {
  const f = [{ phase: main, t0: o.t0 ?? 0.16, t1: o.t1 ?? 1, max: o.max ?? 0.5, gamma: o.gamma ?? 1.25 }];
  if (crossPhase) f.push({ phase: crossPhase, t0: o.c0 ?? 0.68, t1: 1, max: o.cmax ?? 0.32, gamma: 1 });
  return f;
};
const helix = (cen, R, sp, k = 0.9) => {
  const m = meridians(cen, R, sp, front);
  return (ctx) => m(ctx) * k + ctx.p[1] / sp;
};

function latte({ at, handleAt, heartAngle, name }) {
  const sc = saucer({ at });
  const base = [at[0], at[1] + 0.55, at[2]];
  const c = cup({ at: base, handleAt, level: 0.9 });
  const hc = [at[0] - 0.1, 0, at[2] + 0.35];
  const hrt = heart(hc, c.liquidY + 0.004, 0.088, heartAngle);
  const parts = [
    { mesh: sc, mat: { name: name + "Saucer", ...ceramic(), families: fams(circles(at, s), null, { t0: 0.18, max: 0.46 }), contour: 1 } },
    { mesh: c.outer, mat: { name: name + "CupOut", ...ceramic(), families: fams(rings(s), helix(base, 4.6, s * 1.4)), contour: 1.1 } },
    { mesh: c.inner, mat: { name: name + "CupIn", ...ceramic({ ka: 0.38 }), families: fams(rings(s), null, { t0: 0.12 }), contour: 0.9 } },
    { mesh: c.handle, mat: { name: name + "Handle", ...ceramic(), families: fams(({ v }) => (v * 2.6) / s), contour: 1.1 } },
    {
      mesh: c.liquid,
      mat: {
        name: name + "Latte",
        // A latte: milky, browning toward the wall.
        albedo: ({ p }) => {
          const r = Math.hypot(p[0] - at[0], p[2] - at[2]) / c.liquidR;
          return 0.66 + 0.14 * smooth(0.98, 0.45, r) + 0.05 * noise2(p[0] * 2.2, p[2] * 2.2);
        },
        ka: 0.55, kd: 0.5, ks: 0.15, gloss: 20,
        families: fams(across(s * 0.85, 0.05), null, { t0: 0.08, max: 0.56 }),
        contour: 0.8,
      },
    },
    { mesh: hrt, mat: { name: name + "Heart", albedo: 1, ka: 0.7, kd: 0.4, families: fams(across(s * 0.85), null, { t0: 0.45 }), contour: 0.75, cast: false } },
  ];
  return { sc, c, parts, meshes: [sc, c.outer, c.handle] };
}

// The far cup sits back and to the right; the near one in front, its handle out to the left.
const far = latte({ at: [6.4, 0, -7.0], handleAt: 0.2, heartAngle: -0.25, name: "far" });
const near = latte({ at: [-5.6, 0, 3.2], handleAt: Math.PI - 0.55, heartAngle: 0.3, name: "near" });

// A honey spoon on the near saucer, along the curve of its ring.
const nAt = [-5.6, 0, 3.2];
const spoonAngle = 1.05;
const spoonR = 6.05;
const spoonAt = [nAt[0] + spoonR * Math.cos(spoonAngle), 0, nAt[2] + spoonR * Math.sin(spoonAngle)];
const tangent = [-Math.sin(spoonAngle), 0, Math.cos(spoonAngle)];
const spoonL = 8.2;
const spn = spoon({
  at: [spoonAt[0] - tangent[0] * 0.35 * spoonL, 0, spoonAt[2] - tangent[2] * 0.35 * spoonL],
  dir: tangent,
  length: spoonL,
  ground: (x, z) => saucerTop(Math.hypot(x - nAt[0], z - nAt[2])) + 0.02,
  lift: 0.04,
});
const tbl = table(140);
cam.fit([...far.meshes, ...near.meshes, spn], { top: 0.07, bottom: 0.08, left: 0.08, right: 0.08 });

const parts = [
  ...far.parts,
  ...near.parts,
  { mesh: spn, mat: { name: "spoon", layer: "gold", albedo: 0.92, ka: 0.3, kd: 0.6, ks: 1, gloss: 30, families: fams(({ u }) => (u * spoonL) / (s * 0.7), null, { t0: 0.02, max: 0.75, gamma: 0.8 }), contour: 1.4 } },
];

const vig = sheetVignette(W, H, { cy: 0.56, rx: 0.52, ry: 0.5, inner: 0.7 });
const groundMat = {
  name: "table",
  // Only real occlusion counts: the table shades itself a little everywhere
  // in the renderer's occlusion map, which would leave an oval of faint lines.
  tone: (ctx) => clamp((0.6 * (1 - ctx.shadow) + 0.55 * smooth(0.72, 0.3, ctx.ao)) * vig(ctx)),
  families: [{ phase: across(s * 1.05, 0.12), t0: 0.12, t1: 1, max: 0.55, gamma: 1.2 }],
};

const scene = {
  W, H, S, cam, parts, light: { dir: L }, mode: "black",
  ground: { mesh: tbl, mat: groundMat },
  paper: hex(PAPER), ink: hex(INK), gold: hex(GILT),
  contour: CONTOUR,
};
const layers = engrave(scene);
save(layers, scene, out, PAPER);
console.log("saved", out);
