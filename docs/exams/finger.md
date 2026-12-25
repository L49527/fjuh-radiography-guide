# 手指 Finger 與拇指 Thumb｜工作單

**狀態：已配音，教材內容待放射師審訂。** 六課的教材、引線與 3D 已完成並登錄。[配音稿](../../../archive/2026-12-24_unused/site_guided/docs/exams/finger_voice.md) 216 句使用者 2026-12-23 確認，同日合成。

負責人：Claude（網頁與教材）。版本 0.2，2026-12-23。規則見[製作手冊](../../MANUAL.md)第 4、7 節。

使用者指定：五根手指都要做，每根都要有正位、斜位、側位。

## 課程分法

做 6 課，每課 12 章。每根手指都有自己的章節，不拆成 15 課。原因：第 2–5 指的標準相同，拆開會重複。拇指的擺位不同，所以獨立成課。

|課程 id|投照|涵蓋手指|體位|未確認事項|
|---|---|---|---|---|
|`finger_pa`|PA|第 2–5 指|坐姿，掌面貼板|無|
|`finger_oblique`|PA Oblique，約 45°|第 2–5 指|坐姿，用斜墊|已確認|
|`finger_lateral`|Lateral|第 2–5 指|坐姿，其他手指彎起|已確認|
|`thumb_ap`|AP，做不到時改 PA|拇指|坐姿，拇指背面貼板|已確認|
|`thumb_oblique`|PA Oblique|拇指|坐姿，掌面貼板|旋轉判讀已確認，見[推得項目](#放射師確認的推得項目)|
|`thumb_lateral`|Lateral|拇指|坐姿，拇指外側貼板|旋轉判讀已確認，見[推得項目](#放射師確認的推得項目)|

## 候選原片

七組都已採用。C–G 已下載，D、F、G 已裁開，作者、授權與 SHA-256 見 [LICENSES](../../LICENSES.md)。

|代號|片子|作者與授權|尺寸|可以用在|限制|
|---|---|---|---|---|---|
|A|[左手 PA](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_hand_by_dorsoplantar_projection.jpg)（網站已有）|Mikael Häggström，CC0|1466 × 2082|第 2–5 指 PA。拇指在這張片上是斜的，可當拇指斜位|全手片，中心在手掌，不是單指片|
|B|[左手斜位](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_hand_by_oblique_projection.jpg)（網站已有）|Mikael Häggström，CC0|1003 × 2098|第 2–5 指斜位|同上。相鄰手指的軟組織有部分重疊|
|C|[食指側位，D2](https://commons.wikimedia.org/wiki/File:Ausriss_der_volaren_Platte_des_Mittelgliedes_D2_27M_-_CR_seitlich_-_001.jpg)|Hellerhoff，CC BY-SA 4.0|1209 × 1965|食指側位。旁邊那根手指的髁沒有重疊，可當旋轉不足的對照|中節指骨掌側板撕脫骨折。旁邊是哪一指沒有註明|
|D|[中指側位與正位，D3](https://commons.wikimedia.org/wiki/File:Finger_luxation_pre_and_post.png)|Hellerhoff，CC BY-SA 3.0|1062 × 1016，四格|右邊兩格是復位後，可用於中指側位和 PA|DIP 脫位病例。四格併成一張，要裁開才能用|
|E|[左手扇形側位](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_PTL06_nevit.jpg)|© Nevit Dilmen，CC BY-SA 3.0|1974 × 2486|無名指、小指側位|手指張開的全手側位，不是單指片。近節指骨基部有重疊。來源沒寫診斷|
|F|[小指正位與斜位，D5](https://commons.wikimedia.org/wiki/File:Nutritialkanal_Grundphalanx_D5_33M_-_CR_-_001.jpg)|Hellerhoff，CC BY-SA 4.0|1194 × 1419，兩格|小指 PA、斜位的單指範例|近節指骨有滋養血管溝，來源提醒不要誤認成骨折。要裁開|
|G|[拇指正位與側位](https://commons.wikimedia.org/wiki/File:Verletzung_Daumengrundglied_mit_Flex_57M_-_CR_-_001.jpg)|Hellerhoff，CC BY-SA 4.0|1111 × 1420，兩格|`thumb_ap`、`thumb_lateral` 主片|近節指骨外傷病例。第一腕掌關節靠近片緣，是否完整待核。要裁開|

- 沒有找到同一人、五指齊全的正常單指片。以上不能當成同一位病人對照。
- C、D、F、G 的片上看不到側標。左右不推定。
- D、F、G 只切格子，沒有改像素、方向與比例，並註明裁切、沿用同一授權。
- F 的滋養血管溝在片上無法確定位置，所以不標，只在說明提醒。
- G 兩張都看得到第一腕掌關節縫，但大多角骨被片緣切到。
- **不採用**：同系列[左手側位](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_hand_by_lateral_projection.jpg)（第 2–5 指全部重疊），[Skiers thumb](https://commons.wikimedia.org/wiki/File:Skiers_thumb.png) 和 [Game keepers](https://commons.wikimedia.org/wiki/File:Game_keepers.png)（圖上有箭頭），[Mallet Finger](https://commons.wikimedia.org/wiki/File:Mallet_Finger_with_fracture_fragment.jpg)（翻拍螢幕，手指編號寫法不清楚）。
- **沒看到內容**：Radiopaedia 拒絕自動讀取，沒有繞過。可能有正常單指片，要由使用者自己開：[手指系列 rID 37515](https://doi.org/10.53347/rID-37515)、[手指擺位與影像](https://radiopaedia.org/cases/finger-series-positioning-and-radiographs)、[40334](https://radiopaedia.org/cases/40334)（搜尋拇指時出現，內容未核）。

## Criteria 查核

來源短名見[文末](#來源)。狀態寫「推得」的，是由偏差反推修正方向，要使用者確認。

### 第 2–5 指共同項目

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|指尖到遠端掌骨入片|先看指尖，再看掌骨|切邊|不適用|放寬照野|Camosun 21–22 寫掌骨 1/2。Clark's、Dartmouth 13 寫遠端 1/3|採 1/3（使用者 2026-12-23）|
|中心在該指的 PIP|找近端指間關節|PIP 偏離中央|不適用|中心線移到 PIP|Camosun 21–22、Clark's、CE4RT、教科書轉載|來源一致|
|關節間隙打開，指骨不變形|逐節看間隙|間隙關閉|手指彎曲，或往板子下垂|伸直，長軸和板子平行|Camosun 21–22、Dartmouth 13|來源一致|
|相鄰手指不重疊|看軟組織邊緣|鄰指蓋住|手指沒分開|分開手指，側位時彎起其他手指|Dartmouth 13、Clark's|來源一致|
|清晰度|骨紋與皮質邊緣|邊緣模糊|手指移動|撐穩、固定|教科書轉載|只有一個來源|
|側標與指別|核對側標和醫囑|缺漏或不符|無法推定|查原始紀錄，不補標|院內需求|院規待補|
|呼吸|不適用||||||
|曝光|骨紋與軟組織都看得到|看不清|不能只看螢幕亮度|查曝光指標|院規|院規待補|

### finger_pa

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|指骨兩側凹度和軟組織相等|看指骨幹中段|拇指側凹度較大、軟組織較多|外旋，拇指側翹起|拇指側放低|標準：Camosun 21、教科書轉載。偏差：Camosun 21|偏差一個來源，修正推得|
|同上|同上|小指側凹度較大|內旋，小指側翹起|小指側放低|Camosun 沒寫。和 [hand_pa](wrist_hand.md#hand_pa) 已審訂的方向相同|推得|
|指甲在遠節指骨中央|看指甲輪廓|指甲偏一側|有旋轉|和凹度一起判斷|教科書轉載|只有一個來源|

Dartmouth 的手指常規是「全手 PA、患指斜位、患指側位」，不拍單指 PA。本課沒有寫進這一點。

### finger_oblique

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|約 45°。一側凹度較大，軟組織約為另一側兩倍|比較指骨兩側|兩側凹度、軟組織接近相等|轉太少|再轉一些|標準與偏差：Camosun 21。45°：CE4RT、教科書轉載|偏差一個來源，修正推得|
|同上|同上|背側緣幾乎變直，軟組織超過兩倍|轉太多|往 PA 退回|Camosun 21|偏差一個來源，修正推得|

食指的轉向：一般是外旋，拇指側朝上。教科書轉載另提食指可以改成內旋，拇指側朝下，讓食指更靠近板子。使用者決定教外旋，內旋列為替代。

### finger_lateral

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|背側緣直或略凸，掌側緣凹。掌側軟組織超過背側兩倍|比較背側與掌側|兩側都有凹度，掌側軟組織不到兩倍|轉得不夠側|繼續轉到正側位|Camosun 22|偏差一個來源，修正推得|
|指骨髁重疊|看 PIP 的兩個髁|出現兩個髁的輪廓|沒有轉到正側位|同上|Clark's|只有一個來源|
|手指和板子平行|看關節間隙|間隙關閉|手指往板子下垂|用墊子撐平|Camosun 22、Clark's|來源一致|

單看影像，不能判定是轉不夠還是轉過頭。要到現場看指甲朝哪邊，再決定往哪裡轉。

|手指|Clark's|教科書轉載|狀態|
|---|---|---|---|
|食指|拇指側朝下|可以時拇指側朝下|來源一致|
|中指|拇指側朝下，用墊子撐住|拇指側朝上|來源不一致，使用者已決定|
|無名指|小指側朝下，必要時加墊|拇指側朝上|來源一致|
|小指|小指側朝下|拇指側朝上|來源一致|

嚴重外傷、手指不能彎時，Clark's 的做法是先拍一張手指重疊的側位。教材會寫明不要硬扳。

## thumb_ap

### 拇指三課

- 另含 `thumb_oblique` 與 `thumb_lateral`：

## thumb_oblique

詳見下方「拇指三課」共同查核表與題目。

## thumb_lateral

詳見下方「拇指三課」共同查核表與題目。

|課程|標準|來源|狀態|
|---|---|---|---|
|全部|整個拇指與整根第一掌骨入片，關節間隙打開|Dartmouth 13、教科書轉載|來源一致|
|全部|疑似掌骨基部受傷時，要包含第一腕掌關節|Clark's（側位）|只有一個來源|
|`thumb_ap`|拇指背面貼板，手內旋|Clark's、CE4RT、教科書轉載|來源一致|
|`thumb_ap`|AP 做不到才改 PA。PA 時拇指離板較遠，影像較不清楚|Clark's、教科書轉載|來源一致|
|`thumb_ap`|中心點|Clark's：第一掌骨基部。教科書轉載：第一掌指關節|來源不一致，使用者已決定|
|`thumb_oblique`|掌面貼板，拇指略外展，自然約 45°|CE4RT、教科書轉載。Dartmouth 13 用全手 PA 當拇指斜位|來源一致|
|`thumb_lateral`|拇指外側貼板，中心在第一掌指關節|Clark's、教科書轉載|來源一致|
|`thumb_lateral`|種子骨互相重疊，代表正側位|Kennedy 2016，用於第一腕掌關節側位|只有一個來源|

拇指的**旋轉偏差方向沒有讀到任何來源**。Camosun 沒有拇指。使用者同意照下面的推論教，教材已註明：

|課程|偏差的樣子（推得）|怎麼修正（推得）|
|---|---|---|
|`thumb_ap`|指骨一側凹度較大|拇指背面整個貼平，直到兩側凹度相等|
|`thumb_oblique`|兩側凹度相等代表太像正位。掌側凹、背側直代表太像側位|往約 45° 調整|
|`thumb_lateral`|兩側都有凹度，或兩顆種子骨分開|手掌拱起，再轉到拇指外側貼板|

## 12 章題目

前三章是 Criteria，都有 3D 修正動態。

|章|`finger_pa`|`finger_oblique`|`finger_lateral`|
|---|---|---|---|
|01|拇指側翹起 → 放低|轉太少 → 再轉|轉不夠側 → 轉到正側位|
|02|小指側翹起 → 放低|轉太多 → 退回|髁分開 → 髁重疊|
|03|手指彎曲 → 伸直|手指下垂 → 斜墊撐平|手指下垂 → 墊子撐平|
|04|涵蓋範圍|涵蓋範圍|涵蓋範圍|
|05|PIP 中心|PIP 中心|PIP 中心|
|06|食指|食指與轉向|食指，哪一側朝下|
|07|中指|中指|中指，哪一側朝下|
|08|無名指|無名指|無名指，哪一側朝下|
|09|小指|小指|小指，哪一側朝下|
|10|指甲與軟組織|鄰指重疊|其他手指怎麼收|
|11|移動與骨紋|移動與骨紋|移動與骨紋|
|12|側標與指別|側標，和 PA 對照|側標，外傷時的做法|

|章|`thumb_ap`|`thumb_oblique`|`thumb_lateral`|
|---|---|---|---|
|01|外側凹度大 → 放低內側|太像正位 → 再轉|太像斜位 → 轉到側位|
|02|內側凹度大 → 放低外側|太像側位 → 退回|轉過頭 → 退回|
|03|拇指翹起 → 貼平|拇指下垂 → 撐平|拇指彎曲 → 伸直|
|04|涵蓋整根第一掌骨|涵蓋整根第一掌骨|涵蓋整根第一掌骨|
|05|中心點|中心點|第一掌指關節中心|
|06|指間關節|指間關節|指間關節|
|07|第一掌指關節|第一掌指關節|第一掌指關節與種子骨|
|08|第一腕掌關節|第一腕掌關節|第一腕掌關節|
|09|其他手指與手掌不重疊|拇指外展|手掌拱起|
|10|AP 與 PA 的差別|和全手 PA 的關係|外傷時不要硬扳|
|11|移動與骨紋|移動與骨紋|移動與骨紋|
|12|側標，和側位對照|側標，和正位對照|側標，和正位對照|

## 3D 做法

- [finger-model.js](../../finger-model.js) 用現有的左手 27 骨，和原片不配準。沒有改 `arm-moves.js` 與 `knee-model.js`。
- 每節指骨的長軸與寬面由骨模量出。受檢手指固定朝上，整隻手繞著它轉，和實際擺位一樣。
- 手掌保留自然的掌弓，腕部比掌指關節高，手指才貼得到偵測板。
- 骨模沒有種子骨、指甲與軟組織，這三項看原片。
- 測試在 [check_finger.cjs](../../tools/check_finger.cjs)，會核對每個動作的方向、貼板距離與換片。

## 使用者的決定（2026-12-23）

使用者回覆「都照建議做」，以下全部採用。

1. 六課，每根手指有自己的章節。
2. 候選片 A–G 都用。D、F、G 裁開。
3. 掌骨涵蓋遠端 1/3。拇指要包含整根第一掌骨。
4. 中指側位，拇指側朝下，依 Clark's。
5. 食指斜位教外旋，內旋列為替代做法。
6. 拇指 AP 中心在第一掌指關節，第一腕掌關節也要入片。
7. 拇指三課的旋轉判讀可以教，教材註明是推得的。

## 製作時改的地方

- `thumb_ap` 第 01、02 章原本寫「往掌側偏、往背側偏」。拇指貼板時這兩個詞分不出是哪一邊翹起，改成「外側凹度大、內側凹度大」。內側就是靠食指那側。
- `finger_lateral` 第 02 章：片上兩個髁分開，分不出轉太少或轉過頭。3D 示範轉過頭，第 01 章示範轉太少。

## 放射師確認的推得項目

這 8 項原本是推得，或只有一個來源。使用者（放射師）2026-12-24 確認都正確：

1. 手指 PA 小指側翹起、手指斜位與側位的修正方向，由偏差反推。
2. 拇指 AP：外側較凹代表靠食指那側翹起，內側較凹代表外側翹起。
3. 拇指斜位：太像正位多半是拇指側翹起，太像側位多半是手掌拱起。
4. 拇指側位：指甲朝下就是轉過頭。
5. 無名指側位請另一手扶住其他手指。拇指受傷不能轉時，改變射束或整隻手的位置。
6. 拇指斜位的 IP 間隙比正位窄，是看本片得到的，沒有來源。
7. 手指 PA 第 01 章：拇指側凹度較大是拇指側翹起，把拇指側放低。
8. 拇指側位第 01 章：兩側都凹就是還太斜，把手掌拱起。

## 待放射師審訂

其餘章節的教材內容還沒審。

3D 的角度都是示意：正位歪 20°、斜位太少 18° 與太多 74°、側位 58° 與 120°、拇指 AP 歪 22°。斜位標準 45° 有來源，拇指外展角度沒有。

## 來源

2026-12-23 查閱，重點改寫。頁碼為 PDF 頁碼。

|短名|來源|讀取方式|
|---|---|---|
|Camosun|[Guide to Image Analysis v5](https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf)，第 21–22 頁|全文取字後閱讀，沒有看原頁的圖|
|Dartmouth|[Dartmouth Health 2025](https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf)，第 13 頁|全文取字後閱讀，沒有看原頁的圖|
|Clark's|[上肢](https://doctorlib.org/medical/clarks-positioning/2.html)|子代理開頁讀取。網路版沒有頁碼，沒有手指斜位和拇指斜位|
|CE4RT|[手與手指](https://ce4rt.com/rad-tech-talk/resources/radiographic-positioning-of-the-hand-fingers/)|子代理開頁讀取。只有擺位，沒有評估標準。拇指的中心點疑似誤植，沒有採用|
|教科書轉載|手指 [PA](https://www.radtechonduty.com/2011/12/pa-projection-fingers.html) · [斜位](https://www.radtechonduty.com/2011/12/pa-oblique-projection-medial-or-lateral.html) · [側位](https://www.radtechonduty.com/2011/12/lateral-lateromedial-or-mediolateral.html)，拇指 [AP](https://www.radtechonduty.com/2015/03/thumb-ap-projection.html) · [斜位](https://www.radtechonduty.com/2015/03/thumb-radiography-pa-oblique.html) · [側位](https://www.radtechonduty.com/2014/03/thumb-lateral-projection.html)|子代理開頁讀取。沒註明書名與版次，不能算原書|
|Kennedy 2016|[PMC5085928](https://pmc.ncbi.nlm.nih.gov/articles/PMC5085928/)|子代理開頁讀取|

打不開：University of Missouri（403）、Radiopaedia（402）。沒有繞過。
