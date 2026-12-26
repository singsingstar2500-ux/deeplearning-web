/* Native SVG Diagrams & Charts (Zero External Dependencies) */
(function (global) {
  'use strict';

  function f(v, d) { return Number(v).toFixed(d); }
  function pct(v, d) { return (Number(v) * 100).toFixed(d) + '%'; }

  function renderDigitArch(elId) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = `
<svg viewBox="0 0 820 165" width="100%" xmlns="http://www.w3.org/2000/svg" style="font-family:'Microsoft JhengHei','Segoe UI',sans-serif;">
  <defs>
    <marker id="wArr1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 1 L10 5 L0 9 z" fill="#475569"/>
    </marker>
    <linearGradient id="wgIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#bae6fd"/></linearGradient>
    <linearGradient id="wgCv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="100%" stop-color="#bfdbfe"/></linearGradient>
    <linearGradient id="wgPl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0e7ff"/><stop offset="100%" stop-color="#c7d2fe"/></linearGradient>
    <linearGradient id="wgFc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#fde68a"/></linearGradient>
    <linearGradient id="wgOt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dcfce7"/><stop offset="100%" stop-color="#bbf7d0"/></linearGradient>
  </defs>
  <rect x="0" y="0" width="820" height="165" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
  <rect x="14" y="28" width="76" height="96" rx="7" fill="url(#wgIn)" stroke="#0284c7" stroke-width="1.4"/>
  <text x="52" y="54" text-anchor="middle" font-size="11" font-weight="700" fill="#0c4a6e">Input</text>
  <text x="52" y="74" text-anchor="middle" font-size="10" fill="#0369a1">1×28×28</text>
  <text x="52" y="94" text-anchor="middle" font-size="9" fill="#334155">灰階像素 [0,1]</text>
  <line x1="90" y1="76" x2="108" y2="76" stroke="#475569" stroke-width="1.5" marker-end="url(#wArr1)"/>

  <rect x="110" y="28" width="90" height="96" rx="7" fill="url(#wgCv)" stroke="#2563eb" stroke-width="1.4"/>
  <text x="155" y="50" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1e3a8a">Conv1 + ReLU</text>
  <text x="155" y="68" text-anchor="middle" font-size="9.2" fill="#1d4ed8">16 filters, 3×3</text>
  <text x="155" y="83" text-anchor="middle" font-size="8.8" fill="#334155">s=1, p=1</text>
  <text x="155" y="101" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f172a">16×28×28</text>
  <text x="155" y="115" text-anchor="middle" font-size="8.2" fill="#475569">160 params</text>
  <line x1="200" y1="76" x2="218" y2="76" stroke="#475569" stroke-width="1.5" marker-end="url(#wArr1)"/>

  <rect x="220" y="36" width="76" height="80" rx="7" fill="url(#wgPl)" stroke="#4f46e5" stroke-width="1.4"/>
  <text x="258" y="62" text-anchor="middle" font-size="10.5" font-weight="700" fill="#312e81">MaxPool1</text>
  <text x="258" y="79" text-anchor="middle" font-size="9.2" fill="#4338ca">2×2, s=2</text>
  <text x="258" y="98" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f172a">16×14×14</text>
  <line x1="296" y1="76" x2="314" y2="76" stroke="#475569" stroke-width="1.5" marker-end="url(#wArr1)"/>

  <rect x="316" y="28" width="90" height="96" rx="7" fill="url(#wgCv)" stroke="#2563eb" stroke-width="1.4"/>
  <text x="361" y="50" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1e3a8a">Conv2 + ReLU</text>
  <text x="361" y="68" text-anchor="middle" font-size="9.2" fill="#1d4ed8">32 filters, 3×3</text>
  <text x="361" y="83" text-anchor="middle" font-size="8.8" fill="#334155">s=1, p=1</text>
  <text x="361" y="101" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f172a">32×14×14</text>
  <text x="361" y="115" text-anchor="middle" font-size="8.2" fill="#475569">4,640 params</text>
  <line x1="406" y1="76" x2="424" y2="76" stroke="#475569" stroke-width="1.5" marker-end="url(#wArr1)"/>

  <rect x="426" y="36" width="76" height="80" rx="7" fill="url(#wgPl)" stroke="#4f46e5" stroke-width="1.4"/>
  <text x="464" y="62" text-anchor="middle" font-size="10.5" font-weight="700" fill="#312e81">MaxPool2</text>
  <text x="464" y="79" text-anchor="middle" font-size="9.2" fill="#4338ca">2×2, s=2</text>
  <text x="464" y="98" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f172a">32×7×7</text>
  <line x1="502" y1="76" x2="520" y2="76" stroke="#475569" stroke-width="1.5" marker-end="url(#wArr1)"/>

  <rect x="522" y="28" width="66" height="96" rx="7" fill="#f1f5f9" stroke="#64748b" stroke-width="1.3"/>
  <text x="555" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e293b">Flatten</text>
  <text x="555" y="84" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">1,568</text>
  <text x="555" y="102" text-anchor="middle" font-size="8.5" fill="#475569">特徵向量</text>
  <line x1="588" y1="76" x2="606" y2="76" stroke="#475569" stroke-width="1.5" marker-end="url(#wArr1)"/>

  <rect x="608" y="28" width="96" height="96" rx="7" fill="url(#wgFc)" stroke="#d97706" stroke-width="1.4"/>
  <text x="656" y="50" text-anchor="middle" font-size="10.5" font-weight="700" fill="#78350f">FC1 + ReLU</text>
  <text x="656" y="68" text-anchor="middle" font-size="9.2" fill="#92400e">1568 → 64</text>
  <text x="656" y="85" text-anchor="middle" font-size="8.8" fill="#334155">Dropout (0.20)</text>
  <text x="656" y="103" text-anchor="middle" font-size="8.5" fill="#475569">100,416 params</text>
  <line x1="704" y1="76" x2="722" y2="76" stroke="#475569" stroke-width="1.5" marker-end="url(#wArr1)"/>

  <rect x="724" y="28" width="82" height="96" rx="7" fill="url(#wgOt)" stroke="#16a34a" stroke-width="1.4"/>
  <text x="765" y="52" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14532d">FC2</text>
  <text x="765" y="70" text-anchor="middle" font-size="9.2" fill="#15803d">64 → 10</text>
  <text x="765" y="87" text-anchor="middle" font-size="9" fill="#14532d">Softmax</text>
  <text x="765" y="105" text-anchor="middle" font-size="8.3" fill="#475569">650 params</text>

  <text x="410" y="148" text-anchor="middle" font-size="9.5" fill="#475569">總參數量：105,866｜Cross-Entropy Loss｜Adam (0.0015 → 0.0002 Cosine)｜±1px 隨機平移增強｜MNIST 測試準確率 99.28%</text>
</svg>`;
  }

  function renderFaceArch(elId, metrics) {
    const el = document.getElementById(elId);
    if (!el) return;
    const a0 = metrics ? `(${f(metrics.anchors[0][0], 2)}, ${f(metrics.anchors[0][1], 2)})` : '(0.12, 0.16)';
    const a1 = metrics ? `(${f(metrics.anchors[1][0], 2)}, ${f(metrics.anchors[1][1], 2)})` : '(0.29, 0.37)';
    el.innerHTML = `
<svg viewBox="0 0 820 170" width="100%" xmlns="http://www.w3.org/2000/svg" style="font-family:'Microsoft JhengHei','Segoe UI',sans-serif;">
  <defs>
    <marker id="wArr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 1 L10 5 L0 9 z" fill="#475569"/>
    </marker>
    <linearGradient id="wfIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#bae6fd"/></linearGradient>
    <linearGradient id="wfSt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="100%" stop-color="#bfdbfe"/></linearGradient>
    <linearGradient id="wfHd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#fde68a"/></linearGradient>
    <linearGradient id="wfNm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dcfce7"/><stop offset="100%" stop-color="#bbf7d0"/></linearGradient>
  </defs>
  <rect x="0" y="0" width="820" height="170" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
  <rect x="12" y="28" width="76" height="100" rx="7" fill="url(#wfIn)" stroke="#0284c7" stroke-width="1.4"/>
  <text x="50" y="56" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0c4a6e">Input</text>
  <text x="50" y="75" text-anchor="middle" font-size="9.5" fill="#0369a1">3×96×96</text>
  <text x="50" y="94" text-anchor="middle" font-size="8.6" fill="#334155">Letterbox</text>
  <text x="50" y="108" text-anchor="middle" font-size="8.6" fill="#334155">RGB [0,1]</text>
  <line x1="88" y1="78" x2="103" y2="78" stroke="#475569" stroke-width="1.4" marker-end="url(#wArr2)"/>

  <rect x="105" y="28" width="82" height="100" rx="7" fill="url(#wfSt)" stroke="#2563eb" stroke-width="1.3"/>
  <text x="146" y="49" text-anchor="middle" font-size="10" font-weight="700" fill="#1e3a8a">Stage 1</text>
  <text x="146" y="66" text-anchor="middle" font-size="8.6" fill="#1d4ed8">Conv 3→16</text>
  <text x="146" y="80" text-anchor="middle" font-size="8.2" fill="#334155">3×3 s=2, p=1</text>
  <text x="146" y="94" text-anchor="middle" font-size="8.2" fill="#334155">BN + LReLU</text>
  <text x="146" y="114" text-anchor="middle" font-size="9.2" font-weight="700" fill="#0f172a">16×48×48</text>
  <line x1="187" y1="78" x2="202" y2="78" stroke="#475569" stroke-width="1.4" marker-end="url(#wArr2)"/>

  <rect x="204" y="28" width="82" height="100" rx="7" fill="url(#wfSt)" stroke="#2563eb" stroke-width="1.3"/>
  <text x="245" y="49" text-anchor="middle" font-size="10" font-weight="700" fill="#1e3a8a">Stage 2</text>
  <text x="245" y="66" text-anchor="middle" font-size="8.6" fill="#1d4ed8">Conv 16→32</text>
  <text x="245" y="80" text-anchor="middle" font-size="8.2" fill="#334155">3×3 s=2, p=1</text>
  <text x="245" y="94" text-anchor="middle" font-size="8.2" fill="#334155">BN + LReLU</text>
  <text x="245" y="114" text-anchor="middle" font-size="9.2" font-weight="700" fill="#0f172a">32×24×24</text>
  <line x1="286" y1="78" x2="301" y2="78" stroke="#475569" stroke-width="1.4" marker-end="url(#wArr2)"/>

  <rect x="303" y="28" width="86" height="100" rx="7" fill="url(#wfSt)" stroke="#2563eb" stroke-width="1.3"/>
  <text x="346" y="49" text-anchor="middle" font-size="10" font-weight="700" fill="#1e3a8a">Stage 3</text>
  <text x="346" y="66" text-anchor="middle" font-size="8.6" fill="#1d4ed8">Conv 32→48</text>
  <text x="346" y="80" text-anchor="middle" font-size="8.2" fill="#334155">BN + LReLU</text>
  <text x="346" y="94" text-anchor="middle" font-size="8.2" fill="#4338ca">+ MaxPool 2×2</text>
  <text x="346" y="114" text-anchor="middle" font-size="9.2" font-weight="700" fill="#0f172a">48×12×12</text>
  <line x1="389" y1="78" x2="404" y2="78" stroke="#475569" stroke-width="1.4" marker-end="url(#wArr2)"/>

  <rect x="406" y="28" width="86" height="100" rx="7" fill="url(#wfSt)" stroke="#2563eb" stroke-width="1.3"/>
  <text x="449" y="49" text-anchor="middle" font-size="10" font-weight="700" fill="#1e3a8a">Stage 4</text>
  <text x="449" y="66" text-anchor="middle" font-size="8.6" fill="#1d4ed8">Conv 48→64</text>
  <text x="449" y="80" text-anchor="middle" font-size="8.2" fill="#334155">BN + LReLU</text>
  <text x="449" y="94" text-anchor="middle" font-size="8.2" fill="#4338ca">+ MaxPool 2×2</text>
  <text x="449" y="114" text-anchor="middle" font-size="9.2" font-weight="700" fill="#0f172a">64×6×6</text>
  <line x1="492" y1="78" x2="507" y2="78" stroke="#475569" stroke-width="1.4" marker-end="url(#wArr2)"/>

  <rect x="509" y="28" width="76" height="100" rx="7" fill="url(#wfSt)" stroke="#2563eb" stroke-width="1.3"/>
  <text x="547" y="49" text-anchor="middle" font-size="10" font-weight="700" fill="#1e3a8a">Stage 5</text>
  <text x="547" y="66" text-anchor="middle" font-size="8.6" fill="#1d4ed8">Conv 64→64</text>
  <text x="547" y="80" text-anchor="middle" font-size="8.2" fill="#334155">3×3 s=1, p=1</text>
  <text x="547" y="94" text-anchor="middle" font-size="8.2" fill="#334155">BN + LReLU</text>
  <text x="547" y="114" text-anchor="middle" font-size="9.2" font-weight="700" fill="#0f172a">64×6×6</text>
  <line x1="585" y1="78" x2="600" y2="78" stroke="#475569" stroke-width="1.4" marker-end="url(#wArr2)"/>

  <rect x="602" y="28" width="96" height="100" rx="7" fill="url(#wfHd)" stroke="#d97706" stroke-width="1.4"/>
  <text x="650" y="49" text-anchor="middle" font-size="10" font-weight="700" fill="#78350f">1×1 Det Head</text>
  <text x="650" y="67" text-anchor="middle" font-size="9" fill="#92400e">64 → 10 ch</text>
  <text x="650" y="83" text-anchor="middle" font-size="8.6" fill="#334155">6×6 Grid × 2A</text>
  <text x="650" y="98" text-anchor="middle" font-size="8.2" fill="#334155">(tx, ty, tw, th, to)</text>
  <text x="650" y="115" text-anchor="middle" font-size="8.5" fill="#78350f">72 候選框/圖</text>
  <line x1="698" y1="78" x2="713" y2="78" stroke="#475569" stroke-width="1.4" marker-end="url(#wArr2)"/>

  <rect x="715" y="28" width="93" height="100" rx="7" fill="url(#wfNm)" stroke="#16a34a" stroke-width="1.4"/>
  <text x="761" y="52" text-anchor="middle" font-size="10" font-weight="700" fill="#14532d">後處理 NMS</text>
  <text x="761" y="71" text-anchor="middle" font-size="8.6" fill="#15803d">Sigmoid 解碼</text>
  <text x="761" y="87" text-anchor="middle" font-size="8.4" fill="#334155">Greedy NMS</text>
  <text x="761" y="101" text-anchor="middle" font-size="8.4" fill="#334155">IoU ≥ 0.40</text>
  <text x="761" y="116" text-anchor="middle" font-size="8.5" font-weight="700" fill="#14532d">人臉框 + 信心</text>

  <text x="410" y="152" text-anchor="middle" font-size="9.2" fill="#475569">總參數量：84,474｜K-means 錨點：A0 = ${a0}, A1 = ${a1}｜前端推論時已預先融合 BatchNorm 權重以加速運算</text>
</svg>`;
  }

  function renderMnistCurves(elId, m) {
    const el = document.getElementById(elId);
    if (!el) return;
    const mh = m.training.history;
    const n = mh.length;
    let maxL = 0.3, minA = 0.9;
    mh.forEach(h => {
      if (h.train_loss > maxL) maxL = h.train_loss;
      if (h.val_loss > maxL) maxL = h.val_loss;
      if (h.train_acc < minA) minA = h.train_acc;
      if (h.val_acc < minA) minA = h.val_acc;
    });
    maxL = Math.ceil(maxL * 10) / 10;
    minA = Math.max(0.7, Math.floor(minA * 20) / 20);

    const pTrL = [], pVaL = [], pTrA = [], pVaA = [];
    for (let i = 0; i < n; i++) {
      const h = mh[i];
      const x1 = 54 + (i / Math.max(1, n - 1)) * 310;
      const x2 = 468 + (i / Math.max(1, n - 1)) * 310;
      pTrL.push(`${f(x1, 1)},${f(176 - (h.train_loss / maxL) * 130, 1)}`);
      pVaL.push(`${f(x1, 1)},${f(176 - (h.val_loss / maxL) * 130, 1)}`);
      pTrA.push(`${f(x2, 1)},${f(176 - ((h.train_acc - minA) / (1 - minA)) * 130, 1)}`);
      pVaA.push(`${f(x2, 1)},${f(176 - ((h.val_acc - minA) / (1 - minA)) * 130, 1)}`);
    }

    let grid = '';
    for (let g = 0; g <= 4; g++) {
      const y = 176 - g * 32.5;
      grid += `<line x1="54" y1="${y}" x2="364" y2="${y}" stroke="#e2e8f0"/><text x="48" y="${y + 3}" text-anchor="end" font-size="9" fill="#64748b">${f(maxL * g / 4, 2)}</text>`;
      grid += `<line x1="468" y1="${y}" x2="778" y2="${y}" stroke="#e2e8f0"/><text x="462" y="${y + 3}" text-anchor="end" font-size="9" fill="#64748b">${f((minA + (1 - minA) * g / 4) * 100, 1)}%</text>`;
    }
    for (let i = 0; i < n; i++) {
      const x1 = 54 + (i / Math.max(1, n - 1)) * 310;
      const x2 = 468 + (i / Math.max(1, n - 1)) * 310;
      grid += `<text x="${f(x1, 1)}" y="191" text-anchor="middle" font-size="9" fill="#64748b">${i + 1}</text>`;
      grid += `<text x="${f(x2, 1)}" y="191" text-anchor="middle" font-size="9" fill="#64748b">${i + 1}</text>`;
    }
    const dots = arr => color => arr.map(pt => {
      const [cx, cy] = pt.split(',');
      return `<circle cx="${cx}" cy="${cy}" r="3" fill="${color}"/>`;
    }).join('');

    el.innerHTML = `
<svg viewBox="0 0 806 218" width="100%" xmlns="http://www.w3.org/2000/svg" style="font-family:'Microsoft JhengHei','Segoe UI',sans-serif;">
  <rect x="0" y="0" width="806" height="218" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
  <text x="209" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">Cross-Entropy 損失收斂曲線</text>
  <text x="623" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">分類準確率收斂曲線</text>
  ${grid}
  <line x1="54" y1="46" x2="54" y2="176" stroke="#475569"/><line x1="54" y1="176" x2="364" y2="176" stroke="#475569"/>
  <line x1="468" y1="46" x2="468" y2="176" stroke="#475569"/><line x1="468" y1="176" x2="778" y2="176" stroke="#475569"/>
  <polyline fill="none" stroke="#2563eb" stroke-width="2.2" points="${pTrL.join(' ')}"/>
  <polyline fill="none" stroke="#ef4444" stroke-width="2.2" stroke-dasharray="5,3" points="${pVaL.join(' ')}"/>
  <polyline fill="none" stroke="#2563eb" stroke-width="2.2" points="${pTrA.join(' ')}"/>
  <polyline fill="none" stroke="#16a34a" stroke-width="2.2" stroke-dasharray="5,3" points="${pVaA.join(' ')}"/>
  ${dots(pTrL)('#2563eb')}${dots(pVaL)('#ef4444')}${dots(pTrA)('#2563eb')}${dots(pVaA)('#16a34a')}
  <rect x="242" y="34" width="118" height="32" rx="5" fill="#fff" stroke="#cbd5e1"/>
  <line x1="248" y1="45" x2="266" y2="45" stroke="#2563eb" stroke-width="2"/><text x="270" y="48" font-size="9" fill="#1e293b">Train Loss</text>
  <line x1="248" y1="58" x2="266" y2="58" stroke="#ef4444" stroke-width="2" stroke-dasharray="4,2"/><text x="270" y="61" font-size="9" fill="#1e293b">Val Loss</text>
  <rect x="656" y="136" width="118" height="32" rx="5" fill="#fff" stroke="#cbd5e1"/>
  <line x1="662" y1="147" x2="680" y2="147" stroke="#2563eb" stroke-width="2"/><text x="684" y="150" font-size="9" fill="#1e293b">Train Acc</text>
  <line x1="662" y1="160" x2="680" y2="160" stroke="#16a34a" stroke-width="2" stroke-dasharray="4,2"/><text x="684" y="163" font-size="9" fill="#1e293b">Val Acc</text>
  <text x="209" y="208" text-anchor="middle" font-size="9.5" fill="#475569">Epoch（實線：Train｜虛線：Validation）</text>
  <text x="623" y="208" text-anchor="middle" font-size="9.5" fill="#475569">Epoch（實線：Train｜虛線：Validation）</text>
</svg>`;
  }

  function renderMnistCm(elId, m) {
    const el = document.getElementById(elId);
    if (!el) return;
    const cm = m.test.confusion_matrix;
    const cw = 36, ch = 26, ox = 48, oy = 38;
    let body = '';
    for (let c = 0; c < 10; c++) {
      body += `<text x="${ox + c * cw + 18}" y="${oy - 8}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">${c}</text>`;
      body += `<text x="${ox - 8}" y="${oy + c * ch + 17}" text-anchor="end" font-size="9.5" font-weight="700" fill="#334155">${c}</text>`;
    }
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        const v = cm[r][c];
        let fill = '#f1f5f9', tf = '#94a3b8';
        if (r === c) { fill = '#1d4ed8'; tf = '#ffffff'; }
        else if (v >= 7) { fill = '#ef4444'; tf = '#ffffff'; }
        else if (v >= 3) { fill = '#fca5a5'; tf = '#7f1d1d'; }
        else if (v > 0) { fill = '#fee2e2'; tf = '#991b1b'; }
        const x = ox + c * cw, y = oy + r * ch;
        body += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${fill}" stroke="#ffffff"/>`;
        body += `<text x="${x + 18}" y="${y + 17}" text-anchor="middle" font-size="8.8" font-weight="${r === c || v >= 3 ? '700' : '400'}" fill="${tf}">${v}</text>`;
      }
    }
    el.innerHTML = `
<svg viewBox="0 0 430 326" width="100%" xmlns="http://www.w3.org/2000/svg" style="font-family:'Microsoft JhengHei','Segoe UI',sans-serif;">
  <rect x="0" y="0" width="430" height="326" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
  ${body}
  <text x="228" y="315" text-anchor="middle" font-size="9.8" fill="#475569">預測類別（Predicted）</text>
  <text x="16" y="168" text-anchor="middle" font-size="9.8" fill="#475569" transform="rotate(-90 16 168)">真實類別（True）</text>
</svg>`;
  }

  function renderFaceCurves(elId, fm) {
    const el = document.getElementById(elId);
    if (!el) return;
    const fh = fm.training.history;
    const n = fh.length;
    let maxL = 1;
    fh.forEach(h => {
      if (h.train_loss > maxL) maxL = h.train_loss;
      if (h.evaluated && h.val_loss > maxL) maxL = h.val_loss;
    });
    maxL = Math.ceil(maxL * 2) / 2;

    const trL = [], vaL = [], ap50 = [], ap30 = [], iou = [];
    for (let i = 0; i < n; i++) {
      const h = fh[i];
      const x1 = 54 + (i / Math.max(1, n - 1)) * 310;
      const x2 = 468 + (i / Math.max(1, n - 1)) * 310;
      trL.push(`${f(x1, 1)},${f(176 - (Math.min(maxL, h.train_loss) / maxL) * 130, 1)}`);
      if (h.evaluated) {
        vaL.push(`${f(x1, 1)},${f(176 - (Math.min(maxL, h.val_loss) / maxL) * 130, 1)}`);
        ap50.push(`${f(x2, 1)},${f(176 - h.val_ap50 * 130, 1)}`);
        ap30.push(`${f(x2, 1)},${f(176 - h.val_ap30 * 130, 1)}`);
        iou.push(`${f(x2, 1)},${f(176 - h.val_iou * 130, 1)}`);
      }
    }
    let grid = '';
    for (let g = 0; g <= 4; g++) {
      const y = 176 - g * 32.5;
      grid += `<line x1="54" y1="${y}" x2="364" y2="${y}" stroke="#e2e8f0"/><text x="48" y="${y + 3}" text-anchor="end" font-size="9" fill="#64748b">${f(maxL * g / 4, 1)}</text>`;
      grid += `<line x1="468" y1="${y}" x2="778" y2="${y}" stroke="#e2e8f0"/><text x="462" y="${y + 3}" text-anchor="end" font-size="9" fill="#64748b">${g * 25}%</text>`;
    }
    [1, 10, 20, 30, 40].forEach(ep => {
      if (ep <= n) {
        const x1 = 54 + ((ep - 1) / Math.max(1, n - 1)) * 310;
        const x2 = 468 + ((ep - 1) / Math.max(1, n - 1)) * 310;
        grid += `<text x="${f(x1, 1)}" y="191" text-anchor="middle" font-size="9" fill="#64748b">${ep}</text>`;
        grid += `<text x="${f(x2, 1)}" y="191" text-anchor="middle" font-size="9" fill="#64748b">${ep}</text>`;
      }
    });
    const dots = (arr, color) => arr.map(pt => { const [cx, cy] = pt.split(','); return `<circle cx="${cx}" cy="${cy}" r="2.8" fill="${color}"/>`; }).join('');
    el.innerHTML = `
<svg viewBox="0 0 806 218" width="100%" xmlns="http://www.w3.org/2000/svg" style="font-family:'Microsoft JhengHei','Segoe UI',sans-serif;">
  <rect x="0" y="0" width="806" height="218" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
  <text x="209" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">多任務總損失收斂曲線</text>
  <text x="623" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">驗證集 AP@0.50 / AP@0.30 / Mean IoU</text>
  ${grid}
  <line x1="54" y1="46" x2="54" y2="176" stroke="#475569"/><line x1="54" y1="176" x2="364" y2="176" stroke="#475569"/>
  <line x1="468" y1="46" x2="468" y2="176" stroke="#475569"/><line x1="468" y1="176" x2="778" y2="176" stroke="#475569"/>
  <polyline fill="none" stroke="#2563eb" stroke-width="2.1" points="${trL.join(' ')}"/>
  <polyline fill="none" stroke="#ef4444" stroke-width="2.1" stroke-dasharray="5,3" points="${vaL.join(' ')}"/>
  <polyline fill="none" stroke="#16a34a" stroke-width="2.2" points="${ap50.join(' ')}"/>
  <polyline fill="none" stroke="#2563eb" stroke-width="1.9" stroke-dasharray="5,3" points="${ap30.join(' ')}"/>
  <polyline fill="none" stroke="#d97706" stroke-width="1.9" stroke-dasharray="2,2" points="${iou.join(' ')}"/>
  ${dots(vaL, '#ef4444')}${dots(ap50, '#16a34a')}${dots(ap30, '#2563eb')}
  <rect x="242" y="34" width="118" height="32" rx="5" fill="#fff" stroke="#cbd5e1"/>
  <line x1="248" y1="45" x2="266" y2="45" stroke="#2563eb" stroke-width="2"/><text x="270" y="48" font-size="9" fill="#1e293b">Train Loss</text>
  <line x1="248" y1="58" x2="266" y2="58" stroke="#ef4444" stroke-width="2" stroke-dasharray="4,2"/><text x="270" y="61" font-size="9" fill="#1e293b">Test Loss</text>
  <rect x="650" y="130" width="124" height="42" rx="5" fill="#fff" stroke="#cbd5e1"/>
  <line x1="656" y1="141" x2="674" y2="141" stroke="#16a34a" stroke-width="2"/><text x="678" y="144" font-size="8.8" fill="#1e293b">AP@0.50</text>
  <line x1="656" y1="153" x2="674" y2="153" stroke="#2563eb" stroke-width="2" stroke-dasharray="4,2"/><text x="678" y="156" font-size="8.8" fill="#1e293b">AP@0.30</text>
  <line x1="656" y1="165" x2="674" y2="165" stroke="#d97706" stroke-width="2" stroke-dasharray="2,2"/><text x="678" y="168" font-size="8.8" fill="#1e293b">Mean IoU (TP)</text>
  <text x="209" y="208" text-anchor="middle" font-size="9.5" fill="#475569">Epoch（每 5 輪於測試集評估）</text>
  <text x="623" y="208" text-anchor="middle" font-size="9.5" fill="#475569">Epoch（數值越高越好）</text>
</svg>`;
  }

  function renderFacePr(elId, fm) {
    const el = document.getElementById(elId);
    if (!el) return;
    const pts = fm.test.pr_curve_50.map(p => `${f(52 + p[0] * 310, 1)},${f(178 - p[1] * 130, 1)}`);
    let grid = '';
    for (let g = 0; g <= 4; g++) {
      const y = 178 - g * 32.5;
      const x = 52 + g * 77.5;
      grid += `<line x1="52" y1="${y}" x2="362" y2="${y}" stroke="#e2e8f0"/><line x1="${x}" y1="48" x2="${x}" y2="178" stroke="#e2e8f0"/>`;
      grid += `<text x="46" y="${y + 3}" text-anchor="end" font-size="9" fill="#64748b">${g * 25}%</text>`;
      grid += `<text x="${x}" y="193" text-anchor="middle" font-size="9" fill="#64748b">${g * 25}%</text>`;
    }
    el.innerHTML = `
<svg viewBox="0 0 400 220" width="100%" xmlns="http://www.w3.org/2000/svg" style="font-family:'Microsoft JhengHei','Segoe UI',sans-serif;">
  <rect x="0" y="0" width="400" height="220" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
  ${grid}
  <polygon points="52,178 ${pts.join(' ')} 362,178" fill="#2563eb" fill-opacity="0.14"/>
  <polyline fill="none" stroke="#2563eb" stroke-width="2.4" points="${pts.join(' ')}"/>
  <line x1="52" y1="48" x2="52" y2="178" stroke="#475569"/><line x1="52" y1="178" x2="362" y2="178" stroke="#475569"/>
  <text x="276" y="74" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">AP@0.50 = ${pct(fm.test.ap50, 2)}</text>
  <text x="276" y="91" text-anchor="middle" font-size="9.2" fill="#334155">(AP@0.30 = ${pct(fm.test.ap30, 2)})</text>
  <text x="207" y="210" text-anchor="middle" font-size="9.5" fill="#475569">Recall（召回率）</text>
  <text x="16" y="114" text-anchor="middle" font-size="9.5" fill="#475569" transform="rotate(-90 16 114)">Precision（精確率）</text>
</svg>`;
  }

  global.DLCharts = {
    renderDigitArch,
    renderFaceArch,
    renderMnistCurves,
    renderMnistCm,
    renderFaceCurves,
    renderFacePr
  };
})(window);
