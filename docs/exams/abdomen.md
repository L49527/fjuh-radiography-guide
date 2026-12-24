# 腹部工作單

一個部位一份。每套課程各有一節，待審項目與驗收勾選直接改在該節。製作規則見[製作手冊](../../MANUAL.md)，整體進度見[製作進度](../progress.md)。

|課程|教材|配音稿|
|---|---|---|
|[kub](#kub)|[開啟](../../index.html#kub)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json) · [含重音停頓的原稿](../../../archive/2026-12-22_docs/docs/exams/kub_voice.md)|
|[abdomen_pa_erect](#abdomen_pa_erect)|[開啟](../../index.html#abdomen_pa_erect)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json) · [含重音停頓的原稿](../../../archive/2026-12-22_docs/docs/exams/abdomen_pa_erect_voice.md)|
|[abdomen_lld](#abdomen_lld)|[開啟](../../index.html#abdomen_lld)|[已合成](../../../archive/2026-12-24_unused/site_guided/docs/exams/abdomen_lld_voice.md)|

## 共同事項

以下各點適用本頁每一套課程。勾選項目未勾，表示每一課都還沒完成。

- GPT／Codex 登記為本批網頁及教學示意圖層主筆，負責獨立資料、取材紀錄、互動觀察與驗收。Antigravity 無須重製。保留舊版模型與 Blender 姿勢，正式擺位鏡頭及放射師接觸由 Claude 維護。
- 本批為影像評估與觀察教材，標示示意未校正。院內使用條件、技術細節和解剖對位由使用者／放射師審訂。

### 交付與審閱

本版共 12 項，前 8 項為 3D 空間觀察，後 4 項為局部放大。模型與底片未配準。病例及衍生圖見[署名與使用範圍](../../LICENSES.md)，[驗收紀錄](../../../archive/2026-12-22_site/tools/SITE_REPORT.md)列出執行方式及限制。

### 驗收

- [x] 驗證來源、方向與影像對應，回測 PA 及左側位。
- [x] 離線、搜尋、切換、連播、列印與 14 種模擬視窗檢查。
- [ ] 放射師審訂及院內設備實測。

## kub

**腹部 KUB｜仰臥 AP**

- `kub` · v1 · 2026-12-20 開單。[使用者指定的 Radiopaedia 文章](https://radiopaedia.org/articles/abdomen-kub-view?lang=us)，整合至 [site 工作台](../../../archive/2026-12-22_site/site/index.html#kub)。

### 呼吸時機

2026-12-20 依使用者本輪更正，KUB 仰臥 AP 的教科書標準採 **呼氣末閉氣（end expiration）**。可配合者吐氣完屏息曝光，結束提醒恢復呼吸。已核對 [ACR–SAR–SPR 腹部攝影指引，Examination Technique](https://gravitas.acr.org/PPTS/DownloadPreviewDocument?DocId=163&ReleaseId=2#page=3)。第 1、11 項、總覽、列印與搜尋保留同一說法。

Radiopaedia 的呼吸指示與本教材選用的標準不同。封存筆記保留作歷史紀錄，不當作現行院內規範。此處區分通用教材與院內實務，院內口令仍由放射師確認。

### 交付與審閱

- [教材與疊圖](../../../archive/2026-12-22_site/site/exams/kub.js)使用 Jeremy Jones, Radiopaedia.org [rID 34067](https://radiopaedia.org/cases/34067) 的 10859211。L 在畫面右下，教學版全幅 1009 × 1200。來源下緣缺少完整恥骨聯合及下支，第 06 題明示缺口，不補畫。
- 01–04 核對 AP、正中面、髂翼對稱與髂嵴中心。05–08 查看雙腎上極、下腹、腹壁及泌尿道搜尋順序。原片搜尋區域沒有描繪輸尿管輪廓。
- 09–12 逐區比較腎影、腰大肌、骨盆手術夾、呼吸移動及灰階細節。[呼氣末示範](../../../archive/2026-12-22_output/playwright/site/kub-expiration.png)與[單頁總覽](../../../archive/2026-12-22_output/playwright/site/kub-overview.pdf)均含更正版口令。

### 2026-12-21 新版離線導讀

GPT／Codex 已在[新版教材](../../index.html#kub)補齊 12 段曉臻旁白和 36 句字幕，沿用本工作單的原片、出處與審訂範圍。第 11 章沿用原工作單的呼氣末閉氣與恢復呼吸口令。[正常速度離線播放紀錄](../../../output/playwright/site_guided/kub-playback.json) · [A4 總覽](../../../output/playwright/site_guided/kub-overview.pdf) · [全站技術驗收](../../tools/GUIDED_REPORT.md)。原版工作台保留。臨床審訂與院內實機測試待完成。

### 2026-12-22 旁白重錄

使用者於 2026-12-22 確認定稿。依[配音稿](../../../archive/2026-12-22_docs/docs/exams/kub_voice.md)重錄 12 章，共 59 句、163.227 秒，取代 12 月 21 日的 36 句。第 6 章的標籤移離圈示，第 8 章的圈示改為跟著旁白切換。臨床審訂仍待完成。

### Criteria 查核

|評估標準|對應章節|
|---|---|
|上緣含雙腎上極，橫膈可不入片|05|
|下緣含恥骨聯合|06，本片未拍完整，稿中已說明|
|兩側腹壁入片|02、07|
|中心在髂嵴高度的身體中線|02、04|
|肋骨、髂翼、閉孔對稱，棘突居中|03，本片看不到閉孔|
|吐氣末閉氣，邊緣無拖影|11|
|腎影、腰大肌、腰椎橫突看得到|09、12|
|肝臟下緣看得到|尚未講到|

呼吸時機：依教科書採呼氣末曝光。[Bontrager 手冊腹部章節](https://clinicalgate.com/2015/05/03/abdomen-and-common-contrast-media-procedures/)（2015 年網路版，已讀內文，重點改寫），University of Missouri 與 ACR 相同，Radiopaedia 寫吸氣，不採用。

來源（2026-12-22 查閱，重點改寫）：[University of Missouri 放射技術教材](https://umsystem.pressbooks.pub/proceduresrev/chapter/abdomen-series/) · [Radiopaedia KUB](https://radiopaedia.org/articles/abdomen-kub-view?lang=us) · [ACR–SAR–SPR 腹部攝影指引](https://gravitas.acr.org/PPTS/DownloadPreviewDocument?DocId=163&ReleaseId=2#page=3)（沿用工作單紀錄，本次未重開）

### Criteria 補查（其餘章節）

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|棘突在中線，髂翼、閉孔、坐骨棘對稱|先看棘突，再比髂翼|棘突偏病人左側，右髂翼較寬，右閉孔較窄|身體轉向右|右側墊高，兩側 ASIS 等高|標準：Camosun 61、Dartmouth 2、Bontrager。偏差：Camosun 61|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|同上|同上|棘突偏病人右側，左髂翼較寬，左閉孔較窄|身體轉向左|左側墊高，兩側 ASIS 等高|同上|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|中心在髂嵴高度|現場摸髂嵴|上緣或下緣切邊|中心太高或太低|中心線移回髂嵴|Camosun 61、Bontrager|兩個以上來源一致|
|腰大肌、腎臟、腰椎橫突看得到|看腰椎兩旁|邊緣分不出來|曝光或顯示不合適|先調顯示，再查曝光|Camosun 61、Bontrager|兩個以上來源一致|
|肝臟下緣看得到|看右上腹|邊緣分不出來|曝光或顯示不合適|同上|Bontrager|只有一個來源，先不補進教材，使用者（放射師）2026-12-23 決定|

教材對照：

- **已補，使用者（放射師）2026-12-23 審訂確認**：第 03 章寫明轉向哪一邊，3D 示範兩個方向。6 句於 2026-12-22 重錄，使用者當日授權剩餘清單自動執行。
- 本片拍不到閉孔，教學時用棘突和髂翼判斷。
- **缺少**：肝臟下緣。先不補進教材，使用者（放射師）2026-12-23 決定。
- **來源不一致**：Dartmouth 要求仰臥片也看得到兩側橫膈，必要時加拍一張。Camosun 和 Bontrager 沒有這項要求。教材維持橫膈可不入片，使用者（放射師）2026-12-23 決定。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

## abdomen_pa_erect

**腹部站立後前位｜PA**

- `abdomen_pa_erect` · v1 · 2026-12-20 開單。[使用者指定的 Radiopaedia 文章](https://radiopaedia.org/articles/abdomen-pa-erect-view-1?lang=us)，整合至 [site 工作台](../../../archive/2026-12-22_site/site/index.html#abdomen_pa_erect)。

### 交付與審閱

- [教材與疊圖](../../../archive/2026-12-22_site/site/exams/abdomen_pa_erect.js)使用 Craig Hacking, Radiopaedia.org [rID 40900](https://radiopaedia.org/cases/40900)。第三張 Erect 17225056 為主片，1200 × 1144。第二張 Supine 17225058 為同例對照，1200 × 1200。PA 依據指定文章，原片標示 R、ERECT，單憑字樣無法確認射束方向。
- 01–04 核對站立 PA、水平射束、旋轉與髂嵴上方約 5 cm。05–08 查看雙膈、雙側腹壁、下腹及呼吸。09–12 放大膈下、胃泡液面、移動與腸氣。主片只到骨盆上部，使用[同例仰臥](../../../archive/2026-12-22_output/playwright/site/erect-comparison.png)檢查恥骨聯合。另見[單頁總覽](../../../archive/2026-12-22_output/playwright/site/erect-overview.pdf)。
- [ACR–SAR–SPR 腹部攝影指引](https://gravitas.acr.org/PPTS/DownloadPreviewDocument?DocId=163&ReleaseId=2#page=3)以能配合時呼氣末閉氣為準。指定站立 PA 文章另提吸氣後屏息且依科別而異，2026-12-22 使用者指定依教科書，第 08 題改採呼氣末曝光。教材不替臨床指定站立時間或曝光條件。

### 2026-12-21 新版離線導讀

GPT／Codex 已在[新版教材](../../index.html#abdomen_pa_erect)補齊 12 段曉臻旁白和 36 句字幕，沿用本工作單的原片、出處與審訂範圍。[正常速度離線播放紀錄](../../../output/playwright/site_guided/abdomen_pa_erect-playback.json) · [A4 總覽](../../../output/playwright/site_guided/abdomen_pa_erect-overview.pdf) · [全站技術驗收](../../tools/GUIDED_REPORT.md)。原版工作台保留。臨床審訂與院內實機測試待完成。

### 2026-12-22 旁白重錄

使用者於 2026-12-22 確認定稿。依[配音稿](../../../archive/2026-12-22_docs/docs/exams/abdomen_pa_erect_voice.md)重錄 12 章，共 62 句、167.797 秒，取代 12 月 21 日的 36 句。呼吸改為呼氣末曝光，第 7 章的標籤移離圈示。臨床審訂仍待完成。

### Criteria 查核

|評估標準|對應章節|
|---|---|
|兩側橫膈都入片|04、05|
|中心在髂嵴上方約 5 公分|04|
|水平射束，能看氣液面|02、10|
|兩側腹壁入片|06|
|下腹盡量入片，不足由仰臥片補|07|
|肋骨、髂翼、閉孔對稱，棘突居中|03，本片看不到閉孔|
|橫膈與腸氣邊緣無拖影|08、11|

- 呼吸時機：使用者指定依教科書，採呼氣末曝光。[Bontrager 手冊腹部章節](https://clinicalgate.com/2015/05/03/abdomen-and-common-contrast-media-procedures/)（2015 年網路版，已讀內文，重點改寫），University of Missouri 與 ACR 相同，Radiopaedia 寫吸氣，不採用。
- 站立時間：該教科書只在側臥片寫明等候時間，站立片沒有寫，因此旁白不提。
- 體位差異：該教科書的站立片為 AP，本課為 PA。中心與範圍的要求相同，院內做法待放射師審訂。

來源（2026-12-22 查閱，重點改寫）：[University of Missouri 放射技術教材](https://umsystem.pressbooks.pub/proceduresrev/chapter/abdomen-series/) · [Radiopaedia 站立 PA](https://radiopaedia.org/articles/abdomen-pa-erect-view-1?lang=us) · [ACR–SAR–SPR 腹部攝影指引](https://gravitas.acr.org/PPTS/DownloadPreviewDocument?DocId=163&ReleaseId=2#page=3)（沿用工作單紀錄，本次未重開）

### Criteria 補查（其餘章節）

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|棘突在中線，髂翼對稱|先看棘突，再比髂翼|棘突偏病人左側，右髂翼較寬|身體轉向右|往左轉回|標準：Camosun 61、Dartmouth 2。偏差：Camosun 61|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|同上|同上|棘突偏病人右側，左髂翼較寬|身體轉向左|往右轉回|同上|標準一致。偏差只有一個來源，修正推得，使用者（放射師）2026-12-23 審訂確認|
|兩側橫膈入片|看上緣|橫膈切邊|中心太低|中心線往上移，約在髂嵴上方 5 cm|Dartmouth 2、Bontrager、教科書轉載、Camosun 61|兩個以上來源一致|
|射束水平|現場看管球角度|影像判準查不到|射束傾斜|管球調回水平|Bontrager、教科書轉載|標準一致，偏差待確認|

教材對照：

- **已改（2026-12-23）**：依使用者（放射師）指示，3D 改從 PA 方向（背面）看，因為病人面向接收器。左右和原片相反，畫面標出左側、右側。第 02 章仍從側面看射束。
- **已補，使用者（放射師）2026-12-23 審訂確認**：第 03 章寫明轉向哪一邊，3D 示範兩個方向。6 句於 2026-12-22 重錄，使用者當日授權剩餘清單自動執行。
- 本片拍不到閉孔，表中只列棘突和髂翼。
- **有新資料**：教科書轉載寫曝光前先站 5–20 分鐘，讓氣體上升。之前因為沒有依據，旁白沒有講。只有一個來源，先不補進教材，使用者（放射師）2026-12-23 決定。
- **符合**：其他章節。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

## abdomen_lld

**腹部左側臥位｜Left Lateral Decubitus，AP，水平射束**

|方向|體位|負責人|版本|狀態|
|---|---|---|---|---|
|AP，水平射束由腹側往背側|左側朝下側臥，右側在上|Claude|1.0|完成|

2026-12-23 開單。使用者同日完成第一次確認。配音稿也在同日確認並合成。三處沒把握的引線和主片方向，使用者 2026-12-24 確認不用改。教材內容同日確認。

### Criteria 查核

本課的「上側」是病人右側，「下側」是病人左側。偵測板直立在病人背後。

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|左側朝下|核對側標與體位紀錄，再看肝臟是否在上側|肝臟在下側|躺成右側朝下|病情允許時改左側朝下|Clark's 11、Radiography101、Dartmouth 2、Camosun 62|標準一致。CE4RT 寫左右都照|
|射束水平|現場看管球角度|影像判準查不到|射束傾斜|管球調回水平|Bontrager、Clark's 11、Radiography101|標準一致。影像看不出偏差，教材已註明|
|曝光前先側躺等候|查現場紀錄|少量氣體可能還沒升到上側|等候不足，無法只從影像推定|側躺滿時間再曝光，急症依現場判斷|Bontrager：至少 5 分鐘，10–20 分鐘較好。Clark's 11：20 分鐘|要等候一致，時間不一致|
|中心在髂嵴上方約 5 cm|現場摸髂嵴|右橫膈切邊|中心太靠近腳|中心往頭側移|Bontrager、Radiography101。Camosun 62 寫肋骨下緣，要含橫膈|兩個以上來源一致。偏差與修正為推得，使用者（放射師）2026-12-23 隨配音稿確認|
|上側腹壁與皮膚邊緣入片|看畫面最上緣|上側皮膚邊緣切掉|偵測板或中心太低|偵測板與中心一起升高|Dartmouth 2、Bontrager、Clark's 11|標準一致。修正為推得，使用者（放射師）2026-12-24 確認|
|右橫膈與右肋膈角入片|看上側靠頭端|肋膈角切掉|照野太靠近腳|往頭側移|Dartmouth 2、Radiography101、Clark's 11（橫膈上方要有一小段肺）|兩個以上來源一致|
|骨盆上半部入片|看靠腳端的髂骨|看不到髂翼|照野太靠近頭|先保住上側與橫膈，再調整|Dartmouth 2|只有一個來源，使用者（放射師）2026-12-24 確認保留|
|沒有旋轉|先看棘突，再比髂翼|棘突偏下側（病人左側），上側髂翼較寬|身體轉向右，上側往後倒向偵測板|上側肩膀與髖部一起往前帶，回到垂直|標準：Dartmouth 2、Bontrager。偏差：Camosun 61，第 62 頁寫側臥同仰臥|標準一致。偏差只有一個來源，修正為推得，使用者（放射師）2026-12-24 確認|
|同上|同上|棘突偏上側（病人右側），下側髂翼較寬|身體轉向左，上側往前倒，離開偵測板|上側肩膀與髖部一起往後帶，回到垂直|同上|同上|
|脊椎打直|沿椎體看是否成一直線|腰椎往下側彎|身體陷進床墊|下側墊硬板或支撐墊|Bontrager|只有一個來源。偏差的樣子為推得，使用者（放射師）2026-12-23 隨配音稿確認|
|吐氣末閉氣|看橫膈與腸氣邊緣|雙影或模糊|呼吸或身體移動|先穩住身體，再重講口令|Bontrager、Radiography101、CE4RT|呼吸三個來源一致|
|曝光看得到軟組織、腰椎與游離氣體|先看上側腹壁內緣，再看腰椎|上側太黑，看不到氣體邊緣|不能只看螢幕亮度|先調顯示，再查曝光指標|Bontrager|只有一個來源，使用者（放射師）2026-12-23 定案照教|
|體位與側標|找 decubitus 標示與朝上箭頭|缺漏或矛盾|無法推定|查原始紀錄，不補標|Dartmouth 2（體位標示）、Bontrager（體位標示與朝上箭頭）|體位標示一致。箭頭只有 Bontrager|

數字為 PDF 頁碼，Clark's 11 是網路版章號。2026-12-23 查閱，重點改寫。

### 來源

- Camosun、Dartmouth、Bontrager（腹部）、Clark's 的說明見[來源與查核限制](../progress.md#來源與查核限制)。兩份 PDF 取字後閱讀，沒有看原頁的圖。
- [Clark's 第 11 章](https://doctorlib.org/medical/clarks-positioning/11.html)、[Radiography101 腹部](https://radiography101.org/articles/abdominal-xray-positioning)、[CE4RT 腹部](https://ce4rt.com/positioning/radiographic-positioning-of-the-abdomen/)、Bontrager 腹部：子代理開頁讀取。
- Chiu 等，2009，[DOI](https://doi.org/10.1016/j.ajem.2008.03.004)，經 PubMed 讀摘要，沒讀全文。250 例手術證實穿孔，回溯研究。看到游離氣體的比例：左側臥 98.0%，仰臥 KUB 80.4%，站立胸部 85.1%。
- Radiopaedia 拒絕自動讀取，沒有繞過。University of Missouri 與 AuntMinnie 只看到搜尋摘要，不算來源。

### 方向核對

用 BodyParts3D 的髖骨與第三腰椎做平行投影。只核對方向，不是臨床數值。

|身體轉向|棘突|右髂翼：左髂翼的寬度|
|---|---|---|
|右 15°|偏病人左側|132：85|
|0°|居中|110：111|
|左 15°|偏病人右側|85：132|

### 候選原片

都在 Wikimedia Commons，作者 Hellerhoff。2026-12-23 開頁看過圖與授權。

|用途|檔案|尺寸|授權|看得到什麼|
|---|---|---|---|---|
|**主片（建議）**|[Perforation bei Coloskopie LSL.png](https://commons.wikimedia.org/wiki/File:Perforation_bei_Coloskopie_LSL.png)|1198 × 984|CC BY-SA 3.0|片上有「Linksseitenlage」（左側臥）。頭端在畫面右側，右側在上。看得到右髂骨、肝臟、大量游離氣體與液面|
|**同例對照（建議）**|[Perforation bei Coloskopie.png](https://commons.wikimedia.org/wiki/File:Perforation_bei_Coloskopie.png)|1186 × 1274|CC BY-SA 3.0|片上有「liegend」（躺著）與 L。兩個檔案頁互列為同一病例|
|備用|[PEG-Anlage 65W, Linksseitenlage](https://commons.wikimedia.org/wiki/File:Freie_Luft_im_Abdomen_nach_PEG-Anlage_65W_-_CR_Linksseitenlage_-_001.jpg)|1482 × 1123|CC BY-SA 4.0|肝臟外側的游離氣體很清楚，骨盆幾乎沒入片|
|不採用|[Sigmaperforation 76M, LSL](https://commons.wikimedia.org/wiki/File:Pneumoperitoneum_bei_Sigmaperforation_76M_-_CR_LSL_-_001.jpg)|1262 × 1094|CC BY-SA 4.0|游離氣體明顯，但骨性地標不清楚|
|不採用|[Pneumoperitoneum lateral decubitus.jpg](https://commons.wikimedia.org/wiki/File:Pneumoperitoneum_lateral_decubitus.jpg)|2520 × 2072|CC BY 2.0|作者 Bill Rhodes。下半部過白，看不到脊椎|

- 主片是異常片，有腸穿孔，腹壁也有氣體。沒有找到授權合格的正常片。
- 主片沒寫 AP 或 PA，也沒有朝上箭頭。下側皮膚邊緣和右肋膈角是否完整，由放射師判斷。

### 12 章題目

- 擺位與射束：01 為什麼左側朝下、02 水平射束與體位標示、03 側躺等氣體上升、04 髂嵴上方 5 cm
- 涵蓋與對位：05 上側腹壁入片、06 右橫膈與右肋膈角、07 身體旋轉、08 脊椎打直
- 細節與對照：09 肝臟外側的游離氣體、10 氣液面、11 呼吸與移動、12 同例仰臥對照

### 3D 計畫

- 沿用腹部骨模，整組轉成左側朝下，偵測板直立在背後。
- 02 章只動射束：傾斜 → 水平。
- 07 章兩個方向都做：上側往後倒 → 垂直、上側往前倒 → 垂直。
- 08 章：腰椎下彎 → 打直。
- 現有腹部模型沒有肝臟。封存的 BodyParts3D 有，但分成多個網格，打包工具要先支援合併。
- 游離氣體用示意圖層，標「示意，未校正」。

### 使用者確認（2026-12-23）

使用者定案，並同意下載兩張原片：

- 只做左側朝下，方向用 AP。
- 等候時間寫「至少 5 分鐘，10–20 分鐘較好」。
- 旋轉兩個方向的偏差與修正照查核表。
- 骨盆上半部、脊椎打直、曝光照教，頁面註明是單一來源。
- 12 章題目照上列。

### 製作紀錄（2026-12-23）

- 教材 [abdomen_lld.js](../../exams/abdomen_lld.js)，模型 [decubitus-model.js](../../decubitus-model.js)。第 12 章的右窗換成仰臥片。
- 3D 修正：02 射束、03 等氣體、04 中心、05 上側、06 頭端、07 旋轉兩個方向、08 腰部下陷、11 呼吸、12 仰臥轉側臥。
- 07 章骨模實測：往後倒 22° 時棘突偏下側，上下髂翼寬度 140：72 mm。往前倒 22° 時相反，75：140 mm。回正後 110：111 mm。角度放大示意。
- [配音稿](../../../archive/2026-12-24_unused/site_guided/docs/exams/abdomen_lld_voice.md) 38 句，使用者 2026-12-23 確認，同日合成。
- 檢查：`node tools/check_decubitus.cjs` 通過，含 KUB、站立 PA、胸部 PA 與左側位的畫面回測。共用測試結果見[驗收紀錄](../../tools/GUIDED_REPORT.md)。

### 待放射師審訂

- [x] 三處引線位置正確：右肋膈角（第 06 章）、上側腹壁與皮膚邊緣（第 05 章）、右髂嵴（第 04、07 章）。使用者（放射師）2026-12-24 確認。
- [x] 主片可當 AP 示範。來源頁沒寫 AP 或 PA。使用者（放射師）2026-12-24 確認。
- [x] 12 章教材內容。使用者（放射師）2026-12-24 確認，下列 5 點推得或沒有來源的寫法都保留：
  - 第 01 章：膝蓋微彎，雙手抬到頭側。
  - 第 05 章：板子和中心一起升高。放不下時，先保住上側。
  - 第 06 章：兩端放不下時，先保住橫膈，骨盆上半部可以少一點。
  - 第 07 章：上側往後倒就往前帶，往前倒就往後帶。
  - 第 07 章：疼痛時改用靠墊支撐，不勉強。
