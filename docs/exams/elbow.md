# 肘關節工作單

一個部位一份。每套課程各有一節，待審項目與驗收勾選直接改在該節。製作規則見[製作手冊](../../MANUAL.md)，整體進度見[製作進度](../progress.md)。

|課程|教材|配音稿|
|---|---|---|
|[elbow_ap](#elbow_ap)|[開啟](../../index.html#elbow_ap)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json) · [含重音停頓的原稿](../../../archive/2026-12-22_docs/docs/exams/elbow_ap_voice.md)|
|[elbow_lateral](#elbow_lateral)|[開啟](../../index.html#elbow_lateral)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json) · [含重音停頓的原稿](../../../archive/2026-12-22_docs/docs/exams/elbow_lateral_voice.md)|

## 共同事項

以下各點適用本頁每一套課程。勾選項目未勾，表示每一課都還沒完成。

- GPT／Codex 登記為網頁與教學圖層主筆，負責選片、影像評估、觀察模型、字幕旁白與離線驗收。Antigravity 無須重製。
- 本批依使用者更正沿用前次配音方式，只外送肘部新增旁白短句給 Microsoft。病例、影像、模型及專案檔均留在本機。

### 內容與審閱

- [共用來源及標示](../../exams/elbow.js) · [授權](../../LICENSES.md)。CC0 同例左肘，側位無清楚側標。三骨模型維持伸肘，未與原片配準。第 9–12 章採局部放大、移動示意及同例比較。

### 驗收

- [x] 主片及配對片、教學標示、逐章旁白與字幕。
- [ ] 放射師審訂與實機測試。

2026-12-21 · GPT／Codex 完成本機技術驗收。下一位請院內放射師依上述順序審訂，記錄姓名、日期與適用範圍。[驗收及回復方式](../../tools/GUIDED_REPORT.md)

## elbow_ap

**肘關節前後位｜Elbow AP**

- 2026-12-21 · `elbow_ap` · v1。沿用 [site_guided](../../index.html#elbow_ap) 的既有 ID，與[側位](#elbow_lateral)分開建課。
- 採一般成人肘部前後位。未指定院內流程或個案，示意，未校正。正式擺位、放射師接觸、設備及 Blender 鏡位仍由 Claude 維護。

### 內容與審閱

- [12 章與原片座標](../../exams/elbow_ap.js) · [旁白稿](../../../archive/2026-12-22_docs/docs/exams/elbow_ap_voice.md) · [單頁 A4](../../../archive/2026-12-22_output/pdf/肘關節前後位_影像評估.pdf)。
- [Clark’s Positioning in Radiography 第 12 版 p.62](https://uniniger.edu.ng/wp-content/uploads/2025/07/Clarks-positioning-in-radiography.pdf#page=77)。伸肘及掌心向上、兩上髁等距，中心在兩上髁中點向遠端約 2.5 cm。請核對上髁、兩個關節間隙與近端橈尺骨重疊。適用於一般成人，活動受限時另參考 [OAMRS p.23](https://www.gov.nu.ca/sites/default/files/documents/2023-12/BRT%20Positioning%20Manual.pdf#page=23)。投照條件與創傷處置待院內審訂。
- [起始](../../../output/playwright/site_guided/elbow_ap-review-0.png) · [中段](../../../output/playwright/site_guided/elbow_ap-review-1.png) · [結尾](../../../output/playwright/site_guided/elbow_ap-review-2.png) · [實播紀錄](../../../output/playwright/site_guided/elbow_ap-playback.json)。曉臻 12 段合計 99.259 秒，36 句同步字幕。

### 驗收

- [x] 前後位、側位、胸部 PA、待補項切換，離線連播、橫直向及講義。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|肱骨遠端和前臂近端入片|看上下緣|切邊|不適用|放寬照野|Camosun 28（各 1/4）、Clark's（各 1/3）|範圍寫法不同，教材的 1/3 較寬，可沿用|
|中心在兩上髁中點往遠端約 2–2.5 cm|現場摸兩上髁|關節偏離中央|不適用|中心線移到關節|Clark's（2.5 cm）、教科書轉載（2 cm）|兩個以上來源一致|
|橈骨頭約 1/8 和尺骨重疊，兩上髁露出|先看橈骨頭，再看兩上髁|橈骨頭重疊較多|內旋|整條手臂往外轉|標準：Camosun 28、教科書轉載（少許重疊）。偏差：Camosun 28|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|同上|同上|橈骨頭重疊較少或分開|外旋|整條手臂往內轉|同上|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|關節打開，鷹嘴在鷹嘴窩內|先看鷹嘴，再看關節隙|鷹嘴離開窩，關節關閉，前臂變形|手肘彎曲，上臂貼板|能伸直就伸直。不能伸直，改分兩張拍|標準：Camosun 28、Dartmouth 11、教科書轉載。偏差：Camosun 28。分兩張：Clark's、教科書轉載|標準一致，偏差只有一個來源，使用者（放射師）2026-12-23 審訂確認|
|同上|同上|鷹嘴離開窩，關節打開，上臂變形|手肘彎曲，前臂貼板|同上|同上|同上|

教材對照：

- **已補（2026-12-22），使用者（放射師）2026-12-23 審訂確認**：第 08 章教內旋、外旋兩個方向，第 03 章教手肘彎曲的兩種樣子。兩章都有 3D 修正，旁白已重錄。
- **骨模核對**：內旋時橈骨頭重疊變多，外旋時變少，和來源一致。這副骨模重疊約 1/8 的位置在 -17°，所以把它當成 3D 的標準。這不是擺位角度。
- **限制**：彎曲幅度放大示意，未校正。內外旋與彎曲的偏差只有 Camosun 一個來源。
- **符合**：範圍、中心、疑似骨折不強行伸直。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

## elbow_lateral

**肘關節側位｜Elbow Lateral**

- 2026-12-21 · `elbow_lateral` · v1。使用 [site_guided](../../index.html#elbow_lateral)，與[前後位](#elbow_ap)分開建課。
- 採一般成人肘部側位，區分創傷或活動受限情境。未指定院內流程或個案，示意，未校正。正式擺位、放射師接觸、設備及 Blender 鏡位仍由 Claude 維護。

### 內容與審閱

- [12 章與原片座標](../../exams/elbow_lateral.js) · [旁白稿](../../../archive/2026-12-22_docs/docs/exams/elbow_lateral_voice.md) · [單頁 A4](../../../archive/2026-12-22_output/pdf/肘關節側位_影像評估.pdf)。
- [Clark’s Positioning in Radiography 第 12 版 p.61](https://uniniger.edu.ng/wp-content/uploads/2025/07/Clarks-positioning-in-radiography.pdf#page=76)。一般屈肘約 90°、肩肘腕同高、外上髁定位。請核對上髁重疊、三道弧線、鷹嘴與前後脂肪墊。適用於一般成人，活動受限時另參考 [OAMRS p.23](https://www.gov.nu.ca/sites/default/files/documents/2023-12/BRT%20Positioning%20Manual.pdf#page=23)。投照條件與創傷處置待院內審訂。
- [起始](../../../output/playwright/site_guided/elbow_lateral-review-0.png) · [中段](../../../output/playwright/site_guided/elbow_lateral-review-1.png) · [結尾](../../../output/playwright/site_guided/elbow_lateral-review-2.png) · [實播紀錄](../../../output/playwright/site_guided/elbow_lateral-playback.json)。曉臻 12 段合計 109.904 秒，36 句同步字幕。

### 驗收

- [x] 側位、前後位、胸部 PA、待補項切換，離線連播、橫直向及講義。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|屈肘 90°，拇指向上|看上臂和前臂的夾角|不是直角|屈曲不足或過多|能配合時調到 90°|Dartmouth 11、Clark's、教科書轉載|兩個以上來源一致|
|中心在關節或外上髁|現場摸外上髁|關節偏離中央|不適用|中心線移到外上髁|Clark's、Camosun 29、教科書轉載|大致一致|
|兩上髁重疊，三道同心弧|先看弧線，再看小頭與滑車|小頭偏後，橈骨頭比冠狀突偏近端|手腕高於手肘|降低手腕|標準：Clark's、教科書轉載、Camosun 29。偏差：Camosun 29|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|同上|同上|小頭偏前，橈骨頭比冠狀突偏遠端|手腕低於手肘|墊高手腕|同上|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|同上|同上|小頭偏遠端，橈骨頭偏後|手肘低於肩膀|墊高手肘，或放低肩膀|同上|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|同上|同上|小頭偏近端，橈骨頭偏前|手肘高於肩膀|放低手肘，或抬高肩膀|同上|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|

教材對照：

- **已補（2026-12-22），使用者（放射師）2026-12-23 審訂確認**：第 05 章教手腕太高、太低，新增第 06 章教手肘太高、太低。兩章都有 3D 修正。課程由 12 章變 13 章，原第 06 章以後往後移一號。
- **骨模核對**：手腕抬高時小頭偏後，手肘放低時小頭偏遠端，和來源一致。骨模沿算出的肘軸彎成 90°，骨面沒有互相穿插。
- **還可以補**：用橈骨頭和冠狀突的位置判斷手腕高低。
- **限制**：四個偏差方向只有 Camosun 一個來源。角度放大示意，未校正。
- **符合**：屈肘 90°、三道弧線、後脂肪墊。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。
