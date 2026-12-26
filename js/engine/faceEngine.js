/* FaceDet-Micro — Pure JavaScript Float32Array Single-Stage Detector Engine */
(function (global) {
  'use strict';

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  class BinReader {
    constructor(bytes) {
      this.dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      this.pos = 0;
    }
    readMagic(len) {
      let s = '';
      for (let i = 0; i < len; i++) s += String.fromCharCode(this.dv.getUint8(this.pos++));
      return s;
    }
    readFloat() {
      const v = this.dv.getFloat32(this.pos, true);
      this.pos += 4;
      return v;
    }
    readInt32() {
      const v = this.dv.getInt32(this.pos, true);
      this.pos += 4;
      return v;
    }
    readFloatArray() {
      const n = this.readInt32();
      const arr = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        arr[i] = this.dv.getFloat32(this.pos, true);
        this.pos += 4;
      }
      return arr;
    }
  }

  function sigmoid(v) {
    if (v > 18) return 1 - 1e-7;
    if (v < -18) return 1e-7;
    return 1 / (1 + Math.exp(-v));
  }

  function computeIoU(a, b) {
    const l1 = a.cx - a.w * 0.5, r1 = a.cx + a.w * 0.5, t1 = a.cy - a.h * 0.5, b1 = a.cy + a.h * 0.5;
    const l2 = b.cx - b.w * 0.5, r2 = b.cx + b.w * 0.5, t2 = b.cy - b.h * 0.5, b2 = b.cy + b.h * 0.5;
    const il = Math.max(l1, l2), ir = Math.min(r1, r2), it = Math.max(t1, t2), ib = Math.min(b1, b2);
    if (ir <= il || ib <= it) return 0;
    const inter = (ir - il) * (ib - it);
    const union = a.w * a.h + b.w * b.h - inter;
    return union > 1e-9 ? inter / union : 0;
  }

  function readConvBnFused(r, inC, outC, k, stride, pad, slope) {
    const W = r.readFloatArray();
    const gamma = r.readFloatArray();
    const beta = r.readFloatArray();
    const runMean = r.readFloatArray();
    const runVar = r.readFloatArray();

    // Fuse BatchNorm into Conv weights/bias for exact + fast eval inference
    const eps = 1e-5;
    const fusedW = new Float32Array(W.length);
    const fusedB = new Float32Array(outC);
    const perOc = inC * k * k;
    for (let oc = 0; oc < outC; oc++) {
      const scale = gamma[oc] / Math.sqrt(runVar[oc] + eps);
      fusedB[oc] = beta[oc] - runMean[oc] * scale;
      const off = oc * perOc;
      for (let i = 0; i < perOc; i++) fusedW[off + i] = W[off + i] * scale;
    }
    return { inC, outC, k, stride, pad, slope, W: fusedW, B: fusedB };
  }

  function runConvBn(layer, x, iH, iW) {
    const { inC, outC, k, stride, pad, slope, W, B } = layer;
    const oH = ((iH + 2 * pad - k) / stride) | 0;
    const oW = ((iW + 2 * pad - k) / stride) | 0;
    const oH1 = oH + 1, oW1 = oW + 1;
    const inPlane = iH * iW;
    const outPlane = oH1 * oW1;
    const wStrideOc = inC * k * k;
    const out = new Float32Array(outC * outPlane);

    for (let oc = 0; oc < outC; oc++) {
      const wOc = oc * wStrideOc;
      const ycBase = oc * outPlane;
      const bias = B[oc];
      for (let oy = 0; oy < oH1; oy++) {
        const iy0 = oy * stride - pad;
        const yRow = ycBase + oy * oW1;
        for (let ox = 0; ox < oW1; ox++) {
          const ix0 = ox * stride - pad;
          let sum = bias;
          for (let ic = 0; ic < inC; ic++) {
            const xIc = ic * inPlane;
            const wIc = wOc + ic * k * k;
            for (let ky = 0; ky < k; ky++) {
              const iy = iy0 + ky;
              if (iy < 0 || iy >= iH) continue;
              const xRow = xIc + iy * iW;
              const wRow = wIc + ky * k;
              for (let kx = 0; kx < k; kx++) {
                const ix = ix0 + kx;
                if (ix < 0 || ix >= iW) continue;
                sum += x[xRow + ix] * W[wRow + kx];
              }
            }
          }
          out[yRow + ox] = sum > 0 ? sum : sum * slope;
        }
      }
    }
    return { out, h: oH1, w: oW1 };
  }

  function maxPool2x2(src, C, H, W) {
    const oH = H >> 1, oW = W >> 1;
    const sPlane = H * W, dPlane = oH * oW;
    const dst = new Float32Array(C * dPlane);
    for (let c = 0; c < C; c++) {
      const sb = c * sPlane;
      const db = c * dPlane;
      for (let y = 0; y < oH; y++) {
        const sy = y << 1;
        for (let x = 0; x < oW; x++) {
          const sx = x << 1;
          const i0 = sb + sy * W + sx;
          let m = src[i0];
          const v1 = src[i0 + 1], v2 = src[i0 + W], v3 = src[i0 + W + 1];
          if (v1 > m) m = v1;
          if (v2 > m) m = v2;
          if (v3 > m) m = v3;
          dst[db + y * oW + x] = m;
        }
      }
    }
    return { out: dst, h: oH, w: oW };
  }

  class FaceEngine {
    constructor(weightsB64) {
      const r = new BinReader(base64ToBytes(weightsB64));
      const magic = r.readMagic(4);
      if (magic !== 'FDN1') throw new Error('Invalid FaceDet-Micro weights magic: ' + magic);
      this.anchors = [
        [r.readFloat(), r.readFloat()],
        [r.readFloat(), r.readFloat()]
      ];
      this.s1 = readConvBnFused(r, 3, 16, 3, 2, 1, 0.1);
      this.s2 = readConvBnFused(r, 16, 32, 3, 2, 1, 0.1);
      this.s3 = readConvBnFused(r, 32, 48, 3, 1, 1, 0.1);
      this.s4 = readConvBnFused(r, 48, 64, 3, 1, 1, 0.1);
      this.s5 = readConvBnFused(r, 64, 64, 3, 1, 1, 0.1);
      this.headW = r.readFloatArray();
      this.headB = r.readFloatArray();
      this.grid = 6;
      this.ready = true;
    }

    forwardRaw(rgb96) {
      const t0 = performance.now();
      let x = runConvBn(this.s1, rgb96, 96, 96);     // 16x48x48
      x = runConvBn(this.s2, x.out, 48, 48);         // 32x24x24
      x = runConvBn(this.s3, x.out, 24, 24);         // 48x24x24
      x = maxPool2x2(x.out, 48, 24, 24);             // 48x12x12
      x = runConvBn(this.s4, x.out, 12, 12);         // 64x12x12
      x = maxPool2x2(x.out, 64, 12, 12);             // 64x6x6
      x = runConvBn(this.s5, x.out, 6, 6);           // 64x6x6

      // 1x1 Head: 64 -> 10 on 6x6 (plane=36)
      const out = new Float32Array(10 * 36);
      const feat = x.out;
      for (let oc = 0; oc < 10; oc++) {
        const b = this.headB[oc];
        const wOff = oc * 64;
        const yOff = oc * 36;
        for (let p = 0; p < 36; p++) {
          let sum = b;
          for (let ic = 0; ic < 64; ic++) sum += feat[ic * 36 + p] * this.headW[wOff + ic];
          out[yOff + p] = sum;
        }
      }

      // Compute 6x6 max objectness heatmap across 2 anchors
      const heat = new Float32Array(36);
      for (let cell = 0; cell < 36; cell++) {
        const c0 = sigmoid(out[4 * 36 + cell]);
        const c1 = sigmoid(out[9 * 36 + cell]);
        heat[cell] = c0 > c1 ? c0 : c1;
      }

      const ms = performance.now() - t0;
      return { raw: out, heat, ms };
    }

    decodeAndNms(raw, confThresh, nmsIou) {
      const cands = [];
      const G = this.grid;
      for (let a = 0; a < 2; a++) {
        const cb = a * 5;
        for (let cell = 0; cell < 36; cell++) {
          const conf = sigmoid(raw[(cb + 4) * 36 + cell]);
          if (conf < confThresh) continue;
          const gy = (cell / G) | 0;
          const gx = cell % G;
          const cx = (gx + sigmoid(raw[(cb + 0) * 36 + cell])) / G;
          const cy = (gy + sigmoid(raw[(cb + 1) * 36 + cell])) / G;
          const w = sigmoid(raw[(cb + 2) * 36 + cell]);
          const h = sigmoid(raw[(cb + 3) * 36 + cell]);
          cands.push({ cx, cy, w, h, conf, anchor: a, gx, gy });
        }
      }
      cands.sort((u, v) => v.conf - u.conf);
      const kept = [];
      for (let i = 0; i < cands.length; i++) {
        let sup = false;
        for (let j = 0; j < kept.length; j++) {
          if (computeIoU(cands[i], kept[j]) >= nmsIou) { sup = true; break; }
        }
        if (!sup) kept.push(cands[i]);
      }
      return kept;
    }
  }

  function preprocessImageTo96x96(imgOrCanvas) {
    const sz = 96;
    const sw = imgOrCanvas.naturalWidth || imgOrCanvas.width;
    const sh = imgOrCanvas.naturalHeight || imgOrCanvas.height;
    const scale = Math.min(sz / sw, sz / sh);
    const nw = Math.max(1, Math.round(sw * scale));
    const nh = Math.max(1, Math.round(sh * scale));
    const offX = ((sz - nw) / 2) | 0;
    const offY = ((sz - nh) / 2) | 0;

    const c = document.createElement('canvas');
    c.width = sz;
    c.height = sz;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgb(114,114,114)';
    ctx.fillRect(0, 0, sz, sz);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(imgOrCanvas, 0, 0, sw, sh, offX, offY, nw, nh);

    const data = ctx.getImageData(0, 0, sz, sz).data;
    const rgb = new Float32Array(3 * sz * sz);
    const plane = sz * sz;
    for (let i = 0; i < plane; i++) {
      const p = i * 4;
      rgb[i] = data[p] / 255;
      rgb[plane + i] = data[p + 1] / 255;
      rgb[2 * plane + i] = data[p + 2] / 255;
    }
    return { rgb, canvas96: c, scale, offX, offY, nw, nh, sw, sh };
  }

  global.FaceEngine = FaceEngine;
  global.faceComputeIoU = computeIoU;
  global.preprocessImageTo96x96 = preprocessImageTo96x96;
})(window);
