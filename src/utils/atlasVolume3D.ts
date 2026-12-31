import * as THREE from 'three';

export interface SolidFigureAssets {
  group: THREE.Group;
  frontMat: THREE.MeshPhysicalMaterial;
  backMat: THREE.MeshPhysicalMaterial;
  sideMat: THREE.MeshStandardMaterial;
  isCutoutOverlay: boolean;
  geometries: THREE.BufferGeometry[];
  textures: THREE.Texture[];
  /** Query the exact sculpted anterior/posterior Z surface at normalized (xPct, yPct) 0..100 */
  sampleSurfaceZ: (xPct: number, yPct: number, isBack: boolean) => number;
}

export interface SolidFigureOptions {
  anteriorSrc: string;
  posteriorSrc: string;
  width: number;
  height: number;
  isSkeletal?: boolean;
  isNervous?: boolean;
  isVascular?: boolean;
  maxAnisotropy?: number;
  initialOpacity?: number;
  /** Render nervous/vascular as a single solid opaque 3D body (no see-through cutout layering) */
  solidMode?: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Realistic piecewise anatomical half-depth curve along vertical axis v (0 = head top, 1 = feet)
 * so the skull, chest, gluteals, thighs, and calves sculpt into authentic solid human volume.
 */
function anatomicalDepthFactor(v: number, isBack: boolean): number {
  let base = 0.22;
  if (v < 0.16) {
    base = 0.21 + 0.085 * Math.sin((v / 0.16) * Math.PI);
  } else if (v < 0.21) {
    const t = (v - 0.16) / 0.05;
    base = THREE.MathUtils.lerp(0.21, 0.165, Math.sin(t * Math.PI));
  } else if (v < 0.39) {
    const t = (v - 0.21) / 0.18;
    base = 0.24 + 0.125 * Math.sin(t * Math.PI);
    if (isBack) base += 0.025 * Math.sin(t * Math.PI);
    else base += 0.038 * smoothstep(0.24, 0.32, v) * (1 - smoothstep(0.32, 0.39, v));
  } else if (v < 0.50) {
    const t = (v - 0.39) / 0.11;
    base = THREE.MathUtils.lerp(0.28, 0.255, t) - 0.035 * Math.sin(t * Math.PI);
    if (isBack) base -= 0.035 * Math.sin(t * Math.PI);
  } else if (v < 0.61) {
    const t = (v - 0.50) / 0.11;
    base = 0.255 + (isBack ? 0.105 : 0.05) * Math.sin(t * Math.PI);
  } else if (v < 0.77) {
    const t = (v - 0.61) / 0.16;
    base = THREE.MathUtils.lerp(0.24, 0.16, t);
  } else if (v < 0.92) {
    const t = (v - 0.77) / 0.15;
    const calf = (isBack ? 0.058 : 0.022) * Math.sin(smoothstep(0.08, 0.75, t) * Math.PI);
    base = THREE.MathUtils.lerp(0.16, 0.1, t) + calf;
  } else {
    base = THREE.MathUtils.lerp(0.1, 0.068, (v - 0.92) / 0.08);
  }
  return base;
}

/**
 * Flood-fills from all image borders to separate studio-white background cleanly
 * without punching holes inside light muscle fascia, tendons, or ivory bone highlights.
 */
function buildForegroundMask(
  pixels: Uint8ClampedArray,
  w: number,
  h: number,
  isSkeletal: boolean
): Uint8Array {
  const isBg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBackgroundColor = (idx: number) => {
    const p = idx * 4;
    const r = pixels[p];
    const g = pixels[p + 1];
    const b = pixels[p + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    return luma >= (isSkeletal ? 238 : 234) && chroma <= (isSkeletal ? 18 : 22);
  };

  const tryPush = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (isBg[idx]) return;
    if (!isBackgroundColor(idx)) return;
    isBg[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) tryPush(x - 1, y);
    if (x + 1 < w) tryPush(x + 1, y);
    if (y > 0) tryPush(x, y - 1);
    if (y + 1 < h) tryPush(x, y + 1);
  }

  // For skeletal figures, also clear interior pure-white gaps (between ribs & pelvis foramina)
  if (isSkeletal) {
    for (let i = 0; i < w * h; i++) {
      if (isBg[i]) continue;
      const p = i * 4;
      const r = pixels[p];
      const g = pixels[p + 1];
      const b = pixels[p + 2];
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma >= 246 && chroma <= 8) {
        isBg[i] = 1;
      }
    }
  }

  const fg = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) fg[i] = isBg[i] ? 0 : 1;
  return fg;
}

/**
 * 2-pass Chamfer Euclidean Distance Transform (distance inward from silhouette edge).
 */
function computeDistanceField(fg: Uint8Array, w: number, h: number): Float32Array {
  const dist = new Float32Array(w * h);
  const INF = 1e6;
  for (let i = 0; i < w * h; i++) dist[i] = fg[i] ? INF : 0;

  const diag = 1.4142;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let d = dist[i];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, dist[i - 1] + 1);
      if (y > 0) d = Math.min(d, dist[i - w] + 1);
      if (x > 0 && y > 0) d = Math.min(d, dist[i - w - 1] + diag);
      if (x + 1 < w && y > 0) d = Math.min(d, dist[i - w + 1] + diag);
      dist[i] = d;
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      let d = dist[i];
      if (d === 0) continue;
      if (x + 1 < w) d = Math.min(d, dist[i + 1] + 1);
      if (y + 1 < h) d = Math.min(d, dist[i + w] + 1);
      if (x + 1 < w && y + 1 < h) d = Math.min(d, dist[i + w + 1] + diag);
      if (x > 0 && y + 1 < h) d = Math.min(d, dist[i + w - 1] + diag);
      dist[i] = d;
    }
  }
  return dist;
}

/**
 * Computes a rounded elliptical anatomical heightfield with smooth edge roll-off
 * (meeting z = 0 smoothly with zero boxy rim shelves).
 */
function buildSculptedHeightfield(
  dist: Float32Array,
  pixels: Uint8ClampedArray,
  fg: Uint8Array,
  w: number,
  h: number,
  isBack: boolean,
  isSkeletal: boolean,
  isCutoutOverlay: boolean
): Float32Array {
  const height = new Float32Array(w * h);

  const maxPerRow = new Float32Array(h);
  for (let y = 0; y < h; y++) {
    let m = 1;
    for (let x = 0; x < w; x++) {
      const d = dist[y * w + x];
      if (d > m) m = d;
    }
    maxPerRow[y] = m;
  }

  // Slight nested layering offsets so Skeletal < Vascular < Nervous < Muscular never Z-fight in X-Ray mode
  const depthScale = isSkeletal ? 0.68 : isCutoutOverlay ? 0.84 : 1.0;

  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const depth = anatomicalDepthFactor(v, isBack) * depthScale;
    const rowScale = isSkeletal
      ? Math.max(3.0, maxPerRow[y] * 0.5)
      : Math.max(6.5, maxPerRow[y] * 0.82);

    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!fg[i]) continue;

      const d = dist[i];
      const norm = Math.min(1, d / rowScale);
      // Smooth rounded ellipse meeting z = 0 cleanly at silhouette boundary
      const roundProfile = Math.sqrt(Math.max(0, 1 - (1 - norm) * (1 - norm)));

      const p = i * 4;
      const luma = (0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2]) / 255;
      const micro = isSkeletal ? (luma - 0.5) * 0.04 : (0.62 - luma) * 0.042;

      height[i] = Math.max(0.004, roundProfile * depth + micro * roundProfile);
    }
  }

  // 3 smoothing passes inside foreground for organic sculptural surfaces
  const temp = new Float32Array(w * h);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!fg[i]) {
          temp[i] = 0;
          continue;
        }
        let sum = height[i] * 2;
        let wt = 2;
        const nbs = [i - 1, i + 1, i - w, i + w];
        for (let k = 0; k < 4; k++) {
          const n = nbs[k];
          if (fg[n]) {
            sum += height[n];
            wt += 1;
          }
        }
        temp[i] = sum / wt;
      }
    }
    height.set(temp);
  }

  // Force boundary edge height softly toward 0 so front & back shells kiss cleanly
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!fg[i]) continue;
      if (!fg[i - 1] || !fg[i + 1] || !fg[i - w] || !fg[i + w]) {
        height[i] = Math.min(height[i], 0.014);
      }
    }
  }

  return height;
}

/**
 * Generates a subtle high-res bumpMap texture from luminance for specular striation highlights.
 */
function buildReliefTexture(img: HTMLImageElement, maxAniso: number): THREE.CanvasTexture {
  const maxDim = 1024;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 768) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 1024) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, w, h);
    const id = ctx.getImageData(0, 0, w, h);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const c = Math.max(0, Math.min(255, (l - 128) * 1.35 + 128));
      d[i] = c;
      d[i + 1] = c;
      d[i + 2] = c;
    }
    ctx.putImageData(id, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = Math.max(1, Math.min(maxAniso, 8));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a high-res alpha-clean color texture:
 * - Muscular: keys out exterior white background + dilates edge RGB to eliminate white halo edges.
 * - Skeletal: keys out exterior white + pure-white rib/pelvis holes cleanly.
 * - Cardiovascular / Nervous: makes the cream/white body silhouette translucent so ONLY the
 *   crisp red/blue vessels & heart and golden brain/nerves stand out solidly inside X-Ray mode!
 */
function buildColorTexture(
  img: HTMLImageElement,
  maxAniso: number,
  mode: 'muscular' | 'skeletal' | 'vascular' | 'nervous',
  solidMode = false
): THREE.CanvasTexture {
  const maxDim = 1280;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 768) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 1024) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Step 1: Flood-fill exterior studio white background so we never poke holes in bright tendon fascia
  const isBg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isPureWhiteBg = (p: number) => {
    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    return luma >= 236 && chroma <= 20;
  };

  const tryPush = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (isBg[idx]) return;
    if (!isPureWhiteBg(idx * 4)) return;
    isBg[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) tryPush(x - 1, y);
    if (x + 1 < w) tryPush(x + 1, y);
    if (y > 0) tryPush(x, y - 1);
    if (y + 1 < h) tryPush(x, y + 1);
  }

  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;

    if (isBg[i]) {
      d[p + 3] = 0;
      continue;
    }

    if (mode === 'skeletal') {
      // Open pure-neutral interior gaps between ribs/forearms/pelvis while preserving warm ivory bones
      if (luma >= 246 && chroma <= 8) {
        d[p + 3] = 0;
      } else if (luma >= 232 && chroma <= 12) {
        d[p + 3] = Math.round(((246 - luma) / 14) * 255);
      }
    } else if (mode === 'vascular' || mode === 'nervous') {
      if (solidMode) {
        // Solid standalone mode: keep the anatomical silhouette completely opaque so there is zero
        // see-through double-layering when rotating 360°, while subtly toning pale background skin
        // into a clean slate-neutral contrast surface so red/blue vessels & golden nerves pop!
        const x = i % w;
        const y = (i - x) / w;
        const nearBg =
          (x > 0 && isBg[i - 1]) ||
          (x + 1 < w && isBg[i + 1]) ||
          (y > 0 && isBg[i - w]) ||
          (y + 1 < h && isBg[i + w]);
        if (nearBg && luma >= 210 && chroma <= 28) {
          d[p + 3] = Math.round(Math.max(0, (238 - luma) / 28) * 255);
        } else if (mode === 'vascular' && chroma > 22) {
          d[p] = Math.min(255, Math.round(r * 1.06));
          d[p + 1] = Math.round(g * 0.94);
          d[p + 2] = Math.min(255, Math.round(b * 1.06));
        } else if (mode === 'nervous' && chroma > 20) {
          d[p] = Math.min(255, Math.round(r * 1.08));
          d[p + 1] = Math.min(255, Math.round(g * 1.04));
          d[p + 2] = Math.round(b * 0.82);
        }
      } else {
        // X-Ray overlay mode: key out cream/light-gray body silhouette
        if (chroma <= 22 && luma >= 205) {
          const tint = luma >= 228 ? 0 : Math.round(((228 - luma) / 23) * 30);
          d[p + 3] = tint;
        } else if (chroma <= 34 && luma >= 188) {
          const satFactor = Math.max(0, (chroma - 16) / 18);
          const darkFactor = Math.max(0, (220 - luma) / 32);
          d[p + 3] = Math.round(Math.min(1, Math.max(satFactor, darkFactor)) * 255);
        } else if (mode === 'vascular' && chroma > 22) {
          d[p] = Math.min(255, Math.round(r * 1.04));
          d[p + 1] = Math.round(g * 0.96);
          d[p + 2] = Math.min(255, Math.round(b * 1.04));
        } else if (mode === 'nervous' && chroma > 20) {
          d[p] = Math.min(255, Math.round(r * 1.06));
          d[p + 1] = Math.min(255, Math.round(g * 1.02));
          d[p + 2] = Math.round(b * 0.88);
        }
      }
    } else if (mode === 'muscular') {
      // Soft feather ONLY on bright neutral perimeter pixels bordering the background
      const x = i % w;
      const y = (i - x) / w;
      const nearBg =
        (x > 0 && isBg[i - 1]) ||
        (x + 1 < w && isBg[i + 1]) ||
        (y > 0 && isBg[i - w]) ||
        (y + 1 < h && isBg[i + w]);
      if (nearBg && luma >= 210 && chroma <= 28) {
        d[p + 3] = Math.round(Math.max(0, (238 - luma) / 28) * 255);
      }
    }
  }

  // Step 2: Color-bleed RGB outward into transparent pixels (eliminates white halo edges on mipmaps!)
  if (mode === 'muscular' || mode === 'skeletal' || solidMode) {
    const copy = new Uint8ClampedArray(d);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const p = i * 4;
        if (copy[p + 3] > 24) continue;
        let rs = 0;
        let gs = 0;
        let bs = 0;
        let cnt = 0;
        const offs = [-4, 4, -w * 4, w * 4];
        for (let k = 0; k < 4; k++) {
          const np = p + offs[k];
          if (copy[np + 3] > 180) {
            rs += copy[np];
            gs += copy[np + 1];
            bs += copy[np + 2];
            cnt++;
          }
        }
        if (cnt > 0) {
          d[p] = Math.round(rs / cnt);
          d[p + 1] = Math.round(gs / cnt);
          d[p + 2] = Math.round(bs / cnt);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, Math.min(maxAniso, 8));
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Constructs a smooth, closed 3D relief shell geometry with rounded side skirts.
 */
function buildReliefSurfaceGeometry(
  fg: Uint8Array,
  height: Float32Array,
  pixels: Uint8ClampedArray,
  w: number,
  h: number,
  worldW: number,
  worldH: number,
  isBack: boolean,
  edgeWallColor: THREE.Color,
  includeSideRim: boolean
): {
  surfaceGeo: THREE.BufferGeometry;
  rimGeo: THREE.BufferGeometry;
} {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const vertexMap = new Int32Array(w * h).fill(-1);

  const getOrAddVert = (x: number, y: number, zVal: number): number => {
    const i = y * w + x;
    if (vertexMap[i] !== -1) return vertexMap[i];

    const u = x / (w - 1);
    const v = y / (h - 1);

    const px = ((isBack ? 1 - u : u) - 0.5) * worldW;
    const py = (0.5 - v) * worldH;
    const pz = isBack ? -zVal : zVal;

    const vi = positions.length / 3;
    positions.push(px, py, pz);
    uvs.push(u, 1 - v);
    vertexMap[i] = vi;
    return vi;
  };

  // Emit triangles cleanly for interior foreground quads so zero stray white slivers jut out
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      const i00 = y * w + x;
      const i10 = i00 + 1;
      const i01 = i00 + w;
      const i11 = i01 + 1;

      if (!(fg[i00] && fg[i10] && fg[i01] && fg[i11])) continue;

      const v00 = getOrAddVert(x, y, height[i00]);
      const v10 = getOrAddVert(x + 1, y, height[i10]);
      const v01 = getOrAddVert(x, y + 1, height[i01]);
      const v11 = getOrAddVert(x + 1, y + 1, height[i11]);

      if (isBack) {
        indices.push(v00, v10, v01);
        indices.push(v10, v11, v01);
      } else {
        indices.push(v00, v01, v10);
        indices.push(v10, v01, v11);
      }
    }
  }

  const surfaceGeo = new THREE.BufferGeometry();
  surfaceGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  surfaceGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  surfaceGeo.setIndex(indices);
  surfaceGeo.computeVertexNormals();

  const rimPos: number[] = [];
  const rimCols: number[] = [];

  if (includeSideRim) {
    const pushRimQuad = (
      ax: number,
      ay: number,
      az: number,
      bx: number,
      by: number,
      bz: number,
      pxIdx: number
    ) => {
      const p = pxIdx * 4;
      const r = Math.min(1, (pixels[p] / 255) * 0.45 + edgeWallColor.r * 0.55);
      const g = Math.min(1, (pixels[p + 1] / 255) * 0.45 + edgeWallColor.g * 0.55);
      const b = Math.min(1, (pixels[p + 2] / 255) * 0.45 + edgeWallColor.b * 0.55);

      if (!isBack) {
        rimPos.push(ax, ay, az, bx, by, bz, ax, ay, 0);
        rimPos.push(bx, by, bz, bx, by, 0, ax, ay, 0);
      } else {
        rimPos.push(bx, by, bz, ax, ay, az, ax, ay, 0);
        rimPos.push(bx, by, bz, ax, ay, 0, bx, by, 0);
      }
      for (let k = 0; k < 6; k++) rimCols.push(r, g, b);
    };

    const toWorld = (x: number, y: number, zVal: number): [number, number, number] => {
      const u = x / (w - 1);
      const v = y / (h - 1);
      return [
        ((isBack ? 1 - u : u) - 0.5) * worldW,
        (0.5 - v) * worldH,
        isBack ? -zVal : zVal
      ];
    };

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!fg[i]) continue;
        const checkEdge = (
          nx: number,
          ny: number,
          x1: number,
          y1: number,
          x2: number,
          y2: number
        ) => {
          if (fg[ny * w + nx]) return;
          const zA = Math.max(0.014, height[y1 * w + x1] || height[i]);
          const zB = Math.max(0.014, height[y2 * w + x2] || height[i]);
          const [ax, ay, az] = toWorld(x1, y1, zA);
          const [bx, by, bz] = toWorld(x2, y2, zB);
          pushRimQuad(ax, ay, az, bx, by, bz, i);
        };
        checkEdge(x - 1, y, x, y, x, y + 1);
        checkEdge(x + 1, y, x + 1, y + 1, x + 1, y);
        checkEdge(x, y - 1, x + 1, y, x, y);
        checkEdge(x, y + 1, x, y + 1, x + 1, y + 1);
      }
    }
  }

  const rimGeo = new THREE.BufferGeometry();
  rimGeo.setAttribute('position', new THREE.Float32BufferAttribute(rimPos, 3));
  rimGeo.setAttribute('color', new THREE.Float32BufferAttribute(rimCols, 3));
  if (rimPos.length > 0) rimGeo.computeVertexNormals();

  return { surfaceGeo, rimGeo };
}

/**
 * Generates a full SOLID, DOUBLE-SIDED, SCULPTED 3D ANATOMICAL FIGURE directly from
 * matched high-resolution anterior & posterior plates. Zero SVGs, zero white halos!
 */
export async function buildSolidAnatomicalFigure(
  opts: SolidFigureOptions
): Promise<SolidFigureAssets> {
  const {
    anteriorSrc,
    posteriorSrc,
    width,
    height,
    isSkeletal = false,
    isNervous = false,
    isVascular = false,
    maxAnisotropy = 4,
    initialOpacity = 1,
    solidMode = false
  } = opts;

  const isCutoutOverlay = !solidMode && (isNervous || isVascular);
  const colorMode = isSkeletal
    ? 'skeletal'
    : isVascular
    ? 'vascular'
    : isNervous
    ? 'nervous'
    : 'muscular';

  const [frontImg, backImg] = await Promise.all([loadImage(anteriorSrc), loadImage(posteriorSrc)]);

  const gw = 120;
  const gh = 160;

  const sampleCanvas = (img: HTMLImageElement) => {
    const c = document.createElement('canvas');
    c.width = gw;
    c.height = gh;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, gw, gh);
    return ctx.getImageData(0, 0, gw, gh).data;
  };

  const frontPixels = sampleCanvas(frontImg);
  const backPixels = sampleCanvas(backImg);

  const frontFg = buildForegroundMask(frontPixels, gw, gh, isSkeletal);
  const backFg = buildForegroundMask(backPixels, gw, gh, isSkeletal);

  const frontDist = computeDistanceField(frontFg, gw, gh);
  const backDist = computeDistanceField(backFg, gw, gh);

  const frontH = buildSculptedHeightfield(
    frontDist,
    frontPixels,
    frontFg,
    gw,
    gh,
    false,
    isSkeletal,
    isCutoutOverlay
  );
  const backH = buildSculptedHeightfield(
    backDist,
    backPixels,
    backFg,
    gw,
    gh,
    true,
    isSkeletal,
    isCutoutOverlay
  );

  const edgeColor = isSkeletal
    ? new THREE.Color('#c8ba9d')
    : isNervous
    ? new THREE.Color('#b89b48')
    : isVascular
    ? new THREE.Color('#8c2f39')
    : new THREE.Color('#7f2222');

  // Skip opaque outer side-wall slab on vascular/nervous so you see straight through empty silhouette space!
  const includeRim = !isCutoutOverlay;

  const frontMeshData = buildReliefSurfaceGeometry(
    frontFg,
    frontH,
    frontPixels,
    gw,
    gh,
    width,
    height,
    false,
    edgeColor,
    includeRim
  );
  const backMeshData = buildReliefSurfaceGeometry(
    backFg,
    backH,
    backPixels,
    gw,
    gh,
    width,
    height,
    true,
    edgeColor,
    includeRim
  );

  const frontTex = buildColorTexture(frontImg, maxAnisotropy, colorMode, solidMode);
  const backTex = buildColorTexture(backImg, maxAnisotropy, colorMode, solidMode);
  const frontBump = buildReliefTexture(frontImg, maxAnisotropy);
  const backBump = buildReliefTexture(backImg, maxAnisotropy);

  const roughness = isSkeletal ? 0.62 : isVascular ? 0.34 : isNervous ? 0.4 : 0.46;
  const clearcoat = isSkeletal ? 0.1 : isVascular ? 0.44 : isNervous ? 0.3 : 0.22;

  const frontMat = new THREE.MeshPhysicalMaterial({
    map: frontTex,
    bumpMap: frontBump,
    bumpScale: isSkeletal ? 0.024 : 0.03,
    roughness,
    metalness: 0.04,
    clearcoat,
    clearcoatRoughness: 0.36,
    transparent: initialOpacity < 0.99 || isCutoutOverlay,
    alphaTest: isCutoutOverlay ? 0.28 : 0.18,
    opacity: initialOpacity,
    side: isCutoutOverlay ? THREE.DoubleSide : THREE.FrontSide
  });

  const backMat = new THREE.MeshPhysicalMaterial({
    map: backTex,
    bumpMap: backBump,
    bumpScale: isSkeletal ? 0.024 : 0.03,
    roughness,
    metalness: 0.04,
    clearcoat,
    clearcoatRoughness: 0.36,
    transparent: initialOpacity < 0.99 || isCutoutOverlay,
    alphaTest: isCutoutOverlay ? 0.28 : 0.18,
    opacity: initialOpacity,
    side: isCutoutOverlay ? THREE.DoubleSide : THREE.FrontSide
  });

  const sideMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: roughness + 0.12,
    metalness: 0.04,
    transparent: initialOpacity < 0.99,
    opacity: initialOpacity,
    side: THREE.DoubleSide
  });

  const group = new THREE.Group();
  const frontMesh = new THREE.Mesh(frontMeshData.surfaceGeo, frontMat);
  const backMesh = new THREE.Mesh(backMeshData.surfaceGeo, backMat);
  group.add(frontMesh, backMesh);

  if (includeRim) {
    const frontRim = new THREE.Mesh(frontMeshData.rimGeo, sideMat);
    const backRim = new THREE.Mesh(backMeshData.rimGeo, sideMat);
    group.add(frontRim, backRim);
  }

  const sampleSurfaceZ = (xPct: number, yPct: number, isBack: boolean): number => {
    const u = Math.max(0, Math.min(1, xPct / 100));
    const v = Math.max(0, Math.min(1, yPct / 100));
    const gx = Math.round(u * (gw - 1));
    const gy = Math.round(v * (gh - 1));
    const idx = gy * gw + gx;
    const hVal = isBack ? backH[idx] : frontH[idx];
    const fallback = anatomicalDepthFactor(v, isBack) * (isSkeletal ? 0.62 : 0.86);
    return isBack ? -(Math.max(0.08, hVal || fallback)) : Math.max(0.08, hVal || fallback);
  };

  return {
    group,
    frontMat,
    backMat,
    sideMat,
    isCutoutOverlay,
    geometries: [
      frontMeshData.surfaceGeo,
      backMeshData.surfaceGeo,
      frontMeshData.rimGeo,
      backMeshData.rimGeo
    ],
    textures: [frontTex, backTex, frontBump, backBump],
    sampleSurfaceZ
  };
}
