# 潛盾技術學校 — 潛盾工法線上教材

給新進工程與操作人員的潛盾工法教學網站：10 章教材、每章 3D 可旋轉爆炸圖（Three.js）與章節測驗。純靜態網站，可直接部署到 GitHub Pages。

## 本機預覽
```bash
python3 -m http.server 8000
# 開啟 http://localhost:8000
```
（需經由 http 伺服器開啟，直接雙擊 index.html 會因 ES module 限制無法載入 3D 圖。）

## 結構
- `index.html` 首頁；`chapters/` 各章
- `assets/js/site.js` 全站框架（**校名在 `SITE_NAME` 一行修改**；首頁 `<span class="site-name">` 也會同步）
- `assets/js/exploded3d.js` 3D 爆炸圖元件
- `assets/js/models/*.js` 各章 3D 模型與部件說明
- `assets/js/quiz.js` 測驗元件（題目寫在各章 HTML 的 JSON 中）
- `assets/vendor/three/` Three.js r170（MIT License）

## 免責聲明
教材僅供教學參考；3D 模型為簡化示意。實際作業以原廠手冊、施工計畫與最新法規為準。

## 字型
全站使用 jf open 粉圓（Huninn，SIL Open Font License 1.1），字型檔放在 `assets/fonts/huninn/`，授權見同資料夾 `OFL.txt`。
