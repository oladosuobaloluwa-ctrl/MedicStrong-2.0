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
  /** Maps plate pin % coordinates into aligned canonical world % (keeps front fixed; aligns back) */
  mapPinPct?: (xPct: number, yPct: number, isBack: boolean) => [number, number];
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
  solidMode?: boolean;
}

interface BBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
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
 * Computes front/back anatomical AP contour ratios along vertical axis v (0=head, 1=feet).
 * Keeps limbs genuinely round/cylindrical while modeling authentic thoracic, lumbar, gluteal,
 * cranial, gastrocnemius, and pedal posture curves.
 */
function anatomicalContourProfile(
  v: number,
  spanCenterNorm: number,
  spanWidthNorm: number,
  isBack: boolean,
  isSkeletal: boolean
): number {
  const isCentralBody = spanWidthNorm > 0.165 || Math.abs(spanCenterNorm - 0.5) < 0.115;

  if (v < 0.15) {
    const t = v / 0.15;
    const base = isSkeletal ? 0.94 : 1.0;
    const craniumCurve = isBack ? 0.08 * Math.sin(t * Math.PI) : 0.06 * smoothstep(0.2, 0.75, t);
    return base + craniumCurve;
  }

  if (v < 0.21) {
    return isSkeletal ? 0.82 : 0.92;
  }

  if (v < 0.57 && !isCentralBody) {
    if (v > 0.45) {
      const handBlend = smoothstep(0.47, 0.54, v);
      return THREE.MathUtils.lerp(isSkeletal ? 0.84 : 0.9, isSkeletal ? 0.62 : 0.68, handBlend);
    }
    return isSkeletal ? 0.86 : 0.92;
  }

  if (v < 0.57) {
    if (v < 0.25) {
      const t = (v - 0.21) / 0.04;
      return THREE.MathUtils.lerp(0.66, 0.76, t);
    }
    if (v < 0.37) {
      const t = (v - 0.25) / 0.12;
      const arch = Math.sin(t * Math.PI);
      if (isSkeletal) return 0.68 + 0.08 * arch;
      return isBack ? 0.72 + 0.08 * arch : 0.74 + 0.14 * arch;
    }
    if (v < 0.47) {
      const t = (v - 0.37) / 0.1;
      const lumbar = Math.sin(t * Math.PI);
      if (isSkeletal) return 0.6 - 0.06 * lumbar;
      return isBack ? 0.65 - 0.08 * lumbar : 0.7 - 0.03 * lumbar;
    }
    const t = (v - 0.47) / 0.1;
    const glute = Math.sin(t * Math.PI);
    if (isSkeletal) return 0.66 + 0.08 * glute;
    return isBack ? 0.74 + 0.24 * glute : 0.72 + 0.06 * glute;
  }

  if (v < 0.73) {
    return isSkeletal ? 0.88 : 0.94;
  }
  if (v < 0.785) {
    return isSkeletal ? 0.84 : isBack ? 0.82 : 0.9;
  }
  if (v < 0.915) {
    const t = (v - 0.785) / 0.13;
    const calf = Math.sin(smoothstep(0.05, 0.78, t) * Math.PI);
    if (isSkeletal) return 0.84;
    return isBack ? 0.88 + 0.24 * calf : 0.88 + 0.04 * calf;
  }
  // Feet project slightly anteriorly in natural anatomical stance
  return isBack ? (isSkeletal ? 0.7 : 0.74) : isSkeletal ? 0.96 : 1.08;
}

function buildExteriorBgMask(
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
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    return luma >= (isSkeletal ? 236 : 233) && chroma <= (isSkeletal ? 20 : 24);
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

  return isBg;
}

function buildExteriorForegroundMask(
  pixels: Uint8ClampedArray,
  w: number,
  h: number,
  isSkeletal: boolean
): Uint8Array {
  const isBg = buildExteriorBgMask(pixels, w, h, isSkeletal);
  const fg = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) fg[i] = isBg[i] ? 0 : 1;
  return fg;
}

function computeMaskBBox(fg: Uint8Array, w: number, h: number, mirrorX: boolean): BBox {
  let minX = w - 1;
  let maxX = 0;
  let minY = h - 1;
  let maxY = 0;
  let any = false;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!fg[y * w + x]) continue;
      const wx = mirrorX ? w - 1 - x : x;
      if (wx < minX) minX = wx;
      if (wx > maxX) maxX = wx;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      any = true;
    }
  }

  if (!any || maxX <= minX || maxY <= minY) {
    return { minX: 0, maxX: w - 1, minY: 0, maxY: h - 1 };
  }
  return { minX, maxX, minY, maxY };
}

function smoothUnifiedMask(fg: Uint8Array, w: number, h: number): Uint8Array {
  const out = new Uint8Array(fg);
  for (let pass = 0; pass < 2; pass++) {
    const src = new Uint8Array(out);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const n4 = src[i - 1] + src[i + 1] + src[i - w] + src[i + w];
        if (!src[i] && n4 >= 3) {
          out[i] = 1;
        } else if (src[i] && n4 <= 1) {
          out[i] = 0;
        }
      }
    }
  }
  return out;
}

/**
 * Computes Chamfer Euclidean distance transform.
 * If invert=false: distance inward from background (0 outside, >0 inside).
 * If invert=true: distance outward from foreground (0 inside, >0 outside).
 */
function computeDistanceField(fg: Uint8Array, w: number, h: number, invert = false): Float32Array {
  const dist = new Float32Array(w * h);
  const INF = 1e6;
  for (let i = 0; i < w * h; i++) {
    const active = invert ? !fg[i] : Boolean(fg[i]);
    dist[i] = active ? INF : 0;
  }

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

interface SpanCrossSectionField {
  halfThick: Float32Array;
  peakHalfThick: Float32Array;
  zMid: Float32Array;
  frontSurfaceZ: Float32Array;
  backSurfaceZ: Float32Array;
}

/**
 * Computes true anatomical cylindrical/elliptical cross-sections (zMid + halfThick + peak)
 * for every span (head, neck, arms, hands/fingers, chest, abdomen, glutes, thighs, calves, feet)
 * and smoothly extrapolates zMid/peak just outside the silhouette so the 3D SDF is C1 continuous!
 */
function buildVolumetricCrossSections(
  unifiedFg: Uint8Array,
  distIn: Float32Array,
  frontPixels: Uint8ClampedArray,
  backWorldPixels: Uint8ClampedArray,
  w: number,
  h: number,
  worldW: number,
  isSkeletal: boolean
): SpanCrossSectionField {
  const count = w * h;
  const frontZ = new Float32Array(count);
  const backZ = new Float32Array(count);
  const halfThick = new Float32Array(count);
  const peakHalfThick = new Float32Array(count);
  const zMid = new Float32Array(count);
  const pxToWorld = worldW / (w - 1);

  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    let x = 0;
    while (x < w) {
      if (!unifiedFg[y * w + x]) {
        x++;
        continue;
      }
      const xStart = x;
      while (x < w && unifiedFg[y * w + x]) x++;
      const xEnd = x - 1;

      const spanPx = xEnd - xStart + 1;
      const spanHalfW = Math.max(0.022, ((spanPx - 1) * 0.5) * pxToWorld);
      const spanCenterNorm = ((xStart + xEnd) * 0.5) / (w - 1);
      const spanWidthNorm = spanPx / w;

      const fRatio = anatomicalContourProfile(v, spanCenterNorm, spanWidthNorm, false, isSkeletal);
      const bRatio = anatomicalContourProfile(v, spanCenterNorm, spanWidthNorm, true, isSkeletal);

      const minLimbRz = isSkeletal ? 0.03 : 0.026;
      const fPeak = Math.min(0.42, Math.max(minLimbRz, spanHalfW * fRatio));
      const bPeak = Math.min(0.42, Math.max(minLimbRz, spanHalfW * bRatio));

      for (let xx = xStart; xx <= xEnd; xx++) {
        const i = y * w + xx;
        const t = spanPx <= 1 ? 0.5 : (xx - xStart) / (spanPx - 1);
        const s = 2 * t - 1;
        const ellipse = Math.sqrt(Math.max(0, 1 - s * s));

        const dWorld = distIn[i] * pxToWorld;
        const fDistCap = Math.sqrt(Math.max(0, 2 * fPeak * dWorld));
        const bDistCap = Math.sqrt(Math.max(0, 2 * bPeak * dWorld));

        let fz = Math.min(fPeak * ellipse, Math.max(fPeak * ellipse * 0.72, fDistCap));
        let bz = Math.min(bPeak * ellipse, Math.max(bPeak * ellipse * 0.72, bDistCap));

        // Subtle anatomical muscle / rib relief
        const p = i * 4;
        const fLuma =
          (0.299 * frontPixels[p] + 0.587 * frontPixels[p + 1] + 0.114 * frontPixels[p + 2]) / 255;
        const bLuma =
          (0.299 * backWorldPixels[p] +
            0.587 * backWorldPixels[p + 1] +
            0.114 * backWorldPixels[p + 2]) /
          255;

        if (isSkeletal) {
          fz += (fLuma - 0.55) * 0.018 * ellipse;
          bz += (bLuma - 0.55) * 0.018 * ellipse;
        } else {
          fz += (0.58 - fLuma) * 0.018 * ellipse;
          bz += (0.58 - bLuma) * 0.018 * ellipse;
        }

        frontZ[i] = Math.max(0.01, fz);
        backZ[i] = Math.max(0.01, bz);
        peakHalfThick[i] = (fPeak + bPeak) * 0.5;
        zMid[i] = (fPeak - bPeak) * 0.35;
      }
    }
  }

  // Smooth zMid, peakHalfThick, frontZ, backZ inside foreground (4 passes)
  const smoothInside = (arr: Float32Array, passes: number) => {
    const tmp = new Float32Array(count);
    for (let pass = 0; pass < passes; pass++) {
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          if (!unifiedFg[i]) {
            tmp[i] = 0;
            continue;
          }
          let sum = arr[i] * 2;
          let wt = 2;
          const nbs = [i - 1, i + 1, i - w, i + w];
          for (let k = 0; k < 4; k++) {
            const n = nbs[k];
            if (unifiedFg[n]) {
              sum += arr[n];
              wt += 1;
            }
          }
          tmp[i] = sum / wt;
        }
      }
      arr.set(tmp);
    }
  };

  smoothInside(frontZ, 4);
  smoothInside(backZ, 4);
  smoothInside(peakHalfThick, 5);
  smoothInside(zMid, 5);

  for (let i = 0; i < count; i++) {
    if (!unifiedFg[i]) continue;
    halfThick[i] = Math.max(0.01, (frontZ[i] + backZ[i]) * 0.5);
    peakHalfThick[i] = Math.max(halfThick[i], peakHalfThick[i]);
  }

  // Extrapolate zMid outward 4 pixels from foreground so outside distance evaluates cleanly
  const hasVal = new Uint8Array(unifiedFg);
  for (let pass = 0; pass < 4; pass++) {
    const nextZMid = new Float32Array(zMid);
    const nextHas = new Uint8Array(hasVal);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (hasVal[i]) continue;
        let sum = 0;
        let cnt = 0;
        const nbs = [i - 1, i + 1, i - w, i + w];
        for (let k = 0; k < 4; k++) {
          const n = nbs[k];
          if (hasVal[n]) {
            sum += zMid[n];
            cnt++;
          }
        }
        if (cnt > 0) {
          nextZMid[i] = sum / cnt;
          nextHas[i] = 1;
        }
      }
    }
    zMid.set(nextZMid);
    hasVal.set(nextHas);
  }

  return {
    halfThick,
    peakHalfThick,
    zMid,
    frontSurfaceZ: frontZ,
    backSurfaceZ: backZ
  };
}

/**
 * Extracts a closed, watertight, manifold quad-split-to-triangle surface from a 3D SDF field
 * via Naive Surface Nets (zero lookup tables, provably right-handed outward normals) and
 * smooths it with volume-preserving Taubin smoothing (lambda > 0, mu < 0).
 */
function extractSmoothHumanSurface(
  unifiedFg: Uint8Array,
  distIn: Float32Array,
  distOut: Float32Array,
  cs: SpanCrossSectionField,
  nx: number,
  ny: number,
  worldW: number,
  worldH: number,
  isSkeletal: boolean
): THREE.BufferGeometry {
  const nz = 50;
  const zHalfSpan = 0.48;
  const dx = worldW / (nx - 1);
  const dy = worldH / (ny - 1);
  const dz = (2 * zHalfSpan) / (nz - 1);
  const pxToWorld = dx;

  // Build compact SDF on active bounding X rows to keep extraction ultra-fast
  const rowMinX = new Int32Array(ny).fill(nx);
  const rowMaxX = new Int32Array(ny).fill(-1);
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      if (unifiedFg[y * nx + x] || distOut[y * nx + x] <= 3.5) {
        if (x < rowMinX[y]) rowMinX[y] = x;
        if (x > rowMaxX[y]) rowMaxX[y] = x;
      }
    }
  }

  const strideY = nx;
  const strideZ = nx * ny;
  const totalVoxels = nx * ny * nz;
  const sdf = new Float32Array(totalVoxels).fill(0.25);

  const zWorldCoord = (iz: number) => -zHalfSpan + iz * dz;

  for (let iy = 0; iy < ny; iy++) {
    const x0 = Math.max(0, rowMinX[iy]);
    const x1 = Math.min(nx - 1, rowMaxX[iy]);
    if (x0 > x1) continue;

    for (let ix = x0; ix <= x1; ix++) {
      const i2 = iy * nx + ix;
      const midZ = cs.zMid[i2];

      if (!unifiedFg[i2]) {
        const dOutW = distOut[i2] * pxToWorld;
        for (let iz = 0; iz < nz; iz++) {
          const zDiff = Math.abs(zWorldCoord(iz) - midZ);
          sdf[iz * strideZ + i2] = Math.hypot(dOutW, zDiff);
        }
      } else {
        const hT = cs.halfThick[i2];
        const peak = Math.max(0.024, cs.peakHalfThick[i2]);
        const ratio = Math.min(1, hT / peak);
        const sEquiv = Math.sqrt(Math.max(0, 1 - ratio * ratio));
        const dInW = distIn[i2] * pxToWorld;

        // Guarantee thin bones / fingers never drop below sub-voxel thickness
        const minInteriorNeg = isSkeletal ? -0.017 : -0.014;

        for (let iz = 0; iz < nz; iz++) {
          const zw = zWorldCoord(iz);
          const zEquiv = (zw - midZ) / peak;
          const r = Math.hypot(sEquiv, zEquiv);
          let val = (r - 1.0) * peak;

          // Clamp center slice of very thin fingers / radius / ulna / clavicle so Surface Nets closes solidly
          if (Math.abs(zw - midZ) <= dz * 0.68 && dInW >= 0 && val > minInteriorNeg) {
            val = Math.min(val, minInteriorNeg);
          }
          sdf[iz * strideZ + i2] = val;
        }
      }
    }
  }

  // Enforce positive outside boundary margin on outer box walls so mesh is 100% closed
  for (let iz = 0; iz < nz; iz++) {
    for (let iy = 0; iy < ny; iy++) {
      sdf[iz * strideZ + iy * strideY] = 0.25;
      sdf[iz * strideZ + iy * strideY + (nx - 1)] = 0.25;
    }
    for (let ix = 0; ix < nx; ix++) {
      sdf[iz * strideZ + ix] = 0.25;
      sdf[iz * strideZ + (ny - 1) * strideY + ix] = 0.25;
    }
  }
  for (let iy = 0; iy < ny; iy++) {
    for (let ix = 0; ix < nx; ix++) {
      sdf[iy * strideY + ix] = 0.25;
      sdf[(nz - 1) * strideZ + iy * strideY + ix] = 0.25;
    }
  }

  // Naive Surface Nets Pass 1: allocate 1 smooth vertex per active crossing cell
  const cxN = nx - 1;
  const cyN = ny - 1;
  const czN = nz - 1;
  const cellVert = new Int32Array(cxN * cyN * czN).fill(-1);
  const positions: number[] = [];

  const cornerOffsets: Array<[number, number, number]> = [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
    [1, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
    [0, 1, 1],
    [1, 1, 1]
  ];
  const cubeEdges: Array<[number, number]> = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [0, 2],
    [1, 3],
    [4, 6],
    [5, 7],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7]
  ];
  const cVal = new Float32Array(8);

  const cellIdx = (x: number, y: number, z: number) => z * (cxN * cyN) + y * cxN + x;

  for (let iz = 0; iz < czN; iz++) {
    for (let iy = 0; iy < cyN; iy++) {
      const minR1 = Math.min(rowMinX[iy], rowMinX[Math.min(ny - 1, iy + 1)]);
      const maxR1 = Math.max(rowMaxX[iy], rowMaxX[Math.min(ny - 1, iy + 1)]);
      const xStart = Math.max(0, minR1 - 2);
      const xEnd = Math.min(cxN - 1, maxR1 + 2);
      if (xStart > xEnd) continue;

      for (let ix = xStart; ix <= xEnd; ix++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          const [ox, oy, oz] = cornerOffsets[c];
          const v = sdf[(iz + oz) * strideZ + (iy + oy) * strideY + (ix + ox)];
          cVal[c] = v;
          if (v < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;

        let sx = 0;
        let sy = 0;
        let sz = 0;
        let hits = 0;
        for (let e = 0; e < 12; e++) {
          const [a, b] = cubeEdges[e];
          const va = cVal[a];
          const vb = cVal[b];
          if ((va < 0) === (vb < 0)) continue;
          const t = va / (va - vb);
          const [ax, ay, az] = cornerOffsets[a];
          const [bx, by, bz] = cornerOffsets[b];
          sx += ax + t * (bx - ax);
          sy += ay + t * (by - ay);
          sz += az + t * (bz - az);
          hits++;
        }

        if (hits > 0) {
          const gx = ix + sx / hits;
          const gy = iy + sy / hits;
          const gz = iz + sz / hits;
          const wx = (gx / (nx - 1) - 0.5) * worldW;
          const wy = (0.5 - gy / (ny - 1)) * worldH;
          const wz = -zHalfSpan + gz * dz;

          const vi = positions.length / 3;
          positions.push(wx, wy, wz);
          cellVert[cellIdx(ix, iy, iz)] = vi;
        }
      }
    }
  }

  // Naive Surface Nets Pass 2: connect quads across sign-changing grid edges
  const indices: number[] = [];

  const emitQuad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (!flip) {
      indices.push(a, b, c, a, c, d);
    } else {
      indices.push(a, c, b, a, d, c);
    }
  };

  for (let iz = 1; iz < czN; iz++) {
    for (let iy = 1; iy < cyN; iy++) {
      const minR2 = Math.min(rowMinX[iy - 1], rowMinX[iy], rowMinX[Math.min(ny - 1, iy + 1)]);
      const maxR2 = Math.max(rowMaxX[iy - 1], rowMaxX[iy], rowMaxX[Math.min(ny - 1, iy + 1)]);
      const xStart = Math.max(1, minR2 - 2);
      const xEnd = Math.min(cxN - 1, maxR2 + 2);
      if (xStart > xEnd) continue;

      for (let ix = xStart; ix <= xEnd; ix++) {
        const s0 = sdf[iz * strideZ + iy * strideY + ix];
        const in0 = s0 < 0;

        // X-edge: (ix, iy, iz) -> (ix+1, iy, iz) (+X world)
        const sx = sdf[iz * strideZ + iy * strideY + (ix + 1)];
        if (in0 !== (sx < 0)) {
          // Looking along +X: Y goes UP (iy decreases!), Z goes FRONT (iz increases)
          // Cycle CCW around +X: (-iy, -iz) -> (-iy, +iz) -> (iy, +iz) -> (iy, -iz) wait:
          // Actually check (B-A)x(C-A) in world (+X, -Y_grid, +Z):
          // Let A=(ix, iy, iz-1), B=(ix, iy-1, iz-1) [+Y_w], C=(ix, iy-1, iz) [+Y_w +Z_w], D=(ix, iy, iz) [+Z_w]
          // (B-A)x(C-A) = (+Y_w) x (+Y_w + Z_w) = +X_w!
          emitQuad(
            cellVert[cellIdx(ix, iy, iz - 1)],
            cellVert[cellIdx(ix, iy - 1, iz - 1)],
            cellVert[cellIdx(ix, iy - 1, iz)],
            cellVert[cellIdx(ix, iy, iz)],
            !in0
          );
        }

        // Y-edge: (ix, iy, iz) -> (ix, iy+1, iz) (-Y world!)
        const sy = sdf[iz * strideZ + (iy + 1) * strideY + ix];
        if (in0 !== (sy < 0)) {
          // Let A=(ix-1, iy, iz-1), B=(ix, iy, iz-1) [+X_w], C=(ix, iy, iz) [+X_w +Z_w], D=(ix-1, iy, iz) [+Z_w]
          // (B-A)x(C-A) = (+X_w) x (+X_w + Z_w) = -Y_w!
          // So when p0 is inside & p1 is outside (outward normal is +iy = -Y_w!), !flip gives -Y_w!
          emitQuad(
            cellVert[cellIdx(ix - 1, iy, iz - 1)],
            cellVert[cellIdx(ix, iy, iz - 1)],
            cellVert[cellIdx(ix, iy, iz)],
            cellVert[cellIdx(ix - 1, iy, iz)],
            !in0
          );
        }

        // Z-edge: (ix, iy, iz) -> (ix, iy, iz+1) (+Z world)
        const sz = sdf[(iz + 1) * strideZ + iy * strideY + ix];
        if (in0 !== (sz < 0)) {
          // Let A=(ix-1, iy, iz), B=(ix, iy, iz) [+X_w], C=(ix, iy-1, iz) [+X_w +Y_w], D=(ix-1, iy-1, iz) [+Y_w]
          // (B-A)x(C-A) = (+X_w) x (+X_w + Y_w) = +Z_w!
          emitQuad(
            cellVert[cellIdx(ix - 1, iy, iz)],
            cellVert[cellIdx(ix, iy, iz)],
            cellVert[cellIdx(ix, iy - 1, iz)],
            cellVert[cellIdx(ix - 1, iy - 1, iz)],
            !in0
          );
        }
      }
    }
  }

  // Volume-preserving Taubin smoothing (3 passes) turns Surface Nets quads into sculpted curves!
  const posArr = new Float32Array(positions);
  const vertCount = posArr.length / 3;
  const sumPos = new Float32Array(posArr.length);
  const nbCounts = new Float32Array(vertCount);

  const smoothStep = (factor: number) => {
    sumPos.fill(0);
    nbCounts.fill(0);
    for (let t = 0; t < indices.length; t += 3) {
      const a = indices[t];
      const b = indices[t + 1];
      const c = indices[t + 2];

      const ax = posArr[a * 3], ay = posArr[a * 3 + 1], az = posArr[a * 3 + 2];
      const bx = posArr[b * 3], by = posArr[b * 3 + 1], bz = posArr[b * 3 + 2];
      const cx = posArr[c * 3], cy = posArr[c * 3 + 1], cz = posArr[c * 3 + 2];

      sumPos[a * 3] += bx + cx; sumPos[a * 3 + 1] += by + cy; sumPos[a * 3 + 2] += bz + cz;
      nbCounts[a] += 2;
      sumPos[b * 3] += ax + cx; sumPos[b * 3 + 1] += ay + cy; sumPos[b * 3 + 2] += az + cz;
      nbCounts[b] += 2;
      sumPos[c * 3] += ax + bx; sumPos[c * 3 + 1] += ay + by; sumPos[c * 3 + 2] += az + bz;
      nbCounts[c] += 2;
    }

    for (let i = 0; i < vertCount; i++) {
      const cnt = nbCounts[i];
      if (cnt === 0) continue;
      const p3 = i * 3;
      const avgX = sumPos[p3] / cnt;
      const avgY = sumPos[p3 + 1] / cnt;
      const avgZ = sumPos[p3 + 2] / cnt;
      posArr[p3] += factor * (avgX - posArr[p3]);
      posArr[p3 + 1] += factor * (avgY - posArr[p3 + 1]);
      posArr[p3 + 2] += factor * (avgZ - posArr[p3 + 2]);
    }
  };

  for (let pass = 0; pass < 3; pass++) {
    smoothStep(0.5);
    smoothStep(-0.52);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Generate UV coordinates [Front in 0..0.5, Back in 0.5..1.0] + smooth backWeight from normal.z
  const normalArr = geo.getAttribute('normal').array as Float32Array;
  const frontUvs = new Float32Array(vertCount * 2);
  const backUvs = new Float32Array(vertCount * 2);
  const backWeights = new Float32Array(vertCount);

  for (let i = 0; i < vertCount; i++) {
    const px = posArr[i * 3];
    const py = posArr[i * 3 + 1];
    const nzVal = normalArr[i * 3 + 2];

    const uWorld = THREE.MathUtils.clamp(px / worldW + 0.5, 0, 1);
    const vWorld = THREE.MathUtils.clamp(0.5 - py / worldH, 0, 1);
    const vTex = 1 - vWorld;

    frontUvs[i * 2] = 0.002 + uWorld * 0.496;
    frontUvs[i * 2 + 1] = vTex;

    backUvs[i * 2] = 0.502 + (1 - uWorld) * 0.496;
    backUvs[i * 2 + 1] = vTex;

    // Cross-dissolve smoothly across the curved 3D lateral flank (-0.42 < nz < +0.42)
    backWeights[i] = smoothstep(-0.42, 0.42, -nzVal);
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(frontUvs, 2));
  geo.setAttribute('aBackUv', new THREE.BufferAttribute(backUvs, 2));
  geo.setAttribute('aBackWeight', new THREE.BufferAttribute(backWeights, 1));

  return geo;
}

function renderSourceToCanvas(
  img: HTMLImageElement,
  w: number,
  h: number,
  dx = 0,
  dy = 0,
  dw = w,
  dh = h
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, dx, dy, dw, dh);
  return canvas;
}

function styleAnatomyPixels(
  d: Uint8ClampedArray,
  isBg: Uint8Array,
  total: number,
  mode: 'muscular' | 'skeletal' | 'vascular' | 'nervous',
  solidMode: boolean
) {
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (isBg[i]) {
      d[p + 3] = 0;
      continue;
    }
    d[p + 3] = 255;

    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;

    if (mode === 'skeletal' && solidMode) {
      if (chroma <= 14 && luma >= 228) {
        const t = smoothstep(228, 246, luma);
        d[p] = Math.round(THREE.MathUtils.lerp(r, 20, t));
        d[p + 1] = Math.round(THREE.MathUtils.lerp(g, 32, t));
        d[p + 2] = Math.round(THREE.MathUtils.lerp(b, 54, t));
      }
    } else if ((mode === 'vascular' || mode === 'nervous') && solidMode) {
      const isNeutralLight = chroma <= 28 && luma >= 150;
      if (isNeutralLight) {
        const chromaBlend = 1 - smoothstep(14, 28, chroma);
        const lumaBlend = smoothstep(150, 225, luma);
        const blend = chromaBlend * lumaBlend;
        const normShade = Math.max(0.28, Math.min(1, luma / 255));
        const targetR = Math.round(42 + normShade * 38);
        const targetG = Math.round(58 + normShade * 42);
        const targetB = Math.round(88 + normShade * 52);
        d[p] = Math.round(THREE.MathUtils.lerp(r, targetR, blend));
        d[p + 1] = Math.round(THREE.MathUtils.lerp(g, targetG, blend));
        d[p + 2] = Math.round(THREE.MathUtils.lerp(b, targetB, blend));
      } else if (mode === 'vascular' && chroma > 24) {
        d[p] = Math.min(255, Math.round(r * 1.07));
        d[p + 1] = Math.round(g * 0.92);
        d[p + 2] = Math.min(255, Math.round(b * 1.07));
      } else if (mode === 'nervous' && chroma > 22) {
        d[p] = Math.min(255, Math.round(r * 1.08));
        d[p + 1] = Math.min(255, Math.round(g * 1.05));
        d[p + 2] = Math.round(b * 0.8);
      }
    }
  }
}

function bleedAnatomyColors(d: Uint8ClampedArray, w: number, h: number, passes: number) {
  for (let pass = 0; pass < passes; pass++) {
    const copy = new Uint8ClampedArray(d);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const p = i * 4;
        if (copy[p + 3] > 200) continue;
        let rs = 0;
        let gs = 0;
        let bs = 0;
        let cnt = 0;
        const offs = [-4, 4, -w * 4, w * 4];
        for (let k = 0; k < 4; k++) {
          const np = p + offs[k];
          if (copy[np + 3] > 200) {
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
          d[p + 3] = 255;
        }
      }
    }
  }
}

function buildFusedAtlasTextures(
  frontCanvasFull: HTMLCanvasElement,
  alignedBackCanvasFull: HTMLCanvasElement,
  distIn: Float32Array,
  gw: number,
  gh: number,
  maxAniso: number,
  mode: 'muscular' | 'skeletal' | 'vascular' | 'nervous',
  solidMode: boolean
): { colorTex: THREE.CanvasTexture; bumpTex: THREE.CanvasTexture } {
  const hw = 896;
  const hh = 1196;

  const extractCanvas = (src: HTMLCanvasElement) => {
    const c = document.createElement('canvas');
    c.width = hw;
    c.height = hh;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(src, 0, 0, hw, hh);
    return ctx.getImageData(0, 0, hw, hh);
  };

  const frontImgData = extractCanvas(frontCanvasFull);
  const backImgData = extractCanvas(alignedBackCanvasFull);
  const f = frontImgData.data;
  const b = backImgData.data;

  const fBg = buildExteriorBgMask(f, hw, hh, mode === 'skeletal');
  const bBg = buildExteriorBgMask(b, hw, hh, mode === 'skeletal');

  const fBump = new Uint8ClampedArray(f.length);
  const bBump = new Uint8ClampedArray(b.length);
  for (let i = 0; i < hw * hh; i++) {
    const p = i * 4;
    const lf = 0.299 * f[p] + 0.587 * f[p + 1] + 0.114 * f[p + 2];
    const cf = Math.max(0, Math.min(255, Math.round((lf - 128) * 1.35 + 128)));
    fBump[p] = fBump[p + 1] = fBump[p + 2] = cf;
    fBump[p + 3] = fBg[i] ? 0 : 255;

    const lb = 0.299 * b[p] + 0.587 * b[p + 1] + 0.114 * b[p + 2];
    const cb = Math.max(0, Math.min(255, Math.round((lb - 128) * 1.35 + 128)));
    bBump[p] = bBump[p + 1] = bBump[p + 2] = cb;
    bBump[p + 3] = bBg[i] ? 0 : 255;
  }

  styleAnatomyPixels(f, fBg, hw * hh, mode, solidMode);
  styleAnatomyPixels(b, bBg, hw * hh, mode, solidMode);

  // Cross-fill where front silhouette covers a pixel that back left white (or vice-versa)
  for (let y = 0; y < hh; y++) {
    for (let x = 0; x < hw; x++) {
      const fi = y * hw + x;
      const bi = y * hw + (hw - 1 - x);
      const fp = fi * 4;
      const bp = bi * 4;

      if (fBg[fi] && !bBg[bi]) {
        f[fp] = b[bp];
        f[fp + 1] = b[bp + 1];
        f[fp + 2] = b[bp + 2];
        f[fp + 3] = 255;
        fBump[fp] = fBump[fp + 1] = fBump[fp + 2] = bBump[bp];
        fBump[fp + 3] = 255;
      } else if (bBg[bi] && !fBg[fi]) {
        b[bp] = f[fp];
        b[bp + 1] = f[fp + 1];
        b[bp + 2] = f[fp + 2];
        b[bp + 3] = 255;
        bBump[bp] = bBump[bp + 1] = bBump[bp + 2] = fBump[fp];
        bBump[bp + 3] = 255;
      }
    }
  }

  // Smoothly blend front & back near outer perimeter as an extra guard alongside shader cross-dissolve
  const seamBand = 4.5;
  for (let y = 0; y < hh; y++) {
    const gy = Math.min(gh - 1, Math.round((y / (hh - 1)) * (gh - 1)));
    for (let x = 0; x < hw; x++) {
      const gx = Math.min(gw - 1, Math.round((x / (hw - 1)) * (gw - 1)));
      const dEdge = distIn[gy * gw + gx];
      if (dEdge > seamBand) continue;

      const fi = y * hw + x;
      const bi = y * hw + (hw - 1 - x);
      const fp = fi * 4;
      const bp = bi * 4;
      if (f[fp + 3] < 200 || b[bp + 3] < 200) continue;

      const midR = (f[fp] + b[bp]) * 0.5;
      const midG = (f[fp + 1] + b[bp + 1]) * 0.5;
      const midB = (f[fp + 2] + b[bp + 2]) * 0.5;
      const t = smoothstep(0.5, seamBand, dEdge);

      f[fp] = Math.round(THREE.MathUtils.lerp(midR, f[fp], t));
      f[fp + 1] = Math.round(THREE.MathUtils.lerp(midG, f[fp + 1], t));
      f[fp + 2] = Math.round(THREE.MathUtils.lerp(midB, f[fp + 2], t));

      b[bp] = Math.round(THREE.MathUtils.lerp(midR, b[bp], t));
      b[bp + 1] = Math.round(THREE.MathUtils.lerp(midG, b[bp + 1], t));
      b[bp + 2] = Math.round(THREE.MathUtils.lerp(midB, b[bp + 2], t));
    }
  }

  // Wide color bleed ensures zero white edge tint even after Taubin smoothing shifts surface slightly!
  bleedAnatomyColors(f, hw, hh, 8);
  bleedAnatomyColors(b, hw, hh, 8);
  bleedAnatomyColors(fBump, hw, hh, 6);
  bleedAnatomyColors(bBump, hw, hh, 6);

  for (let i = 0; i < hw * hh; i++) {
    const p = i * 4;
    if (f[p + 3] < 255) {
      f[p] = 44;
      f[p + 1] = 60;
      f[p + 2] = 90;
      f[p + 3] = 255;
    }
    if (b[p + 3] < 255) {
      b[p] = 44;
      b[p + 1] = 60;
      b[p + 2] = 90;
      b[p + 3] = 255;
    }
    if (fBump[p + 3] < 255) {
      fBump[p] = fBump[p + 1] = fBump[p + 2] = 128;
      fBump[p + 3] = 255;
    }
    if (bBump[p + 3] < 255) {
      bBump[p] = bBump[p + 1] = bBump[p + 2] = 128;
      bBump[p + 3] = 255;
    }
  }

  const colorAtlas = document.createElement('canvas');
  colorAtlas.width = hw * 2;
  colorAtlas.height = hh;
  const cCtx = colorAtlas.getContext('2d')!;
  cCtx.putImageData(frontImgData, 0, 0);
  cCtx.putImageData(backImgData, hw, 0);

  const colorTex = new THREE.CanvasTexture(colorAtlas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = Math.max(1, Math.min(maxAniso, 8));
  colorTex.minFilter = THREE.LinearMipmapLinearFilter;
  colorTex.magFilter = THREE.LinearFilter;
  colorTex.generateMipmaps = true;
  colorTex.needsUpdate = true;

  const bumpAtlas = document.createElement('canvas');
  bumpAtlas.width = hw * 2;
  bumpAtlas.height = hh;
  const bCtx = bumpAtlas.getContext('2d')!;
  bCtx.putImageData(new ImageData(fBump, hw, hh), 0, 0);
  bCtx.putImageData(new ImageData(bBump, hw, hh), hw, 0);

  const bumpTex = new THREE.CanvasTexture(bumpAtlas);
  bumpTex.anisotropy = Math.max(1, Math.min(maxAniso, 8));
  bumpTex.needsUpdate = true;

  return { colorTex, bumpTex };
}

/**
 * Generates ONE SEAMLESS, TRUE VOLUMETRIC 3D HUMAN SPECIMEN (Naive Surface Nets + Taubin smoothing +
 * normal-driven GLSL anterior/posterior cross-dissolve) directly from matched anterior & posterior plates.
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
    solidMode = true
  } = opts;

  const colorMode = isSkeletal
    ? 'skeletal'
    : isVascular
    ? 'vascular'
    : isNervous
    ? 'nervous'
    : 'muscular';

  const [frontImg, backImg] = await Promise.all([loadImage(anteriorSrc), loadImage(posteriorSrc)]);

  const gw = 124;
  const gh = 166;

  const frontNatW = frontImg.naturalWidth || 960;
  const frontNatH = frontImg.naturalHeight || 1280;
  const backNatW = backImg.naturalWidth || 960;
  const backNatH = backImg.naturalHeight || 1280;

  const frontCanvasFull = renderSourceToCanvas(frontImg, frontNatW, frontNatH);
  const rawBackCanvasFull = renderSourceToCanvas(backImg, backNatW, backNatH);

  const sampleGridPixels = (srcCanvas: HTMLCanvasElement) => {
    const c = document.createElement('canvas');
    c.width = gw;
    c.height = gh;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(srcCanvas, 0, 0, gw, gh);
    return ctx.getImageData(0, 0, gw, gh).data;
  };

  const frontPixels = sampleGridPixels(frontCanvasFull);
  const rawBackPixels = sampleGridPixels(rawBackCanvasFull);

  const frontFg = buildExteriorForegroundMask(frontPixels, gw, gh, isSkeletal);
  const rawBackFg = buildExteriorForegroundMask(rawBackPixels, gw, gh, isSkeletal);

  const fBox = computeMaskBBox(frontFg, gw, gh, false);
  const bBoxWorld = computeMaskBBox(rawBackFg, gw, gh, true);

  const fSpanW = Math.max(10, fBox.maxX - fBox.minX);
  const fSpanH = Math.max(10, fBox.maxY - fBox.minY);
  const bSpanW = Math.max(10, bBoxWorld.maxX - bBoxWorld.minX);
  const bSpanH = Math.max(10, bBoxWorld.maxY - bBoxWorld.minY);

  const scaleX = THREE.MathUtils.clamp(fSpanW / bSpanW, 0.88, 1.14);
  const scaleY = THREE.MathUtils.clamp(fSpanH / bSpanH, 0.88, 1.14);

  const fCenterU = (fBox.minX + fBox.maxX) * 0.5 / (gw - 1);
  const fMinV = fBox.minY / (gh - 1);
  const bCenterWorldU = (bBoxWorld.minX + bBoxWorld.maxX) * 0.5 / (gw - 1);
  const bMinV = bBoxWorld.minY / (gh - 1);

  const targetImgCenterU = 1 - fCenterU;
  const origImgCenterU = 1 - bCenterWorldU;

  const alignedDrawW = backNatW * scaleX;
  const alignedDrawH = backNatH * scaleY;
  const alignedDx = targetImgCenterU * backNatW - origImgCenterU * alignedDrawW;
  const alignedDy = fMinV * backNatH - bMinV * alignedDrawH;

  const alignedBackCanvasFull = renderSourceToCanvas(
    backImg,
    backNatW,
    backNatH,
    alignedDx,
    alignedDy,
    alignedDrawW,
    alignedDrawH
  );

  const backImgPixels = sampleGridPixels(alignedBackCanvasFull);
  const backImgFg = buildExteriorForegroundMask(backImgPixels, gw, gh, isSkeletal);

  const backWorldPixels = new Uint8ClampedArray(backImgPixels.length);
  const backWorldFg = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const worldIdx = y * gw + x;
      const imgIdx = y * gw + (gw - 1 - x);
      backWorldFg[worldIdx] = backImgFg[imgIdx];
      const wp = worldIdx * 4;
      const ip = imgIdx * 4;
      backWorldPixels[wp] = backImgPixels[ip];
      backWorldPixels[wp + 1] = backImgPixels[ip + 1];
      backWorldPixels[wp + 2] = backImgPixels[ip + 2];
      backWorldPixels[wp + 3] = backImgPixels[ip + 3];
    }
  }

  const combinedFg = new Uint8Array(gw * gh);
  for (let i = 0; i < gw * gh; i++) {
    combinedFg[i] = frontFg[i] || backWorldFg[i] ? 1 : 0;
  }
  const unifiedFg = smoothUnifiedMask(combinedFg, gw, gh);
  const distIn = computeDistanceField(unifiedFg, gw, gh, false);
  const distOut = computeDistanceField(unifiedFg, gw, gh, true);

  const cs = buildVolumetricCrossSections(
    unifiedFg,
    distIn,
    frontPixels,
    backWorldPixels,
    gw,
    gh,
    width,
    isSkeletal
  );

  const fusedGeo = extractSmoothHumanSurface(
    unifiedFg,
    distIn,
    distOut,
    cs,
    gw,
    gh,
    width,
    height,
    isSkeletal
  );

  const { colorTex, bumpTex } = buildFusedAtlasTextures(
    frontCanvasFull,
    alignedBackCanvasFull,
    distIn,
    gw,
    gh,
    maxAnisotropy,
    colorMode,
    solidMode
  );

  const roughness = isSkeletal ? 0.56 : isVascular ? 0.36 : isNervous ? 0.42 : 0.46;
  const clearcoat = isSkeletal ? 0.14 : isVascular ? 0.42 : isNervous ? 0.28 : 0.22;
  const isTranslucent = initialOpacity < 0.99;

  const frontMat = new THREE.MeshPhysicalMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: isSkeletal ? 0.022 : 0.026,
    roughness,
    metalness: 0.04,
    clearcoat,
    clearcoatRoughness: 0.36,
    transparent: isTranslucent,
    opacity: initialOpacity,
    depthWrite: !isTranslucent,
    side: THREE.FrontSide
  });

  // Seamless GLSL anterior <-> posterior cross-dissolve based on smooth 3D surface normal
  frontMat.customProgramCacheKey = () => 'medicstrong-fused-dual-uv-v1';
  frontMat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <uv_pars_vertex>',
        `#include <uv_pars_vertex>
attribute vec2 aBackUv;
attribute float aBackWeight;
varying vec2 vBackUv;
varying float vBackWeight;`
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
vBackUv = aBackUv;
vBackWeight = aBackWeight;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <map_pars_fragment>',
        `#include <map_pars_fragment>
varying vec2 vBackUv;
varying float vBackWeight;`
      )
      .replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
  vec4 frontTexel = texture2D( map, vMapUv );
  vec4 backTexel = texture2D( map, vBackUv );
  vec4 sampledDiffuseColor = mix( frontTexel, backTexel, clamp( vBackWeight, 0.0, 1.0 ) );
  diffuseColor *= sampledDiffuseColor;
#endif`
      )
      .replace(
        '#include <bumpmap_pars_fragment>',
        `#ifdef USE_BUMPMAP
  uniform sampler2D bumpMap;
  uniform float bumpScale;
  vec2 dHdxy_fwd() {
    float bw = clamp( vBackWeight, 0.0, 1.0 );
    vec2 dSTdxF = dFdx( vBumpMapUv );
    vec2 dSTdyF = dFdy( vBumpMapUv );
    float hF = texture2D( bumpMap, vBumpMapUv ).x;
    float dBxF = texture2D( bumpMap, vBumpMapUv + dSTdxF ).x - hF;
    float dByF = texture2D( bumpMap, vBumpMapUv + dSTdyF ).x - hF;

    vec2 dSTdxB = dFdx( vBackUv );
    vec2 dSTdyB = dFdy( vBackUv );
    float hB = texture2D( bumpMap, vBackUv ).x;
    float dBxB = texture2D( bumpMap, vBackUv + dSTdxB ).x - hB;
    float dByB = texture2D( bumpMap, vBackUv + dSTdyB ).x - hB;

    return bumpScale * mix( vec2( dBxF, dByF ), vec2( dBxB, dByB ), bw );
  }
  vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
    vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
    vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
    vec3 vN = surf_norm;
    vec3 R1 = cross( vSigmaY, vN );
    vec3 R2 = cross( vN, vSigmaX );
    float fDet = dot( vSigmaX, R1 ) * faceDirection;
    vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
    return normalize( abs( fDet ) * surf_norm - vGrad );
  }
#endif`
      );
  };

  const backMat = new THREE.MeshPhysicalMaterial({ visible: false });
  const sideMat = new THREE.MeshStandardMaterial({ visible: false });

  const group = new THREE.Group();
  const fusedMesh = new THREE.Mesh(fusedGeo, frontMat);
  group.add(fusedMesh);

  const mapPinPct = (xPct: number, yPct: number, isBack: boolean): [number, number] => {
    if (!isBack) return [xPct, yPct];
    const ux = (xPct / 100) * scaleX + alignedDx / backNatW;
    const uy = (yPct / 100) * scaleY + alignedDy / backNatH;
    return [THREE.MathUtils.clamp(ux * 100, 0, 100), THREE.MathUtils.clamp(uy * 100, 0, 100)];
  };

  const sampleSurfaceZ = (xPct: number, yPct: number, isBack: boolean): number => {
    const [mxPct, myPct] = mapPinPct(xPct, yPct, isBack);
    const uTex = Math.max(0, Math.min(1, mxPct / 100));
    const vWorld = Math.max(0, Math.min(1, myPct / 100));
    const uWorld = isBack ? 1 - uTex : uTex;
    const gx = Math.round(uWorld * (gw - 1));
    const gy = Math.round(vWorld * (gh - 1));
    const idx = gy * gw + gx;
    const zMidVal = cs.zMid[idx] || 0;
    const surf = isBack
      ? zMidVal - Math.max(0.05, cs.backSurfaceZ[idx] || (isSkeletal ? 0.14 : 0.22))
      : zMidVal + Math.max(0.05, cs.frontSurfaceZ[idx] || (isSkeletal ? 0.14 : 0.22));
    return surf;
  };

  return {
    group,
    frontMat,
    backMat,
    sideMat,
    isCutoutOverlay: false,
    geometries: [fusedGeo],
    textures: [colorTex, bumpTex],
    sampleSurfaceZ,
    mapPinPct
  };
}
