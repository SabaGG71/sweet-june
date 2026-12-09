// Plate II, "Approve and book": three bottles of Sweet June's own syrups, the
// three a host picks when they book. Tall glass bottles with corks, like the
// ones on their cart, each with a paper label ruled in honey and filled to a
// different height with a different syrup. The glass above the syrup is cut
// as the far wall only, so the bottle reads as clear and the syrup's surface
// shows through it.
import { camera, engrave, save, hex, clamp, smooth, noise2, norm, add, mul, sub, patch, lathe, spline } from "./lib.mjs";
import { table, rings, across, meridians } from "./parts.mjs";
import { PAPER, INK, GILT, S, SPACING, CONTOUR, sheetVignette } from "./common.mjs";

const out = process.argv[2] || "out/syrups";
const W = 1200 * S, H = 840 * S;
const TAU = Math.PI * 2;

// The bottle, outside, from the middle of its base up to the lip (cm).
const PROFILE = [[0, 0], [2.3, 0], [2.8, 0.1], [2.98, 0.45], [3.02, 1.2], [3.02, 10.8], [2.95, 11.9], [2.62, 13.2], [1.95, 14.5], [1.36, 15.6], [1.2, 16.6], [1.18, 18.3], [1.32, 18.45], [1.36, 18.85], [1.22, 19.1], [1.05, 19.1]];
const CORK = [[0, 18.2], [0.97, 18.2], [1.0, 19.1], [1.07, 20.45], [1.03, 20.66], [0.9, 20.74], [0, 20.76]];
const curve = spline(PROFILE, 2400);
/** The profile parameter where the outside reaches height y (on the way up). */
const paramAt = (y) => {
  for (let i = 0; i <= 2400; i++) if (curve(i / 2400)[1] >= y) return i / 2400;
  return 1;
};
const radiusAt = (y) => curve(paramAt(y))[0];

const cam = camera({ target: [0, 9.5, 0], dist: 125, elev: (15 * Math.PI) / 180, azim: (-5 * Math.PI) / 180, fov: 15, W, H });
const L = norm([-0.6, 0.75, 0.5]);
const s = 0.2 * SPACING;

const fams = (main, cross, o = {}) => {
  const f = [{ phase: main, t0: o.t0 ?? 0.16, t1: o.t1 ?? 1, max: o.max ?? 0.55, gamma: o.gamma ?? 1.2 }];
  if (cross) f.push({ phase: cross, t0: o.c0 ?? 0.66, t1: 1, max: o.cmax ?? 0.32, gamma: 1 });
  return f;
};

function bottle({ at, fill, syrup, name }) {
  const c = at;
  // The side facing the camera, as an angle round the bottle.
  const front = Math.atan2(cam.eye[2] - c[2], cam.eye[0] - c[0]);
  const pFill = paramAt(fill);
  const below = lathe(PROFILE, { center: c, seam: front + Math.PI, nu: 220, nv: 160, from: 0, to: pFill });
  // Above the syrup, only the far half of the glass: what you see through a clear bottle.
  const above = patch(140, 160, (u, v) => {
    const [r, y] = curve(pFill + (1 - pFill) * v);
    const a = front + Math.PI / 2 + u * Math.PI;
    return [c[0] + r * Math.cos(a), c[1] + y, c[2] + r * Math.sin(a)];
  });
  const rIn = radiusAt(fill) - 0.14;
  const surface = patch(120, 20, (u, v) => {
    const a = u * TAU, r = v * rIn;
    return [c[0] + r * Math.cos(a), c[1] + fill, c[2] + r * Math.sin(a)];
  });
  const cork = lathe(CORK, { center: c, seam: front + Math.PI, nu: 120, nv: 60 });
  // The label: a band of paper round the front, ruled in honey.
  const R = 3.02 + 0.02;
  const half = 0.9, y0 = 3.4, y1 = 8.6;
  const band = (a0, a1, b0, b1, r = R) =>
    patch(Math.max(8, Math.round((a1 - a0) * 60)), Math.max(4, Math.round((b1 - b0) * 16)), (u, v) => {
      const a = front + a0 + (a1 - a0) * u;
      const y = b0 + (b1 - b0) * v;
      return [c[0] + r * Math.cos(a), c[1] + y, c[2] + r * Math.sin(a)];
    });
  const label = band(-half, half, y0, y1);
  const gr = R + 0.006, ins = 0.38, ia = ins / R, w = 0.07, wa = w / R;
  // Two lines of writing on the label, in ink: the syrup's name and a line under it.
  const mid = (y0 + y1) / 2;
  const writing = [band(-0.44, 0.44, mid + 0.18, mid + 0.3, gr), band(-0.24, 0.24, mid - 0.52, mid - 0.46, gr)];
  const rules = [
    band(-half + ia, half - ia, y1 - ins - w, y1 - ins, gr),
    band(-half + ia, half - ia, y0 + ins, y0 + ins + w, gr),
    band(-half + ia, -half + ia + wa, y0 + ins, y1 - ins, gr),
    band(half - ia - wa, half - ia, y0 + ins, y1 - ins, gr),
  ];
  const glass = { ka: 0.34, kd: 0.78, ks: 1.4, gloss: 70, rim: -0.3 };
  // Where a window would shine in the near glass: two upright strips, set by
  // where a point falls across the bottle as seen, so they run unbroken from
  // the syrup up through the clear glass above it.
  const across_ = ({ p }) => {
    const d = sub(p, c);
    const r = Math.max(0.6, radiusAt(Math.max(0.5, Math.min(18.9, d[1]))));
    return (d[0] * cam.right[0] + d[2] * cam.right[2]) / r;
  };
  const shine = (ctx) => {
    const x = across_(ctx);
    return 0.75 * smooth(-0.7, -0.6, x) * smooth(-0.36, -0.46, x) + 0.4 * smooth(0.5, 0.56, x) * smooth(0.68, 0.62, x);
  };
  const lines = (R0) => meridians(c, R0, s * 1.1, norm([cam.eye[0] - c[0], 0, cam.eye[2] - c[2]]));
  return {
    meshes: [below, above, cork, label],
    parts: [
      { mesh: below, mat: { name: name + "Syrup", ...glass, albedo: (ctx) => syrup + 0.04 * noise2(ctx.p[1] * 0.8, 3.1) + shine(ctx), families: fams(lines(3.02), rings(s * 1.15), { t0: 0.22, max: 0.5, c0: 0.8, cmax: 0.26 }), contour: 1.1 } },
      { mesh: surface, mat: { name: name + "Top", albedo: Math.min(1, syrup + 0.2), ka: 0.55, kd: 0.5, ks: 0.3, gloss: 30, families: fams(across(s * 0.8, 0.04), null, { t0: 0.1, max: 0.55 }), contour: 0.8 } },
      { mesh: above, mat: { name: name + "Glass", albedo: (ctx) => 0.96 + shine(ctx), ka: 0.42, kd: 0.6, ks: 0.6, gloss: 90, families: fams(lines(3.02), null, { t0: 0.32, max: 0.4 }), contour: 1 } },
      { mesh: cork, mat: { name: name + "Cork", albedo: ({ p }) => 0.76 + 0.14 * noise2(p[0] * 7 + p[2] * 3, p[1] * 7), ka: 0.38, kd: 0.8, ks: 0.05, families: fams(rings(s * 0.7, 0.2), lines(1.05), { t0: 0.08, max: 0.6, c0: 0.5 }), contour: 1 } },
      { mesh: label, mat: { name: name + "Label", albedo: 1, ka: 0.46, kd: 0.6, ks: 0.04, families: fams(rings(s * 0.9, 0.02), null, { t0: 0.3, max: 0.4 }), contour: 0.9, cast: false } },
      ...rules.map((m, i) => ({ mesh: m, mat: { name: name + "Rule" + i, layer: "gold", fill: 1, contour: 0, cast: false } })),
      ...writing.map((m, i) => ({ mesh: m, mat: { name: name + "Writing" + i, fill: 0.9, contour: 0, cast: false } })),
    ],
  };
}

const bottles = [
  bottle({ at: [-7.1, 0, 1.1], fill: 9.9, syrup: 0.78, name: "a" }),
  bottle({ at: [0.1, 0, -1.7], fill: 8.7, syrup: 0.68, name: "b" }),
  bottle({ at: [7.2, 0, 0.8], fill: 10.4, syrup: 0.56, name: "c" }),
];
const tbl = table(140);
cam.fit(bottles.flatMap((b) => b.meshes), { top: 0.05, bottom: 0.09, left: 0.16, right: 0.16 });

const parts = bottles.flatMap((b) => b.parts);
const vig = sheetVignette(W, H, { cy: 0.6, rx: 0.52, ry: 0.5, inner: 0.7 });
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
