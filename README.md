# NewWorld Study Room：無伺服器 3D 伴讀線上自習室

`newworld-study-room` 是一個**無伺服器依賴、注重隱私與沉浸感**的線上自習室 Web 應用（PWA）：結合互動式 3D 伴讀夥伴、純代碼 Web Audio 空間音景與背景音樂、防時間飄移番茄鐘與生態花園，以及透過 WebRTC DataChannel（PeerJS）點對點傳遞流星便簽的共學房間。

- 定位：開箱即用的個人／小團體線上自習室，支援離線快取與純瀏覽器運行
- 隱私設計：照片貼圖裁切與壓縮於瀏覽器本機完成；便簽資料依房主 ID 隔離且走點對點連線，不經外部伺服器留存
- 線上儲存庫：`https://github.com/safulou/newworld-study-room`

## 現況

| 項目                                                                           | 狀態                                                                          |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| 前端 Vite 應用與 PWA（`src/`、`public/sw.js`、`public/manifest.json`）         | 完成（`v0.2.0`，含 18 支服務／狀態模組）                                      |
| 3D 伴讀夥伴（3D 玩偶三造型、雙面照片立牌、桌面配件與互動微表情）               | 完成（Three.js 延遲載入，含 WebGL 降級）                                      |
| 純代碼 Web Audio 音景、3D 空間聲場與 Lo-Fi／《給愛麗絲》音樂                   | 完成（零外部音檔依賴）                                                        |
| 番茄鐘、分心暫存箱、任務清單、專注統計、生態花園與標本館                       | 完成（含 2x Retina 海報／壓花書籤／QR Code 匯出）                             |
| 去中心化 P2P 共學房間與跨裝置鏡像遷移（PeerJS WebRTC）                         | 完成（星狀拓撲，最多 1 房主＋7 訪客）                                         |
| Cloudflare Pages Function TURN 憑證端點（`functions/api/turn-credentials.js`） | 完成（含來源白名單與每 IP 每分鐘 10 次限速）                                  |
| 自動化測試與 CI（15 支 Vitest 單元測試＋1 支 Playwright/axe E2E）              | 已接入 `.github/workflows/ci.yml`（本機未裝 `node_modules` 時指令標註未實測） |
| 自動部署（GitHub Pages／Cloudflare Pages）                                     | `.github/workflows/deploy.yml` 推送 `main` 自動發布 GitHub Pages              |

## 技術

- **前端核心**：Vite 8、原生 ES Modules（HTML／CSS／JS）、Three.js（`0.185`）、PeerJS（`1.5.5`）、Lucide Icons（`0.544`）
- **音訊與視覺**：純代碼 Web Audio API（無任何外部 mp3／wav 音檔）、HTML5 Canvas 2D（天氣粒子、32 段頻譜與示波器、2x Retina 打卡海報與壓花書籤、無相依 ISO/IEC 18004 QR Code 產生器）
- **離線與安全**：Progressive Web App（`public/sw.js`、`public/manifest.json`）、Cloudflare Pages 安全標頭（`public/_headers`）
- **選配邊界服務**：Cloudflare Pages Functions（`functions/api/turn-credentials.js` 核發 24 小時短期 TURN 憑證；無設定時自動退回 Cloudflare STUN）、選配同源 3D GLB 生成 API（`VITE_DOLL_GENERATION_URL`）
- **測試與品質**：Vitest 4 + jsdom、Playwright + `@axe-core/playwright`、ESLint 10、Prettier 3

## 核心功能摘要

| 模組                     | 重點功能                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **3D 伴讀夥伴**          | 支援 3D 玩偶（暖心、偵探、星空魔法學者三造型）與雙面照片立牌切換；滑鼠／觸控旋轉、自然視線追蹤（yaw ±18°、pitch ±10°）、點擊彈跳與三連擊 360° 旋轉、撫摸與十餘款桌面 3D 配件互動微表情（眼鏡、皇冠、咖啡杯、睡貓、望遠鏡、螢火蟲燈、風鈴、燭台、沙漏、放大鏡、八音盒、羽毛筆、打字機、留聲機）、親密度 10 階光環與番茄鐘讀書／伸展姿態聯動；可選配外部同源 GLB 模型生成接口                                                                         |
| **純代碼音訊與 3D 聲場** | 零版權音檔依賴：多軌環境音景（含 Paul Kellet 粉紅噪音、海浪潮汐、黑膠唱針、夏夜蟲鳴、機械鍵盤／鉛筆 ASMR）、0.8 秒平滑淡入淡出與暫停音訊閃避、2D 互動式 3D 空間聲場拖曳（方位旋轉、陀螺儀／頭部偏航追蹤、距離衰減、大氣高頻吸收、早反射材質與房間尺寸模擬、RT60 混響與 3 段 EQ、雙耳交叉饋送與立體聲寬度）、腦波雙耳節拍（Theta／Alpha／Gamma）、即時合成 Lo-Fi 爵士與《給愛麗絲》、睡眠自動淡出、32 段頻譜視覺化，以及無伺服器 `sc_...` 音景分享碼 |
| **番茄鐘與專注管理**     | 防時間飄移四輪番茄鐘、4 種心流節奏範本（25/5、50/10、15/3、90/20）、開跑前 3 呼吸定心儀式、單一意圖錨定列、心流自動巡航與倒數提醒水晶鈴、分心暫存箱（快捷鍵 `I`）、Markdown 批次任務匯入與心流預測、5 種領域標籤、28 天熱力圖與週報匯出、全螢幕禪修模式（`Z` 鍵，附木魚／頌缽／呼吸教練）與快捷鍵一覽（`?` 鍵）                                                                                                                                     |
| **生態花園與紀念品**     | 隨專注時數成長的 5 種植物（玫瑰、鬱金香、多肉、仙人掌、松樹）、24 小時晝夜天光與四相木屋氛圍光、窗外天氣粒子（雨、雪、秋葉、星塵、螢火蟲）、互動晨露／蝴蝶／林禽／夏蟬／孢子蘑菇與壓花簿、12 階成就徽章，以及純前端 2x Retina 打卡海報與壓花書籤匯出                                                                                                                                                                                                |
| **P2P 共學與跨裝置遷移** | 基於 PeerJS WebRTC DataChannel 的星狀房間（網址 Fragment 帶隨機權杖、上限 1 房主＋7 訪客、10 秒最多 6 則防洗版）；流星便簽與離線重試發件匣、房主計時／音景／天氣即時同步、舉杯／敲桌 ASMR 微互動與壓花書籤空中互贈；支援離線 Base64 備份碼或同房 P2P 跨裝置鏡像遷移                                                                                                                                                                                 |

## 快速啟動（本機 Windows）

需要 **Node.js 22 以上**。完整安裝、環境變數、測試與部署步驟請見 [`docs/操作手冊.md`](docs/操作手冊.md)。

```powershell
cd D:\code\newworld-study-room
npm install
npm run dev
# 開啟：http://127.0.0.1:5178/newworld-study-room/
```

> ⚠️ **埠號提醒**：本機開發固定使用 port **`5178`**（`strictPort: true`）；`npm run preview` 與 Playwright E2E（`npm run test:e2e`）皆使用 port **`4173`**，兩者不可同時啟動。

## 文件

| 檔案                                                                                                                    | 內容                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [`docs/操作手冊.md`](docs/操作手冊.md)                                                                                  | 首次安裝、環境變數、啟動、操作、完整測試指令、部署、常見問題與注意事項                             |
| [`docs/architecture.md`](docs/architecture.md)                                                                          | 執行期資料流、狀態邊界、P2P 協定、Cloudflare 邊界與 3D 生成合約                                    |
| [`CLAUDE.md`](CLAUDE.md)                                                                                                | 專案開發規則、常用指令與工作日誌收尾流程                                                           |
| [`.env.example`](.env.example)                                                                                          | 前端 `VITE_*` 公開環境變數範本（PeerServer、TURN 端點、3D 生成端點、部署子路徑）                   |
| [`.dev.vars.example`](.dev.vars.example)                                                                                | Cloudflare Pages Function 伺服端密鑰範本（`TURN_KEY_ID`、`TURN_KEY_API_TOKEN`、`ALLOWED_ORIGINS`） |
| [`package.json`](package.json)                                                                                          | 全部開發、檢查、測試與打包腳本定義                                                                 |
| [`vite.config.js`](vite.config.js) / [`playwright.config.js`](playwright.config.js)                                     | Vite 開發埠／基礎路徑／Vitest 設定與 Playwright E2E 設定                                           |
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) / [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) | GitHub Actions 品質檢查、桌面瀏覽器 E2E 與 GitHub Pages 部署管線                                   |

## 規則

- **純前端零版權音檔依賴**：音效與背景音樂一律由 Web Audio API 純代碼合成，不引入未授權外部音檔
- **隱私優先**：照片裁切與壓縮僅在瀏覽器本機執行；未明確配置 `VITE_DOLL_GENERATION_URL` 時不得外傳影像，房間資料依房主 ID 嚴格隔離
- **密鑰不進前端與版控**：`TURN_KEY_ID` 與 `TURN_KEY_API_TOKEN` 僅供伺服端 Pages Function 讀取，絕不可加上 `VITE_` 前綴；`.dev.vars` 已忽略，但現行 `.gitignore` 未含 `.env`／`.env.local`，切勿誤將本機環境檔提交進 git
- **變更前必過品質門檻**：修改程式碼後須通過 `npm run check`（Prettier 格式、ESLint、Vitest 單元測試、Vite 生產打包）
- **遵守埠號登記（`SERVICE_REGISTRY.md`）**：本機開發固定 `5178`，預覽與 E2E 固定 `4173`（互斥）

## 離線工具

檢查 PWA 預快取清單、圖示與檔案容量，列出離線時可能缺少的資源。 可在指令後使用 -- --self-test 進行合成資料檢查。

    npm run offline:check

需要 Python 3.10 以上。輸出為 JSON，不啟動正式服務。

## 專注週報

[開啟專注週報](public/focus.html)。下載後以瀏覽器開啟，資料在本機處理。

讀取此瀏覽器的自習紀錄，以今天為截止日回顧七天。依本週一至今日的累積時間，安排週日以前的進度。

- 七天趨勢
- 時段比較
- 依目標分配剩餘練習

## 專注週報：前後七日比較與活躍日數

從 學習統計 進入。七天統計可試算，缺上週比較。本版增加前後七日比較與活躍日數，資料在本機處理。

## 依最近練習時長自動安排剩餘次數

按近期時長規劃會以最近十四天的自習時長中位數及本週剩餘目標估算次數。只讀取此瀏覽器的統計紀錄。
