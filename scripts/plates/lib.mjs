// A small line-engraving renderer: model in 3D, light it, then cut it as engraved lines.
import fs from "node:fs";
import zlib from "node:zlib";

// ---------- vectors ----------
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return l > 1e-12 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 0];
};
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const smooth = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
export const lerp = (a, b, t) => a + (b - a) * t;
export const rotY = (p, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c];
};
export const rotX = (p, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
};
export const rotZ = (p, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
};

// Deterministic value noise, for the small irregularities of a hand-cut line.
function hash(i, j) {
  let h = (i * 374761393 + j * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
export function noise2(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  const fx = x - i, fy = y - j;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
}

// ---------- curves ----------
/** Catmull-Rom through control points, resampled densely and by arc length. */
export function spline(points, samples = 600) {
  const pts = points;
  const dense = [];
  const n = pts.length;
  const get = (i) => pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const steps = 40;
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      dense.push(
        p1.map((_, k) =>
          0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3),
        ),
      );
    }
  }
  dense.push(pts[n - 1].slice());
  const cum = [0];
  for (let i = 1; i < dense.length; i++) {
    let d = 0;
    for (let k = 0; k < dense[i].length; k++) d += (dense[i][k] - dense[i - 1][k]) ** 2;
    cum.push(cum[i - 1] + Math.sqrt(d));
  }
  const total = cum[cum.length - 1];
  const out = [];
  let j = 0;
  for (let s = 0; s <= samples; s++) {
    const target = (s / samples) * total;
    while (j < cum.length - 2 && cum[j + 1] < target) j++;
    const t = (target - cum[j]) / (cum[j + 1] - cum[j] || 1);
    out.push(dense[j].map((x, k) => x + (dense[j + 1][k] - x) * t));
  }
  const at = (v) => {
    const f = clamp(v) * samples;
    const i = Math.min(samples - 1, Math.floor(f));
    const t = f - i;
    return out[i].map((x, k) => x + (out[i + 1][k] - x) * t);
  };
  at.length_ = total;
  return at;
}

// ---------- meshes ----------
/**
 * A parametric patch: fn(u, v) gives a world point. Normals by central
 * differences, flipped with `flip`. Returns positions, normals, uv and triangles.
 */
export function patch(nu, nv, fn, { flip = false, eps = 1e-3 } = {}) {
  const N = (nu + 1) * (nv + 1);
  const pos = new Float64Array(N * 3), nor = new Float64Array(N * 3), uv = new Float64Array(N * 2);
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, k = j * (nu + 1) + i;
      const p = fn(u, v);
      pos.set(p, k * 3);
      uv[k * 2] = u;
      uv[k * 2 + 1] = v;
      let n = normalAt(fn, u, v, eps);
      if (len(n) < 0.5) n = normalAt(fn, u, clamp(v + (v > 0.5 ? -4 : 4) * eps), eps);
      if (len(n) < 0.5) n = normalAt(fn, clamp(u + 4 * eps), v, eps);
      if (flip) n = mul(n, -1);
      nor.set(n, k * 3);
    }
  }
  const tri = new Uint32Array(nu * nv * 6);
  let t = 0;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      tri[t++] = a; tri[t++] = b; tri[t++] = d;
      tri[t++] = a; tri[t++] = d; tri[t++] = c;
    }
  }
  return { pos, nor, uv, tri };
}

function normalAt(fn, u, v, e) {
  const u0 = Math.max(0, u - e), u1 = Math.min(1, u + e);
  const v0 = Math.max(0, v - e), v1 = Math.min(1, v + e);
  const du = sub(fn(u1, v), fn(u0, v));
  const dv = sub(fn(u, v1), fn(u, v0));
  return norm(cross(du, dv));
}

/** A surface of revolution about a vertical axis. profile: [[r, y], ...] control points. */
export function lathe(profile, { center = [0, 0, 0], seam = 0, nu = 160, nv = 120, flip = false, from = 0, to = 1 } = {}) {
  const curve = spline(profile, 1200);
  return patch(
    nu,
    nv,
    (u, v) => {
      const [r, y] = curve(from + (to - from) * v);
      const a = seam + u * Math.PI * 2;
      return [center[0] + r * Math.cos(a), center[1] + y, center[2] + r * Math.sin(a)];
    },
    { flip, eps: 2e-4 },
  );
}

/** Flat polygon (in xz at height y), fan-triangulated from a centre point. */
export function fan(outline, centre, y) {
  const n = outline.length;
  const pos = new Float64Array((n + 1) * 3), nor = new Float64Array((n + 1) * 3), uv = new Float64Array((n + 1) * 2);
  pos.set([centre[0], y, centre[1]], 0);
  nor.set([0, 1, 0], 0);
  for (let i = 0; i < n; i++) {
    pos.set([outline[i][0], y, outline[i][1]], (i + 1) * 3);
    nor.set([0, 1, 0], (i + 1) * 3);
    uv[(i + 1) * 2] = i / n;
    uv[(i + 1) * 2 + 1] = 1;
  }
  const tri = new Uint32Array(n * 3);
  for (let i = 0; i < n; i++) {
    tri[i * 3] = 0;
    tri[i * 3 + 1] = i + 1;
    tri[i * 3 + 2] = ((i + 1) % n) + 1;
  }
  return { pos, nor, uv, tri };
}

/** Maps every vertex (and normal) of a mesh through a rigid transform. */
export function transform(mesh, f) {
  const out = { pos: new Float64Array(mesh.pos.length), nor: new Float64Array(mesh.nor.length), uv: mesh.uv, tri: mesh.tri };
  const o = f([0, 0, 0]);
  for (let i = 0; i < mesh.pos.length; i += 3) {
    out.pos.set(f([mesh.pos[i], mesh.pos[i + 1], mesh.pos[i + 2]]), i);
    const n = sub(f([mesh.nor[i], mesh.nor[i + 1], mesh.nor[i + 2]]), o);
    out.nor.set(norm(n), i);
  }
  return out;
}

// ---------- camera ----------
export function camera({ target, dist, elev, azim, fov = 18, W, H, margin = 0.06, offset = [0, 0] }) {
  const ce = Math.cos(elev), se = Math.sin(elev);
  const eye = [target[0] + dist * ce * Math.sin(azim), target[1] + dist * se, target[2] + dist * ce * Math.cos(azim)];
  const fwd = norm(sub(target, eye));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  const cam = { eye, fwd, right, up, W, H, k: (H / 2) / Math.tan(((fov / 2) * Math.PI) / 180), cx: W / 2, cy: H / 2 };
  cam.toCam = (p) => {
    const d = sub(p, eye);
    return [dot(d, right), dot(d, up), dot(d, fwd)];
  };
  cam.project = (p) => {
    const [x, y, z] = cam.toCam(p);
    return [cam.cx + (cam.k * x) / z, cam.cy - (cam.k * y) / z, z];
  };
  /** Scale and centre so these meshes fill the frame, less the margin. */
  cam.fit = (meshes, { top = margin, bottom = margin, left = margin, right: rgt = margin } = {}) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const m of meshes) {
      for (let i = 0; i < m.pos.length; i += 3) {
        const [x, y, z] = cam.toCam([m.pos[i], m.pos[i + 1], m.pos[i + 2]]);
        const sx = x / z, sy = -y / z;
        if (sx < x0) x0 = sx;
        if (sx > x1) x1 = sx;
        if (sy < y0) y0 = sy;
        if (sy > y1) y1 = sy;
      }
    }
    const k = Math.min((W * (1 - left - rgt)) / (x1 - x0), (H * (1 - top - bottom)) / (y1 - y0));
    cam.k = k;
    cam.cx = W * left + (W * (1 - left - rgt) - (x1 - x0) * k) / 2 - x0 * k + offset[0] * W;
    cam.cy = H * top + (H * (1 - top - bottom) - (y1 - y0) * k) / 2 - y0 * k + offset[1] * H;
  };
  // The ground direction that runs away from the viewer: lines across it read as horizontal.
  cam.groundFwd = norm([fwd[0], 0, fwd[2]]);
  return cam;
}

// ---------- rasterising ----------
export function gbuffer(W, H) {
  const n = W * H;
  return {
    W, H,
    depth: new Float32Array(n).fill(Infinity),
    id: new Int16Array(n).fill(-1),
    u: new Float32Array(n), v: new Float32Array(n),
    nx: new Float32Array(n), ny: new Float32Array(n), nz: new Float32Array(n),
    px: new Float32Array(n), py: new Float32Array(n), pz: new Float32Array(n),
  };
}

export function raster(gb, cam, mesh, id) {
  const { W, H } = gb;
  const nv = mesh.pos.length / 3;
  const sx = new Float64Array(nv), sy = new Float64Array(nv), sz = new Float64Array(nv);
  for (let i = 0; i < nv; i++) {
    const s = cam.project([mesh.pos[i * 3], mesh.pos[i * 3 + 1], mesh.pos[i * 3 + 2]]);
    sx[i] = s[0]; sy[i] = s[1]; sz[i] = s[2];
  }
  const P = mesh.pos, Nn = mesh.nor, UV = mesh.uv, T = mesh.tri;
  for (let t = 0; t < T.length; t += 3) {
    const a = T[t], b = T[t + 1], c = T[t + 2];
    const ax = sx[a], ay = sy[a], bx = sx[b], by = sy[b], cx = sx[c], cy = sy[c];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-9) continue;
    const xmin = Math.max(0, Math.floor(Math.min(ax, bx, cx))), xmax = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
    const ymin = Math.max(0, Math.floor(Math.min(ay, by, cy))), ymax = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
    if (xmin > xmax || ymin > ymax) continue;
    const ia = 1 / sz[a], ib = 1 / sz[b], ic = 1 / sz[c];
    const inv = 1 / area;
    for (let y = ymin; y <= ymax; y++) {
      const py = y + 0.5;
      for (let x = xmin; x <= xmax; x++) {
        const px = x + 0.5;
        let w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
        let w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
        let w2 = 1 - w0 - w1;
        if (w0 < -1e-7 || w1 < -1e-7 || w2 < -1e-7) continue;
        const iz = w0 * ia + w1 * ib + w2 * ic;
        const z = 1 / iz;
        const k = y * W + x;
        if (z >= gb.depth[k]) continue;
        gb.depth[k] = z;
        gb.id[k] = id;
        const q0 = w0 * ia * z, q1 = w1 * ib * z, q2 = w2 * ic * z;
        gb.u[k] = q0 * UV[a * 2] + q1 * UV[b * 2] + q2 * UV[c * 2];
        gb.v[k] = q0 * UV[a * 2 + 1] + q1 * UV[b * 2 + 1] + q2 * UV[c * 2 + 1];
        gb.nx[k] = q0 * Nn[a * 3] + q1 * Nn[b * 3] + q2 * Nn[c * 3];
        gb.ny[k] = q0 * Nn[a * 3 + 1] + q1 * Nn[b * 3 + 1] + q2 * Nn[c * 3 + 1];
        gb.nz[k] = q0 * Nn[a * 3 + 2] + q1 * Nn[b * 3 + 2] + q2 * Nn[c * 3 + 2];
        gb.px[k] = q0 * P[a * 3] + q1 * P[b * 3] + q2 * P[c * 3];
        gb.py[k] = q0 * P[a * 3 + 1] + q1 * P[b * 3 + 1] + q2 * P[c * 3 + 1];
        gb.pz[k] = q0 * P[a * 3 + 2] + q1 * P[b * 3 + 2] + q2 * P[c * 3 + 2];
      }
    }
  }
}

// ---------- shadows ----------
/** An orthographic depth map seen from the light. */
export function shadowMap(meshes, lightDir, { size = 2048, pad = 1 } = {}) {
  const fwd = norm(mul(lightDir, -1));
  const helper = Math.abs(fwd[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0];
  const right = norm(cross(helper, fwd));
  const up = cross(fwd, right);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const m of meshes) {
    for (let i = 0; i < m.pos.length; i += 3) {
      const p = [m.pos[i], m.pos[i + 1], m.pos[i + 2]];
      const x = dot(p, right), y = dot(p, up);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const scale = (size - 1) / Math.max(x1 - x0, y1 - y0);
  const depth = new Float32Array(size * size).fill(Infinity);
  for (const m of meshes) {
    const n = m.pos.length / 3;
    const sx = new Float64Array(n), sy = new Float64Array(n), sz = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const p = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]];
      sx[i] = (dot(p, right) - x0) * scale;
      sy[i] = (dot(p, up) - y0) * scale;
      sz[i] = dot(p, fwd);
    }
    const T = m.tri;
    for (let t = 0; t < T.length; t += 3) {
      const a = T[t], b = T[t + 1], c = T[t + 2];
      const ax = sx[a], ay = sy[a], bx = sx[b], by = sy[b], cx = sx[c], cy = sy[c];
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(area) < 1e-12) continue;
      const inv = 1 / area;
      const xmin = Math.max(0, Math.floor(Math.min(ax, bx, cx))), xmax = Math.min(size - 1, Math.ceil(Math.max(ax, bx, cx)));
      const ymin = Math.max(0, Math.floor(Math.min(ay, by, cy))), ymax = Math.min(size - 1, Math.ceil(Math.max(ay, by, cy)));
      for (let y = ymin; y <= ymax; y++) {
        for (let x = xmin; x <= xmax; x++) {
          const px = x + 0.5, py = y + 0.5;
          const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv;
          const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv;
          const w2 = 1 - w0 - w1;
          if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
          const z = w0 * sz[a] + w1 * sz[b] + w2 * sz[c];
          const k = y * size + x;
          if (z < depth[k]) depth[k] = z;
        }
      }
    }
  }
  /** How lit a point is, 0 to 1, softened over `radius` world units. */
  const sample = (p, radius = 0.15, bias = 0.06, taps = 24) => {
    const lx = (dot(p, right) - x0) * scale, ly = (dot(p, up) - y0) * scale, lz = dot(p, fwd) - bias;
    const r = radius * scale;
    let lit = 0;
    for (let i = 0; i < taps; i++) {
      // A Vogel disc spreads the taps evenly.
      const rr = r * Math.sqrt((i + 0.5) / taps), th = i * 2.399963;
      const x = Math.floor(lx + rr * Math.cos(th)), y = Math.floor(ly + rr * Math.sin(th));
      if (x < 0 || y < 0 || x >= size || y >= size) { lit++; continue; }
      if (lz <= depth[y * size + x]) lit++;
    }
    return lit / taps;
  };
  return { sample };
}

// ---------- engraving ----------
/**
 * scene: { W, H, S (supersample), cam, parts: [{ mesh, mat }], ground?: { mesh, mat }, light, mode }
 * mat: { name, layer: 'ink'|'gold', albedo(ctx)|number, ka, kd, ks, gloss, families: [{ phase(ctx), t0, t1, max, wobble }],
 *        contour: weight, group }
 * Returns float premultiplied RGBA layers at the supersampled size.
 */
export function engrave(scene) {
  const { W, H, cam, parts, light } = scene;
  const L = norm(light.dir);
  const mode = scene.mode || "black"; // black: lines are shadow. white: lines are light. duo: both.
  const t0 = Date.now();

  const casters = parts.filter((p) => p.mat.cast !== false).map((p) => p.mesh);
  const sm = shadowMap(scene.ground ? [...casters, scene.ground.mesh] : casters, L, { size: 3072 });
  const ao = shadowMap(scene.ground ? [...casters, scene.ground.mesh] : casters, [0.05, 1, 0.08], { size: 1536 });

  const layers = {};
  // Pass 1: the objects. Pass 2: the ground alone, with the objects' shadows on it.
  const passes = [{ name: "object", list: parts }];
  if (scene.ground) passes.push({ name: "ground", list: [scene.ground] });

  for (const pass of passes) {
    const gb = gbuffer(W, H);
    if (pass.name === "object") {
      if (scene.ground) raster(gb, cam, scene.ground.mesh, 1000);
      pass.list.forEach((p, i) => raster(gb, cam, p.mesh, i));
    } else {
      raster(gb, cam, scene.ground.mesh, 1000);
    }
    const matOf = (id) => (id === 1000 ? scene.ground.mat : id >= 0 ? pass.list[id].mat : null);

    const n = W * H;
    const tone = new Float32Array(n); // darkness 0..1
    const phA = new Float32Array(n), phB = new Float32Array(n), phC = new Float32Array(n);
    const nFam = new Uint8Array(n);
    const inkCov = new Float32Array(n), goldCov = new Float32Array(n), lightCov = new Float32Array(n);

    // Shade and phase.
    for (let k = 0; k < n; k++) {
      const id = gb.id[k];
      if (id < 0) continue;
      if (pass.name === "object" && id === 1000) continue;
      const mat = matOf(id);
      const p = [gb.px[k], gb.py[k], gb.pz[k]];
      let nrm = norm([gb.nx[k], gb.ny[k], gb.nz[k]]);
      const V = norm(sub(cam.eye, p));
      if (dot(nrm, V) < 0 && !mat.oneSided) nrm = mul(nrm, -1);
      const ctx = { u: gb.u[k], v: gb.v[k], p, n: nrm, cam, mode, x: k % W, y: (k / W) | 0 };
      const alb = typeof mat.albedo === "function" ? mat.albedo(ctx) : mat.albedo ?? 0.9;
      const sh = sm.sample(add(p, mul(nrm, 0.04)), mat.soft ?? 0.18, mat.bias ?? 0.05);
      const occ = ao.sample(add(p, mul(nrm, 0.04)), mat.aoSoft ?? 1.6, 0.08, 32);
      ctx.shadow = sh;
      ctx.ao = occ;
      let lum;
      if (mat.tone) lum = 1 - mat.tone(ctx);
      else {
        const diff = Math.max(0, dot(nrm, L) * (1 - (mat.wrap ?? 0)) + (mat.wrap ?? 0));
        const Hh = norm(add(L, V));
        const spec = Math.pow(Math.max(0, dot(nrm, Hh)), mat.gloss ?? 60);
        const amb = (mat.ka ?? 0.32) * lerp(1, occ, mat.aoAmount ?? 0.7);
        lum = alb * (amb + (mat.kd ?? 0.75) * diff * sh) + (mat.ks ?? 0) * spec * sh;
        // A rim of reflected light along the turning edge.
        if (mat.rim) lum += mat.rim * Math.pow(1 - Math.abs(dot(nrm, V)), 3);
      }
      tone[k] = clamp(1 - lum);
      // Solid parts (a gilt rule) are laid in whole.
      if (mat.fill) {
        if (mat.layer === "gold") goldCov[k] = mat.fill;
        else if (mode === "white") lightCov[k] = mat.fill;
        else inkCov[k] = mat.fill;
      }
      const fam = mat.families || [];
      nFam[k] = fam.length;
      if (fam[0]) phA[k] = fam[0].phase(ctx);
      if (fam[1]) phB[k] = fam[1].phase(ctx);
      if (fam[2]) phC[k] = fam[2].phase(ctx);
    }

    // Cut the lines.
    const cutFamily = (ph, fi) => {
      for (let k = 0; k < n; k++) {
        const id = gb.id[k];
        if (id < 0 || nFam[k] <= fi) continue;
        if (pass.name === "object" && id === 1000) continue;
        const x = k % W, y = (k / W) | 0;
        const g = gradient(ph, gb.id, W, H, x, y, id);
        if (!(g > 1e-6)) continue;
        const mat = matOf(id);
        const f = mat.families[fi];
        const spacing = 1 / g;
        const d = Math.abs(fract(ph[k] + 0.5) - 0.5) * spacing;
        const T = tone[k];
        let cover = 0;
        const along = (lvl) => clamp((lvl - f.t0) / (f.t1 - f.t0)) ** (f.gamma ?? 1) * (f.max ?? 0.7);
        if (mode === "white") {
          const wf = { ...(scene.white || {}), ...(fi > 0 ? scene.whiteCross || {} : {}), ...(f.white || {}) };
          const lv = 1 - T;
          const w = clamp((lv - (wf.t0 ?? 0.2)) / ((wf.t1 ?? 1) - (wf.t0 ?? 0.2))) ** (wf.gamma ?? 1.2) * (wf.max ?? 0.85) * spacing;
          cover = lineAA(d, w) * (f.alpha ?? 1);
          if (mat.layer === "gold") goldCov[k] = 1 - (1 - goldCov[k]) * (1 - cover);
          else lightCov[k] = 1 - (1 - lightCov[k]) * (1 - cover);
          continue;
        }
        if (mode === "duo" && f.light) {
          const w = along(1 - T) * spacing;
          cover = lineAA(d, w);
          lightCov[k] = 1 - (1 - lightCov[k]) * (1 - cover * (f.alpha ?? 1));
          continue;
        }
        const w = along(T) * spacing;
        cover = lineAA(d, w) * (f.alpha ?? 1);
        if (mat.layer === "gold") goldCov[k] = 1 - (1 - goldCov[k]) * (1 - cover);
        else inkCov[k] = 1 - (1 - inkCov[k]) * (1 - cover);
      }
    };
    cutFamily(phA, 0);
    cutFamily(phB, 1);
    cutFamily(phC, 2);

    // Contours: where one surface ends against another, or folds sharply.
    const contInk = new Float32Array(n), contGold = new Float32Array(n), contLight = new Float32Array(n);
    if (pass.name === "object") {
      const S = scene.S || 2;
      const splat = (buf, cx, cy, r) => {
        const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(W - 1, Math.ceil(cx + r + 1));
        const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(H - 1, Math.ceil(cy + r + 1));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
            const c = clamp(r + 0.5 - d);
            const k = y * W + x;
            if (c > buf[k]) buf[k] = c;
          }
        }
      };
      const isObj = (id) => id >= 0 && id !== 1000;
      for (let y = 0; y < H - 1; y++) {
        for (let x = 0; x < W - 1; x++) {
          const k = y * W + x;
          for (const q of [k + 1, k + W]) {
            const a = gb.id[k], b = gb.id[q];
            if (!isObj(a) && !isObj(b)) continue;
            // The front one draws the line.
            let f = k, o = q;
            if (!isObj(a) || (isObj(b) && gb.depth[q] < gb.depth[k])) { f = q; o = k; }
            const fm = matOf(gb.id[f]);
            const om = isObj(gb.id[o]) ? matOf(gb.id[o]) : null;
            let edge = false;
            if (!om) edge = true;
            else if (gb.id[f] !== gb.id[o]) edge = !(fm.group && fm.group === om.group);
            if (!edge && om) {
              const dz = Math.abs(gb.depth[f] - gb.depth[o]);
              if (dz > (fm.depthEdge ?? 0.012) * gb.depth[f]) edge = true;
              else {
                const c = gb.nx[f] * gb.nx[o] + gb.ny[f] * gb.ny[o] + gb.nz[f] * gb.nz[o];
                const l = Math.hypot(gb.nx[f], gb.ny[f], gb.nz[f]) * Math.hypot(gb.nx[o], gb.ny[o], gb.nz[o]);
                if (c / (l || 1) < (fm.crease ?? 0.55)) edge = true;
              }
            }
            if (!edge) continue;
            const wgt = fm.contour ?? 1;
            if (wgt <= 0) continue;
            const T = tone[f];
            const cx = ((f % W) + (o % W)) / 2 + 0.5, cy = (((f / W) | 0) + ((o / W) | 0)) / 2 + 0.5;
            if (mode === "white" || (mode === "duo" && fm.lightContour)) {
              const r = (scene.contour?.[0] ?? 0.55) * S * wgt * (0.35 + 0.65 * (1 - T));
              if (r > 0.15) splat(fm.layer === "gold" ? contGold : contLight, cx, cy, r);
            } else {
              const r = ((scene.contour?.[0] ?? 0.6) + (scene.contour?.[1] ?? 0.7) * T) * S * wgt * 0.5;
              splat(fm.layer === "gold" ? contGold : contInk, cx, cy, r);
            }
          }
        }
      }
    }

    // Compose: premultiplied RGBA.
    const out = new Float32Array(n * 4);
    const paper = scene.paper, ink = scene.ink, gold = scene.gold || ink, lightInk = scene.light_ || scene.lightInk || [1, 1, 1];
    for (let k = 0; k < n; k++) {
      const id = gb.id[k];
      const obj = pass.name === "object" ? id >= 0 && id !== 1000 : false;
      const ic = Math.max(inkCov[k], contInk[k]) , gc = Math.max(goldCov[k], contGold[k]), lc = Math.max(lightCov[k], contLight[k]);
      let r, g, b, a;
      if (obj && scene.knockout !== false) {
        r = paper[0]; g = paper[1]; b = paper[2]; a = 1;
      } else {
        r = 0; g = 0; b = 0; a = 0;
      }
      // Paint over: light, then gold, then ink.
      const over = (col, c) => {
        r = col[0] * c + r * (1 - c);
        g = col[1] * c + g * (1 - c);
        b = col[2] * c + b * (1 - c);
        a = c + a * (1 - c);
      };
      if (lc > 0) over(lightInk, lc);
      if (gc > 0) over(gold, gc);
      if (ic > 0) over(ink, ic);
      out[k * 4] = r; out[k * 4 + 1] = g; out[k * 4 + 2] = b; out[k * 4 + 3] = a;
    }
    layers[pass.name] = out;
    // A mask of the gold, for the shimmer.
    if (pass.name === "object") {
      const gm = new Float32Array(n * 4);
      for (let k = 0; k < n; k++) {
        const c = Math.max(goldCov[k], contGold[k]);
        gm[k * 4] = c; gm[k * 4 + 1] = c; gm[k * 4 + 2] = c; gm[k * 4 + 3] = c;
      }
      layers.gold = gm;
    }
  }
  console.log(`engraved in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return layers;
}

const fract = (x) => x - Math.floor(x);

function lineAA(d, w) {
  if (w <= 0) return 0;
  if (w >= 1) return clamp(w / 2 + 0.5 - d);
  return w * clamp(1 - d);
}

function gradient(ph, id, W, H, x, y, me) {
  const k = y * W + x;
  const same = (xx, yy) => xx >= 0 && yy >= 0 && xx < W && yy < H && id[yy * W + xx] === me;
  let dx, dy;
  const l = same(x - 1, y), r = same(x + 1, y), u = same(x, y - 1), d = same(x, y + 1);
  if (l && r) dx = (ph[k + 1] - ph[k - 1]) / 2;
  else if (r) dx = ph[k + 1] - ph[k];
  else if (l) dx = ph[k] - ph[k - 1];
  else dx = 0;
  if (u && d) dy = (ph[k + W] - ph[k - W]) / 2;
  else if (d) dy = ph[k + W] - ph[k];
  else if (u) dy = ph[k] - ph[k - W];
  else dy = 0;
  return Math.hypot(dx, dy);
}

// ---------- output ----------
/** Box-downsample premultiplied float RGBA by S, then un-premultiply to 8 bits. */
export function downsample(buf, W, H, S) {
  const w = Math.floor(W / S), h = Math.floor(H / S);
  const out = new Uint8Array(w * h * 4);
  const inv = 1 / (S * S);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let j = 0; j < S; j++) {
        for (let i = 0; i < S; i++) {
          const k = ((y * S + j) * W + (x * S + i)) * 4;
          r += buf[k]; g += buf[k + 1]; b += buf[k + 2]; a += buf[k + 3];
        }
      }
      r *= inv; g *= inv; b *= inv; a *= inv;
      const o = (y * w + x) * 4;
      if (a > 1e-4) {
        out[o] = Math.round(clamp(r / a) * 255);
        out[o + 1] = Math.round(clamp(g / a) * 255);
        out[o + 2] = Math.round(clamp(b / a) * 255);
      }
      out[o + 3] = Math.round(clamp(a) * 255);
    }
  }
  return { data: out, w, h };
}

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
export function writePNG(path, { data, w, h }) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    Buffer.from(data.buffer, data.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  fs.writeFileSync(path, png);
}

export const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

/** Writes each layer, plus a preview of them stacked on the paper. */
export function save(layers, scene, prefix, previewBg) {
  const S = scene.S || 2;
  const res = {};
  for (const [name, buf] of Object.entries(layers)) {
    const img = downsample(buf, scene.W, scene.H, S);
    writePNG(`${prefix}-${name}.png`, img);
    res[name] = img;
  }
  // Preview: background, ground, object.
  const { w, h } = res.object;
  const bg = hex(previewBg);
  const pv = new Uint8Array(w * h * 4);
  for (let k = 0; k < w * h; k++) {
    let r = bg[0], g = bg[1], b = bg[2];
    for (const name of ["ground", "object"]) {
      if (!res[name]) continue;
      const d = res[name].data, a = d[k * 4 + 3] / 255;
      r = r * (1 - a) + (d[k * 4] / 255) * a;
      g = g * (1 - a) + (d[k * 4 + 1] / 255) * a;
      b = b * (1 - a) + (d[k * 4 + 2] / 255) * a;
    }
    pv[k * 4] = Math.round(r * 255); pv[k * 4 + 1] = Math.round(g * 255); pv[k * 4 + 2] = Math.round(b * 255); pv[k * 4 + 3] = 255;
  }
  writePNG(`${prefix}-preview.png`, { data: pv, w, h });
}
