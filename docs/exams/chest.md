# 胸部工作單

一個部位一份。每套課程各有一節，待審項目與驗收勾選直接改在該節。製作規則見[製作手冊](../../MANUAL.md)，整體進度見[製作進度](../progress.md)。

|課程|教材|配音稿|
|---|---|---|
|[chest_pa](#chest_pa)|[開啟](../../index.html#chest_pa)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json) · [含重音停頓的原稿](../../../archive/2026-12-22_docs/docs/exams/chest_pa_voice.md)|
|[chest_lateral](#chest_lateral)|[開啟](../../index.html#chest_lateral)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json) · [含重音停頓的原稿](../../../archive/2026-12-22_docs/docs/exams/chest_lateral_voice.md)|
|[chest_ap_lordotic](#chest_ap_lordotic)|[開啟](../../index.html#chest_ap_lordotic)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json) · [含重音停頓的原稿](../../../archive/2026-12-22_docs/docs/exams/chest_ap_lordotic_voice.md)|
|[chest_supine](#chest_supine)|[開啟](../../index.html#chest_supine)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json) · [含重音停頓的原稿](../../../archive/2026-12-22_docs/docs/exams/chest_supine_voice.md)|

## chest_pa

胸部後前位（Chest PA）。現行版本沒有另開工作單，舊版紀錄見[封存的 PA 工作單](../../../archive/2026-12-20_cleanup/docs/exams/chest_pa.md)。教材與標示在 [chest_pa.js](../../exams/chest_pa.js)。放射師審訂待完成。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|肺尖到兩側肋膈角入片|由上往下看|切邊|不適用|重新對中心，放寬照野|Camosun 58、Dartmouth 9、Bontrager、Clark's|兩個以上來源一致|
|中心在 T7|現場找肩胛骨下角|胸廓偏上或偏下|不適用|中心線移到 T7|Camosun 58、Bontrager、Clark's、教科書轉載|兩個以上來源一致|
|棘突在中線，兩側鎖骨內端等距|先看棘突，再比兩側鎖骨|棘突偏病人左側，右鎖骨較遠|身體轉向右|往左轉回|標準：Camosun 58、Bontrager、Clark's。偏差：Camosun 58|標準一致。偏差只有一個來源，修正推得。使用者（放射師）2026-12-22 確認|
|同上|同上|棘突偏病人右側，左鎖骨較遠|身體轉向左|往右轉回|同上|標準一致。偏差只有一個來源，修正推得。使用者（放射師）2026-12-22 確認|
|鎖骨內端約在第 4 肋，肺尖高出鎖骨約 2.5 cm|看鎖骨高度和肺尖|鎖骨偏低，肺尖露出較多|身體前傾|上身往後站直|Camosun 58|只有一個來源，修正推得。使用者（放射師）2026-12-22 確認|
|同上|同上|鎖骨偏高，肺尖露出較少|身體後仰|胸口往前貼板|Camosun 58|只有一個來源，修正推得。使用者（放射師）2026-12-22 確認|
|肩胛骨在肺野外|看外上肺野|肩胛骨疊到肺野|肩膀前帶不足|肩膀往前帶|Camosun 58、Clark's、教科書轉載|兩個以上來源一致|
|橫膈上方約 10 根後肋|由上往下數|不到 10 根|吸氣不足|練習後重做深吸氣|Camosun 58、Dartmouth 9、Clark's、教科書轉載。Bontrager 寫 9–10|兩個以上來源一致|
|透過心影隱約看得到胸椎|看心影後方|太白或太黑，看不到胸椎|曝光或顯示不合適|先調顯示，再查曝光|Camosun 58、Bontrager|兩個以上來源一致|
|心緣和橫膈銳利|看膈頂和心緣|有拖影|移動|重講閉氣口令，站穩|Dartmouth 9、Bontrager、教科書轉載|兩個以上來源一致|

教材對照：

- **已補**：第 04 章寫明轉向哪一邊，3D 示範兩個方向轉回標準。
- **已補**：第 05 章加上前傾，3D 示範後仰與前傾回到站直。
- **已改（2026-12-23）**：依使用者（放射師）指示，3D 改從 PA 方向（背面）看，因為病人面向接收器。左右和胸片相反，畫面標出左肩、右肩。第 02、05 章從側面看，第 04 章從上方看。第 12 章改成透明身體，才看得到胸前的項鍊。
- **骨模核對**：用課程的鎖骨、棘突和肺模型計算平行投影，左右與高低方向都和上表一致。這只核對方向，不是臨床角度。
- **符合**：其他章節。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

第 04、05 章共 12 句已重錄，使用者（放射師）2026-12-22 確認。配音全文以 `tools/guided_scripts.json` 為準，[確認稿](../../../archive/2026-12-22_docs/docs/exams/chest_pa_directions_voice.md)已封存。課程其他內容仍待逐項審訂。

## chest_lateral

**胸部左側位｜成人站立，影像評估**

- `chest_lateral` · 2026-12-20 · v1 · [工作台](../../../archive/2026-12-22_site/site/index.html#chest_lateral)已整合 12 題，待院內審訂。使用者指定 [Radiopaedia Chest (lateral view)](https://radiopaedia.org/articles/chest-lateral-view-2)，交叉參考 [USAID IDDS，第 26–31 頁](https://www.stoptb.org/sites/default/files/imported/document/10_radiographic_positioning_techniques.pptx.pdf#page=26)。
- GPT／Codex 負責本批網頁與教學疊圖，沿用離線工作台、共用白模觀察工具。以側位專屬來源製作，與 PA 底片及標記分開。Antigravity 無須重製。
- 此批為觀察教材，無臨床擺位操作鏡。Claude 維護 Blender、臨床相機與正式放射師協助鏡位，本批不動原檔。既有試算見[左側位白模預覽](../../../archive/2026-12-20_cleanup/outputs/Chest_Lateral_白模預覽.png)。
- 使用者／放射師核對側別、觀察示意、投影、解剖、口令、院內適用範圍與臨床條件。未經核可，均標示「示意，未校正」。

### 交付與審閱順序

- [教材及各題來源](../../../archive/2026-12-22_site/site/exams/chest_lateral.js)獨立登錄。前八題為 3D 觀察，後四題為原片局部觀察。由右往左的示意射線、旋轉時的雙肩連線、T7 標色及照野框都是網頁觀察輔助，不當作臨床量測。
- 左側位取自 [CDC PHIL #20123](https://wwwn.cdc.gov/phil/Details.aspx?pid=20123)，「同例 PA」開啟 [CDC PHIL #20122](https://wwwn.cdc.gov/phil/Details.aspx?pid=20122)。兩者在來源頁互相指認，保留掃描與原有遮罩。PA 的 L 位於畫面左邊，不自行翻轉。主選單 PA 教材另用其他個案。詳見[來源紀錄](../../LICENSES.md)。
- 請優先核對第 01–04 題側別、抬臂、下巴、胸骨與前肋。第 04 題將文獻提到的 5–10° 前轉限於椎旁溝法，沒有設成一般側位的合格角度。
- 再核對第 05–08 題 T7 高度、照野、後肋膈角、前傾和吸氣。逐根看只對模型第 1–10 對肋骨標色，無自動數肋或重照建議。
- 最後核對第 09–12 題後肋、胸骨後與心後區、膈面及肺紋理的放大範圍。歷史 JPEG 上胸較亮，原始灰階、曝光參數及個案資料有限。

### 驗收

- [x] 側位、PA 雙向切換及待補時不混用資料。「同例 PA」缺圖時僅停用配對視窗。
- [x] 離線檢查桌機、平板、手機模擬視窗、A4 列印及連播。[測試紀錄與樣張](../../../archive/2026-12-22_site/tools/SITE_REPORT.md)。
- [ ] 實體手機、平板、院內電腦及印表機驗收。
- [ ] 放射師臨床審訂。

### 2026-12-21 新版離線導讀

GPT／Codex 已在[新版教材](../../index.html#chest_lateral)補齊 12 段曉臻旁白和 36 句字幕，沿用本工作單的原片、出處與審訂範圍。[正常速度離線播放紀錄](../../../output/playwright/site_guided/chest_lateral-playback.json) · [A4 總覽](../../../output/playwright/site_guided/chest_lateral-overview.pdf) · [全站技術驗收](../../tools/GUIDED_REPORT.md)。原版工作台保留。臨床審訂與院內實機測試待完成。

### 2026-12-22 旁白重錄

依[配音稿](../../../archive/2026-12-22_docs/docs/exams/chest_lateral_voice.md)重錄 12 章，共 63 句、162.454 秒，取代 12 月 21 日的 36 句。臨床審訂仍待完成。

### 2026-12-24 3D 視角

使用者指出偵測板擋住身體。鏡頭改到病人右側的射源側，第 01、05 章用斜前方看射線方向。左側貼板與射線由右往左都沒有改。3D 前後和胸片相反，圖說已註明。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|肺尖到肋膈角、胸骨到後肋入片|四邊都看|切邊|不適用|重新對中心，放寬照野|Camosun 59、Dartmouth 9、Bontrager|兩個以上來源一致|
|中心在 T7|現場找 T7 高度|胸廓偏離中央|不適用|中心線移回|Bontrager、教科書轉載（T7）、Camosun 59（T8）|來源差一節，教材採 T7|
|左右後肋重疊，只能差一點|看後方兩排肋骨|右側（較大）的後肋偏後|左側位時，身體往後轉（略成 LPO）|右側往前轉回|標準：Camosun 59（差 1.3 cm 內）、Bontrager（遠側偏後 1–2 cm）。偏差：Camosun 59|標準一致。偏差只有一個來源，使用者（放射師）於 2026-12-22 確認|
|同上|同上|右側（較大）的後肋偏前|左側位時，身體往前轉（略成 LAO）|右側往後轉回|同上|標準一致。偏差只有一個來源，使用者（放射師）於 2026-12-22 確認|
|手臂不擋到肺野|看上肺野|上臂軟組織疊到肺尖|手臂抬不夠|手臂再抬高|Camosun 59、Bontrager、Clark's、教科書轉載|兩個以上來源一致|
|橫膈在 T11 以下|看橫膈和胸椎|橫膈高於 T11，弧度很大|吸氣不足|練習後重做深吸氣|Camosun 59|只有一個來源，待確認|
|橫膈和肺紋理銳利|看橫膈邊緣|有拖影|移動|重講閉氣口令，站穩|Dartmouth 9、Bontrager|兩個以上來源一致|

教材對照：

- **已改（2026-12-22）**：第 04 章改成先看後肋，前肋輔助，並寫出兩個旋轉方向。3D 和原片示意線兩個方向都會轉回標準。第 09 章補上容許差距。旁白已重錄，使用者（放射師）已確認。
- **待第二來源**：第 08 章「至少 10 根後肋」來自 Radiopaedia，這次打不開。Camosun 用的是 T11。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

### 2026-12-22 優先項目重錄

第 04、09 章共 13 句已重錄。後肋偏前、偏後代表的方向只有 Camosun 一個來源，由使用者（放射師）確認。配音全文以 `tools/guided_scripts.json` 為準。課程其他內容仍待逐項審訂。

## chest_ap_lordotic

**胸部 AP 前凸位｜肺尖觀察**

- `chest_ap_lordotic` · v1 · 2026-12-20 開單。[使用者指定的 Radiopaedia 文章](https://radiopaedia.org/articles/chest-ap-lordotic-view-1?lang=us)，整合至 [site 工作台](../../../archive/2026-12-22_site/site/index.html#chest_ap_lordotic)。
- GPT／Codex 登記為本批網頁及教學示意圖層主筆，負責獨立資料、取材紀錄、互動觀察與驗收。Antigravity 無須重製。保留舊版模型與 Blender 姿勢，正式擺位鏡頭及放射師接觸由 Claude 維護。
- 本批為影像評估與觀察教材，標示示意未校正。院內使用條件、技術細節和解剖對位由使用者／放射師審訂。

### 交付與審閱

- [教材與疊圖](../../../archive/2026-12-22_site/site/exams/chest_ap_lordotic.js)使用 Ian Bickle, Radiopaedia.org [rID 56489](https://radiopaedia.org/cases/56489) 的 33606371。教學版 1200 × 926，保留 AP ERECT 及 L。前凸位由病例名稱確認。
- 01–04 分開觀察站立後仰與射束朝頭側的替代法，鎖骨與肺尖關係為主要目標。指定文章的合計約 45° 只列為文獻範例。不可把兩次 45° 相加，亦不以示意圖設定臨床角度。
- 05–08 核對胸骨柄體交界與劍突間的中點、上胸照野、肩胛、吸氣。09–12 檢查兩側肺尖、鎖骨內端、第 1–4 肋走向與細節。見[後仰示意](../../../archive/2026-12-22_output/playwright/site/lordotic-model.png)及[單頁總覽](../../../archive/2026-12-22_output/playwright/site/lordotic-overview.pdf)。

本版共 12 項，前 8 項為 3D 空間觀察，後 4 項為局部放大。模型與底片未配準。病例及衍生圖見[署名與使用範圍](../../LICENSES.md)，[驗收紀錄](../../../archive/2026-12-22_site/tools/SITE_REPORT.md)列出執行方式及限制。

### 驗收

- [x] 驗證來源、方向與影像對應，回測 PA 及左側位。
- [x] 離線、搜尋、切換、連播、列印與 14 種模擬視窗檢查。
- [ ] 放射師審訂及院內設備實測。

### 2026-12-21 新版離線導讀

GPT／Codex 已在[新版教材](../../index.html#chest_ap_lordotic)補齊 12 段曉臻旁白和 36 句字幕，沿用本工作單的原片、出處與審訂範圍。[正常速度離線播放紀錄](../../../output/playwright/site_guided/chest_ap_lordotic-playback.json) · [A4 總覽](../../../output/playwright/site_guided/chest_ap_lordotic-overview.pdf) · [全站技術驗收](../../tools/GUIDED_REPORT.md)。原版工作台保留。臨床審訂與院內實機測試待完成。

### 2026-12-22 旁白重錄

依[配音稿](../../../archive/2026-12-22_docs/docs/exams/chest_ap_lordotic_voice.md)重錄 12 章，共 63 句、162.948 秒，取代 12 月 21 日的 36 句。第 1、2、3、6 章的重疊標籤已分開。臨床審訂仍待完成。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|鎖骨投影在肺尖上方|先看兩側肺尖，再看鎖骨|鎖骨仍蓋住肺尖|後仰不足，或頭側角不足|能站穩時再後仰，或增加頭側角|標準：Dartmouth 9、Bontrager|標準一致。偏差與修正推得，使用者（放射師）2026-12-23 審訂確認|
|兩側鎖骨內端等距|比較左右距離|左右不等|身體有旋轉|兩肩離板調成一樣遠|Bontrager、Dartmouth 9（不可旋轉）|標準一致。左右方向沿用 PA，使用者（放射師）2026-12-23 審訂確認|
|中心在胸骨中段|現場摸胸骨|肺尖偏離中央|不適用|中心線移到胸骨中段|Bontrager、教科書轉載|兩個以上來源一致|
|雙足離板約 30 cm，肩背靠板|現場看|不適用|不適用|不適用|Bontrager、教科書轉載|兩個以上來源一致|
|不能後仰時，射束往頭側 15–20°|現場看管球角度|不適用|不適用|不適用|教科書轉載、Bontrager（圖說）|兩個以上來源一致|

教材對照：

- **已補，使用者（放射師）2026-12-23 審訂確認**：第 02 章講後仰不足的樣子，第 03 章寫明頭側角 15–20°，第 04 章寫明旋轉方向。三章都有 3D。
- **查不到**：後仰太多的影像表現。
- **待第二來源**：第 10 章「第 1–4 肋接近水平」來自 Radiopaedia，這次打不開。
- 第 02、03、04 章共 16 句於 2026-12-22 重錄，使用者當日授權剩餘清單自動執行，內容於 2026-12-23 審訂確認。
- Clark's 的前凸位是 PA 方向，用途不同，不套用在本課。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

## chest_supine

**胸部仰臥位｜AP**

- `chest_supine` · v1 · 2026-12-20 開單。[使用者指定的 Radiopaedia 文章](https://radiopaedia.org/articles/chest-supine-view-1?lang=us)，整合至 [site 工作台](../../../archive/2026-12-22_site/site/index.html#chest_supine)。
- GPT／Codex 登記為本批網頁及教學示意圖層主筆，負責獨立資料、取材紀錄、互動觀察與驗收。Antigravity 無須重製。保留舊版模型與 Blender 姿勢，正式擺位鏡頭及放射師接觸由 Claude 維護。
- 本批為影像評估與觀察教材，標示示意未校正。院內使用條件、技術細節和解剖對位由使用者／放射師審訂。

### 交付與審閱

- [教材與疊圖](../../../archive/2026-12-22_site/site/exams/chest_supine.js)使用 Yi-Jin Kuok, Radiopaedia.org [rID 17910](https://radiopaedia.org/cases/17910)。仰臥 AP 為 1970782，1200 × 1012。對照為隔日 PA 1970789，1200 × 1059。保留時間、吸氣與投影差異的說明。
- 01–04 核對體位、下顎、旋轉和 T7。05–08 核對雙肺範圍、吸氣、心影與導線。模型逐肋限第 1–8 對，數量與原片分開，不作重照門檻。09–12 放大氣道、心後區、膈面及肺紋理。
- [同例 PA](../../../archive/2026-12-22_output/playwright/site/supine-comparison.png)供比較外觀，沒有量測心胸比或校正放大率。另參考 [Radiology Masterclass 投照方向](https://www.radiologymasterclass.co.uk/tutorials/chest/chest_quality/chest_xray_quality_projection)及[吸氣程度](https://www.radiologymasterclass.co.uk/tutorials/chest/chest_quality/chest_xray_quality_inspiration)。見[單頁總覽](../../../archive/2026-12-22_output/playwright/site/supine-overview.pdf)。

本版共 12 項，前 8 項為 3D 空間觀察，後 4 項為局部放大。模型與底片未配準。病例及衍生圖見[署名與使用範圍](../../LICENSES.md)，[驗收紀錄](../../../archive/2026-12-22_site/tools/SITE_REPORT.md)列出執行方式及限制。

### 驗收

- [x] 驗證來源、方向與影像對應，回測 PA 及左側位。
- [x] 離線、搜尋、切換、連播、列印與 14 種模擬視窗檢查。
- [ ] 放射師審訂及院內設備實測。

### 2026-12-21 新版離線導讀

GPT／Codex 已在[新版教材](../../index.html#chest_supine)補齊 12 段曉臻旁白和 36 句字幕，沿用本工作單的原片、出處與審訂範圍。[正常速度離線播放紀錄](../../../output/playwright/site_guided/chest_supine-playback.json) · [A4 總覽](../../../output/playwright/site_guided/chest_supine-overview.pdf) · [全站技術驗收](../../tools/GUIDED_REPORT.md)。原版工作台保留。臨床審訂與院內實機測試待完成。

### 2026-12-22 旁白重錄

依[配音稿](../../../archive/2026-12-22_docs/docs/exams/chest_supine_voice.md)重錄 12 章，共 67 句、169.224 秒，取代 12 月 21 日的 36 句。臨床審訂仍待完成。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|肺尖到兩側肋膈角入片|由上往下看|切邊|不適用|調整板子和中心|Camosun 58、Clark's（上緣高於肺尖）|兩個以上來源一致|
|中心約在 T7，胸骨上切跡下 8–10 cm|現場摸胸骨上切跡|胸廓偏離中央|不適用|中心線移回|Camosun 58、教科書轉載。教材改寫 8–10 cm，並註明 Radiopaedia 寫約 7 cm|高度一致。距離維持 8–10 cm，使用者（放射師）2026-12-23 決定|
|射束往足側略傾，和胸廓角度配合|看鎖骨內端和第 4 肋|鎖骨偏低，肺尖露出較多|足側角太大|減少足側角|標準：Camosun 58、教科書轉載（約 5°）。偏差：Camosun 58|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|同上|同上|鎖骨偏高，肺尖露出較少|足側角不足|增加足側角|同上|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|棘突在中線，兩側鎖骨內端等距|先看棘突，再比鎖骨|棘突偏病人左側，右鎖骨較遠|身體轉向右|墊高右側，往左轉回|Camosun 58|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|同上|同上|棘突偏病人右側，左鎖骨較遠|身體轉向左|墊高左側，往右轉回|Camosun 58|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|橫膈上方約 8–9 根後肋|由上往下數|根數偏少|吸氣不足|能配合時再練習一次|教科書轉載（8–9）。Camosun 58 對 AP／PA 都寫 10|**來源不一致**，維持至少 8 根，使用者（放射師）2026-12-23 決定|

教材對照：

- **已補，使用者（放射師）2026-12-23 審訂確認**：新增第 04 章足側角，角度太大與不足都從偏差轉回標準。3D 的角度為放大示意。課程改為 13 章。
- **已補，使用者（放射師）2026-12-23 審訂確認**：第 03 章寫明轉向哪一邊，3D 示範兩個方向。
- 第 03、04 章共 12 句於 2026-12-22 合成，使用者當日授權剩餘清單自動執行，內容於 2026-12-23 審訂確認。
- **可以補充**：平躺時看不到氣液面，胸水會變成一片灰（Clark's）。
- **符合**：第 07 章的心影放大。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。
