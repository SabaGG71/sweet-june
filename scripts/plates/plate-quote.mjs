// Plate I, "Ask for your quote": a sealed envelope with a honey wax seal pressed
// with a heart, two sprigs of lavender tucked under it (lavender is one of the
// six syrups Sweet June makes), and a gilt-edged card behind. Built from the
// engraved-plates letter, with Sweet June's own seal, sprig and colours.
import { camera, engrave, save, hex, clamp, smooth, noise2, dot, norm, rotY, add, sub, mul, patch, spline, cross } from "./lib.mjs";
import { table, across } from "./parts.mjs";
import { PAPER, INK, GILT, S, SPACING, CONTOUR, sheetVignette, merge } from "./common.mjs";

const out = process.argv[2] || "out/quote";
const W = 1200 * S, H = 840 * S;
const TAU = Math.PI * 2;

const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const tri = (A, B, C) => patch(40, 40, (u, v) => lerp3(lerp3(A, B, u), C, v));
const quad = (A, B, C, D) => patch(30, 30, (u, v) => lerp3(lerp3(A, B, u), lerp3(D, C, u), v));

// ---- the envelope, in its own frame: x across, z toward the viewer, on the table ----
const EW = 19, EH = 12.6, Eh = 0.28;
const envAngle = -0.08;
const envAt = [2.2, 0, 1.4];
const E = (x, y, z) => {
  const q = rotY([x, y, z], envAngle);
  return [q[0] + envAt[0], q[1] + envAt[1], q[2] + envAt[2]];
};
const cz = 1.5;
const tipZ = 2.2;
const x0 = -EW / 2, x1 = EW / 2, z0 = -EH / 2, z1 = EH / 2;
const puff = 0.55;
const leftFlap = tri(E(x0, Eh, z0), E(x0, Eh, z1), E(0, Eh + puff, cz));
const rightFlap = tri(E(x1, Eh, z1), E(x1, Eh, z0), E(0, Eh + puff, cz));
const bottomFlap = tri(E(x0, Eh, z1), E(x1, Eh, z1), E(0, Eh + puff, cz));
const topFlap = patch(60, 60, (u, v) => {
  const a = lerp3(E(x0, Eh + 0.03, z0), E(x1, Eh + 0.03, z0), u);
  return lerp3(a, E(0, Eh + puff + 0.16, tipZ), v);
});
const edgeF = quad(E(x0, 0, z1), E(x1, 0, z1), E(x1, Eh, z1), E(x0, Eh, z1));
const edgeR = quad(E(x1, 0, z1), E(x1, 0, z0), E(x1, Eh, z0), E(x1, Eh, z1));
const edgeL = quad(E(x0, 0, z0), E(x0, 0, z1), E(x0, Eh, z1), E(x0, Eh, z0));
const edgeB = quad(E(x1, 0, z0), E(x0, 0, z0), E(x0, Eh, z0), E(x1, Eh, z0));

// ---- the card behind, gilt-edged ----
const CW = 15.5, CH = 10.6, Ch = 0.08;
const cardAngle = 0.18;
const cardAt = [-6.2, 0, -4.2];
const C = (x, y, z) => {
  const q = rotY([x, y, z], cardAngle);
  return [q[0] + cardAt[0], q[1] + cardAt[1], q[2] + cardAt[2]];
};
const cx0 = -CW / 2, cx1 = CW / 2, cz0 = -CH / 2, cz1 = CH / 2;
const cardTop = quad(C(cx0, Ch, cz1), C(cx1, Ch, cz1), C(cx1, Ch, cz0), C(cx0, Ch, cz0));
const cardEdgeF = quad(C(cx0, 0, cz1), C(cx1, 0, cz1), C(cx1, Ch, cz1), C(cx0, Ch, cz1));
const cardEdgeR = quad(C(cx0, 0, cz0), C(cx0, 0, cz1), C(cx0, Ch, cz1), C(cx0, Ch, cz0));
const ring = [];
const rule = (inset, bw) => {
  const gy = Ch + 0.004;
  for (const [ax, az, bx, bz] of [
    [cx0 + inset, cz1 - inset, cx1 - inset, cz1 - inset],
    [cx1 - inset, cz1 - inset, cx1 - inset, cz0 + inset],
    [cx1 - inset, cz0 + inset, cx0 + inset, cz0 + inset],
    [cx0 + inset, cz0 + inset, cx0 + inset, cz1 - inset],
  ]) {
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
    const nx = (-dz / l) * (bw / 2), nz = (dx / l) * (bw / 2);
    const ex = (dx / l) * (bw / 2), ez = (dz / l) * (bw / 2);
    ring.push(quad(C(ax - ex - nx, gy, az - ez - nz), C(bx + ex - nx, gy, bz + ez - nz), C(bx + ex + nx, gy, bz + ez + nz), C(ax - ex + nx, gy, az - ez + nz)));
  }
};
rule(0.75, 0.16);
rule(1.05, 0.05);

// ---- the wax seal, pressed with a heart ----
const sealAt = E(0, Eh + puff + 0.1, tipZ - 0.15);
const sealProf = spline([[0, 0.3], [0.6, 0.3], [1.02, 0.29], [1.14, 0.27], [1.24, 0.34], [1.38, 0.42], [1.52, 0.39], [1.64, 0.27], [1.73, 0.12], [1.77, 0]], 600);
// The heart's outline in the seal's plane (x across, z toward the viewer), its point toward the viewer.
const HK = 0.047;
const heartPts = [];
for (let i = 0; i < 200; i++) {
  const t = (i / 200) * TAU;
  const X = 16 * Math.sin(t) ** 3;
  const Y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  heartPts.push([X * HK, -(Y + 2.5) * HK]);
}
const inHeart = (x, z) => {
  let inside = false;
  for (let i = 0, j = heartPts.length - 1; i < heartPts.length; j = i++) {
    const [xi, zi] = heartPts[i], [xj, zj] = heartPts[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
};
const edgeDist = (x, z) => {
  let d = Infinity;
  for (let i = 0, j = heartPts.length - 1; i < heartPts.length; j = i++) {
    const [ax, az] = heartPts[j], [bx, bz] = heartPts[i];
    const vx = bx - ax, vz = bz - az;
    const t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1));
    d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t));
  }
  return d;
};
const seal = patch(300, 150, (u, v) => {
  const a = u * TAU;
  let [r, y] = sealProf(1 - v);
  const wob = 1 + 0.045 * Math.sin(7 * a + 0.6) + 0.03 * Math.sin(12 * a + 2.1) + 0.02 * Math.sin(19 * a);
  const edge = smooth(1.1, 1.7, r);
  r *= 1 + (wob - 1) * edge;
  const x = r * Math.cos(a), z = r * Math.sin(a);
  // The heart stands proud of the wax: a flat top with a soft bevel, a little domed.
  if (r < 1.0 && inHeart(x, z)) {
    const d = edgeDist(x, z);
    y += 0.2 * smooth(0, 0.05, d) + 0.05 * smooth(0.05, 0.45, d);
  }
  return [sealAt[0] + x, sealAt[1] + y, sealAt[2] + z];
});

// ---- two sprigs of lavender, tucked under the seal ----
function sprig(pts, spikeFrom, whorls, budScale = 1) {
  const path = pts.map(([x, y, z]) => E(x, Eh + y + 0.1, z + tipZ - 0.2));
  const stem = spline(path, 500);
  const frame = (u) => {
    const c = stem(u);
    const t = norm(sub(stem(Math.min(1, u + 0.003)), stem(Math.max(0, u - 0.003))));
    const side = norm(cross(t, [0, 1, 0]));
    const up = cross(side, t);
    return { c, t, side, up };
  };
  const stemR = 0.055;
  const tube = patch(180, 12, (u, v) => {
    const { c, side, up } = frame(u * 0.97);
    const a = v * TAU, r = stemR * (1 - 0.3 * u);
    return add(c, add(mul(side, Math.cos(a) * r), mul(up, Math.sin(a) * r)));
  });
  const buds = [];
  for (let i = 0; i < whorls; i++) {
    // Whorls crowd together at the tip and open out toward the stem.
    const f = i / (whorls - 1);
    const u = 1 - (1 - spikeFrom) * f ** 1.6;
    const { c, t, side, up } = frame(u);
    const size = budScale * (0.62 + 0.38 * smooth(0, 0.35, f));
    const n = i === 0 ? 3 : 7;
    for (let j = 0; j < n; j++) {
      const ph = (j / n) * TAU + i * 0.55;
      const radial = add(mul(side, Math.cos(ph)), mul(up, Math.sin(ph)));
      const axis = norm(add(mul(t, Math.cos(0.62)), mul(radial, Math.sin(0.62))));
      const ref = Math.abs(dot(axis, up)) > 0.9 ? side : up;
      const e1 = norm(cross(axis, ref));
      const e2 = cross(axis, e1);
      const a = 0.2 * size, b = 0.095 * size;
      const ctr = add(c, add(mul(radial, 0.1 * size), mul(axis, 0.08 * size)));
      buds.push(
        patch(14, 10, (uu, vv) => {
          const th = vv * Math.PI, ps = uu * TAU;
          return add(ctr, add(mul(axis, a * Math.cos(th)), add(mul(e1, b * Math.sin(th) * Math.cos(ps)), mul(e2, b * Math.sin(th) * Math.sin(ps)))));
        }),
      );
    }
  }
  return { tube, buds: merge(buds) };
}
const sprigA = sprig([[-1.0, 0.5, 0.15], [1.6, 0.42, 1.25], [4.2, 0.32, 1.95], [6.6, 0.24, 2.2], [8.9, 0.2, 2.0]], 0.42, 17, 1.05);
const sprigB = sprig([[-0.9, 0.5, 0.4], [1.3, 0.44, 1.9], [3.4, 0.36, 2.95], [5.4, 0.28, 3.6], [7.2, 0.24, 3.85]], 0.46, 14, 0.95);

const tbl = table(140);

const cam = camera({ target: [-1, 0, 0], dist: 120, elev: (42 * Math.PI) / 180, azim: (4 * Math.PI) / 180, fov: 15, W, H });
cam.fit([leftFlap, rightFlap, bottomFlap, topFlap, edgeF, cardTop, sprigA.buds, sprigB.buds, seal], { top: 0.06, bottom: 0.08, left: 0.05, right: 0.05 });
const L = norm([-0.55, 0.62, 0.42]);
const s = 0.2 * SPACING;

const fams = (main, o = {}) => [{ phase: main, t0: o.t0 ?? 0.14, t1: o.t1 ?? 1, max: o.max ?? 0.5, gamma: o.gamma ?? 1.2 }];
const envLines = (deg, sp) => ({ p }) => {
  const q = rotY([p[0] - envAt[0], 0, p[2] - envAt[2]], -envAngle);
  const a = (deg * Math.PI) / 180;
  return (q[0] * Math.sin(a) + q[2] * Math.cos(a)) / sp + 0.05 * noise2(q[0] * 0.3, q[2] * 0.3);
};
const cardLines = (sp) => ({ p }) => {
  const q = rotY([p[0] - cardAt[0], 0, p[2] - cardAt[2]], -cardAngle);
  return q[2] / sp + 0.05 * noise2(q[0] * 0.3, 1.7);
};
const paperMat = (name, phase, extra = {}) => ({ name, albedo: 0.94, ka: 0.4, kd: 0.85, ks: 0.05, families: fams(phase, { t0: 0.16, max: 0.5, gamma: 1.3 }), contour: 1, ...extra });

const parts = [
  { mesh: leftFlap, mat: paperMat("flapL", envLines(90, s), { albedo: 0.9 }) },
  { mesh: rightFlap, mat: paperMat("flapR", envLines(90, s), { albedo: 1 }) },
  { mesh: bottomFlap, mat: paperMat("flapB", envLines(0, s), { albedo: 0.92 }) },
  { mesh: topFlap, mat: paperMat("flapT", envLines(0, s), { albedo: 0.99, contour: 1.15 }) },
  { mesh: edgeF, mat: paperMat("edgeF", ({ p }) => p[1] / (s * 0.5)) },
  { mesh: edgeR, mat: paperMat("edgeR", ({ p }) => p[1] / (s * 0.5)) },
  { mesh: edgeL, mat: paperMat("edgeL", ({ p }) => p[1] / (s * 0.5)) },
  { mesh: edgeB, mat: paperMat("edgeB", ({ p }) => p[1] / (s * 0.5)) },
  { mesh: cardTop, mat: { name: "card", albedo: 0.97, ka: 0.4, kd: 0.85, families: fams(cardLines(s), { t0: 0.16, gamma: 1.3 }), contour: 0.9 } },
  { mesh: cardEdgeF, mat: { name: "cardEdge", albedo: 0.9, ka: 0.3, kd: 0.8, families: fams(({ p }) => p[1] / 0.05), contour: 0.9 } },
  { mesh: cardEdgeR, mat: { name: "cardEdge2", albedo: 0.9, ka: 0.3, kd: 0.8, families: fams(({ p }) => p[1] / 0.05), contour: 0.9 } },
  ...ring.map((m) => ({ mesh: m, mat: { name: "gilt", layer: "gold", fill: 1, contour: 0, cast: false } })),
  {
    mesh: seal,
    mat: {
      name: "seal", layer: "gold", albedo: 0.82, ka: 0.28, kd: 0.75, ks: 1.1, gloss: 26,
      families: [{ phase: ({ p, cam }) => (dot(p, cam.right) * 0.5 + dot(p, cam.groundFwd) * 0.86) / (s * 0.5), t0: 0.1, t1: 1, max: 0.55, gamma: 0.9 }],
      contour: 1.2, crease: 0.9,
    },
  },
  ...[sprigA, sprigB].flatMap((sp, i) => [
    { mesh: sp.tube, mat: { name: "stem" + i, group: "lavender" + i, fill: 0.85, contour: 0.6 } },
    {
      mesh: sp.buds,
      mat: { name: "buds" + i, group: "lavender" + i, albedo: 0.2, ka: 0.3, kd: 0.8, ks: 0.1, gloss: 18, families: fams(across(s * 0.42, 0.04), { t0: 0, max: 0.85, gamma: 0.8 }), contour: 0.8, depthEdge: 0.004 },
    },
  ]),
];

const vig = sheetVignette(W, H, { cy: 0.55, rx: 0.52, ry: 0.5, inner: 0.7 });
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
const pct = (p) => cam.project(p).slice(0, 2).map((v, i) => +((v / (i ? H : W)) * 100).toFixed(1));
console.log("anchor seal", pct([sealAt[0], sealAt[1] + 0.4, sealAt[2]]));
const layers = engrave(scene);
save(layers, scene, out, PAPER);
console.log("saved", out);
