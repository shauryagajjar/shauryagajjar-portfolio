import { useEffect, useRef } from 'react';

export type SculptureShape = 'flower' | 'sparkle' | 'rosette';

export interface SculptureSpec {
  shape: SculptureShape;
  corner: 'top-left' | 'top-right' | 'bottom-right';
  sizeVar: string;
  widthMult: number;
  heightMult: number;
  frame: [number, number, number, number];
  tilt: [number, number];
  turnSeconds: number;
  scrollDirection: number;
  face: string;
  deep: string;
  pale: string;
  depth: number;
  bevel: [number, number];
  handleOffset: { left: string; top: string; size: string };
}

const FLOWER_PATH =
  'M 171.136 80.944 C 188.768 85.012 199.613 91.22 199.602 100 C 199.604 108.78 188.755 114.986 171.121 119.053 C 184.421 131.344 190.757 142.128 186.375 149.794 C 181.984 157.471 169.465 157.491 152.135 152.219 C 157.48 169.579 157.534 182.145 149.885 186.611 C 142.236 191.069 131.412 184.76 119.075 171.432 C 115.031 189.185 108.817 200.11 100 200.097 C 91.187 200.071 84.98 189.123 80.944 171.364 C 68.636 184.633 57.848 190.892 50.229 186.416 C 42.608 181.945 42.655 169.418 47.966 152.119 C 30.66 157.39 18.128 157.394 13.678 149.765 C 9.218 142.14 15.493 131.377 28.762 119.084 C 11.019 115.024 0.085 108.807 0.072 100 C 0.076 91.192 11.005 84.973 28.747 80.912 C 15.466 68.613 9.18 57.842 13.636 50.21 C 18.085 42.576 30.625 42.581 47.945 47.86 C 42.633 30.556 42.592 18.032 50.223 13.574 C 57.85 9.114 68.643 15.386 80.951 28.661 C 84.988 10.926 91.193 -0.004 100 -0.027 C 108.811 -0.043 115.022 10.864 119.068 28.593 C 131.405 15.259 142.233 8.937 149.892 13.379 C 157.551 17.831 157.502 30.395 152.157 47.76 C 169.5 42.48 182.028 42.499 186.417 50.181 C 190.796 57.855 184.449 68.646 171.136 80.944 Z';

const SPARKLE_PATH =
  'M 100 4 C 115 4 114 56 129 71 C 144 86 196 85 196 100 C 196 115 144 114 129 129 C 114 144 115 196 100 196 C 85 196 86 144 71 129 C 56 114 4 115 4 100 C 4 85 56 86 71 71 C 86 56 85 4 100 4 Z';

function buildRosetteSvgPath(steps = 120): string {
  const parts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const th = (i / steps) * Math.PI * 2;
    const r = 0.68 + 0.27 * Math.cos(6 * th) - 0.04 * Math.cos(12 * th);
    const x = 100 + r * 98 * Math.cos(th);
    const y = 100 + r * 98 * Math.sin(th);
    parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

const ROSETTE_SVG_PATH = buildRosetteSvgPath();

const LIGHTING = {
  distance: 11,
  key: [0.15, 0.6, 0.525] as [number, number, number],
  keyRamp: [0.025, 0.83] as [number, number],
  lift: 0.07,
  paleness: 0.8,
  floor: [0.5, 0.58] as [number, number],
  rim: 0.075,
  rimAt: 0.47,
  rimWidth: 0.09,
};

const VERT_SHADER = `
attribute vec3 aPos;
attribute vec3 aNor;
attribute float aTh;
uniform mat4 uMV;
uniform mat4 uP;
uniform mat3 uN;
uniform float uHalf;
uniform vec2 uShift;
varying vec3 vPos;
varying vec3 vNor;
varying float vTh;
varying float vZ;

void main() {
  vec4 p = uMV * vec4(aPos, 1.0);
  vPos = p.xyz;
  vNor = uN * aNor;
  vTh = aTh;
  vZ = aPos.z / uHalf;
  gl_Position = uP * p;
  gl_Position.xy += uShift * gl_Position.w;
}
`;

const FRAG_SHADER = `
precision highp float;
varying vec3 vPos;
varying vec3 vNor;
varying float vTh;
varying float vZ;
uniform vec3 uFace;
uniform vec3 uDeep;
uniform vec3 uPale;
uniform vec3 uKey;
uniform vec4 uTune;
uniform vec4 uTune2;
uniform float uLift;
uniform float uGlitch;
uniform float uBeat;
uniform float uTurn;
uniform vec2 uSize;
uniform vec4 uFill;

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

float hash(float n) {
  return fract(sin(n * 12.9898 + 78.233) * 43758.5453);
}

vec3 chrome(float t) {
  t = abs(fract(t * 0.5) * 2.0 - 1.0) * 6.0;
  vec3 c = mix(vec3(0.003, 0.002, 0.06), vec3(0.016, 0.01, 1.0), clamp(t, 0.0, 1.0));
  c = mix(c, vec3(0.34, 0.025, 1.0), clamp(t - 1.0, 0.0, 1.0));
  c = mix(c, vec3(1.0, 0.028, 0.51), clamp(t - 2.0, 0.0, 1.0));
  c = mix(c, vec3(1.0, 0.144, 0.011), clamp(t - 3.0, 0.0, 1.0));
  c = mix(c, vec3(1.0, 0.658, 0.017), clamp(t - 4.0, 0.0, 1.0));
  return mix(c, vec3(1.0, 0.98, 0.86), clamp(t - 5.0, 0.0, 1.0));
}

void main() {
  if (uFill.w > 0.5) {
    gl_FragColor = vec4(uFill.rgb, 1.0);
    return;
  }
  vec3 N = normalize(vNor);
  vec3 V = normalize(-vPos);
  vec3 col = mix(uDeep, uFace, smoothstep(uTune.x, uTune.y, dot(N, uKey) + uLift * vZ));
  vec3 R = reflect(-V, N);
  col = mix(col, uPale, smoothstep(uTune2.x, uTune2.y, -R.y) * uTune.z);

  if (uGlitch > 0.0) {
    vec2 q = gl_FragCoord.xy / uSize;
    float band = floor(q.y * (10.0 + floor(hash(uBeat) * 30.0)));
    float h = hash(band + uBeat * 7.31);
    float hit = step(1.0 - uGlitch * 0.7, h);
    float t = q.x * 0.8 - q.y * 0.5 + N.x * 0.45 + N.y * 0.35 + vZ * 0.25 - uTurn * 0.2 + hit * (h - 0.5);
    float n = mix(40.0, 5.0, hit);
    float swap = step(h, uGlitch * 0.15);
    col = mix(col, col.brg, swap);
    col = mix(col, chrome(floor(t * n) / n), max(hit, smoothstep(0.45, 0.95, uGlitch) * (1.0 - swap)));
  }

  float d = (vTh - uTune2.z) / uTune2.w;
  col += vec3(exp(-d * d) * uTune.w);
  gl_FragColor = vec4(toSrgb(col), 1.0);
}
`;

const ROTATE_CURSOR_SVG = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><g fill='none' stroke='#fff' stroke-width='4.5' stroke-linecap='round' stroke-linejoin='round'><path d='M8.5 13.3A8 8 0 0 1 22.1 10.9M23.5 18.7A8 8 0 0 1 9.9 21.1'/><path d='M24.1 13.2 24.1 8.6 19.5 12.4ZM7.9 18.8 7.9 23.5 12.5 19.6Z' fill='#fff'/><circle cx='16' cy='16' r='2'/></g><g stroke='#000' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M8.5 13.3A8 8 0 0 1 22.1 10.9M23.5 18.7A8 8 0 0 1 9.9 21.1' fill='none'/><path d='M24.1 13.2 24.1 8.6 19.5 12.4ZM7.9 18.8 7.9 23.5 12.5 19.6Z' fill='#000'/><circle cx='16' cy='16' r='1.2' fill='#000'/></g></svg>`;
const ROTATE_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(ROTATE_CURSOR_SVG)}") 16 16, grab`;

const RGB_MASKS: [boolean, boolean, boolean][] = [
  [true, false, false],
  [false, true, false],
  [false, false, true],
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const damp = (dt: number, tau: number) => 1 - Math.exp(-dt / tau);
const hash1 = (n: number) => {
  const s = 43758.5453 * Math.sin(12.9898 * n + 78.233);
  return s - Math.floor(s);
};
const hexToLinear = (hex: string): [number, number, number] => {
  const channels = [1, 3, 5].map((idx) => {
    const s = parseInt(hex.slice(idx, idx + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return [channels[0], channels[1], channels[2]];
};

interface CurvePoint {
  p: [number, number];
  t: [number, number];
  n: [number, number];
  m: [number, number];
}

function sampleCubicPath(pathStr: string, center: [number, number]): CurvePoint[] {
  const nums = pathStr.match(/-?\d*\.?\d+/g)!.map(Number);
  const segs: number[][] = [];
  for (let i = 2, x = nums[0], y = nums[1]; i + 5 < nums.length; i += 6) {
    segs.push([x, y, nums[i], nums[i + 1], nums[i + 2], nums[i + 3], nums[i + 4], nums[i + 5]]);
    x = nums[i + 4];
    y = nums[i + 5];
  }

  const pts: CurvePoint[] = [];
  for (const [x0, y0, x1, y1, x2, y2, x3, y3] of segs) {
    for (let k = 0; k <= 28; k++) {
      const u = k / 28;
      const d = 1 - u;
      const px = d * d * d * x0 + 3 * d * d * u * x1 + 3 * d * u * u * x2 + u * u * u * x3;
      const py = d * d * d * y0 + 3 * d * d * u * y1 + 3 * d * u * u * y2 + u * u * u * y3;
      const tx = 3 * d * d * (x1 - x0) + 6 * d * u * (x2 - x1) + 3 * u * u * (x3 - x2);
      const ty = 3 * d * d * (y1 - y0) + 6 * d * u * (y2 - y1) + 3 * u * u * (y3 - y2);
      pts.push({
        p: [(px - center[0]) / 100, -(py - center[1]) / 100],
        t: [tx, -ty],
        n: [0, 0],
        m: [0, 0],
      });
    }
  }

  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i].p;
    const b = pts[(i + 1) % pts.length].p;
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = Math.sign(area) || 1;

  for (const pt of pts) {
    const len = Math.hypot(pt.t[0], pt.t[1]) || 1;
    pt.n = [(sign * pt.t[1]) / len, (-sign * pt.t[0]) / len];
    pt.m = pt.n;
  }

  for (let i = 0; i < segs.length; i++) {
    const a = pts[29 * i + 28];
    const b = pts[((i + 1) % segs.length) * 29];
    const dot = a.n[0] * b.n[0] + a.n[1] * b.n[1];
    if (dot > 0.985) {
      const len = Math.hypot(a.n[0] + b.n[0], a.n[1] + b.n[1]) || 1;
      const avg: [number, number] = [(a.n[0] + b.n[0]) / len, (a.n[1] + b.n[1]) / len];
      a.n = b.n = a.m = b.m = avg;
    } else {
      const miter: [number, number] = [(a.n[0] + b.n[0]) / (1 + dot), (a.n[1] + b.n[1]) / (1 + dot)];
      a.m = b.m = miter;
    }
  }

  return pts;
}

function sampleRosetteCurve(steps = 320): CurvePoint[] {
  const pts: CurvePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * Math.PI * 2;
    const r = 0.68 + 0.27 * Math.cos(6 * th) - 0.04 * Math.cos(12 * th);
    const dr = -1.62 * Math.sin(6 * th) + 0.48 * Math.sin(12 * th);
    const cos = Math.cos(th);
    const sin = Math.sin(th);
    const px = r * cos;
    const py = r * sin;
    const tx = dr * cos - r * sin;
    const ty = dr * sin + r * cos;
    const len = Math.hypot(tx, ty) || 1;
    // Counter-clockwise contour -> outward normal is (ty, -tx) / len
    const n: [number, number] = [ty / len, -tx / len];
    pts.push({
      p: [px, py],
      t: [tx, ty],
      n,
      m: n,
    });
  }
  return pts;
}

function buildExtrudedMesh(shape: SculptureShape, depth: number, bevel: [number, number]) {
  const pts =
    shape === 'flower'
      ? sampleCubicPath(FLOWER_PATH, [99.84, 100.04])
      : shape === 'sparkle'
        ? sampleCubicPath(SPARKLE_PATH, [100, 100])
        : sampleRosetteCurve(320);

  const half = depth / 2;
  const rings: [number, number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const th = (i / 12) * (Math.PI / 2);
    rings.push([-bevel[0] * (1 - Math.sin(th)), half - bevel[0] * (1 - Math.cos(th)), th]);
  }
  for (let i = 0; i <= 12; i++) {
    const th = Math.PI / 2 + (i / 12) * (Math.PI / 2);
    rings.push([-bevel[1] * (1 - Math.sin(th)), -half + bevel[1] * (1 + Math.cos(th)), th]);
  }

  const stride = pts.length;
  const verts = new Float32Array((rings.length * stride + 2) * 7);
  let offset = 0;

  for (const [inset, z, th] of rings) {
    const s = Math.sin(th);
    const c = Math.cos(th);
    for (const pt of pts) {
      verts.set(
        [pt.p[0] + pt.m[0] * inset, pt.p[1] + pt.m[1] * inset, z, s * pt.n[0], s * pt.n[1], c, th],
        offset
      );
      offset += 7;
    }
  }

  const centerTop = rings.length * stride;
  verts.set([0, 0, half, 0, 0, 1, 0, 0, 0, -half, 0, 0, -1, Math.PI], offset);

  const idx: number[] = [];
  const at = (r: number, p: number) => r * stride + p;
  for (let p = 0; p < stride - 1; p++) {
    idx.push(centerTop, at(0, p), at(0, p + 1));
    idx.push(centerTop + 1, at(rings.length - 1, p + 1), at(rings.length - 1, p));
    for (let r = 0; r < rings.length - 1; r++) {
      idx.push(at(r, p), at(r, p + 1), at(r + 1, p + 1));
      idx.push(at(r, p), at(r + 1, p + 1), at(r + 1, p));
    }
  }

  return { verts, idx: new Uint16Array(idx) };
}

function createRenderer(canvas: HTMLCanvasElement, spec: SculptureSpec) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Shader creation failed');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) || 'Shader compile error');
    }
    return shader;
  };

  let program: WebGLProgram;
  try {
    const vs = compile(gl.VERTEX_SHADER, VERT_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SHADER);
    const p = gl.createProgram();
    if (!p) return null;
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    program = p;
  } catch {
    return null;
  }

  gl.useProgram(program);

  const { verts, idx } = buildExtrudedMesh(spec.shape, spec.depth, spec.bevel);
  const vbo = gl.createBuffer();
  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

  const bindAttr = (name: string, size: number, offset: number) => {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, offset);
  };
  bindAttr('aPos', 3, 0);
  bindAttr('aNor', 3, 12);
  bindAttr('aTh', 1, 24);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uMV = u('uMV');
  const uP = u('uP');
  const uN = u('uN');
  const uShift = u('uShift');
  const uGlitch = u('uGlitch');
  const uBeat = u('uBeat');
  const uTurn = u('uTurn');
  const uSize = u('uSize');
  const uFill = u('uFill');

  gl.uniform3fv(u('uFace'), hexToLinear(spec.face));
  gl.uniform3fv(u('uDeep'), hexToLinear(spec.deep));
  gl.uniform3fv(u('uPale'), hexToLinear(spec.pale));

  const keyLen = Math.hypot(...LIGHTING.key);
  gl.uniform3fv(
    u('uKey'),
    LIGHTING.key.map((k) => k / keyLen)
  );
  gl.uniform4f(
    u('uTune'),
    LIGHTING.keyRamp[0],
    LIGHTING.keyRamp[1],
    LIGHTING.paleness,
    LIGHTING.rim
  );
  gl.uniform4f(
    u('uTune2'),
    LIGHTING.floor[0],
    LIGHTING.floor[1],
    LIGHTING.rimAt,
    LIGHTING.rimWidth
  );
  gl.uniform1f(u('uLift'), LIGHTING.lift);
  gl.uniform1f(u('uHalf'), spec.depth / 2);

  const tiltX = (spec.tilt[0] * Math.PI) / 180;
  const tiltY = (spec.tilt[1] * Math.PI) / 180;
  const [left, right, bottom, top] = spec.frame;
  const nearScale = 0.1 / LIGHTING.distance;
  const [l, r, b, t] = [left * nearScale, right * nearScale, bottom * nearScale, top * nearScale];

  gl.uniformMatrix4fv(
    uP,
    false,
    [
      0.2 / (r - l),
      0,
      0,
      0,
      0,
      0.2 / (t - b),
      0,
      0,
      (r + l) / (r - l),
      (t + b) / (t - b),
      -1.0040080160320641,
      -1,
      0,
      0,
      -0.20040080160320642,
      0,
    ]
  );

  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  let dpr = 1;
  const paperRgb: [number, number, number] = [11 / 255, 22 / 255, 44 / 255];

  const drawMesh = () => gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);

  return {
    resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uSize, w, h);
    },
    draw(angle: number, glitch = 0, beat = 0) {
      const [cx, sx, cy, sy, cz, sz] = [
        Math.cos(tiltX),
        Math.sin(tiltX),
        Math.cos(tiltY),
        Math.sin(tiltY),
        Math.cos(angle),
        Math.sin(angle),
      ];
      const base = [
        [cy, 0, sy],
        [sx * sy, cx, -sx * cy],
        [-cx * sy, sx, cx * cy],
      ];
      const m = base.map((row) => [row[0] * cz + row[1] * sz, -row[0] * sz + row[1] * cz, row[2]]);

      gl.uniformMatrix4fv(
        uMV,
        false,
        [
          m[0][0], m[1][0], m[2][0], 0,
          m[0][1], m[1][1], m[2][1], 0,
          m[0][2], m[1][2], m[2][2], 0,
          0, 0, -LIGHTING.distance, 1,
        ]
      );
      gl.uniformMatrix3fv(
        uN,
        false,
        [
          m[0][0], m[1][0], m[2][0],
          m[0][1], m[1][1], m[2][1],
          m[0][2], m[1][2], m[2][2],
        ]
      );
      gl.uniform1f(uGlitch, glitch);
      gl.uniform1f(uBeat, beat % 1000);
      gl.uniform1f(uTurn, angle % 10);

      gl.disable(gl.SCISSOR_TEST);
      gl.colorMask(true, true, true, true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(uShift, 0, 0);

      if (glitch < 0.02) {
        drawMesh();
        return;
      }

      const { width, height } = canvas;
      const px = 2 / width;
      const split = 6 * glitch * dpr * px;
      const slices = glitch > 0.35 ? 3 + Math.floor(5 * hash1(beat)) : 1;

      gl.enable(gl.SCISSOR_TEST);
      let y = 0;
      for (let i = 0; i < slices && y < height; i++) {
        const sliceH =
          i === slices - 1
            ? height - y
            : Math.round((height * (0.4 + 1.2 * hash1(beat + 7.1 * i))) / slices);
        const jitterX =
          hash1(1.7 * beat + i) < 0.5
            ? (2 * hash1(2.3 * beat + i) - 1) * glitch * 40 * dpr * px
            : 0;
        const shifts = [jitterX + split, jitterX, jitterX - split];

        gl.scissor(0, y, width, Math.max(1, sliceH));

        gl.disable(gl.DEPTH_TEST);
        gl.uniform4f(uFill, paperRgb[0], paperRgb[1], paperRgb[2], 1);
        for (const sh of shifts) {
          gl.uniform2f(uShift, sh, 0);
          drawMesh();
        }
        gl.uniform4f(uFill, 0, 0, 0, 0);
        gl.enable(gl.DEPTH_TEST);

        RGB_MASKS.forEach(([r, g, b], idxChannel) => {
          gl.colorMask(r, g, b, false);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.uniform2f(uShift, shifts[idxChannel], 0);
          drawMesh();
        });

        gl.colorMask(true, true, true, true);
        y += sliceH;
      }
      gl.disable(gl.SCISSOR_TEST);
    },
    destroy() {
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteProgram(program);
    },
  };
}

function fallbackPathForShape(shape: SculptureShape): string {
  if (shape === 'flower') return FLOWER_PATH;
  if (shape === 'sparkle') return SPARKLE_PATH;
  return ROSETTE_SVG_PATH;
}

export default function PlasticSculpture({ spec }: { spec: SculptureSpec }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<HTMLSpanElement>(null);
  const fallbackRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const handle = handleRef.current;
    const fallback = fallbackRef.current;
    if (!canvas || !handle || !fallback) return;

    const showFallback = () => {
      canvas.style.opacity = '0';
      handle.hidden = true;
      fallback.hidden = false;
    };

    const renderer = createRenderer(canvas, spec);
    if (!renderer) {
      showFallback();
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const baseSpeed = reducedMotion ? 0 : (-2 * Math.PI) / spec.turnSeconds;
    let angle = 0;
    let extraVel = 0;
    let vel = baseSpeed;
    let glitch = 0;
    let lastTime = 0;
    let drag: { id: number; at: number; was: number } | null = null;
    let visible = true;
    let lost = false;
    let rafId = 0;
    let needsDraw = true;
    let revealed = false;

    const [fl, fr, fb, ft] = spec.frame;

    const renderFrame = (now: number) => {
      rafId = 0;
      if (
        !needsDraw &&
        !drag &&
        glitch === 0 &&
        Math.abs(baseSpeed + extraVel) < 0.15 &&
        now - lastTime < 13
      ) {
        if (!reducedMotion && visible && !lost) rafId = requestAnimationFrame(renderFrame);
        return;
      }

      needsDraw = false;
      const rawDt = lastTime ? (now - lastTime) / 1000 : 0;
      const dt = Math.min(0.1, rawDt);
      lastTime = now;

      if (drag) {
        if (dt > 0) {
          vel += ((angle - drag.was) / dt - vel) * damp(dt, 0.06);
        }
        drag.was = angle;
      } else {
        extraVel *= Math.exp(-rawDt / 0.8);
        vel = baseSpeed + extraVel;
        angle += vel * dt;
      }

      const targetGlitch = reducedMotion ? 0 : clamp((Math.abs(vel) - 1.5) / 8, 0, 1);
      glitch += (targetGlitch - glitch) * damp(dt, targetGlitch > glitch ? 0.05 : 0.25);
      if (targetGlitch === 0 && glitch < 0.01) glitch = 0;

      renderer.draw(angle, glitch, Math.floor(now / 80));

      if (!revealed) {
        revealed = true;
        canvas.style.opacity = '1';
        handle.hidden = false;
      }

      if (!reducedMotion && visible && !lost) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const schedule = () => {
      if (!rafId && visible && !lost) rafId = requestAnimationFrame(renderFrame);
    };

    const impulse = (delta: number, gain = 0.012) => {
      if (!reducedMotion && visible) {
        extraVel = clamp(extraVel - gain * delta * spec.scrollDirection, -24, 24);
        schedule();
      }
    };

    let lastWheelAt = -Infinity;
    let lastTouchAt = -Infinity;
    let lastTouchY: number | null = null;
    let lastScrollY = window.scrollY;

    const onWheel = (e: WheelEvent) => {
      lastWheelAt = e.timeStamp;
      const mult = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      impulse(e.deltaY * mult, 0.012);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        lastTouchY = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (drag || e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      if (lastTouchY !== null) {
        const dy = lastTouchY - y;
        if (Math.abs(dy) > 0.5) {
          lastTouchAt = e.timeStamp;
          // Responsive tactile spin during phone touch scrolling
          impulse(dy * 1.45, 0.016);
        }
      }
      lastTouchY = y;
    };

    const onTouchEnd = () => {
      lastTouchY = null;
    };

    const onScroll = (e: Event) => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (e.timeStamp - lastWheelAt > 180 && e.timeStamp - lastTouchAt > 120) {
        impulse(dy, 0.015);
      }
    };

    const pointerAngle = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const dx = e.clientX - (rect.left + (-rect.width * fl) / (fr - fl));
      const dy = e.clientY - (rect.top + (rect.height * ft) / (ft - fb));
      return { a: Math.atan2(dy, dx), near: Math.hypot(dx, dy) < 12 };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!drag && e.button === 0) {
        e.preventDefault();
        try {
          handle.setPointerCapture(e.pointerId);
        } catch {
          // ignore capture failure
        }
        drag = { id: e.pointerId, at: pointerAngle(e).a, was: angle };
        extraVel = 0;
        schedule();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (drag?.id !== e.pointerId) return;
      const { a, near } = pointerAngle(e);
      let delta = a - drag.at;
      delta -= 2 * Math.round(delta / (2 * Math.PI)) * Math.PI;
      drag.at = a;
      if (!near) {
        angle -= delta;
        schedule();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (drag?.id === e.pointerId) {
        drag = null;
        extraVel = reducedMotion ? 0 : clamp(vel - baseSpeed, -24, 24);
        schedule();
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });

    const ro = new ResizeObserver(() => {
      renderer.resize();
      needsDraw = true;
      schedule();
    });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      cancelAnimationFrame(rafId);
      showFallback();
    };

    renderer.resize();
    schedule();

    canvas.addEventListener('webglcontextlost', onContextLost);
    handle.addEventListener('pointerdown', onPointerDown);
    handle.addEventListener('pointermove', onPointerMove);
    handle.addEventListener('pointerup', onPointerUp);
    handle.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    io.observe(canvas);
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      handle.removeEventListener('pointerdown', onPointerDown);
      handle.removeEventListener('pointermove', onPointerMove);
      handle.removeEventListener('pointerup', onPointerUp);
      handle.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
      ro.disconnect();
      renderer.destroy();
    };
  }, [spec]);

  return (
    <>
      <div
        className={`portfolio-plastic portfolio-plastic--${spec.corner}`}
        style={{
          width: `calc(var(${spec.sizeVar}) * ${spec.widthMult})`,
          height: `calc(var(${spec.sizeVar}) * ${spec.heightMult})`,
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            opacity: 0,
            transition: 'opacity 0.8s ease',
          }}
        />
        <span
          ref={handleRef}
          hidden
          title="Grab to spin"
          style={{
            position: 'absolute',
            left: spec.handleOffset.left,
            top: spec.handleOffset.top,
            width: spec.handleOffset.size,
            height: spec.handleOffset.size,
            borderRadius: '50%',
            pointerEvents: 'auto',
            touchAction: 'pan-y',
            cursor: ROTATE_CURSOR,
          }}
        />
      </div>

      <span
        ref={fallbackRef}
        hidden
        className={`portfolio-sculpture-fallback portfolio-sculpture-fallback--${spec.corner}`}
        style={{ color: spec.face }}
      >
        <svg viewBox="0 0 200 200" fill="currentColor" width="100%" height="100%">
          <path d={fallbackPathForShape(spec.shape)} />
        </svg>
      </span>
    </>
  );
}
