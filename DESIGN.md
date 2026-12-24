# DESIGN.md — 輔大醫院影像醫學科 X 光影像評估設計系統

本文件是 `site_guided/` 唯一的視覺規範。第 1–5 節定義工作台、人體圖選單與共用元件，[第 6 節](#6-導讀播放器theater-video-player)定義導讀播放器的 `--th-*` Token、版面與互動。

## 1. 視覺原則（Visual Direction）
- **氣質**：克制、精準、低干擾的放射科閱片與教學工具（Linear / RunwayML 黑曜石暗房風 + 玻璃透視 3D 醫學圖譜）。
- **層次**：以微幅色階差與 `1px` 細邊框區分區域，避免厚重陰影與多餘裝飾。
- **焦點優先**：影片模式（`data-guided="true"`）以深藍黑底襯托 X 光片與 3D 模型；高亮度青色僅用於「當前選取」、「可點擊高亮」與「播放進度」。

## 2. 色彩系統（Color Tokens）

來源：`site_guided/style.css`

### 明亮臨床模式（Workbench Light）
| Token | 色碼 | 用途 |
|---|---|---|
| `--bg` | `#f6f7f9` | 頁面底色 |
| `--surface` | `#ffffff` | 卡片、對話框、輸入框表面 |
| `--surface-muted` | `#f1f3f6` | 次要區塊、Pending 標籤底 |
| `--stage-bg` | `#e6f0f4` | 3D 模型背景 |
| `--film-bg` | `#08090a` | X 光底片固定暗底 |
| `--border` | `#e2e5ea` | 細邊框與分隔線 |
| `--text` | `#111318` | 主要文字 |
| `--text-muted` | `#5c6472` | 說明文字、次要標籤 |
| `--primary` | `#0284c7` | 主要操作、選取邊框 |
| `--primary-soft` | `rgba(2, 132, 199, 0.09)` | 選取底色、`Available` 標籤底 |
| `--primary-ink` | `#0369a1` | `Available` 標籤文字 |

### 暗房深色模式（Workbench Dark）
| Token | 色碼 | 用途 |
|---|---|---|
| `--bg` | `#0a0b0d` | 頁面底色（中性炭黑） |
| `--surface` | `#121418` | 卡片、對話框表面 |
| `--surface-muted` | `#171a20` | 次要區塊 |
| `--stage-bg` | `#0a0b0d` | 3D 舞台容器外底 |
| `--film-bg` | `#08090a` | X 光底片固定暗底 |
| `--border` | `rgba(255, 255, 255, 0.09)` | 細邊框 |
| `--text` | `#f4f5f7` | 主要文字 |
| `--text-muted` | `rgba(244, 245, 247, 0.62)` | 次要文字 |
| `--primary` | `#38bdf8` | 主要操作與強調色 |

### 影片模式與 3D 人體圖（Theater & Body Atlas）
| 用途 | 色碼 |
|---|---|
| 播放器與人體圖舞台底 | `#0a0b0d`（純平中性炭黑，無徑向光暈） |
| 對話框與抽屜表面 | `#0e1013` / `#121418`（邊框 `rgba(255, 255, 255, 0.08–0.12)`） |
| 選取高亮（沉穩冷青） | `#38bdf8`（底 `rgba(56, 189, 248, 0.10–0.14)`、無外發光） |
| 狀態色 | 通過 `#4ade80`／不良 `#f87171`／提醒 `#fcd34d` |

## 3. 字體與排版（Typography）
- 字型堆疊：`"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, -apple-system, sans-serif`
- 基準字級：`14px`，行高 `1.45`
- 階層：
  - 視窗標題：`17px–20px` Bold
  - 子部位分組標頭（如 `SHOULDER` / `ELBOW`）：`11.5px` Bold、大寫、`letter-spacing: 0.04em`
  - 卡片與按鈕：`12.5px–13px` Semibold
  - 狀態標籤（`Available` / `Pending`）：`11px` Bold 膠囊圓角

## 4. 元件與互動規範（Components & UX）
- **圓角**：卡片／對話框 `12px–16px`、按鈕／輸入框 `8px`、狀態標籤 `999px`（`--radius-pill`）。
- **人體部位選單（`#regionDialog` 雙模式）**：
  - **`data-mode="landing"`（無 `#exam_id` 預設進入頁）**：100vw × 100dvh 暗房全畫面沉浸式首頁，無圓角彈窗框、隱藏 `Close`、禁止 `Esc` 關閉掉回空頁；左側大幅 3D 人體圖（`46%`），右側附 X 光原片縮圖的雙欄投照卡片與「繼續上次學習」捷徑。
  - **`data-mode="modal"`（課程內點「全部部位」）**：維持 `920 × 640` 彈窗快速切換（含 `Close` / `Esc`）。
  - **`data-mode="landing"` 與 `data-mode="modal"` 配色**：純中性炭黑底（舞台 `#0a0b0d`、頂列 `#0e1013`、卡片與搜尋框 `#121418`），底圖套用 `grayscale(1) contrast(1.06) brightness(0.98)` 對齊右側 X 光縮圖；強調色採沉穩冷青 `#38bdf8`（淡底 `rgba(56, 189, 248, 0.10)`、細線無外發光）。
  - 底圖統一採用 `site_guided/assets/body_atlas_clean.png`（由原檔 `assets/body_atlas.jpg` 去背移除背景光暈的玻璃透視 3D 醫學風，`864 × 1152`，3:4），SVG 熱區 `viewBox` 必須與原圖等比對齊。
  - 外側引線標籤 `.callout` 需設定 `pointer-events: bounding-box; outline: none;`，僅在 `:focus-visible` 顯示青色提示；尚無可用教材的部位標記 `.is-empty`，降為空心 muted 圓點（不顯示統計數字）。
  - 投照卡片採 **英文主標＋中文副標**（`56×56px` 暗底縮圖＋`→` 導引）；搜尋框支援中英文關鍵字。
  - Pending 項目必須為 `disabled` + `opacity: 0.62` + `cursor: not-allowed`；網址深層連結 `#id` 保留待補提示頁。
- **抽屜（`#chaptersDrawer`）**：單一職責，僅列當前部位 12 章節。
- **原片引線與 3D 背景、打光、骨色**：規格統一寫在[製作手冊](MANUAL.md#0-規則不可違反)第 0 節規則 9 與規則 10。
- **響應式**：
  - 桌面雙欄即時聯動（左側人體圖固定，右側子部位分組清單可捲動）。
  - 手機（`<= 720px`）採單欄切換，點部位進入第二層並提供 `← Back` 返回按鈕。
  - 尊重 `prefers-reduced-motion: reduce`。

## 5. 驗收標準（UI/UX Checklist）
- 所有按鈕與標籤皆具足夠對比度（暗房背景文字至少 `#cbd5e1` 以上）。
- 支援鍵盤操作（`Tab` / `Enter` / `Space` / `Esc`）與 `aria-label` / `aria-pressed`。
- 修改 UI 後以 `node tools/check_guided.cjs` 驗證 10 種尺寸無溢出、無重疊。

## 6. 導讀播放器（Theater Video Player）

> Inspired by **Linear** & **RunwayML** dark studio systems: restrained chrome, crisp 1px hairlines, one disciplined accent, and maximum visual priority for the 3D scene and radiograph.

### 6.1 Surface Ladder
| Token | Value | Usage |
|---|---|---|
| `--th-canvas` | `#08090a` | Theater viewport & panel background |
| `--th-surface` | `rgba(15, 17, 21, 0.94)` | Slide-over drawer & tooltips |
| `--th-chip` | `rgba(255, 255, 255, 0.055)` | Subtle topbar pills, buttons, inactive cards |
| `--th-chip-hover` | `rgba(255, 255, 255, 0.11)` | Hover surface for controls |
| `--th-hairline` | `rgba(255, 255, 255, 0.09)` | Default 1px structural dividers & borders |
| `--th-hairline-strong` | `rgba(255, 255, 255, 0.22)` | Hover/focused borders |

### 6.2 Accent & Semantic Dots
- **Primary Accent (single hue)**: `#38bdf8` (`--th-accent`)
  - Reserved strictly for: timeline progress fill, scrub thumb, `CC` active underline, and active chapter highlight.
- **Text Hierarchy**:
  - Primary: `#f5f6f8`
  - Secondary: `rgba(245, 246, 248, 0.72)`
  - Muted: `rgba(245, 246, 248, 0.48)`
- **Phase Semantic Dots** (6px dot only — never flood the badge background):
  - `bad` (不良示範): `#f87171`
  - `fix` (擺位矯正): `#fbbf24`
  - `pass` (標準定格): `#4ade80`

### 6.3 Layout & Safe Zones
- Both left (`.stage-box`) and right (`.film-stage`) share identical vertical safe zones: `padding: 58px 18px 104px`, guaranteeing 3D/fallback and radiograph stay horizontally aligned.
- Dual-column divider: single `1px solid rgba(255, 255, 255, 0.08)` hairline.
- Subtitle overlay floats centered at `bottom: 92px` (or `bottom: 32px` when controls auto-hide), `max-width: min(760px, calc(100vw - 36px))`.

### 6.4 Typography
- Font stack: `"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif`.
- Numeric readouts (timecode, step count, chapter numbers, durations, speed): `font-variant-numeric: tabular-nums`.
- Subtitle text: `clamp(15px, 1.5vw, 19px)`, weight `500–600`, line-height `1.45`.

### 6.5 Interaction Rules
- **No overlapping overlays**: When `body[data-drawer-open="true"]`, hide `#playerBigPlay` and suppress `#playerFlash`.
- **CC Active State**: Crisp white label + `2px` `--th-accent` underline (no solid neon fill).
- **Primary Play CTA (idle)**: Frosted dark glass pill with crisp white play icon + subtle `1px` border — keeps focus on the anatomy rather than a bright button.
- **Motion**: `0.16s–0.22s ease`; honors `prefers-reduced-motion: reduce`.
