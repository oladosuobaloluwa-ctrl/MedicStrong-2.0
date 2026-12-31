import * as THREE from 'three';

const textureCache = new Map<string, Promise<THREE.Texture>>();

/**
 * Loads a medical textbook image into a THREE.CanvasTexture.
 * For white-background full-body anatomical plates (`keyOutWhite = true`),
 * near-white studio background pixels are cleanly feathered to transparent alpha
 * so Skeletal, Cardiovascular, Nervous, and Muscular plates can stack & explode
 * inside true 3D space without opaque white boxes blocking deeper layers.
 */
export function loadAtlasPlateTexture(
  src: string,
  options: {
    keyOutWhite?: boolean;
    maxAnisotropy?: number;
  } = {}
): Promise<THREE.Texture> {
  const { keyOutWhite = false, maxAnisotropy = 4 } = options;
  const cacheKey = `${src}|white:${keyOutWhite ? '1' : '0'}`;
  const cached = textureCache.get(cacheKey);
  if (cached) return cached;

  const promise = new Promise<THREE.Texture>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    img.onload = () => {
      try {
        // Clamp texture size to 1024-1280px max for crisp mobile/desktop WebGL memory balance
        const maxDim = 1280;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const width = Math.max(1, Math.round((img.naturalWidth || 768) * scale));
        const height = Math.max(1, Math.round((img.naturalHeight || 1024) * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: keyOutWhite });
        if (!ctx) {
          throw new Error('Could not create 2D canvas context for atlas texture');
        }

        ctx.drawImage(img, 0, 0, width, height);

        if (keyOutWhite) {
          const imageData = ctx.getImageData(0, 0, width, height);
          const data = imageData.data;

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // Compute brightness and saturation (chroma) to preserve light bone highlights
            // while removing neutral white studio paper background cleanly
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            const chroma = max - min;
            const luma = 0.299 * r + 0.587 * g + 0.114 * b;

            if (luma >= 246 && chroma <= 18) {
              data[i + 3] = 0;
            } else if (luma >= 224 && chroma <= 26) {
              // Soft feather edge to avoid harsh jagged cutouts
              const fade = (246 - luma) / 22;
              const satBoost = Math.min(1, chroma / 26);
              data[i + 3] = Math.round(Math.max(fade, satBoost * 0.85) * 255);
            }
          }

          ctx.putImageData(imageData, 0, 0);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.max(1, Math.min(maxAnisotropy, 8));
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;
        texture.needsUpdate = true;

        resolve(texture);
      } catch (err) {
        textureCache.delete(cacheKey);
        reject(err);
      }
    };

    img.onerror = err => {
      textureCache.delete(cacheKey);
      reject(err);
    };

    img.src = src;
  });

  textureCache.set(cacheKey, promise);
  return promise;
}

/**
 * Probes whether the WebGL context is backed by a software rasterizer
 * (SwiftShader / llvmpipe / Basic Render Driver) so heavy features can be dialed back.
 */
export function isSoftwareGlRenderer(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const info = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Basic Render/i.test(info);
  } catch {
    return false;
  }
}

/**
 * Generates a subtle radial studio backdrop texture for the 3D WebGL scene
 * so light/dark modes look like a museum medical dissection bay.
 */
export function createStudioBackdropTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 220, 40, 256, 256, 360);
    if (isDark) {
      grad.addColorStop(0, '#1E293B');
      grad.addColorStop(0.55, '#0F172A');
      grad.addColorStop(1, '#060B16');
    } else {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.65, '#EFF6FF');
      grad.addColorStop(1, '#DBEAFE');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a subtle anatomical turntable floor ring texture under the specimen.
 */
export function createTurntableRingTexture(isDark: boolean): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;

    // Soft ambient contact glow under figure
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 220);
    glow.addColorStop(0, isDark ? 'rgba(59, 130, 246, 0.22)' : 'rgba(29, 78, 216, 0.14)');
    glow.addColorStop(0.6, isDark ? 'rgba(30, 58, 138, 0.08)' : 'rgba(29, 78, 216, 0.04)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 220, 0, Math.PI * 2);
    ctx.fill();

    // Precision degree rings
    const ringColor = isDark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(30, 64, 175, 0.28)';
    const accentColor = isDark ? 'rgba(96, 165, 250, 0.6)' : 'rgba(29, 78, 216, 0.48)';

    [130, 185, 225].forEach((r, idx) => {
      ctx.strokeStyle = idx === 1 ? accentColor : ringColor;
      ctx.lineWidth = idx === 1 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Subtle compass ticks every 15 degrees
    ctx.strokeStyle = ringColor;
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const major = deg % 90 === 0;
      const rIn = major ? 172 : 180;
      const rOut = major ? 200 : 191;
      ctx.lineWidth = major ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * rIn, cy + Math.sin(rad) * rIn);
      ctx.lineTo(cx + Math.cos(rad) * rOut, cy + Math.sin(rad) * rOut);
      ctx.stroke();
    }

    // Subtle ANTERIOR / POSTERIOR orientation labels
    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isDark ? 'rgba(147, 197, 253, 0.72)' : 'rgba(29, 78, 216, 0.62)';
    ctx.fillText('ANTERIOR', cx, cy + 208);
    ctx.save();
    ctx.translate(cx, cy - 208);
    ctx.rotate(Math.PI);
    ctx.fillText('POSTERIOR', 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
