/* Deep Learning Showcase — Application Controller */
(function () {
  'use strict';

  let digitEngine = null;
  let faceEngine = null;

  // Face studio state
  let currentFaceImg = null;
  let currentFaceGt = []; // normalized [cx, cy, w, h] in 96x96 letterbox space
  let currentFacePre = null;
  let currentFaceRaw = null;
  let currentFaceHeat = null;
  let currentFaceMs = 0;

  // -------------------- Navigation --------------------
  function switchView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === viewId));
    const target = document.getElementById(viewId);
    if (target) target.classList.add('active');
    if (history.replaceState) history.replaceState(null, '', '#' + viewId);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function initNav() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.querySelectorAll('[data-goto]').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.goto));
    });
    const hash = location.hash.replace('#', '');
    if (hash && document.getElementById(hash)) switchView(hash);
  }

  // -------------------- Digit Studio --------------------
  function initDigitStudio() {
    const drawCanvas = document.getElementById('digit-draw-canvas');
    const ctx = drawCanvas.getContext('2d');
    const previewCanvas = document.getElementById('digit-preview-canvas');
    const pctx = previewCanvas.getContext('2d');
    const brushSlider = document.getElementById('digit-brush');
    const brushVal = document.getElementById('digit-brush-val');
    const probContainer = document.getElementById('digit-prob-bars');
    const conv1Grid = document.getElementById('conv1-grid');

    // Build probability bars DOM
    probContainer.innerHTML = '';
    for (let d = 0; d < 10; d++) {
      const row = document.createElement('div');
      row.className = 'prob-row';
      row.id = 'prob-row-' + d;
      row.innerHTML = `<span class="d-lbl">${d}</span><div class="prob-track"><div class="prob-fill" id="prob-fill-${d}" style="width:0%"></div></div><span class="prob-pct" id="prob-pct-${d}">0.0%</span>`;
      probContainer.appendChild(row);
    }

    // Build 16 Conv1 canvases
    conv1Grid.innerHTML = '';
    const conv1Canvases = [];
    for (let c = 0; c < 16; c++) {
      const tile = document.createElement('div');
      tile.className = 'conv1-tile';
      const cv = document.createElement('canvas');
      cv.width = 28; cv.height = 28;
      tile.appendChild(cv);
      const lbl = document.createElement('span');
      lbl.textContent = 'Ch ' + c;
      tile.appendChild(lbl);
      conv1Grid.appendChild(tile);
      conv1Canvases.push(cv);
    }

    function clearPad() {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, drawCanvas.width, drawCanvas.height);
      pctx.fillStyle = '#000000';
      pctx.fillRect(0, 0, 28, 28);
      document.getElementById('digit-pred-char').textContent = '—';
      document.getElementById('digit-pred-conf').textContent = '—';
      document.getElementById('digit-pred-note').textContent = '請在左側畫板書寫數字，或點選測試集樣本。';
      document.getElementById('digit-latency').textContent = '延遲：— ms';
      for (let d = 0; d < 10; d++) {
        document.getElementById('prob-row-' + d).classList.remove('top');
        document.getElementById('prob-fill-' + d).style.width = '0%';
        document.getElementById('prob-pct-' + d).textContent = '0.0%';
      }
      conv1Canvases.forEach(cv => {
        const c = cv.getContext('2d');
        c.fillStyle = '#0f172a';
        c.fillRect(0, 0, 28, 28);
      });
    }

    function drawInput28Preview(arr) {
      const img = pctx.createImageData(28, 28);
      for (let i = 0; i < 784; i++) {
        const v = Math.max(0, Math.min(255, Math.round(arr[i] * 255)));
        img.data[i * 4 + 0] = v;
        img.data[i * 4 + 1] = v;
        img.data[i * 4 + 2] = v;
        img.data[i * 4 + 3] = 255;
      }
      pctx.putImageData(img, 0, 0);
    }

    function drawConv1Maps(c1) {
      for (let ch = 0; ch < 16; ch++) {
        const base = ch * 784;
        let maxV = 0.001;
        for (let i = 0; i < 784; i++) if (c1[base + i] > maxV) maxV = c1[base + i];
        const cctx = conv1Canvases[ch].getContext('2d');
        const img = cctx.createImageData(28, 28);
        for (let i = 0; i < 784; i++) {
          const norm = c1[base + i] / maxV;
          // Crisp blue-cyan-white heatmap
          img.data[i * 4 + 0] = Math.round(norm * norm * 255);
          img.data[i * 4 + 1] = Math.round(Math.pow(norm, 0.7) * 230);
          img.data[i * 4 + 2] = Math.round(25 + norm * 230);
          img.data[i * 4 + 3] = 255;
        }
        cctx.putImageData(img, 0, 0);
      }
    }

    function runDigitPredict(input784, noteText) {
      if (!digitEngine) return;
      drawInput28Preview(input784);
      const res = digitEngine.predict(input784);
      document.getElementById('digit-pred-char').textContent = String(res.pred);
      document.getElementById('digit-pred-conf').textContent = (res.confidence * 100).toFixed(2) + '%';
      document.getElementById('digit-latency').textContent = '延遲：' + res.ms.toFixed(2) + ' ms';
      document.getElementById('digit-pred-note').textContent = noteText || '即時手寫推論結果（瀏覽器端執行）';
      for (let d = 0; d < 10; d++) {
        const pct = res.probs[d] * 100;
        document.getElementById('prob-row-' + d).classList.toggle('top', d === res.pred);
        document.getElementById('prob-fill-' + d).style.width = pct.toFixed(1) + '%';
        document.getElementById('prob-pct-' + d).textContent = pct.toFixed(1) + '%';
      }
      drawConv1Maps(res.conv1Maps);
    }

    function predictFromCanvas() {
      const prep = window.preprocessCanvasTo28x28(drawCanvas);
      if (prep.empty) return;
      runDigitPredict(prep.data, '即時手寫推論結果（自動置中前處理）');
    }

    // Drawing events (mouse + touch via Pointer Events)
    let drawing = false;
    let lastX = 0, lastY = 0;
    function getPos(e) {
      const rect = drawCanvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (drawCanvas.width / rect.width),
        y: (e.clientY - rect.top) * (drawCanvas.height / rect.height)
      };
    }
    drawCanvas.addEventListener('pointerdown', e => {
      drawing = true;
      drawCanvas.setPointerCapture(e.pointerId);
      const p = getPos(e);
      lastX = p.x; lastY = p.y;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, Number(brushSlider.value) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    });
    drawCanvas.addEventListener('pointermove', e => {
      if (!drawing) return;
      const p = getPos(e);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Number(brushSlider.value);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastX = p.x; lastY = p.y;
    });
    function endDraw() {
      if (!drawing) return;
      drawing = false;
      predictFromCanvas();
    }
    drawCanvas.addEventListener('pointerup', endDraw);
    drawCanvas.addEventListener('pointercancel', endDraw);
    drawCanvas.addEventListener('pointerleave', endDraw);

    brushSlider.addEventListener('input', () => { brushVal.textContent = brushSlider.value; });
    document.getElementById('btn-digit-clear').addEventListener('click', clearPad);
    document.getElementById('btn-digit-predict').addEventListener('click', predictFromCanvas);

    // Populate MNIST test sample buttons
    const sampleBar = document.getElementById('digit-sample-bar');
    sampleBar.innerHTML = '';
    (window.SAMPLE_DIGITS || []).forEach(sample => {
      const btn = document.createElement('button');
      btn.className = 'digit-sample-btn';
      btn.title = `MNIST 測試集 #${sample.testIdx}（真實標籤 ${sample.label}）`;
      const cv = document.createElement('canvas');
      cv.width = 28; cv.height = 28;
      const arr = window.decodePixelsB64(sample.pixelsB64);
      const tctx = cv.getContext('2d');
      const img = tctx.createImageData(28, 28);
      for (let i = 0; i < 784; i++) {
        const v = Math.round(arr[i] * 255);
        img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
      }
      tctx.putImageData(img, 0, 0);
      const span = document.createElement('span');
      span.textContent = sample.label;
      btn.appendChild(cv);
      btn.appendChild(span);
      btn.addEventListener('click', () => {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 280, 280);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, 0, 0, 280, 280);
        runDigitPredict(arr, `MNIST 官方測試集 #${sample.testIdx}（真實標籤：${sample.label}）`);
      });
      sampleBar.appendChild(btn);
    });

    clearPad();
    // Load sample "3" initially so visitors immediately see live inference & feature maps
    if (window.SAMPLE_DIGITS && window.SAMPLE_DIGITS[3]) {
      const s = window.SAMPLE_DIGITS[3];
      const arr = window.decodePixelsB64(s.pixelsB64);
      const tmp = document.createElement('canvas'); tmp.width = 28; tmp.height = 28;
      const tc = tmp.getContext('2d');
      const img = tc.createImageData(28, 28);
      for (let i = 0; i < 784; i++) {
        const v = Math.round(arr[i] * 255);
        img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
      }
      tc.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmp, 0, 0, 280, 280);
      runDigitPredict(arr, `MNIST 官方測試集 #${s.testIdx}（真實標籤：${s.label}）`);
    }
  }

  // -------------------- Face Detection Studio --------------------
  function renderFaceOverlay() {
    if (!currentFacePre || !currentFaceRaw) return;
    const display = document.getElementById('face-display-canvas');
    const ctx = display.getContext('2d');
    const D = display.width;
    const confThresh = Number(document.getElementById('face-conf-slider').value);
    const nmsIou = Number(document.getElementById('face-nms-slider').value);
    const showGt = document.getElementById('face-show-gt').checked;
    const showGrid = document.getElementById('face-show-grid').checked;

    // Draw original letterboxed image cleanly at display resolution
    ctx.fillStyle = '#727272';
    ctx.fillRect(0, 0, D, D);
    const s = Math.min(D / currentFacePre.sw, D / currentFacePre.sh);
    const dw = Math.round(currentFacePre.sw * s);
    const dh = Math.round(currentFacePre.sh * s);
    const dx = Math.round((D - dw) / 2);
    const dy = Math.round((D - dh) / 2);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(currentFaceImg, 0, 0, currentFacePre.sw, currentFacePre.sh, dx, dy, dw, dh);

    // Optional 6x6 grid + objectness heatmap
    if (showGrid && currentFaceHeat) {
      const cellPx = D / 6;
      for (let gy = 0; gy < 6; gy++) {
        for (let gx = 0; gx < 6; gx++) {
          const val = currentFaceHeat[gy * 6 + gx];
          if (val > 0.08) {
            ctx.fillStyle = `rgba(249, 115, 22, ${Math.min(0.55, val * 0.55).toFixed(2)})`;
            ctx.fillRect(gx * cellPx, gy * cellPx, cellPx, cellPx);
          }
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 1;
          ctx.strokeRect(gx * cellPx, gy * cellPx, cellPx, cellPx);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px Consolas, monospace';
          ctx.fillText(val.toFixed(2), gx * cellPx + 4, gy * cellPx + 13);
        }
      }
    }

    // Optional Ground Truth green boxes
    if (showGt && currentFaceGt.length > 0) {
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 3;
      currentFaceGt.forEach(gt => {
        const x = (gt.cx - gt.w * 0.5) * D;
        const y = (gt.cy - gt.h * 0.5) * D;
        ctx.strokeRect(x, y, gt.w * D, gt.h * D);
      });
    }

    // Decode & NMS (instant)
    const dets = faceEngine.decodeAndNms(currentFaceRaw, confThresh, nmsIou);
    dets.forEach((d, idx) => {
      const x = (d.cx - d.w * 0.5) * D;
      const y = (d.cy - d.h * 0.5) * D;
      const w = d.w * D;
      const h = d.h * D;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, w, h);

      const label = `#${idx + 1} ${(d.conf * 100).toFixed(0)}%`;
      ctx.font = 'bold 12px Consolas, monospace';
      const tw = ctx.measureText(label).width + 8;
      const ty = Math.max(0, y - 18);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x, ty, tw, 18);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, x + 4, ty + 13);
    });

    // Update summary & detection list
    document.getElementById('face-det-summary').textContent = `${dets.length} 張人臉`;
    const listEl = document.getElementById('face-det-list');
    if (dets.length === 0) {
      listEl.innerHTML = '<div class="det-empty">目前門檻下無偵測框，可試著調低信心度門檻觀察。</div>';
    } else {
      listEl.innerHTML = dets.map((d, i) => {
        let iouText = '';
        if (currentFaceGt.length > 0) {
          let best = 0;
          currentFaceGt.forEach(gt => { const iou = window.faceComputeIoU(d, gt); if (iou > best) best = iou; });
          iouText = ` ｜ IoU <strong>${best.toFixed(2)}</strong>`;
        }
        return `<div class="det-item"><div><strong>人臉 #${i + 1}</strong> (Anchor ${d.anchor}, 網格 ${d.gx},${d.gy})${iouText}</div><div style="font-family:Consolas,monospace;color:#b91c1c;font-weight:700;">${(d.conf * 100).toFixed(1)}%</div></div>`;
      }).join('');
    }
  }

  function runFaceOnImage(img, gtBoxesArr) {
    if (!faceEngine) return;
    currentFaceImg = img;
    currentFaceGt = (gtBoxesArr || []).map(b => ({ cx: b[0], cy: b[1], w: b[2], h: b[3] }));
    currentFacePre = window.preprocessImageTo96x96(img);

    const p96 = document.getElementById('face-96-preview');
    p96.getContext('2d').drawImage(currentFacePre.canvas96, 0, 0);

    const res = faceEngine.forwardRaw(currentFacePre.rgb);
    currentFaceRaw = res.raw;
    currentFaceHeat = res.heat;
    currentFaceMs = res.ms;
    document.getElementById('face-latency').textContent = `延遲：${res.ms.toFixed(1)} ms`;
    renderFaceOverlay();
  }

  function loadFaceSample(sample, btnEl) {
    document.querySelectorAll('.face-thumb-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    const img = new Image();
    img.onload = () => runFaceOnImage(img, sample.gtBoxes);
    img.src = sample.dataUrl;
    document.getElementById('face-drop-hint').textContent = `目前影像：${sample.title}（可拖放自訂照片替換）`;
  }

  function initFaceStudio() {
    const thumbGrid = document.getElementById('face-sample-grid');
    thumbGrid.innerHTML = '';
    const samples = window.SAMPLE_FACES || [];
    samples.forEach((s, idx) => {
      const btn = document.createElement('button');
      btn.className = 'face-thumb-btn';
      btn.innerHTML = `<img src="${s.dataUrl}" alt="${s.title}" /><span>#${s.testIdx}</span>`;
      btn.title = s.title;
      btn.addEventListener('click', () => loadFaceSample(s, btn));
      thumbGrid.appendChild(btn);
      if (idx === 0) loadFaceSample(s, btn);
    });

    const confSlider = document.getElementById('face-conf-slider');
    const nmsSlider = document.getElementById('face-nms-slider');
    confSlider.addEventListener('input', () => {
      document.getElementById('face-conf-val').textContent = Number(confSlider.value).toFixed(2);
      renderFaceOverlay();
    });
    nmsSlider.addEventListener('input', () => {
      document.getElementById('face-nms-val').textContent = Number(nmsSlider.value).toFixed(2);
      renderFaceOverlay();
    });
    document.getElementById('face-show-gt').addEventListener('change', renderFaceOverlay);
    document.getElementById('face-show-grid').addEventListener('change', renderFaceOverlay);

    function handleFile(file) {
      if (!file || !file.type.startsWith('image/')) return;
      document.querySelectorAll('.face-thumb-btn').forEach(b => b.classList.remove('active'));
      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
          runFaceOnImage(img, []);
          document.getElementById('face-drop-hint').textContent = `自訂照片：${file.name}（僅於本機推論，不上傳）`;
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    document.getElementById('face-file-input').addEventListener('change', e => {
      if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
    });

    const dropzone = document.getElementById('face-dropzone');
    dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('dragover'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', e => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
  }

  // -------------------- Metrics & Self-Test --------------------
  function initMetricsTab() {
    const m = window.MNIST_METRICS;
    const fm = window.FACEDET_METRICS;
    window.DLCharts.renderDigitArch('overview-digit-arch');
    window.DLCharts.renderFaceArch('overview-face-arch', fm);
    window.DLCharts.renderMnistCurves('chart-mnist-curves', m);
    window.DLCharts.renderMnistCm('chart-mnist-cm', m);
    window.DLCharts.renderFaceCurves('chart-face-curves', fm);
    window.DLCharts.renderFacePr('chart-face-pr', fm);

    const tM = document.getElementById('tbl-mnist-class');
    tM.innerHTML = '<thead><tr><th>類別</th><th>樣本數</th><th>Precision</th><th>Recall</th><th>F1-Score</th></tr></thead><tbody>' +
      m.test.per_class.map(pc =>
        `<tr><td><strong>數字 ${pc.digit}</strong></td><td>${pc.support}</td><td>${(pc.precision * 100).toFixed(2)}%</td><td>${(pc.recall * 100).toFixed(2)}%</td><td>${(pc.f1 * 100).toFixed(2)}%</td></tr>`
      ).join('') + '</tbody>';

    const tF = document.getElementById('tbl-face-epochs');
    tF.innerHTML = '<thead><tr><th>Epoch</th><th>Train Loss</th><th>Test Loss</th><th>AP@0.50</th><th>AP@0.30</th><th>Mean IoU</th></tr></thead><tbody>' +
      fm.training.history.filter(h => h.evaluated).map(h =>
        `<tr><td><strong>Ep ${h.epoch}</strong></td><td>${h.train_loss.toFixed(3)}</td><td>${h.val_loss.toFixed(3)}</td><td><strong>${(h.val_ap50 * 100).toFixed(1)}%</strong></td><td>${(h.val_ap30 * 100).toFixed(1)}%</td><td>${h.val_iou.toFixed(3)}</td></tr>`
      ).join('') + '</tbody>';

    document.getElementById('btn-run-selftest').addEventListener('click', runSelfTest);
  }

  function runSelfTest() {
    return new Promise(resolve => {
      const card = document.getElementById('selftest-card');
      const sumEl = document.getElementById('selftest-summary');
      card.style.display = 'block';

      let dPass = 0;
      const dDetails = [];
      (window.SAMPLE_DIGITS || []).forEach(s => {
        const res = digitEngine.predict(window.decodePixelsB64(s.pixelsB64));
        const ok = res.pred === s.label;
        if (ok) dPass++;
        dDetails.push({ label: s.label, pred: res.pred, conf: Number(res.confidence.toFixed(4)), ok });
      });

      const faces = window.SAMPLE_FACES || [];
      const fDetails = [];
      let done = 0;
      function finish() {
        const fPass = fDetails.filter(x => x.ok).length;
        sumEl.innerHTML = `
          <p style="margin:0 0 8px;">
            <strong>DigitCNN-Lite（MNIST 10 類測試樣本）：</strong>
            <span class="${dPass === dDetails.length ? 'selftest-pass' : 'selftest-fail'}">${dPass}/${dDetails.length} 正確</span>
            　｜　
            <strong>FaceDet-Micro（WIDER FACE 6 張未見測試圖 @ conf=0.70）：</strong>
            <span class="${fPass === fDetails.length ? 'selftest-pass' : 'selftest-fail'}">${fPass}/${fDetails.length} 通過 (IoU ≥ 0.65)</span>
          </p>
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>測試樣本</th><th>偵測數 / GT 數</th><th>最高 IoU</th><th>狀態</th></tr></thead>
              <tbody>
                ${fDetails.sort((a, b) => a.testIdx - b.testIdx).map(x => `<tr><td>#${x.testIdx}</td><td>${x.detCount} / ${x.gtCount}</td><td>${x.minBestIoU.toFixed(3)}</td><td class="${x.ok ? 'selftest-pass' : 'selftest-fail'}">${x.ok ? 'PASS' : 'CHECK'}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>`;
        const jsonOut = { digitPass: dPass, digitTotal: dDetails.length, facePass: fPass, faceTotal: fDetails.length, digits: dDetails, faces: fDetails };
        document.getElementById('selftest-output').textContent = JSON.stringify(jsonOut);
        resolve(jsonOut);
      }

      if (faces.length === 0) { finish(); return; }
      faces.forEach(s => {
        const img = new Image();
        img.onload = () => {
          const pre = window.preprocessImageTo96x96(img);
          const fwd = faceEngine.forwardRaw(pre.rgb);
          const dets = faceEngine.decodeAndNms(fwd.raw, 0.70, 0.40);
          let minBestIoU = 1.0;
          s.gtBoxes.forEach(gtArr => {
            const gt = { cx: gtArr[0], cy: gtArr[1], w: gtArr[2], h: gtArr[3] };
            let best = 0;
            dets.forEach(d => { const iou = window.faceComputeIoU(d, gt); if (iou > best) best = iou; });
            if (best < minBestIoU) minBestIoU = best;
          });
          fDetails.push({ testIdx: s.testIdx, gtCount: s.gtBoxes.length, detCount: dets.length, minBestIoU: Number(minBestIoU.toFixed(4)), ok: minBestIoU >= 0.65 && dets.length >= s.gtBoxes.length });
          done++;
          if (done === faces.length) finish();
        };
        img.src = s.dataUrl;
      });
    });
  }

  // -------------------- Boot --------------------
  window.addEventListener('DOMContentLoaded', () => {
    try {
      digitEngine = new window.DigitEngine(window.DIGIT_WEIGHTS_B64);
      const dPill = document.getElementById('digit-status-pill');
      dPill.textContent = '模型已就緒（105,866 參數）';
      dPill.classList.add('ready');
    } catch (e) {
      document.getElementById('digit-status-pill').textContent = '載入失敗：' + e.message;
      console.error(e);
    }

    try {
      faceEngine = new window.FaceEngine(window.FACE_WEIGHTS_B64);
      const fPill = document.getElementById('face-status-pill');
      fPill.textContent = '模型已就緒（84,474 參數）';
      fPill.classList.add('ready');
    } catch (e) {
      document.getElementById('face-status-pill').textContent = '載入失敗：' + e.message;
      console.error(e);
    }

    initNav();
    initMetricsTab();
    initDigitStudio();
    initFaceStudio();

    if (location.search.indexOf('selftest=1') >= 0) {
      switchView('view-metrics');
      runSelfTest();
    }
  });
})();
