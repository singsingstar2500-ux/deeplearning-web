/* DigitCNN-Lite — Pure JavaScript Float32Array Inference Engine */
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

  function maxPool2x2(src, C, H, W) {
    const oH = H >> 1;
    const oW = W >> 1;
    const dst = new Float32Array(C * oH * oW);
    for (let c = 0; c < C; c++) {
      const sb = c * H * W;
      const db = c * oH * oW;
      for (let y = 0; y < oH; y++) {
        const sy = y << 1;
        for (let x = 0; x < oW; x++) {
          const sx = x << 1;
          const i0 = sb + sy * W + sx;
          let m = src[i0];
          const v1 = src[i0 + 1];
          const v2 = src[i0 + W];
          const v3 = src[i0 + W + 1];
          if (v1 > m) m = v1;
          if (v2 > m) m = v2;
          if (v3 > m) m = v3;
          dst[db + y * oW + x] = m;
        }
      }
    }
    return dst;
  }

  class DigitEngine {
    constructor(weightsB64) {
      const r = new BinReader(base64ToBytes(weightsB64));
      const magic = r.readMagic(4);
      if (magic !== 'DCN1') throw new Error('Invalid DigitCNN-Lite weights magic: ' + magic);
      this.conv1W = r.readFloatArray();
      this.conv1B = r.readFloatArray();
      this.conv2W = r.readFloatArray();
      this.conv2B = r.readFloatArray();
      this.fc1W = r.readFloatArray();
      this.fc1B = r.readFloatArray();
      this.fc2W = r.readFloatArray();
      this.fc2B = r.readFloatArray();
      this.ready = true;
    }

    predict(input784) {
      const t0 = performance.now();

      // Conv1: 1x28x28 -> 16x28x28 (3x3, pad=1, stride=1) + ReLU
      const c1 = new Float32Array(16 * 28 * 28);
      for (let oc = 0; oc < 16; oc++) {
        const b = this.conv1B[oc];
        const wOff = oc * 9;
        const oBase = oc * 784;
        for (let y = 0; y < 28; y++) {
          const rowBase = oBase + y * 28;
          for (let x = 0; x < 28; x++) {
            let sum = b;
            for (let ky = 0; ky < 3; ky++) {
              const iy = y + ky - 1;
              if (iy < 0 || iy >= 28) continue;
              const iRow = iy * 28;
              const kRow = wOff + ky * 3;
              for (let kx = 0; kx < 3; kx++) {
                const ix = x + kx - 1;
                if (ix < 0 || ix >= 28) continue;
                sum += input784[iRow + ix] * this.conv1W[kRow + kx];
              }
            }
            c1[rowBase + x] = sum > 0 ? sum : 0;
          }
        }
      }

      // MaxPool1: 16x28x28 -> 16x14x14
      const p1 = maxPool2x2(c1, 16, 28, 28);

      // Conv2: 16x14x14 -> 32x14x14 (3x3, pad=1, stride=1) + ReLU
      const c2 = new Float32Array(32 * 14 * 14);
      for (let oc = 0; oc < 32; oc++) {
        const b = this.conv2B[oc];
        const ocW = oc * 16 * 9;
        const oBase = oc * 196;
        for (let y = 0; y < 14; y++) {
          const rowBase = oBase + y * 14;
          for (let x = 0; x < 14; x++) {
            let sum = b;
            for (let ic = 0; ic < 16; ic++) {
              const iBase = ic * 196;
              const wOff = ocW + ic * 9;
              for (let ky = 0; ky < 3; ky++) {
                const iy = y + ky - 1;
                if (iy < 0 || iy >= 14) continue;
                const iRow = iBase + iy * 14;
                const kRow = wOff + ky * 3;
                for (let kx = 0; kx < 3; kx++) {
                  const ix = x + kx - 1;
                  if (ix < 0 || ix >= 14) continue;
                  sum += p1[iRow + ix] * this.conv2W[kRow + kx];
                }
              }
            }
            c2[rowBase + x] = sum > 0 ? sum : 0;
          }
        }
      }

      // MaxPool2: 32x14x14 -> 32x7x7 (1568)
      const p2 = maxPool2x2(c2, 32, 14, 14);

      // FC1: 1568 -> 64 + ReLU
      const f1 = new Float32Array(64);
      for (let o = 0; o < 64; o++) {
        let sum = this.fc1B[o];
        const wOff = o * 1568;
        for (let i = 0; i < 1568; i++) sum += p2[i] * this.fc1W[wOff + i];
        f1[o] = sum > 0 ? sum : 0;
      }

      // FC2: 64 -> 10 + Softmax
      const logits = new Float32Array(10);
      let maxL = -Infinity;
      for (let o = 0; o < 10; o++) {
        let sum = this.fc2B[o];
        const wOff = o * 64;
        for (let i = 0; i < 64; i++) sum += f1[i] * this.fc2W[wOff + i];
        logits[o] = sum;
        if (sum > maxL) maxL = sum;
      }

      const probs = new Float32Array(10);
      let expSum = 0;
      for (let o = 0; o < 10; o++) {
        const e = Math.exp(logits[o] - maxL);
        probs[o] = e;
        expSum += e;
      }
      let pred = 0;
      let bestP = -1;
      for (let o = 0; o < 10; o++) {
        probs[o] /= expSum;
        if (probs[o] > bestP) { bestP = probs[o]; pred = o; }
      }

      const ms = performance.now() - t0;
      return { pred, confidence: bestP, probs, logits, conv1Maps: c1, ms };
    }
  }

  /**
   * Standard MNIST centering preprocessor:
   * crops tight bounding box of drawn strokes, scales to fit inside 20x20,
   * and shifts by center-of-mass inside 28x28 [0,1] Float32Array.
   */
  function preprocessCanvasTo28x28(srcCanvas) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const ctx = srcCanvas.getContext('2d');
    const img = ctx.getImageData(0, 0, w, h).data;

    let minX = w, minY = h, maxX = -1, maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        // White ink on black canvas (use red/luminance)
        const v = img[i];
        if (v > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const out = new Float32Array(784);
    if (maxX < minX || maxY < minY) return { data: out, empty: true };

    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const scale = 20 / Math.max(bw, bh);
    const nw = Math.max(1, Math.round(bw * scale));
    const nh = Math.max(1, Math.round(bh * scale));

    const tmp = document.createElement('canvas');
    tmp.width = 28;
    tmp.height = 28;
    const tctx = tmp.getContext('2d');
    tctx.fillStyle = '#000000';
    tctx.fillRect(0, 0, 28, 28);
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = 'high';
    const dx = Math.round((28 - nw) / 2);
    const dy = Math.round((28 - nh) / 2);
    tctx.drawImage(srcCanvas, minX, minY, bw, bh, dx, dy, nw, nh);

    const td = tctx.getImageData(0, 0, 28, 28).data;
    const raw = new Float32Array(784);
    let mass = 0, mx = 0, my = 0;
    for (let y = 0; y < 28; y++) {
      for (let x = 0; x < 28; x++) {
        const v = td[(y * 28 + x) * 4] / 255;
        raw[y * 28 + x] = v;
        mass += v;
        mx += x * v;
        my += y * v;
      }
    }
    if (mass > 0) {
      const cx = mx / mass;
      const cy = my / mass;
      const sx = Math.round(13.5 - cx);
      const sy = Math.round(13.5 - cy);
      for (let y = 0; y < 28; y++) {
        const oy = y - sy;
        if (oy < 0 || oy >= 28) continue;
        for (let x = 0; x < 28; x++) {
          const ox = x - sx;
          if (ox < 0 || ox >= 28) continue;
          out[y * 28 + x] = raw[oy * 28 + ox];
        }
      }
    } else {
      out.set(raw);
    }
    return { data: out, empty: false };
  }

  function decodePixelsB64(b64) {
    const bytes = base64ToBytes(b64);
    const arr = new Float32Array(784);
    for (let i = 0; i < 784; i++) arr[i] = bytes[i] / 255;
    return arr;
  }

  global.DigitEngine = DigitEngine;
  global.preprocessCanvasTo28x28 = preprocessCanvasTo28x28;
  global.decodePixelsB64 = decodePixelsB64;
})(window);
