// Shared props for the plates: cups, saucers, a board, a spoon, the table.
import { patch, lathe, fan, spline, transform, rotY, rotX, norm, dot, noise2, clamp, smooth } from "./lib.mjs";

const TAU = Math.PI * 2;

/** Lines that ring an upright form, one every `s` cm of height. */
export const rings = (s, wob = 0.06) => ({ p }) => p[1] / s + wob * noise2(p[0] * 0.9 + 3, p[2] * 0.9 - p[1] * 0.4);
/** Lines that run round a centre on the flat, one every `s` cm of radius. */
export const circles = (c, s, wob = 0.05) => ({ p }) => Math.hypot(p[0] - c[0], p[2] - c[2]) / s + wob * noise2(p[0] * 0.7, p[2] * 0.7);
/** Straight lines across the table, horizontal on the page. */
export const across = (s, wob = 0.08) => ({ p, cam }) =>
  dot(p, cam.groundFwd) / s + wob * noise2(dot(p, cam.right) * 0.25, 7.1);
/** Lines down an upright form, from the axis through `c`, measured as arc at radius R. */
export const meridians = (c, R, s, front) => ({ p }) => {
  const dx = p[0] - c[0], dz = p[2] - c[2];
  // Measured from the side facing the viewer, so the seam falls at the back.
  const fx = front[0], fz = front[2];
  const a = Math.atan2(dx * fz - dz * fx, dx * fx + dz * fz);
  return (a * R) / s;
};

// ---------- the cup ----------
/** A cup with a rounded belly, a foot ring and a rolled lip. Returns its parts. */
export function cup({ at = [0, 0, 0], scale = 1, handleAt = 0.35, level = 0.86, shape = "cappuccino" } = {}) {
  const s = scale;
  const P = (pts) => pts.map(([r, y]) => [r * s, y * s]);
  let outer, inner, rimY, handle;
  if (shape === "demitasse") {
    outer = P([[1.25, 0], [1.4, 0.06], [1.46, 0.3], [1.75, 0.6], [2.25, 1.5], [2.55, 2.7], [2.68, 3.9], [2.74, 4.95], [2.75, 5.2]]);
    inner = P([[2.75, 5.2], [2.66, 5.26], [2.58, 5.18], [2.52, 4.6], [2.4, 3.7], [2.1, 2.6]]);
    rimY = 5.26 * s;
    handle = P([[2.6, 4.45], [3.5, 4.55], [4.05, 4.1], [3.95, 3.2], [3.3, 2.55], [2.4, 2.35]]);
  } else if (shape === "bowl") {
    outer = P([[2.5, 0], [2.7, 0.05], [2.75, 0.35], [3.3, 0.6], [4.3, 1.3], [5.1, 2.4], [5.55, 3.6], [5.7, 4.5], [5.72, 4.75]]);
    inner = P([[5.72, 4.75], [5.6, 4.82], [5.5, 4.72], [5.4, 4.0], [5.05, 3.0], [4.4, 2.0]]);
    rimY = 4.82 * s;
    handle = null;
  } else {
    outer = P([[1.95, 0], [2.12, 0.08], [2.18, 0.38], [2.55, 0.62], [3.3, 1.3], [3.95, 2.3], [4.38, 3.5], [4.6, 4.8], [4.68, 5.9], [4.7, 6.6], [4.7, 6.85]]);
    inner = P([[4.7, 6.85], [4.6, 6.94], [4.48, 6.86], [4.42, 6.3], [4.3, 5.4], [4.0, 4.2]]);
    rimY = 6.94 * s;
    handle = P([[4.55, 5.95], [5.85, 6.1], [6.75, 5.55], [6.85, 4.55], [6.2, 3.6], [5.0, 3.05], [4.05, 3.0]]);
  }
  const c = at;
  const outerM = lathe(outer, { center: c, seam: Math.PI / 2, nu: 220, nv: 140 });
  const innerM = lathe(inner, { center: c, seam: Math.PI / 2, nu: 220, nv: 90 });
  // Liquid: a disc at `level` of the rim height, a touch wider than the wall there so it tucks under.
  const ly = c[1] + rimY * level;
  const innerCurve = spline(inner, 800);
  let rr = 0;
  for (let i = 0; i <= 800; i++) {
    const [r, y] = innerCurve(i / 800);
    if (Math.abs(c[1] + y - ly) < 0.08 * s) rr = Math.max(rr, r);
  }
  const liquidR = (rr || inner[inner.length - 1][0]) + 0.05 * s;
  const liquid = patch(120, 24, (u, v) => {
    const a = u * TAU, r = v * liquidR;
    return [c[0] + r * Math.cos(a), ly, c[2] + r * Math.sin(a)];
  });
  let handleM = null;
  if (handle) {
    const dir = [Math.cos(handleAt), 0, Math.sin(handleAt)];
    const curve = spline(handle, 400);
    const side = [-dir[2], 0, dir[0]];
    const w = 0.5 * s, t = 0.3 * s;
    handleM = patch(160, 48, (u, v) => {
      const [d, y] = curve(u);
      const e = 1e-3;
      const [d1, y1] = curve(Math.min(1, u + e)), [d0, y0] = curve(Math.max(0, u - e));
      const tx = d1 - d0, ty = y1 - y0, tl = Math.hypot(tx, ty) || 1;
      // In-plane normal of the loop, and the width across it. Thin at the ends where it meets the cup.
      const nx = -ty / tl, ny = tx / tl;
      const taper = 0.75 + 0.25 * Math.sin(Math.PI * u);
      const a = v * TAU;
      const pd = d + nx * Math.cos(a) * t * taper, py = y + ny * Math.cos(a) * t * taper;
      const ps = Math.sin(a) * w * taper;
      return [c[0] + dir[0] * pd + side[0] * ps, c[1] + py, c[2] + dir[2] * pd + side[2] * ps];
    });
  }
  return { outer: outerM, inner: innerM, liquid, liquidY: ly, liquidR, handle: handleM, rimY: c[1] + rimY, center: c };
}

/** A heart poured in the foam, lying on the liquid. */
export function heart(c, y, size, angle = 0) {
  const pts = [];
  for (let i = 0; i < 160; i++) {
    const t = (i / 160) * TAU;
    const x = 16 * Math.sin(t) ** 3;
    const z = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const [rx, , rz] = rotY([x * size, 0, z * size], angle);
    pts.push([c[0] + rx, c[2] + rz]);
  }
  const [cx, , cz] = rotY([0, 0, 1.5 * size], angle);
  return fan(pts, [c[0] + cx, c[2] + cz], y);
}

/** A saucer: a shallow well, rising to a rolled rim, on a foot ring. */
export function saucer({ at = [0, 0, 0], scale = 1 } = {}) {
  const s = scale;
  const prof = [[0, 0.55], [2.4, 0.55], [3.0, 0.58], [3.45, 0.68], [4.3, 0.8], [5.4, 0.98], [6.4, 1.2], [7.05, 1.42], [7.4, 1.56], [7.58, 1.6], [7.66, 1.52], [7.6, 1.36], [7.2, 1.15], [6.2, 0.86], [4.9, 0.5], [3.9, 0.3], [3.62, 0.12], [3.5, 0]].map(([r, y]) => [r * s, y * s]);
  return lathe(prof, { center: at, nu: 260, nv: 160 });
}
/** Height of the saucer's upper face at radius r (for resting things on it). */
export function saucerTop(r, s = 1) {
  const prof = [[0, 0.55], [2.4, 0.55], [3.0, 0.58], [3.45, 0.68], [4.3, 0.8], [5.4, 0.98], [6.4, 1.2], [7.05, 1.42], [7.4, 1.56]];
  const x = r / s;
  for (let i = 0; i < prof.length - 1; i++) {
    if (x <= prof[i + 1][0]) {
      const t = (x - prof[i][0]) / (prof[i + 1][0] - prof[i][0]);
      return (prof[i][1] + (prof[i + 1][1] - prof[i][1]) * t) * s;
    }
  }
  return prof[prof.length - 1][1] * s;
}

/** A roasted bean, crease up: an ellipsoid with an S-shaped groove down its back. Used here only to frame plates. */
export function bean({ at = [0, 0, 0], angle = 0, size = 1, tilt = 0 } = {}) {
  const a = 0.62 * size, b = 0.44 * size, c = 0.3 * size;
  const m = patch(90, 60, (u, v) => {
    const th = v * Math.PI, ph = u * TAU;
    let x = a * Math.sin(th) * Math.cos(ph), z = b * Math.sin(th) * Math.sin(ph), y = c * Math.cos(th);
    // The flat face is up; the crease wanders down it.
    if (y > 0) {
      y *= 0.72;
      const sx = z - 0.07 * size * Math.sin((x / a) * Math.PI);
      const along = 1 - (x / a) ** 2;
      y -= 0.11 * size * Math.exp(-((sx / (0.055 * size)) ** 2)) * clamp(along * 1.4);
    }
    return [x, y, z];
  });
  const out = transform(m, (p) => {
    const q = rotY(rotX(p, tilt), angle);
    return [q[0] + at[0], q[1] + at[1] + c * 0.98, q[2] + at[2]];
  });
  return out;
}

/** The table: a wide plane. */
export function table(size = 80, y = 0) {
  return patch(4, 4, (u, v) => [(u - 0.5) * size, y, (0.5 - v) * size]);
}

/** A teaspoon lying on a surface whose height is given by `ground(x, z)`. */
export function spoon({ at, dir, length = 9.6, ground = () => 0, lift = 0.06 }) {
  const d = norm([dir[0], 0, dir[2]]);
  const side = [-d[2], 0, d[0]];
  const L = length;
  const bowlL = 0.3, neck = 0.38;
  const width = (u) => {
    if (u < bowlL) return 0.95 * Math.sqrt(Math.max(0, 1 - ((u - bowlL / 2) / (bowlL / 2)) ** 2)) * (u < bowlL / 2 ? 1 : 1 - 0.25 * ((u - bowlL / 2) / (bowlL / 2)));
    if (u < neck) return 0.15 + 0.03 * Math.cos(((u - bowlL) / (neck - bowlL)) * Math.PI);
    return 0.13 + 0.2 * smooth(neck, 0.95, u) * (u > 0.97 ? Math.sqrt(Math.max(0, 1 - ((u - 0.97) / 0.03) ** 2)) * 0.9 + 0.1 : 1);
  };
  return patch(200, 30, (u, v) => {
    const w = width(u) * (L / 9.6);
    const off = (v * 2 - 1) * w;
    const x = at[0] + d[0] * (u - 0.15) * L + side[0] * off;
    const z = at[2] + d[2] * (u - 0.15) * L + side[2] * off;
    let y = ground(x, z) + lift;
    if (u < bowlL) {
      // The bowl dips, its back sits on the table; seen from above, the hollow.
      const t = (u - bowlL / 2) / (bowlL / 2), q = v * 2 - 1;
      y += 0.28 * (1 - Math.min(1, t * t + q * q)) * -0.6 + 0.28 * 0.6;
    } else {
      // The handle lifts gently away from the table.
      y += 0.2 + 0.25 * smooth(neck, 1, u);
    }
    return [x, y, z];
  });
}

/**
 * A board with softened edges: a rounded rectangle `w` by `d`, `h` thick, its top edge
 * eased over with radius `rb`. Returns { top, side, local } where local maps world to board space.
 */
export function board({ at = [0, 0, 0], w = 30, d = 9, h = 1.6, rb = 0.35, corner = 0.9, angle = 0 } = {}) {
  // A rounded rectangle traced by angle, so the edge is one smooth loop.
  const loop = (t, inset) => {
    const hw = w / 2 - inset, hd = d / 2 - inset, r = Math.max(0.05, corner - inset);
    // Walk the perimeter by arc length.
    const sx = hw - r, sz = hd - r;
    const P = 2 * (2 * sx + 2 * sz) / 2 + 2 * Math.PI * r;
    const per = [2 * sx, (Math.PI * r) / 2, 2 * sz, (Math.PI * r) / 2, 2 * sx, (Math.PI * r) / 2, 2 * sz, (Math.PI * r) / 2];
    const total = per.reduce((a, b) => a + b, 0);
    let s = (((t % 1) + 1) % 1) * total;
    // Start at the middle of the front edge, so the seam faces the viewer's feet and is short.
    const segs = [
      (q) => [sx - q, hd], // front edge, right to left... (z = +hd is toward the viewer)
      (q) => { const a = Math.PI / 2 + q / r; return [-sx + r * Math.cos(a), sz + r * Math.sin(a)]; },
      (q) => [-hw, sz - q],
      (q) => { const a = Math.PI + q / r; return [-sx + r * Math.cos(a), -sz + r * Math.sin(a)]; },
      (q) => [-sx + q, -hd],
      (q) => { const a = 1.5 * Math.PI + q / r; return [sx + r * Math.cos(a), -sz + r * Math.sin(a)]; },
      (q) => [hw, -sz + q],
      (q) => { const a = q / r; return [sx + r * Math.cos(a), sz + r * Math.sin(a)]; },
    ];
    for (let i = 0; i < 8; i++) {
      if (s <= per[i] || i === 7) return segs[i](Math.min(s, per[i]));
      s -= per[i];
    }
    void P;
  };
  const place = (x, y, z) => {
    const q = rotY([x, y, z], angle);
    return [q[0] + at[0], q[1] + at[1], q[2] + at[2]];
  };
  const top = patch(240, 40, (u, v) => {
    const [x, z] = loop(u, rb);
    return place(x * v, h, z * v);
  });
  // The side, then the eased edge rolling over onto the top.
  const side = patch(480, 30, (u, v) => {
    const f = 0.62; // share of v spent on the straight side
    let x, y, z;
    const [ox, oz] = loop(u, 0);
    const [ix, iz] = loop(u, rb);
    if (v < f) {
      y = (v / f) * (h - rb);
      x = ox; z = oz;
    } else {
      const a = ((v - f) / (1 - f)) * (Math.PI / 2);
      const k = Math.cos(a);
      x = ix + (ox - ix) * k;
      z = iz + (oz - iz) * k;
      y = h - rb + rb * Math.sin(a);
    }
    return place(x, y, z);
  });
  const local = (p) => rotY([p[0] - at[0], p[1] - at[1], p[2] - at[2]], -angle);
  return { top, side, local, h };
}
