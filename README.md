# 深度學習雙任務互動展示網站（DigitCNN-Lite & FaceDet-Micro）

本專案為純前端靜態展示網站，將兩個以 C# 從零訓練完成的輕量卷積神經網路匯出為原生 JavaScript（`Float32Array`）推論引擎，可離線雙擊開啟，亦可直接部署至 **GitHub Pages**。

## 功能特色

1. **專題總覽與架構**：雙任務關鍵指標總覽、原生 SVG 網路架構圖與規格比較表。
2. **手寫數字辨識工作室（`DigitCNN-Lite`）**：
   - 支援滑鼠／觸控手寫畫板與筆刷調整。
   - 內建 MNIST 官方測試集真實樣本（0–9）一鍵載入。
   - 即時顯示質心置中後的 `28×28` 輸入、Softmax 機率分布與 **16 通道 Conv1 特徵圖**。
3. **人臉偵測工作室（`FaceDet-Micro`）**：
   - 支援拖放／上傳本機照片（純瀏覽器端運算，不上傳至伺服器）。
   - 內建 6 張 WIDER FACE 未見測試影像。
   - 即時調整信心度門檻與 NMS IoU 門檻（僅重跑後處理，`< 0.2 ms`）。
   - 支援切換顯示 Ground Truth 標註框與 `6×6` 網格 Objectness 熱度圖。
4. **實驗數據與即時驗證**：完整 SVG 訓練曲線、10×10 混淆矩陣、PR 曲線與一鍵全樣本推論驗證。

## 部署至 GitHub Pages（免任何建置工具）

1. 在 GitHub 建立一個新的公開 Repository（例如 `dl-digit-face-demo`）。
2. 將 `deeplearning-web/` 資料夾內的**所有檔案與子資料夾**上傳至 Repository 根目錄（包含 `index.html`、`css/`、`js/`、`.nojekyll`）。
3. 前往 Repository 的 **Settings → Pages**：
   - **Source**：選擇 `Deploy from a branch`
   - **Branch**：選擇 `main` 與 `/ (root)`，點擊 **Save**。
4. 等待約 1 分鐘，即可透過 `https://<你的帳號>.github.io/<repository名稱>/` 瀏覽互動展示網站。
