---
name: xray-guided-lesson-rebuild
description: site_guided「X 光影像評估｜離線導讀與自由互動工作台」的製作手冊。新增或翻修一個部位課程時使用。適用任何 AI（Claude、GPT／Codex、Gemini 等）。
---

# 製作手冊（給 AI）

本文件讓任何 AI 不看對話紀錄，也能照同一流程新增或翻修一個部位。權限、分工、確認點與驗收範圍一律以[專案總規則](AI_HANDOFF.md)為準，這裡只寫做法。
先讀「0. 規則」，再依「4. 製作流程」逐步做。每一步都有「完成條件」。

相關文件：[README.md](README.md)（使用說明與起手提示詞）、[../DESIGN.md](DESIGN.md)（視覺規範）、[../docs/progress.md](docs/progress.md)（製作進度）、[../tools/GUIDED_REPORT.md](tools/GUIDED_REPORT.md)（驗收紀錄）、[../LICENSES.md](LICENSES.md)（授權）。

---

## 0. 規則（不可違反）

1. **完全離線**：用 `file://` 直接開 `index.html` 就能播放。不可用 `fetch`、ES module 檔案匯入、CDN、字型網址。外部網址只能出現在「參考資料」連結。
2. **只用一般 `<script>`**：資料都寫成 `window.XRAY_DATA.xxx = ...` 或 `window.XraySubtitles = ...`。原因：`file://` 下 `fetch` 與 module 會被 CORS 擋。
3. **底片內嵌成 data URL**：canvas 讀取 `file://` 圖片會變成 tainted，無法做放大鏡與模糊。所以每張底片另存一份 base64 的 `data/<id>_film.js`。
3a. **大型資料按需載入**：底片 `data/*_film.js`、人體白模與胸腹部網格不寫進 `index.html`。選到課程時，`catalog.js` 的 `XrayApp.loadExamData(id)` 才插入對應 `<script>`（`file://` 也可用）。教材裡的 `filmSrc`／`comparison.src` 一律寫 `assets/<stem>.<ext>`；顯示前由 `XrayApp.resolveSrc()` 換成已載入的 data URL。
4. **授權先行**：可用的授權與禁用素材依[專案總規則](AI_HANDOFF.md#公開範圍與素材)。每個來源都寫進 `LICENSES.md` 與教材的 `references`。
5. **醫學內容標示**：「示意，未校正」只固定顯示在兩處：影片左上角（手機在骨模名稱後面）和工作台頁尾。3D 畫面、部位選單、課程說明和其他位置不再重複標。「比例未校正」是提醒不要量距離，照常保留。不做自動評分、劑量推算、重照判定或個案診斷。臨床內容由院內放射師審訂。
6. **語音規格與外送範圍**：正式教材旁白固定使用 Microsoft 台灣華語曉臻 `zh-TW-HsiaoChenNeural`（預設 `rate: "+4%"`），勿自行改用 `Meijia` 等系統語音（僅內部零外送草稿試聽例外）。外送範圍與同意方式依[專案總規則](AI_HANDOFF.md#需要使用者同意)。
7. **介面語言**：繁體中文（台灣用語），專有名詞保留英文（AP、PA、CR、Dx）。例外：部位總覽對話框 `#regionDialog` 標題、項目名與狀態標籤採英文（`Select Region & Projection`、`Available`、`Pending`）。
8. **push、上傳、付費、刪檔與 commit**：依[專案總規則](AI_HANDOFF.md#共同規則)。
9. **各章解剖地標引線規則（比照 Elbow AP／Lateral）**：新做或翻修關節／部位教材時，各章 2D 原片疊圖（非 `coverage` 遮罩章節）須比照 `exams/elbow.js`、`elbow_ap.js`、`elbow_lateral.js` 的 `drawJointProjection` 寫法，以 **引線＋標籤（`marks`）** 標出當章解剖地標。每章提供三拍陣列（`step 0/1/2` 對應 `bad → fix → pass`），座標一律採用**原片全幅像素**，格式為 `[name, x, y, tx, ty]`（點狀圓點＋引線）或 `[name, x, y, tx, ty, rx, ry]`（虛線橢圓＋引線，用於關節隙／區域）；純方向虛線可設 `name = null`。`step 1`（`fix`）用琥珀色 `amber`，`step 0/2` 用薄荷青 `mint`。
10. **3D 背景高對比與打光規則（比照 Knee）**：3D 觀察模型須與背景拉開明顯對比，禁止用純黑（`#000000`）或與骨色相近的灰白底導致邊緣模糊。統一比照 `knee-model.js`／`chest-model.js` 基準：
    - **場景背景**：深色／導讀模式固定中性炭黑 `#0a0b0d`（`0x0a0b0d`），淺色工作台固定 `#e6f0f4`（`0xe6f0f4`）。由 `app.js` 的 `stageBackground()` 統一決定。頸椎、頭顱、鼻竇、股骨與小腿的標籤是白字，工作台兩種模式都用炭黑。
    - **三點打光**：`HemisphereLight(0xffffff, 0x90a6bc, 1.6)` ＋ 主光 `DirectionalLight(0xfffcf3, 1.75)` ＋ 冷色輪廓光 `DirectionalLight(0xd5edff, 0.8)`，確保骨骼邊緣清晰分離。
    - **骨色與分色色盤**（`roughness: 0.72`）：骨色基底 `#f4e8cc`；分色對比採用 Knee 標準（`#efd6ad` 暖象牙金、`#6acabd` 青綠、`#8eb7fa` 天空藍、`#ff9273` 珊瑚橘），射線／方向箭頭強調 `#ffb540`。
11. **配音短句與換氣規則（不可一次長段念完）**：正式教材旁白與字幕禁止一次把一大段話連著念完，須留出像真人配音員一樣的換氣節奏：
    - 每句原則 **10–15 字、上限 20 字**；超過一個概念或因果轉折時，必須拆成多句短句（獨立 `cue`）。
    - 句間停頓（`gap_sec`）至少 **`0.32–0.38` 秒**，禁止用 `0.2` 秒趕念；新錄或重錄章節皆須依此節奏切句，確保字幕與 3D 動作有呼吸空間。
    - 既有旁白依[重錄進度](docs/progress.md#旁白重錄)分批補正。
12. **先查標準，再教修正**：每次製作或翻修前，先查核該投照的影像評估標準。教材要教怎麼看、偏差往哪邊、怎麼修正。修正需要改角度時，必須配 3D 動態。做法見[第 7 節](#7-影像評估標準與-3d-修正規則)。

### 0.5 前置環境需求

| 工具 | 用途 | 檢查指令 |
|---|---|---|
| `node`（v18+） | 底片內嵌、Playwright 離線驗收 | `node -v` |
| `python3` | 3D 網格打包、音訊驗證 | `python3 --version` |
| `uv` | 執行 `edge-tts` 旁白合成（免污染系統環境） | `uv --version` |
| `ffmpeg`、`ffprobe` | 去靜音、拼接、48 kbps MP3 轉檔與長度量測 | `ffmpeg -version && ffprobe -version` |
| Playwright + Edge/Chromium | 離線瀏覽器驗收（`tools/site_browser.cjs` 自動找 npx 快取與 `msedge`） | `npx playwright --version` |
| `sips`（macOS，選用） | 等比縮圖工具 `tools/prepare_site_films.cjs` | `which sips` |

---

## 1. 成品規格

| 項目 | 規格 |
|---|---|
| 入口 | `site_guided/index.html`，網址 hash 直達課程，例如 `#knee_ap` |
| 目錄 | 7 大部位（頭、脊椎、胸、上肢、腹、骨盆、下肢）共 82 項；有教材者可點，其餘顯示 Pending |
| 每套課程 | 12 章 = 3 組 × 4 章（手部兩課為 10 章，髖側位 18 章，胸部仰臥、肘側位、腕 PA、腕側位各 13 章）。每章 1 段約 10–20 秒 MP3，三拍各 1–2 句字幕 |
| 每章三拍 | `bad`（不良示範）→ `fix`（擺位矯正）→ `pass`（標準定格） |
| 兩種模式 | **導讀**（深色影院播放器，依音訊時間自動畫圖）／**自由互動工作台**（左清單、右 3D 模型＋原片） |
| 畫面 | 左：Three.js 3D 觀察模型；右：原片＋canvas 疊圖＋放大鏡 |
| 降級 | 無 WebGL → 只顯示原片與 2D 示意；缺 MP3 → 依原時間播字幕；缺配對片 → 第 12 章改局部複習 |

---

## 2. 檔案結構與載入順序

```
site_guided/
├─ index.html            # 版面 + 載入程式、教材與關節網格；底片與胸腹網格按需載入（見規則 3a）
├─ style.css             # 工作台與影院播放器樣式（Token 見 ../DESIGN.md）
├─ catalog.js            # 部位目錄 + registerExam() 驗證器 → window.XrayApp
├─ app.js                # 播放器、字幕、時間軸、工作台、搜尋、疊圖繪製
├─ chest-model.js        # 建立唯一 Three.js 場景（白模、胸部解剖），App.createChestModel
├─ projection-model.js   # 胸腹部投影用模型，App.createProjectionModel
├─ arm-moves.js          # 肘、腕、手、肩的修正動作，App.createArmMoves
├─ knee-model.js         # 右膝四骨模型，App.createKneeModel
├─ exams/
│  ├─ chest_pa.js, chest_lateral.js        # 直接呼叫 registerExam
│  ├─ projection.js                        # 共用包裝 App.registerProjection（Radiopaedia 病例）
│  ├─ kub.js, chest_ap_lordotic.js, chest_supine.js, abdomen_pa_erect.js
│  ├─ knee.js                              # 共用包裝 App.registerKnee（同例 AP/側位）
│  └─ knee_ap.js, knee_lateral.js
├─ data/
│  ├─ <exam>_film.js       # 底片 base64（工具產生）
│  ├─ *_anatomy.js         # 網格：int16 xyz（0.1 mm）+ uint16 index，base64
│  ├─ mannequin_male.js    # 白模 glTF（base64）
│  └─ subtitles.js         # 每章音檔路徑、長度、字幕時間（工具產生）
├─ audio/<exam>/<chapter>.mp3
├─ assets/                 # 原始底片、院徽
└─ vendor/three-importmap.js  # Three.js r160 + GLTFLoader + OrbitControls 以 data: URL 做 importmap
```

`index.html` 底部載入順序（順序錯會報錯）：

1. `vendor/three-importmap.js`（放 `<head>`）
2. `data/*`（模型、底片、`subtitles.js`）
3. `catalog.js`（建立 `window.XrayApp`）
4. `exams/*.js`（共用包裝檔必須早於使用它的教材，例如 `projection.js` → `kub.js`；`knee.js` → `knee_ap.js`）
5. `projection-model.js`、`arm-moves.js`、`knee-model.js`、`chest-model.js`
6. `app.js`
7. 一段 inline `<script type="module">`：`import('three')` 等三個模組後呼叫 `XrayApp.boot({THREE, GLTFLoader, OrbitControls})`；失敗則 `boot(null)` 走降級。

---

## 3. 資料契約

### 3.1 目錄項（`catalog.js`）

```js
{ id: 'knee_ap', group: 'lower', title: '膝關節前後位', shortTitle: 'Knee AP',
  en: 'Knee AP', keywords: ['knee','膝','AP','髕骨尖'] }
```

`id` 規則：`<部位>_<投照方向>[_<體位>]`，小寫底線，例如 `chest_pa`、`abdomen_pa_erect`。

### 3.2 教材登錄 `XrayApp.registerExam(id, config)`

驗證器會在缺欄位時直接 throw，頁面顯示錯誤。必要欄位：

| 欄位 | 說明 |
|---|---|
| `id` | 與目錄相同 |
| `title`, `en`, `position` | 顯示名稱、體位文字 |
| `overview`（選用） | 評估總覽對話框頂端說明文字 |
| `model` | 3D 模型代號（`right-knee`、`kub`…），對應 `*-model.js` |
| `filmSrc`, `filmWidth`, `filmHeight`, `filmAlt`, `filmTitle` | 底片。`filmSrc` 寫 `assets/<stem>.<ext>`，選課程時自動載入 `data/<stem>.js` 並換成 data URL |
| `comparison`（選用） | 同例配對片：`src, width, height, other, current, button, title, note` |
| `references` | `{ key: [顯示文字, URL] }` |
| `sourceLinks`, `allRefKeys` | 頁尾來源列出哪些 key |
| `rawNote`, `refFilm`, `refModel`, `reviewNote` | 來源與「待審訂」說明 |
| `layers` | 3D 圖層按鈕名稱（3 個） |
| `viewLabels`, `extraViews` | 視角名稱 |
| `groups` | 3 組：`[{id, label}]` |
| `topics` | 12 章，見下表 |
| `drawProjection(ctx)` | 在原片 canvas 上畫疊圖（沒有 `roi` 的章節必須有） |

### 3.3 章節（topic）欄位

| 欄位 | 必要 | 說明 |
|---|---|---|
| `id` | ✔ | 與 `audio/<exam>/<id>.mp3`、`guided_scripts.json` 一致 |
| `group` | ✔ | 對應 `groups[].id` |
| `name`, `en` | ✔ | 中英標題 |
| `question`, `check`, `action`, `note` | ✔ | 問題／看什麼／怎麼做／限制說明 |
| `refs` | ✔ | 引用 `references` 的 key |
| `keywords` | | 搜尋用 |
| `view`, `layer`, `focus` | | 3D 視角、圖層透明度、三拍各自聚焦的骨頭 |
| `demo` | | 3D 動作代號（`apBeam`、`coverage`、`beam`…），由模型檔實作 |
| `from`, `to`, `label`, `badLabel`, `passLabel` | | 滑桿兩端文字；有 `badLabel` 時 `mode='criteria'` |
| `roi` | | `[[x, y, size, label], ...]` 原片像素座標的放大框（2 或 3 個） |
| `pairRoi` | | 配對片上的對應框 `[[x, y, size], ...]` |
| `filter` | | `motion` 等可關閉的模糊示意 |
| `corrections` | | 修正口令三段文字；配合字幕 `actionStart` 驅動 3D 動作 |
| `key`, `left` | | 右圖、左圖的一行說明 |

座標一律用**原片像素**（knee）或**長邊 800 的繪圖空間**（projection.js 自動換算）。

### 3.4 `drawProjection(ctx)` 可用工具

`ctx` 含：`t`（目前章節）、`u`（0–1 進度）、`W, H`、`ink`（2D context）、`stroke, circle, rect, drawLabel`、顏色 `mint #72f8e0`、`amber #ffbf59`、`red`、`navy`、`white`。
包裝層另提供 `line, ring, point, tag, cross, frame, step`（`step` = 0/1/2 對應三拍）。

### 3.5 旁白腳本 `tools/guided_scripts.json`

```json
{ "voice": "zh-TW-HsiaoChenNeural", "rate": "+4%", "gap_sec": 0.32,
  "exams": { "knee_ap": [
    { "id": "kap_side", "cues": [
      { "phase": "bad",  "text": "這張是右膝前後位。先核對左右。" },
      { "phase": "fix",  "text": "射線從前往後打。腓骨在外側。" },
      { "phase": "pass", "text": "看左邊的側標，跟投照紀錄對一下。" } ] } ] } }
```

### 3.6 字幕 `data/subtitles.js`（工具產生，勿手改）

```js
window.XraySubtitles = { "knee_ap": { "kap_side": {
  "audio": "audio/knee_ap/kap_side.mp3", "duration": 10.4, "voice": "...",
  "cues": [ { "start": 0.12, "end": 3.2, "phase": "bad", "text": "...", "actionStart": 1.9 } ] } } };
```

### 3.7 3D 網格二進位格式與模型工廠契約

1. **網格資料檔（`data/<prefix>_anatomy.js`）**：由 `tools/bundle_bones.py` 產生，掛在 `window.XRAY_DATA` 下：
   - `<prefix>Parts`：`[[name, kind, xyzCount, indexCount, elementFileId], ...]`
   - `<prefix>Anatomy`：Base64 字串，依序串接各網格的 little-endian `int16` 頂點座標（單位 `0.1 mm`，長度 `xyzCount`）與 `uint16` 三角面索引（長度 `indexCount`）。單一網格頂點數須 `< 65536`。
2. **模型工廠介面（`*-model.js`）**：掛在 `window.XrayApp.create<Name>Model(deps)`，由 `chest-model.js` 呼叫並回傳以下方法：
   - `supports(exam)`：回傳此工廠是否接管該課程（比對 `exam.model`）。
   - `layout(exam, topic, viewName)`（或膝部 `layout(topic, viewName)`）：回傳相機視角表 `views` 與邊界尺寸。
   - `update(exam, topic, u, layer, change)`：依進度 `u`（0–1）、圖層 `layer` 更新網格可見性、顏色與動作。
   - `hide()`：切換到其他課程時隱藏本模型群組與輔助標記，並取消動畫迴圈。
   - `annotate(camera, width, height)`（選用，膝部使用）：把 3D 座標投影到 2D SVG（`#kneeLabels`）畫引線標籤。

### 3.8 DOM 狀態屬性、持久化鍵名與快捷鍵契約

從零重建 `app.js` 或撰寫 Playwright 驗收時須對齊下列契約：

- **`document.body.dataset` 狀態屬性**（測試腳本直接依賴）：
  - `data-ready`（`yes` / `no`）、`data-exam`（目前課程 ID）、`data-topic`（目前章節 ID）
  - `data-film`（`pending` / `loading` / `ready` / `error`）、`data-model`（`ready` / `unavailable`）
  - `data-guided`（`true` / `false`）、`data-playing`（`true` / `false`）
  - `data-drawer-open`（`true` / `false`）、`data-controls-idle`（`true` / `false`）
- **`localStorage` 鍵名**（停用時須 `try/catch` 靜默降級）：
  - `xray-color-scheme`（`light` / `dark`）、`xray-autoplay`（`1` / `0`）
  - `xray-progress-v1`（JSON，各部位書籤進度）、`xray-cc`（`1` / `0`）
  - `xray-tts`（`1` / `0`）、`xray-vol`（`0`–`1`）、`xray-muted`（`1` / `0`）
- **倍速清單**：`[0.75, 1.0, 1.25, 1.5]`。
- **鍵盤快捷鍵**（對話框開啟或焦點在 `input/select/textarea` 時忽略）：
  - **導讀模式**：`Space` 播放／暫停（焦點不在按鈕上）、`←`／`→` 倒轉／快轉 3 秒、`Shift+←`／`Shift+→` 上／下一章、`Home`／`End`（焦點在 `#chapterTimeline` 時）跳首／尾、`C` 字幕、`M` 靜音、`F` 全螢幕、`Esc` 關章節抽屜。
  - **工作台模式**：`Space` 播放本項示範、`←`／`→` 上／下一題。

---

## 4. 製作流程（新增一個部位）

### 步驟 1　開工作單

- 在 `docs/exams/<部位>.md` 加一節 `## <id>`，並在頁首表格加一列：部位、投照方向、體位、負責人、版本、參考依據、未確認事項。
- **列題目前先查核 Criteria（影像評估標準）**，填好[第 7 節](#7-影像評估標準與-3d-修正規則)的查核表。
- 先列 12 章題目，分 3 組（例：方向與照野／骨性地標與關節／細節與同例對照）。
- **完成條件**：題目與依據已寫進工作單。先不停，接著做步驟 2，再一起送確認。

### 步驟 2　選原片並登錄授權

- 來源優先：Wikimedia Commons（CC0）、CDC PHIL（公共領域）、Radiopaedia（CC BY-NC-SA 3.0）。
- 保留全幅、原方向、原有側標（Dx、L）。可等比縮到長邊 1200 px（macOS 可參考 `tools/prepare_site_films.cjs` 用 `sips -Z 1200` 處理並核對 SHA-256）。
- 記錄作者、rID 或檔名、授權、尺寸、SHA-256 到 `LICENSES.md`。
- 在 `catalog.js` 的 `filmCredits` 加上檔名與短署名（作者 · 出處 · 授權），影片畫面底部才會顯示來源。漏加會顯示「來源待補」，`check_guided.cjs credit` 會失敗。
- 若有同一病人另一方向的片，存成 `assets/<id>_pair_*.jpg` 供對照視窗或第 12 章使用：
  - 僅在 `#compareDialog` 以 `<img>` 顯示（不進 canvas 放大鏡）時，不需轉成 data URL。
  - 若要在第 12 章左側 canvas 做 `pairRoi` 放大鏡，須比照主片內嵌為 data URL（膝部因 AP 與側位互為主片，兩者皆已內嵌）。
- 固定品牌素材：`assets/fjuh.png`（院徽與 favicon，對外公開前須另循院內授權規範；重建若無原檔請留空或替換為授權單位標誌）。
- 存為 `assets/<id>_film.jpg|png`。
- **停下來確認（第一次）**：把 12 章題目、依據和候選原片的預覽、來源、授權一起給使用者看。
- **完成條件**：使用者確認題目與原片；`LICENSES.md` 有完整一筆；尺寸已記錄。

### 步驟 3　內嵌底片

- 在 `tools/bundle_site_films.cjs` 的 `films` 陣列加一列 `[id, 'jpg', 'xxxFilmDataUrl', sha256]`。
- 執行：

```bash
node tools/bundle_site_films.cjs
```

- 產生 `data/<id>_film.js`，單檔需 < 5 MB。
- **完成條件**：`--check` 輸出 `bytes match`。

### 步驟 4　3D 觀察模型

- 先看**[第 6 節「3D 模型去哪裡抓」](#6-3d-模型去哪裡抓)**決定來源與網格清單。
- 網格來源：BodyParts3D（CC BY 4.0）。用 `tools/bundle_bones.py`：讀 OBJ → 頂點乘 10 存 int16（0.1 mm）→ 三角面 uint16 → base64。
- 在 `tools/bundle_bones.py` 的 `BUNDLES` 加一筆骨頭清單，不另寫腳本。執行 `python3 -B tools/bundle_bones.py --write <名稱>`，輸出 `data/<prefix>_anatomy.js`（`window.XRAY_DATA.<prefix>Parts` 與 `<prefix>Anatomy`）。不加 `--write` 只核對，不改檔。
- 新增或擴充 `*-model.js`：解碼網格、上色、實作 `view`／`focus`／`demo`／圖層。用 `App.create<Name>Model({T, scene, decodeBase64, renderModel})` 的形式掛進 `chest-model.js` 的共用場景。
- 注意：模型與原片**不配準**。背面視角左右相反要在文字說明。
- **完成條件**：七個視角都能看到目標骨；`--check` 通過。

### 步驟 5　寫 12 章教材

- 新增 `exams/<id>.js`。若是 Radiopaedia 病例用 `App.registerProjection({...})`；若有同例配對片可仿 `knee.js` 寫共用包裝；否則直接 `registerExam`。
- 每章寫 `question / check / action / note`。句子短、一句一事。`note` 寫清楚「示意不代表什麼」。
- 擺位章節依[第 7 節](#7-影像評估標準與-3d-修正規則)寫標準、看法、偏差與修正。改角度的修正必須配 3D 動態。
- 在 `drawProjection` 依 `step`（0/1/2）畫三拍：不良 → 修正 → 標準。
- 第 9–11 章常用 `roi` 局部放大；第 12 章用 `pairRoi` 對照同例片。
- 在 `catalog.js` 確認目錄項存在，並把底片檔名加進 `bundledFilms`；新的胸腹 `model` 要加進 `modelData`。在 `index.html` 只加 `<script src="exams/<id>.js">`，**不要**加 `data/<id>_film.js`。
- **完成條件**：開 `index.html#<id>` 無 console 錯誤；工作台 12 題可切換。

### 步驟 6　旁白稿與語音

- **寫稿前先查核 Criteria**：依[第 7 節](#7-影像評估標準與-3d-修正規則)逐項對照。新課程和重錄都適用。查核表與來源附在配音稿最後，互相矛盾或教材沒講到的項目要列出來。
- 先寫口語稿，放在該部位工作單的 `## <id>_voice` 一節（格式可參考[KUB 配音稿](../archive/2026-12-22_docs/docs/exams/kub_voice.md)）：每章三拍，每拍 1–2 句，總長約 10–20 秒。改寫時嚴格遵守以下 5 條口語腳本規則：
  1. **像跟朋友聊天**：去掉書面語與 AI 常用詞（如：總而言之、值得注意的是、不僅如此、賦能、深入探討、這意味著），改用台灣口語連接詞（如：其實、不過、重點來了）。
  2. **短句與呼吸感**：長難句拆成短句，每句原則 10–15 字（上限 20 字），讓配音員／TTS 有地方換氣。
  3. **刪掉無用形容詞**：不堆砌情緒詞（如：令人震撼的、無與倫比的），改用具體畫面或動作帶出重點。
  4. **標示口氣與停頓**：需強調處用 `**粗體**`，需停頓換氣處標 `（停頓）`；這兩種標記只給配音稿參考，**不可放進 `guided_scripts.json` 或字幕顯示**。
  5. **忠於原意**：保留原本核心資訊與事實，不可自行腦補未確認的醫學細節。
- 把各句寫進 `tools/guided_scripts.json`，`phase` 依序 `bad/fix/pass`。
- **句間停頓**：`guided_scripts.json` 全域預設為 `0.32` 秒，個別章節可用 `gap_sec` 加長。舊章節是 `0.2` 秒，對該課程執行合成就會重錄，所以只對已確認稿子的課程執行，**勿用 `--all`**。
- **有 `corrections` 修正動作的章節**：`tools/generate_guided_audio.py` 目前透過程式碼內的 `marker` 字典（如 `{"klat_posterior":"整條腿", "klat_distal":"射束"}`）在第 2、3 句搜尋關鍵字，把該句拆成前後兩段分別合成，再以第二段起點寫入 `actionStart`。新部位若需要 `actionStart` 同步 3D 動作，**必須同步在 `generate_guided_audio.py` 加入對應 `topic_id: 切分關鍵字`**。
- **停下來確認（第二次）**：使用者確認配音稿後才能合成。確認即同意送出該份稿子，改過的句子要再確認。
- 合成（需網路，只送短句；需 `ffmpeg`、`ffprobe`、`uv`）：

```bash
uv run --with edge-tts python3 tools/generate_guided_audio.py --exam <id>
# 只確認了部分章節時，指定章節，避免送出其他舊句子
uv run --with edge-tts python3 tools/generate_guided_audio.py --exam <id> --topic <topic_id>
```

- 工具流程：逐句 TTS（重試 5 次）→ `silenceremove` 去頭尾靜音 → 前置 0.12 秒 → 句間停頓 → 48 kbps 單聲道 MP3 → 用 `ffprobe` 量時間 → 寫回 `subtitles.js`（含 `start/end/actionStart`）。文字沒變的章會重用舊檔。
- 合成後，全文以 `guided_scripts.json` 為準。工作單只留確認日期、查核表與來源，配音稿全文移到封存區。
- **完成條件**：`python3 tools/check_guided_audio.py` 通過；三拍依序齊全，無靜音段。

### 步驟 7　播放器同步與硬編碼掛勾檢查

- 導讀模式**以 `HTMLAudioElement.currentTime` 為唯一時鐘**。每幀 `applyChapterTime(t, meta, sec)` 把秒數換成 `u`（0–1）：
  - 一般章：`u = (x − 0.14) / 0.58`，再做餘弦緩動。
  - 膝部和肘部三拍：以第 2、3 句 `start` 為分段點，`u` 分成 0–0.24、0.25–0.74、0.75–1。
  - `corrections` 章：以 `actionStart` 起算 0.65 秒完成動作。
  - `roi` 三框：依目前字幕句切換。
- 無音檔時用 `buildFallbackCues` 依章節長度均分三句。
- **新增非胸／非腹／非膝的新部位時，必查以下 4 處硬編碼掛勾**：
  1. `app.js` 的 `applyChapterTime()`：目前對 `jointVideo()` 判斷的右膝及左肘 走三拍分段；新部位若要同款三拍節奏，須擴充條件或改成 exam 設定旗標。
  2. `index.html`（`#referencesDialog` 內的 `#abdomenCredit`、`#kneeCredit`、`#torsoCredit`）與 `app.js` 對應顯示切換：新部位若使用 BodyParts3D 且非膝／腹，未更新會誤顯示胸部 Z-Anatomy 的 CC BY-SA 條款。
  3. `chest-model.js`：掛載新的 `App.create<Name>Model(...)`、在 `camera()` / `renderModel()` / 切換課程時分派與呼叫 `hide()`。
  4. `tools/generate_guided_audio.py`：若含 `corrections` 修正口令，補入 `marker` 字典。
- **完成條件**：字幕最大延後 < 0.35 秒；3D 動作起點與錄音動作短句差 < 0.05 秒；「依據與素材」顯示正確授權聲明。

### 步驟 8　驗收（Playwright，離線）

要跑哪些依[驗收範圍](AI_HANDOFF.md#驗收範圍)決定。完整清單：

```bash
python3 tools/check_guided_audio.py
node tools/check_guided.cjs
node tools/check_guided_playback.cjs
node tools/check_audio_recovery.cjs
node tools/check_guided_corrections.cjs
```

- 若新部位有特殊 3D 動作或解剖對齊需求，比照 `tools/check_knee_posterior.cjs` 補一支部位專屬回歸測試。

- `tools/site_browser.cjs` 會找 npx 快取中的 Playwright，Mac 有 Edge 時用 `msedge`，以 SwiftShader 跑 WebGL。
- 測試時筆電要插電、上蓋保持打開。闔上會讓聲音停住，實播會失敗。遇到逾時或停住，先用 `pmset -g log` 查有沒有睡眠。
- 測試一律 `setOffline(true)`，任何 `http(s)` 請求即失敗。
- 必測：直達 hash、搜尋、12 章切換、拖曳跨章、暫停／靜音／CC／倍速／全螢幕、書籤、接下一課、工作台往返、缺 MP3、缺配對片、主片尺寸錯、停用 WebGL、待補項目。
- 視窗：1366×768、1024×768、820×1180、768×1024、844×390、667×375、568×320、390×844、375×667、320×680。
- 截圖存外層的 `output/playwright/site_guided/`，結果寫進 `tools/GUIDED_REPORT.md`。
- **完成條件**：驗收範圍內全部通過；報告列出未驗項（實體手機、院內瀏覽器、放射師審訂）。

### 原片標註與 3D 驗收

1. **原片標註以肘關節為參考**。每章在本片的原始像素位置標出當下講解的地標，用框、圈或引線連到可讀的名稱。遮罩與模擬須標示用途，保留「原片」供切回。逐階段核對框線、骨名與字幕，並檢查手機尺寸。來源辨識不到的構造或側別記待確認。
2. **先比原片再定 3D 預設鏡位**。確認投照、左右、上下、前後及可見地標一致，核對全幅原片、章節切換、放大 3D 和「重設」。偵測板會擋住身體時，改從射源側看，並在圖說寫明和原片相反（胸部 PA、左側位）。原模型姿勢和原片不同時，標明差異並列為 Blender 任務，網頁端只調相機。
3. **修正教學可使用不同角度**。例如 Knee Lateral 示範股骨髁後緣的旋轉修正或下緣的射束修正，可使用最能看清動作的鏡位。章節明示修正目的，其餘章節保留與原片同向的預設。
4. **開課前逐章留證據**。在各部位工作單記錄對應原片與預設視角、特殊鏡位理由、截圖或測試結果，以及放射師待審項目。

配音驗收同時核對配音設定、字幕音檔路徑與實際 MP3。

### 步驟 9　交班

- 更新 `README.md` 課程表格與開頭的數量（外層 README 不列課程，不用改）、`CHANGELOG.md` 一兩行、`docs/exams/<部位>.md` 該節的驗收勾選、`docs/progress.md` 的狀態、`LICENSES.md`。
- 寫明下一位負責人（通常是放射師審訂）。

---

## 5. 已知陷阱

| 問題 | 原因 | 解法 |
|---|---|---|
| 放大鏡或模糊報 SecurityError | `file://` 圖片讓 canvas tainted | 底片改用 data URL（步驟 3） |
| 3D 不出現 | module 匯入檔案被擋 | 用 data: URL importmap；失敗走 `boot(null)` |
| 字幕晚於聲音 | 切章後才重繪、首句等待事件 | 首句隨開場先顯示（最多提早 0.12 秒）；切章立即重繪 |
| 導讀時間與畫面不同步 | 用 `requestAnimationFrame` 時間 | 一律以 `audio.currentTime` 驅動 |
| 暫停時大播放鍵壓到抽屜 | 疊層衝突 | `body[data-drawer-open="true"]` 隱藏 `#playerBigPlay` |
| 窄螢幕時間碼重疊 | 控制列寬度不足 | 依上列 10 種視窗逐一截圖修正 |
| 腓骨頭或側標誤判左右 | 影像呈現方向不一 | 文字註明「不可只憑骨頭位置判側別」 |
| 模型背面左右相反 | 相機在背側 | 章節 `left` 說明寫出「左右與正面片相反」 |
| 配對片尺寸不同 | 兩張片比例不同 | `roi` 與 `pairRoi` 各自選取，不比像素距離 |
| 重複 ID | 新教材複製舊檔忘了改 | `registerExam` 會 throw，看 console |

---

## 6. 3D 模型去哪裡抓

### 6.1 選模型的原則

1. **授權**：只用 CC0、CC BY。CC BY-SA 可用，但衍生資料也要用 CC BY-SA 釋出，並在 `LICENSES.md` 寫清楚。不用 Sketchfab／CGTrader 等需付費或授權不明的模型。
2. **醫學正確優先**：骨骼與器官用真人掃描來源（BodyParts3D），不要用遊戲或藝術用的骨架。
3. **保留原始姿勢**：不擅自彎曲或擺位。例外要使用者同意，目前只有手部兩課把手指擺直（`straightFingers`）。模型只做觀察，和原片不配準。正式擺位列為 Blender 任務另案製作。
4. **左右要驗證**：BodyParts3D 的 x > 0 是病人左側。`pack()` 會檢查名稱是 `left` 的網格 x 都大於 0。
5. **檔案大小**：每個 `data/*.js` 少於 5 MB。只選需要的網格，不要整套人體打包。
6. **先存一份來源**：下載的原始 ZIP 放在 `archive/.../source/`，唯讀使用，不改原檔。

### 6.2 來源一覽

| 用途 | 來源 | 授權 | 格式 | 本站檔案 |
|---|---|---|---|---|
| 骨骼、器官（膝、腹部、新部位首選） | BodyParts3D v4.0（DBCLS） | CC BY 4.0 | OBJ（ZIP） | `data/knee_anatomy.js`、`data/abdominal_anatomy.js` |
| 胸部肋骨、肺等 | Z-Anatomy（以 BodyParts3D 為基礎） | CC BY-SA 4.0 | `.blend`／FBX | `data/chest_anatomy_1.js`、`_2.js` |
| 人形白模 | Quaternius Universal Base Characters（Superhero Male） | CC0 | glTF／GLB | `data/mannequin_male.js` |
| 3D 引擎 | Three.js r160（npm `three@0.160.0`） | MIT | ES module | `vendor/three-importmap.js` |

### 6.3 BodyParts3D（首選）

- 下載頁：<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html>
- 檔案清單頁：<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/data-8.html>
- 授權頁：<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html>
- 需要的檔案：
  - `partof_BP3D_4.0_obj_99.zip`（約 62 MB，每個網格一個 OBJ，檔名為 element file id，如 `FJ3365.obj`）
  - `partof_element_parts.txt`（tab 分隔，欄位 `name` → `element file id`）
  - `partof_parts_list_e.txt`（英文部位清單，查名稱用）
- 本專案已有一份：`../archive/2026-12-20_cleanup/characters/patient/skeleton3d/source/`。
- 找網格名稱：

```bash
grep -i "humerus\|radius\|ulna" partof_element_parts.txt
```

- `pack()` 規定每個名稱只能對到**一個**網格。名稱對到多筆時改用更精確的名稱，不要取第一筆。
- 姓名標示必須照抄：`BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International`。

**已用的網格清單**

| 課程 | 名稱（`name` 欄） |
|---|---|
| 膝 AP／側位 | right femur（FJ3365）、right tibia（FJ3387）、right fibula（FJ3366）、right patella（FJ3381） |
| KUB／站立腹部 | right/left kidney、right/left ureter、urinary bladder、right/left hip bone、sacrum、first–fifth lumbar vertebra、eighth–twelfth thoracic vertebra、right/left eighth–twelfth rib、diaphragm、stomach、duodenum、cecum、ascending／transverse／descending colon、rectum、right/left psoas major（共 38 個） |

**新部位建議清單**（下載後用 `grep` 確認名稱唯一）

| 新部位 | 建議網格 |
|---|---|
| 肘 AP／側位 | right humerus、right radius、right ulna |
| 腕／手 | right radius、right ulna、腕骨（scaphoid、lunate 等）、掌骨、指骨 |
| 肩 | right humerus、right scapula、right clavicle |
| 踝／足 | right tibia、right fibula、talus、calcaneus、跗骨、蹠骨 |
| 骨盆／髖 | right/left hip bone、sacrum、coccyx、right/left femur |
| 頸椎／腰椎 | 各節 cervical／lumbar vertebra |
| 頭骨 | frontal、parietal、occipital、temporal bone、mandible 等 |

### 6.4 Z-Anatomy（胸部用，次選）

- GitHub：<https://github.com/Z-Anatomy/Models-of-human-anatomy>、Blender 範本 <https://github.com/Z-Anatomy/The-blend>
- 授權 CC BY-SA 4.0：衍生資料須同授權，並同時標示 BodyParts3D 與 Z-Anatomy。
- 專案目前**沒有**產生 `chest_anatomy_*.js` 的腳本。重建時：
  1. 在 Blender 開啟 `.blend`，只留需要的肋骨、胸骨、鎖骨、肩胛、肺。
  2. 匯出成 OBJ 或 glTF。
  3. 寫 `tools/bundle_chest.py`，沿用 `pack()` 的格式（int16 xyz + uint16 index），因單檔超過 5 MB 就分成 `_1`、`_2`。
- 新部位若 BodyParts3D 已有，優先用 BodyParts3D，避免 share-alike 條款。

### 6.5 人形白模（Quaternius）

- 官方頁：<https://quaternius.com/packs/universalbasecharacters.html>
- itch.io：<https://quaternius.itch.io/universal-base-characters>（免費版即可，付費只是贊助加碼）
- 授權 CC0，可商用、免標示（本站仍標示來源）。
- 取 Superhero 比例的男性 glTF，在 Blender 匯出成單一 GLB，再轉 base64：

```bash
python3 -c "import base64,sys;d=base64.b64encode(open(sys.argv[1],'rb').read()).decode();open('data/mannequin_male.js','w').write('// Quaternius Superhero Male (CC0) GLB base64\nwindow.XRAY_DATA = window.XRAY_DATA || {};\nwindow.XRAY_DATA.mannequinMale = \''+d+'\';\n')" mannequin.glb
```

- 白模只當「身體外形參考」。不可用它的骨架當解剖骨骼。

### 6.6 Three.js

- 來源：npm `three@0.160.0`（MIT），或 <https://github.com/mrdoob/three.js/releases/tag/r160>
- 取四個檔：`build/three.module.js`、`examples/jsm/utils/BufferGeometryUtils.js`、`examples/jsm/loaders/GLTFLoader.js`、`examples/jsm/controls/OrbitControls.js`。
- 把 `from 'three'` 保留，`'../utils/BufferGeometryUtils.js'` 改成 `'utils'`，再全部轉 base64 寫入 importmap（做法見[封存的重建步驟](../archive/2026-12-22_docs/site_guided/REBUILD.md)第 5 節第 2 步）。

### 6.7 不要用

- 私人照片、病人實際影像或 3D 掃描。
- Sketchfab、CGTrader、TurboSquid 等商店模型（授權不明或禁止再散布）。
- 以 AI 生成的「解剖」模型（形狀不可靠，無法審訂）。
- 需要登入才能下載、條款禁止再散布的來源。

---

## 7. 影像評估標準與 3D 修正規則

適用所有 AI，新課程和翻修都要遵守。各章進度與待確認事項見[修正進度](docs/progress.md#影像評估與-3d-修正)。

### 7.1 工作順序

1. **查標準**。填好 7.2 的查核表，寫進該課工作單。
2. **對照教材**。列出缺少、矛盾和沒寫方向的章節。
3. **停下來確認**。給使用者看查核表、修正方向和要做的 3D。這是[第一次確認](AI_HANDOFF.md#新增或修改課程)的一部分。
4. **做教材與 3D**。依 7.3 和 7.4。
5. **確認配音稿**。旁白要說出偏差方向和修正方向。
6. **驗收與交班**。依 7.5。

沒完成前一步，不做下一步。

### 7.2 查核表

每個投照一張表，每項標準一列：

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|腓骨遠端約 1/2 和脛骨重疊（踝 AP）|先找腓骨遠端，再看脛骨外緣|重疊超過 1/2|外旋|整腿內旋|Camosun v5，PDF 第 38 頁|待第二來源|

- **要查的項目**：涵蓋範圍、中心、旋轉、傾斜、屈伸、高低、射束角、呼吸、清晰度、曝光、標記。不適用的寫「不適用」。
- **來源**：至少兩個，都要開頁讀過，寫下網址和頁碼。搜尋摘要和 AI 的記憶不算來源。
- **頁面打不開**：不要繞過網站限制。改找別的來源，或請使用者提供。
- **來源只寫偏差、沒寫修正**：可以推得反方向，但要標「推得，待確認」。
- **來源互相矛盾或查不到**：標「待確認」，交給使用者／放射師決定。決定前不做成教材。
- **內容改寫**，不照抄。

### 7.3 章節寫法

|步驟|回答什麼|寫在哪個欄位|
|---|---|---|
|標準|合格時長什麼樣|`check` 開頭|
|怎麼看|先找哪個地標，再比哪裡|`check`、原片引線|
|判斷偏差|看到什麼，代表往哪邊偏|`check`、`corrections`|
|怎麼修正|往哪邊調，動哪個部位|`action`、`corrections`、3D|

- 不能只寫「核對擺位」「檢查旋轉」。要寫出方向：用病人的解剖方向說明支點、哪一側抬高或放低、往哪裡轉、轉到哪裡停。
- 每個投照都要有可操作的 Criteria 章節。不足與過度、左右相反的偏差分開呈現。原片與失敗示意分開標記。
- 影像不能唯一判定方向時，寫明還要從現場查哪一側。禁止猜方向。
- 分清楚動的是病人、偵測板還是射束。
- 不需要旋轉修正的投照要寫明理由，並示範實際相關的調整。
- 多種原因會造成同一個樣子時，先教怎麼分辨。例如先排除旋轉，再改射束角。
- 疼痛、創傷或活動受限時，寫明不要強迫轉動。
- 不從 JPEG 推算角度，不判定是否重照。角度須有來源，示意角不得當成原片量測值。

### 7.4 3D 修正動態

**什麼時候必須做**：修正會改變身體旋轉、傾斜、關節屈伸、肢體高低或射束角。

**合格的動態**：

- 從偏差位置開始，連續動到標準位置，最後停住。
- 兩個方向都會發生時，兩個都做。
- 只動該動的東西。改擺位時動骨頭，改射束時只動射束，骨頭不動。
- 動作進行時鏡頭不動。鏡位選最能看清動作的角度。
- 幅度可以放大。「示意，未校正」由播放器統一顯示，骨模畫面不另外標。
- 原片、字幕、旁白和 3D 說的方向要一致。先核對病人的左右側。
- 切換鏡頭、扭曲底片、只有 2D 圖、靜態標籤或直接跳到結果，都不算 3D 動態。
- 可以暫停、拖曳與重播。引線跟著骨頭走。

**骨模做不到時**（缺骨頭、關節不能分開動）：寫進[修正進度](docs/progress.md#影像評估與-3d-修正)，註明缺什麼。不要用錯誤的動作代替。

**程式接法**：

- 章節加 `corrections`，固定三段。偏差與修正中間用 ` → `（前後各一個空格），介面靠它拆字：

```js
corrections: ['確認旋轉', '重疊過多 → 整腿內旋', '重疊過少 → 整腿外旋']
```

- 三段對應字幕的 `bad`、`fix`、`pass`。有 `corrections` 時依序是「標準、偏差一、偏差二」，和一般章節的意思不同。
- 關節模型的動作寫在 `knee-model.js` 的 `correct(t,u,motion)`。`u` 小於 0.25、0.25–0.75、0.75 以上是三段。導讀時 `motion` 由 0 到 1，跟著聲音走。工作台操作時 `motion` 是 `undefined`，要自己播放。
- 肘、腕、肩和手指的動作寫在 `arm-moves.js` 的 `moves`：填起點 `from`、標準 `to`、畫面文字和取景 `box`。`knee-model.js` 會把它併進 `ankleMoves` 播放。標籤和量測線都從骨模的投影算出來，左上角另畫簡圖。手機上骨頭會自動右移，避開簡圖。
- 手部整隻手的旋轉不經過 `correct()`，由章節的 `handStart`、`handTarget` 角度驅動，寫在 `knee-model.js` 的 `update()`。
- `correct()` 只有膝部 `klat_posterior`、骨盆和右髖會用到。其他關節要在 `update()` 結尾加入條件，否則骨頭不會動。
- 踝關節、足部和膝部（`klat_posterior` 除外）的動作集中在 `knee-model.js` 的 `ankleMoves`：填起點、標準位置和畫面文字即可，由 `correctAnkle()` 播放。章節用 `motionSec` 設動作秒數，用 `motionView` 寫 3D 視角說明。
- 有 `motionSec` 的章節，動作從該拍最後一句開始，所以最後一句要講怎麼修正。`motionSec` 要比那一句的長度短，否則換句時動作還沒走完。
- 頸椎的動作集中在 `cspine-model.js` 的 `moves`，文字與鏡位在 `exams/cspine.js` 的 `motions`。可以轉整段頸椎、逐節側彎，或只轉射束。只有一種偏差的章節不寫 `corrections`，前兩拍停在偏差，第三拍修正。
- 下顎骨兩課的動作和圖示在 `skull-mandible.js`，由 `skull-model.js` 載入。
- 頭顱的動作集中在 `skull-model.js` 的 `moves`：填偏差、標準和畫面文字。頭整顆轉，`beam` 只轉射束。`jaw` 只轉下顎。鼻竇三課共用這個模型。改完跑 `node tools/check_skull.cjs`，它用骨頭座標核對方向，加 `--guided` 檢查影片模式。
- 股骨和小腿的動作集中在 `leg-model.js` 的 `moves`：填偏差、標準和畫面文字。講另一端關節的章節寫 `film:'other'`，右窗會換成對照片。改完跑 `node tools/check_legs.cjs`，加 `--player` 檢查影片模式。
- 胸腹部的動作用 `demo`，寫在 `projection-model.js` 和 `chest-model.js`。
- 動作要對準某句話時，在 `tools/generate_guided_audio.py` 的 `marker` 加章節與關鍵字。
- 系統設為減少動態時，直接顯示結果。

- 改射束角度的章節用 `type:'beam'`：骨頭依射束方向呈現，旁邊的小圖畫射束與關節面。第一句就在講偏差時，用 `first` 讓畫面從偏差開始。

**參考範例用膝、踝、足的修正章節**：兩個方向都從偏差動到標準，導讀和工作台都會動。標籤的左右要從骨模姿勢判斷，並用骨模核對一次，不要只寫死正負號。

### 7.5 驗收與交班

- [ ] 查核表已填，每項有兩個讀過的來源，或標「待確認」。
- [ ] 使用者已確認標準與修正方向。
- [ ] 每個偏差都寫出方向和修正。
- [ ] 改角度的修正都有 3D，起點是偏差，終點是標準。
- [ ] 原片、字幕、旁白、3D 方向一致。
- [ ] 導讀、工作台、拖曳進度、重播和減少動態都正確。
- [ ] 側別、骨模完整性與原片不變。
- [ ] 章節已加入 `tools/check_guided_corrections.cjs`，測試通過並留下截圖。
- [ ] 修正進度的狀態與負責人已更新。
- [ ] 技術驗收與放射師審訂分開記錄。缺項不得宣稱完成。

驗收範圍依[專案總規則](AI_HANDOFF.md#驗收範圍)。共用模型有改，就要跑全部瀏覽器測試。
