// The hero slideshow's renderer, plain WebGL 1 with no library. Each new
// photo blooms in from one point the way steamed milk spreads through
// espresso: a soft organic edge, a hint of refraction where the edge passes,
// and the new photo settling into place. While a photo holds, it drifts in
// very slowly. The photos themselves are the <img> elements already on the
// page, so the browser picks the size and the first frame matches the image
// the server sent. Each photo is made ready while the one before it holds; if
// one can't be read, the slider goes back to its plain crossfade.

export type BloomSlide = {
  img: () => HTMLImageElement | null
  focus: readonly [number, number] // object-position, 0..1 from the top left
}

export type Bloom = {
  show: (index: number) => void
  resize: (width: number, height: number) => void
  setAwake: (awake: boolean) => void
  destroy: () => void
}

const DURATION = 2000 // ms per bloom
const DRIFT = 0.024 // how far a photo drifts in while it holds
const DRIFT_MS = 7000
const SETTLE = 0.075 // how far zoomed in a new photo starts

// where each bloom starts, frame uv with y up; cycled so no two in a row match
const SEEDS: readonly [number, number][] = [
  [0.6, 0.36],
  [0.4, 0.62],
  [0.64, 0.58],
  [0.38, 0.38],
  [0.56, 0.68],
  [0.44, 0.5],
]

const VERT = `attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec4 uFromRect;
uniform vec4 uToRect;
uniform vec2 uFromOrigin;
uniform vec2 uToOrigin;
uniform float uFromZoom;
uniform float uToZoom;
uniform float uProgress;
uniform vec2 uSeed;
uniform float uAspect;
uniform float uReach;
uniform float uShift;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}
vec2 cover(vec2 uv, vec4 rect, vec2 origin, float zoom) {
  vec2 z = (uv - origin) / zoom + origin;
  return rect.xy + clamp(z, 0.0, 1.0) * rect.zw;
}

void main() {
  vec2 uv = vUv;
  if (uProgress >= 1.0) {
    gl_FragColor = vec4(texture2D(uTo, cover(uv, uToRect, uToOrigin, uToZoom)).rgb, 1.0);
    return;
  }
  vec2 p = (uv - uSeed) * vec2(uAspect, 1.0);
  float d = length(p);
  vec2 q = vec2(uv.x * uAspect, uv.y);
  float shaped = d + (fbm(q * 2.1 + uShift) - 0.5) * 0.4 + (fbm(q * 6.0 - uShift) - 0.5) * 0.06;
  float r = mix(-0.22, uReach, uProgress);
  float feather = 0.075;
  float m = 1.0 - smoothstep(r - feather, r, shaped);
  float rim = (1.0 - smoothstep(0.0, feather, abs(shaped - (r - feather * 0.5)))) * (1.0 - uProgress);
  vec2 dir = p / max(d, 0.0001);
  dir.x /= uAspect;
  vec2 push = dir * rim * 0.016;
  vec3 a = texture2D(uFrom, cover(uv + push * 0.3, uFromRect, uFromOrigin, uFromZoom)).rgb;
  vec3 b = texture2D(uTo, cover(uv - push, uToRect, uToOrigin, uToZoom)).rgb;
  vec3 col = mix(a, b, m);
  col = mix(col, vec3(1.0, 0.98, 0.94), rim * rim * 0.08);
  gl_FragColor = vec4(col, 1.0);
}`

type Item = {
  tex: WebGLTexture | null
  w: number
  h: number
  origin: [number, number]
  since: number // when it arrived, for the settle and the drift
  settle: boolean // arrived by a bloom (the first photo just drifts)
  busy: boolean // being made ready
  misses: number // times it could not be read
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
// the bloom's edge travels at an even pace; it starts out of sight and ends past
// the last corner, so neither end shows as a jolt
const bloomCurve = (t: number) => t
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

export function createBloom(
  canvas: HTMLCanvasElement,
  slides: BloomSlide[],
  events: { onFirstFrame: () => void; onLost: () => void },
): Bloom | null {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: "low-power",
  })
  if (!gl) return null

  const program = link(gl)
  if (!program) return null
  gl.useProgram(program)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(program, "aPos")
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

  const u = (name: string) => gl.getUniformLocation(program, name)
  const U = {
    from: u("uFrom"),
    to: u("uTo"),
    fromRect: u("uFromRect"),
    toRect: u("uToRect"),
    fromOrigin: u("uFromOrigin"),
    toOrigin: u("uToOrigin"),
    fromZoom: u("uFromZoom"),
    toZoom: u("uToZoom"),
    progress: u("uProgress"),
    seed: u("uSeed"),
    aspect: u("uAspect"),
    reach: u("uReach"),
    shift: u("uShift"),
  }
  gl.uniform1i(U.from, 0)
  gl.uniform1i(U.to, 1)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)

  const items: Item[] = slides.map((s) => ({
    tex: null,
    w: 0,
    h: 0,
    origin: [s.focus[0], 1 - s.focus[1]],
    since: 0,
    settle: false,
    busy: false,
    misses: 0,
  }))

  let W = 0
  let H = 0
  let cur = 0
  let from = -1
  let start = 0
  let blooms = 0
  let seed: [number, number] = [0.5, 0.5]
  let wanted = 0
  let awake = true
  let raf = 0
  let drewFirst = false
  let lost = false
  let retry = 0
  const cleanups: (() => void)[] = []

  function upload(i: number) {
    const item = items[i]
    if (item.tex) return true
    const img = slides[i].img()
    if (!img || !img.complete || !img.naturalWidth) return false
    const tex = gl!.createTexture()
    gl!.bindTexture(gl!.TEXTURE_2D, tex)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE)
    let read = true
    gl!.getError() // what is left from before isn't this photo's
    try {
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGB, gl!.RGB, gl!.UNSIGNED_BYTE, img)
    } catch {
      read = false
    }
    if (!read || gl!.getError() !== gl!.NO_ERROR) {
      gl!.deleteTexture(tex)
      return false
    }
    item.tex = tex
    item.w = img.naturalWidth
    item.h = img.naturalHeight
    return true
  }

  // Waits for a photo, decodes it and uploads it. Only the first photo has been
  // painted by now, and Safari hands WebGL an empty picture for any it hasn't
  // painted: without decode() they bloomed in black (found 2026-12-16).
  function prepare(i: number) {
    const item = items[i]
    const img = slides[i].img()
    if (item.tex || item.busy || lost || !img) return
    item.busy = true
    const done = () => {
      item.busy = false
      if (lost) return
      if (!upload(i)) {
        if (++item.misses > 3) giveUp()
        else retry = window.setTimeout(() => prepare(i), 300 * item.misses)
        return
      }
      if (wanted !== cur) begin(wanted)
      else if (!drewFirst) {
        items[cur].since = performance.now()
        wake()
      }
    }
    const decode = () => img.decode().then(done, done)
    if (img.complete && img.naturalWidth) decode()
    else {
      img.addEventListener("load", decode, { once: true })
      cleanups.push(() => img.removeEventListener("load", decode))
    }
  }

  // object-fit: cover plus object-position, as a window into the texture
  function rect(item: Item, focus: readonly [number, number]): [number, number, number, number] {
    const ia = item.w / item.h
    const ca = W / H
    let sx = 1
    let sy = 1
    if (ia > ca) sx = ca / ia
    else sy = ia / ca
    return [(1 - sx) * focus[0], (1 - sy) * (1 - focus[1]), sx, sy]
  }

  function zoomOf(item: Item, now: number) {
    const age = now - item.since
    const drift = DRIFT * clamp01(age / DRIFT_MS)
    const settle = item.settle ? SETTLE * (1 - easeOut(clamp01(age / DURATION))) : 0
    return 1 + drift + settle
  }

  function begin(i: number) {
    if (!items[i].tex) return prepare(i)
    if (!items[cur].tex) return
    const now = performance.now()
    from = cur
    cur = i
    seed = SEEDS[blooms % SEEDS.length]
    blooms++
    items[i].origin = [seed[0], seed[1]]
    items[i].since = now
    items[i].settle = true
    start = now
    wake()
  }

  function draw(now: number) {
    if (!W || !H) return false
    const to = items[cur]
    if (!to.tex) return false
    const t = from >= 0 ? clamp01((now - start) / DURATION) : 1
    if (t >= 1 && from >= 0) {
      from = -1
      prepare((cur + 1) % items.length) // only now, so it never holds up a bloom
    }
    const f = from >= 0 ? items[from] : to

    gl!.viewport(0, 0, W, H)
    gl!.activeTexture(gl!.TEXTURE0)
    gl!.bindTexture(gl!.TEXTURE_2D, f.tex)
    gl!.activeTexture(gl!.TEXTURE1)
    gl!.bindTexture(gl!.TEXTURE_2D, to.tex)
    gl!.uniform4fv(U.fromRect, rect(f, slides[from >= 0 ? from : cur].focus))
    gl!.uniform4fv(U.toRect, rect(to, slides[cur].focus))
    gl!.uniform2fv(U.fromOrigin, f.origin)
    gl!.uniform2fv(U.toOrigin, to.origin)
    // the photo being covered keeps drifting and leans in a touch more
    gl!.uniform1f(U.fromZoom, zoomOf(f, now) + (from >= 0 ? 0.03 * easeInOut(t) : 0))
    gl!.uniform1f(U.toZoom, zoomOf(to, now))
    gl!.uniform1f(U.progress, from >= 0 ? bloomCurve(t) : 1)
    gl!.uniform2fv(U.seed, seed)
    const aspect = W / H
    gl!.uniform1f(U.aspect, aspect)
    let far = 0
    for (const [cx, cy] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      far = Math.max(far, Math.hypot((cx - seed[0]) * aspect, cy - seed[1]))
    gl!.uniform1f(U.reach, far + 0.3)
    gl!.uniform1f(U.shift, blooms * 3.7)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)

    if (!drewFirst) {
      drewFirst = true
      events.onFirstFrame()
      prepare((cur + 1) % items.length)
    }
    return from >= 0 || now - to.since < DRIFT_MS
  }

  function frame(now: number) {
    raf = 0
    if (lost || !awake) return
    if (draw(now)) raf = requestAnimationFrame(frame)
  }

  function wake() {
    if (!raf && awake && !lost) raf = requestAnimationFrame(frame)
  }

  function giveUp() {
    lost = true
    cancelAnimationFrame(raf)
    raf = 0
    events.onLost()
  }
  const onLost = (e: Event) => {
    e.preventDefault()
    giveUp()
  }
  canvas.addEventListener("webglcontextlost", onLost)
  cleanups.push(() => canvas.removeEventListener("webglcontextlost", onLost))

  // the first photo starts its drift from the moment it is first drawn
  items[0].since = performance.now()
  prepare(0)

  return {
    show(i) {
      wanted = i
      if (i === cur && from < 0) return
      if (from >= 0) {
        // a bloom is still running: let it land, then start the next
        from = -1
        if (i === cur) return wake()
      }
      begin(i)
    },
    resize(w, h) {
      W = Math.max(1, Math.round(w))
      H = Math.max(1, Math.round(h))
      canvas.width = W
      canvas.height = H
      if (!raf && !lost) draw(performance.now())
    },
    setAwake(next) {
      awake = next
      if (awake) wake()
      else {
        cancelAnimationFrame(raf)
        raf = 0
      }
    },
    destroy() {
      lost = true
      cancelAnimationFrame(raf)
      window.clearTimeout(retry)
      cleanups.forEach((c) => c())
      items.forEach((it) => it.tex && gl.deleteTexture(it.tex))
      gl.deleteBuffer(buf)
      gl.deleteProgram(program)
    },
  }
}

function link(gl: WebGLRenderingContext) {
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)
    if (!s) return null
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("[hero] shader:", gl.getShaderInfoLog(s))
      return null
    }
    return s
  }
  const vs = shader(gl.VERTEX_SHADER, VERT)
  const fs = shader(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const p = gl.createProgram()
  if (!p) return null
  gl.attachShader(p, vs)
  gl.attachShader(p, fs)
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.warn("[hero] program:", gl.getProgramInfoLog(p))
    return null
  }
  return p
}
