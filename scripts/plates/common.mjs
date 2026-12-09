// Shared settings for Sweet June's engraved plates (How it works).
// Cut with the engraved-plates renderer (lib.mjs, parts.mjs, copied unchanged
// from the LocalEyes skill), in Sweet June's own colours: sage ink and honey on
// the page's paper. A plate only looks right on the exact colour it was cut
// for, so if the section background changes, cut them again.
import { clamp, smooth } from "./lib.mjs";

export const PAPER = "#f7f3ea"; // --paper
export const INK = "#3f472d"; // --sage-ink
export const GILT = "#b38a48"; // a shade deeper than --honey, so thin lines still read

/**
 * How bold the cut is. The plates show at a third of their size or less, where
 * fine lines melt into a pale grey: wider spacing and firmer outlines keep
 * them reading as engraving (Saba, 2026-12-09: keep the style, make it count).
 */
export const SPACING = 1.3;
export const CONTOUR = [1.0, 1.15];

/** Supersampling: 2 for the final cut, 1 for a quick look (PLATE_S=1). */
export const S = Number(process.env.PLATE_S || 2);

/**
 * The table's vignette, in screen space, so its lines always fade out before the
 * edge of the sheet however tightly the plate is fitted.
 */
export const sheetVignette = (W, H, { cx = 0.5, cy = 0.56, rx = 0.47, ry = 0.42, inner = 0.55 } = {}) => ({ x, y }) => {
  const r = Math.hypot((x / W - cx) / rx, (y / H - cy) / ry);
  return smooth(1, inner, r);
};

/** Joins meshes into one, so a cluster of small parts is one surface. */
export function merge(meshes) {
  let np = 0, nt = 0;
  for (const m of meshes) { np += m.pos.length / 3; nt += m.tri.length; }
  const pos = new Float64Array(np * 3), nor = new Float64Array(np * 3), uv = new Float64Array(np * 2), tri = new Uint32Array(nt);
  let vo = 0, to = 0;
  for (const m of meshes) {
    pos.set(m.pos, vo * 3);
    nor.set(m.nor, vo * 3);
    uv.set(m.uv, vo * 2);
    for (let i = 0; i < m.tri.length; i++) tri[to + i] = m.tri[i] + vo;
    vo += m.pos.length / 3;
    to += m.tri.length;
  }
  return { pos, nor, uv, tri };
}

export { clamp };
