# 踝與足工作單

一個部位一份。每套課程各有一節，待審項目與驗收勾選直接改在該節。製作規則見[製作手冊](../../MANUAL.md)，整體進度見[製作進度](../progress.md)。

|課程|教材|配音稿|
|---|---|---|
|[ankle_ap](#ankle_ap)|[開啟](../../index.html#ankle_ap)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json)|
|[ankle_mortise](#ankle_mortise)|[開啟](../../index.html#ankle_mortise)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json)|
|[ankle_lateral](#ankle_lateral)|[開啟](../../index.html#ankle_lateral)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json)|
|[foot_ap](#foot_ap)|[開啟](../../index.html#foot_ap)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json)|
|[foot_oblique](#foot_oblique)|[開啟](../../index.html#foot_oblique)|已確認並合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json)|
|[flat_foot_lateral](#flat_foot_lateral)|[開啟](../../index.html#flat_foot_lateral)|已確認並合成，[配音稿](../../../archive/2026-12-24_unused/site_guided/docs/exams/flat_foot_lateral_voice.md)|

## ankle_ap

**踝關節前後位｜Ankle AP**

- `ankle_ap` · v1 · [開啟新版導讀](../../index.html#ankle_ap)。
- GPT／Codex 為網頁與教學圖層主筆，負責踝關節投照教材、標註、字幕及離線驗收。正式擺位及設備模型由 Claude 依後續工作單製作。
- 示意，未校正。待放射師審訂定位、照野、旋轉說明及標註。

### 課程與素材

- 01–04 核對投照方向、照野、兩踝中心區及旋轉。一般 AP 與 Mortise 各有對應的定位與評估。參考 [NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK565865/) 和 [Dartmouth Health](https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=4)。
- 05–08 觀察內外踝、遠端脛腓骨重疊、脛距關節及距骨穹隆。
- 09–12 練習局部骨緣、骨小樑與軟組織、移動示意及同例三方向對照。局部與側位比對，完整影像另包含 [Mortise](#ankle_mortise) 和[側位](#ankle_lateral)。
- [正面原片](../../assets/ankle_ap_film.jpg)為 Mikael Häggström 2017 年的 [Commons CC0 JPEG](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_ankle_-_frontal.jpg)，728 × 1631 px。來源未註明側別，原片未見側標。
- BodyParts3D 右脛骨、腓骨、距骨及跟骨使用原座標量化。模型與原片未配準。導讀提供 Microsoft 曉臻離線旁白與同步字幕。

- 原片的腓骨位於畫面右側。右踝骨模以對側觀察鏡位對照原片的左右排列；來源側別仍待確認。

### 2026-12-22 旁白重錄

使用者於 2026-12-22 確認定稿。依[配音稿](../../../archive/2026-12-22_docs/docs/exams/ankle_ap_voice.md)重錄 12 章，共 52 句、145.26 秒。第 4 章加入兩個方向的旋轉修正。第 04 章由使用者（放射師）2026-12-23 審訂確認，其他章待審訂。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|涵蓋脛腓骨遠端到距骨，含兩踝|先看上下緣，再看兩踝外的軟組織|上緣太短，或兩踝切邊|不適用|放寬照野|Camosun 寫遠端 1/4，Clark's 寫下 1/3|範圍待確認|
|中心在兩踝中間的踝關節|找內外踝連線的中點|關節偏離片子中央|不適用|中心線移到兩踝中間|Camosun、Clark's|兩個來源一致|
|腓骨遠端約 1/2 和脛骨重疊|先找腓骨遠端，再看脛骨外緣|重疊超過 1/2|整腿外旋|整腿內旋，轉到重疊約 1/2|Camosun。Orthobullets 寫外旋會增加距骨和腓骨的重疊|偏差兩個來源一致，修正由使用者（放射師）2026-12-23 審訂確認|
|同上|同上|重疊不到 1/2|整腿內旋|整腿外旋，轉到重疊約 1/2|Camosun。Orthobullets 寫內旋會減少距骨和腓骨的重疊|偏差兩個來源一致，修正由使用者（放射師）2026-12-23 審訂確認|

- 呼吸、膝部高低：不適用或未查到。清晰度、曝光、標記沿用現有章節，本次沒有重查。
- 原片的重疊邊界不夠清楚，教材不宣稱這張剛好是 1/2。

來源（2026-12-22 開頁讀過，重點改寫）：[Camosun v5](https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf) PDF 第 38–39 頁 · [Clark's 下肢章](https://doctorlib.org/medical/clarks-positioning/4.html) 的 Ankle joint 一節（網路版，未標版次和頁碼）· [Orthobullets 踝部 X 光](https://www.orthobullets.com/trauma/322133/adult-ankle-radiographs)

### Criteria 補查（其餘章節）

本次補查清晰度、曝光、標記。這三項沒有踝部專用的標準，三課共用下面的通則。

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|側標清楚，不擋到骨頭|看片子邊角|側標看不到或蓋到骨頭|不適用|重放側標。原片缺側標就註明，不猜左右|Camosun 5（只要求核對標記）|只有一個來源，待確認|
|看得清骨緣和軟組織，沒有明顯顆粒|看最厚的骨頭邊緣|顆粒粗，邊緣分不出來|曝光不足|邊緣分不出來先查 kV，分得出來先查 mAs|Camosun 6–7|只有一個來源，待確認|
|曝光指標在範圍內|看設備顯示的 EI|超出範圍|可能是中心或照野造成|先查擺位和照野，再改條件|Camosun 9–10|只有一個來源，待確認|

- **範圍**：Dartmouth 第 4 頁也寫遠端 1/4，和 Camosun 一致。
- 移動模糊沒有找到踝部的第二來源。JPEG 看不到 EI，不能用來判斷曝光。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

## ankle_mortise

**踝關節 Mortise｜Ankle Mortise**

- `ankle_mortise` · [新版導讀](../../index.html#ankle_mortise)。
- GPT／Codex 登記為網頁與教學圖層主筆，負責字幕、原片標註、三方向對照及離線驗收。
- 示意，未校正。放射師審訂待完成。

### 課程與素材

- 01–04 核對投照與側別、照野、兩踝定位及整腿內旋。一般定位以兩踝連線大致平行於接收器為目標，常見內旋約 15–20 度。參考 [NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK565865/)、[Radiopaedia 的 Mortise 投照說明](https://pacs.de/term/ankle-mortise-view)及 [Dartmouth Health](https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=4)。
- 05–08 辨認內側、上方與外側關節間隙，以及遠端脛腓骨的重疊。
- 09–12 觀察踝穴輪廓、骨小樑、軟組織及移動模糊。第 12 章可在局部視窗對照 AP，並從「同例三方向」開啟 AP、Mortise、側位完整原片。
- [Mortise 原片](../../assets/ankle_mortise_film.jpg)為 Mikael Häggström 2017 年公開的 [Commons CC0 JPEG](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_ankle_-_15_degrees_internal_rotation.jpg)，775 × 1515 px。作者標示內旋 15 度，同例另有 [AP](#ankle_ap) 及[側位](#ankle_lateral)。來源未註明側別。
- 沿用 BodyParts3D 右踝觀察模型。模型與底片未配準。導讀提供 Microsoft 曉臻離線旁白與同步字幕。

- 原片的腓骨位於畫面右側。右踝骨模以對側觀察鏡位對照原片的左右排列；來源側別仍待確認。

### 2026-12-22 旁白重錄

第 05 章頁面文字原本寫「內踝內側關節面」，方向錯誤，2026-12-23 改成「內踝靠距骨那一面」。旁白沒有這個錯誤。使用者（放射師）2026-12-23 審訂確認。

使用者於 2026-12-22 確認定稿。依[配音稿](../../../archive/2026-12-22_docs/docs/exams/ankle_mortise_voice.md)重錄 12 章，共 50 句、138.34 秒。第 4 章加入內旋不足與過度的修正，第 7 章新增背屈。第 04、07 章由使用者（放射師）2026-12-23 審訂確認，其他章待審訂。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|腓骨遠端約 1/4 和脛骨重疊，外側間隙打開|先看距骨和外踝之間，再看外踝上方的重疊|重疊超過 1/4，外側間隙被遮住|內旋不足|整腿再內旋，轉到兩踝和偵測板等距|Camosun、Clark's（內旋約 20 度）|兩個來源一致|
|同上|同上|重疊不到 1/4|內旋過度|整腿往外旋退回一些|Camosun|只有一個來源，修正由使用者（放射師）2026-12-23 審訂確認|
|外踝和跟骨分開|看外踝尖端下方|跟骨疊到外踝|背屈不足|足部背屈，用直角墊抵住足底|Camosun、Clark's|兩個來源一致|
|內側、上方、外側間隙都看得到|沿距骨三側看一圈|某一側間隙不清楚|先看重疊量，再判斷旋轉|依上面兩列|Camosun、Clark's、[Queen's University](https://elentra.healthsci.queensu.ca/assets/modules/ts-ankle-radiograph/ap_mortise_view.html)。Orthobullets 寫內側間隙是關閉的|來源矛盾，使用者決定教「三側都看得到」|
|內旋角度|現場看兩踝是否等距|不適用|不適用|以兩踝等距為準，角度只當參考|Orthobullets 15 度，Queen's 15–20 度，Clark's 約 20 度|寫 15–20 度|

- 腿轉不動時：腳不動，改轉射束，讓中心線垂直兩踝連線（Clark's，單一來源）。只動射束，骨頭不動。
- 涵蓋範圍和中心同 [ankle_ap](#ankle_ap)。呼吸不適用。清晰度、曝光、標記沿用現有章節，本次沒有重查。

來源（2026-12-22 開頁讀過，重點改寫）：[Camosun v5](https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf) PDF 第 38–39 頁 · [Clark's 下肢章](https://doctorlib.org/medical/clarks-positioning/4.html) 的 Ankle joint 一節（網路版，未標版次和頁碼）· [Orthobullets 踝部 X 光](https://www.orthobullets.com/trauma/322133/adult-ankle-radiographs)

### Criteria 補查（其餘章節）

- 清晰度、曝光、標記同 [ankle_ap](#ankle_ap)。
- **關節打開**：Dartmouth 第 4 頁寫整個踝關節都要打開，腓骨不疊到距骨。支持使用者決定的「三側都看得到」。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

## ankle_lateral

**踝關節側位｜Ankle Lateral**

- `ankle_lateral` · v1 · [開啟新版導讀](../../index.html#ankle_lateral)。
- GPT／Codex 為網頁與教學圖層主筆。示意，未校正。待放射師審訂側位品質、臨床適用情境及標註。

### 課程與素材

- 01–04 先從足跟確認前後，再查看照野、關節中心區與支撐。創傷及活動受限情境依院內流程。參考 [NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK565865/) 和 [Dartmouth Health](https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=4)。
- 05–08 比較脛腓骨遠端重疊、距骨穹隆、脛距關節及距下區。
- 09–12 觀察後足骨緣、骨小樑、跟部軟組織、移動示意及同例三方向對照。局部與 AP 比對，完整影像另包含 [AP](#ankle_ap) 和 [Mortise](#ankle_mortise)。
- [側位原片](../../assets/ankle_lateral_film.jpg)為 Mikael Häggström 2017 年的 [Commons CC0 JPEG](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_ankle_-_lateral.jpg)，932 × 1678 px。作者註明側位未完全投開踝關節間隙。原片未見側標，前方片幅未完整涵蓋第五蹠骨基底。
- 骨模、Microsoft 曉臻離線旁白與同步字幕同[前後位工作單](#ankle_ap)。各張原片各自選取放大區，不以像素量測尺寸。

- 第 01–08 章的骨模預設採與原片同向的側視角，前方朝畫面左側，足跟朝右。手動旋轉後可按「重設」回到該方向。

### 2026-12-22 旁白重錄

使用者於 2026-12-22 確認定稿。依[配音稿](../../../archive/2026-12-22_docs/docs/exams/ankle_lateral_voice.md)重錄 12 章，共 52 句、142.48 秒。第 4 章改教膝踝高低，第 6 章加入兩個方向的旋轉修正。第 04、06 章由使用者（放射師）2026-12-23 審訂確認，其他章待審訂。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|涵蓋脛腓骨遠端到跟骨|看上緣、足跟和前方切邊|足跟或前方切邊|不適用|放寬照野|Camosun。Clark's 要求含第五蹠骨基底|前方範圍待確認，本片沒拍完整|
|中心在內踝|找內踝和踝關節|關節偏離中央|不適用|中心線對準內踝，垂直脛骨長軸|Clark's、Orthobullets|兩個來源一致|
|距骨穹隆前後重疊，腓骨在脛骨後半部|先看穹隆有沒有前後兩條線，再看腓骨位置|兩條線前後分開，腓骨跑到脛骨後方|整腿外旋過多|整腿往內旋轉回|Camosun、Clark's。Orthobullets 寫外側穹隆會往後移|偏差兩個來源一致，修正由使用者（放射師）2026-12-23 審訂確認|
|同上|同上|兩條線前後分開，腓骨疊到脛骨前半部|整腿內旋過多|整腿往外旋轉回|Camosun、Orthobullets|偏差兩個來源一致，修正由使用者（放射師）2026-12-23 審訂確認|
|距骨穹隆上下重疊，外踝尖比脛骨遠端低約 1/4 吋|先排除旋轉，再看穹隆有沒有上下兩條線，最後看外踝尖|內側穹隆偏低，外踝尖的距離變短|膝部高於足部|降低膝部，或墊高踝部|Camosun、Orthobullets（穹隆）|偏差兩個來源一致，修正由使用者（放射師）2026-12-23 審訂確認|
|同上|同上|內側穹隆偏高，外踝尖的距離變長|膝部低於足部|墊高膝部，讓脛骨和偵測板平行|Camosun。Clark's 要求脛骨和偵測板平行|偏差只有一個來源，修正由使用者（放射師）2026-12-23 審訂確認|

- 只看穹隆分不出哪一條是內側。旋轉要靠腓骨位置判斷，高低要靠外踝尖判斷。
- 腓骨的理想位置，[Folkman 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11134472) 寫後 1/3，Camosun 和 Orthobullets 寫後半部。教材採後半部。
- 呼吸不適用。清晰度、曝光、標記沿用現有章節，本次沒有重查。

來源（2026-12-22 開頁讀過，重點改寫）：[Camosun v5](https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf) PDF 第 38–39 頁 · [Clark's 下肢章](https://doctorlib.org/medical/clarks-positioning/4.html) 的 Ankle joint 一節（網路版，未標版次和頁碼）· [Orthobullets 踝部 X 光](https://www.orthobullets.com/trauma/322133/adult-ankle-radiographs)

### 3D 修正計畫

使用者於 2026-12-22 確認九項修正方向和內側間隙的教法。全部由使用者（放射師）2026-12-23 審訂確認。

五章的 3D 已於 2026-12-22 做好，動作與旁白對齊，三課一倍速實播通過。

骨模實測：旋轉、膝部高低和背屈造成的位移，方向都和上面三張查核表一致。這是方向檢查，不是角度校正。

|章節|3D 動作|
|---|---|
|`ankle_ap_rotation`|外旋 → 內旋回來。內旋 → 外旋回來|
|`ankle_mortise_rotation`|內旋不足 → 再內旋。內旋過度 → 退回|
|`ankle_mortise_lateral`|足部下垂 → 背屈，只動距骨和跟骨。這項是新增內容|
|`ankle_lat_dome`|外旋過多 → 往內轉回。內旋過多 → 往外轉回|
|`ankle_lat_position`|膝部過高 → 降低。膝部過低 → 墊高|

- AP 和 Mortise 目前的「原片方向」是從骨模背面看，用來讓腓骨落在畫面右側。旋轉動作改從正面看，並標「右踝」，避免內旋看起來相反。
- 骨模沒有方骰骨和前足。側位不教方骰骨這項標準。

### Criteria 補查（其餘章節）

- 清晰度、曝光、標記同 [ankle_ap](#ankle_ap)。
- **前方範圍**：Dartmouth 第 4 頁要求含第五蹠骨近端一半，和 Clark's 一致。這項已有兩個來源。本片仍沒拍完整。
- **腓骨位置**：Dartmouth 第 4 頁也寫疊在脛骨後半部，支持教材的寫法。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

## foot_ap

**足部前後位（足背至足底）**

- GPT／Codex 登記為網頁與教學圖層主筆，負責課程、原片標註、同例對照及離線驗收。
- 示意，未校正，待院內放射師審訂。

- [開啟新版導讀](../../index.html#foot_ap)。AP 採足背至足底（dorsoplantar）命名。
- 01–04 核對投照方向、Dx 側標、照野、第三蹠骨基底定位及旋轉。05–08 觀察趾骨、蹠骨、內側跗蹠排列及中足骨群。09–12 局部追蹤蹠骨基底、灰階細節、移動示意與[同例斜位](#foot_oblique)。
- 原片為 Mikael Häggström 於 2017 年公開的 [CC0 右足 DP 原檔](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_right_foot_by_dorsoplantar_projection.jpg)，1061 × 2431 px，保留完整 JPEG 及 Dx。來源未註明負重，近端片幅限制後足評估。
- [BOFAS 投照參考](https://www.bofas.org.uk/hyperbook/radiology/1-radiographic-views)與[足部影像評估資料](https://emsj.ca/wp-content/uploads/2023/08/EMSJ-SBelraouet-An-Approach-to-Foot-Radiographs.pdf#page=1)。實際定位、角度與照野依院內流程及放射師審訂。
- BodyParts3D 右足 26 骨保留相對座標，供旋轉觀察，與兩張原片未配準。導讀提供 Microsoft 曉臻離線旁白與同步字幕。

- 網頁觀察鏡位已調整足部長軸，使趾端與後足方向更接近本片的顯示。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|趾骨、蹠骨到跗骨入片，含兩側軟組織|從趾尖往後看，再看兩側皮膚|趾尖、兩側或後緣切邊|不適用|放寬照野|教科書轉載、Camosun|一致。Camosun 另要求含跟骨遠端，原片的足跟後緣未完整|
|中心在第三蹠骨基底|沿第三趾往後找基底|照野中央偏離第三蹠骨基底|不適用|中心線移到第三蹠骨基底|教科書轉載、Camosun|一致。Clark's 改用骰骨與舟狀骨之間|
|射束往足跟傾斜 10–15°，跗蹠關節看得到|看跗蹠關節有沒有間隙|間隙看不清楚|射束沒有垂直蹠骨|足弓高約 15°，足弓低約 5°，一般 10°|教科書轉載、Camosun、Clark's（15°）|一致，度數範圍由使用者確認|
|第 2–5 蹠骨基底間距相近，第 1、2 楔骨中間有間隙|先看基底，再看楔骨|基底重疊較多，楔骨間隙關起來|足部外旋|拇趾側往下壓，足底放平|Camosun、教科書轉載|標準一致。偏差只有 Camosun。修正由使用者（放射師）2026-12-23 審訂確認|
|同上|同上|基底重疊較少，楔骨間隙關起來|足部內旋|小趾側往下壓，足底放平|Camosun|偏差只有一個來源。修正由使用者（放射師）2026-12-23 審訂確認|
|蹠趾關節大致打開，趾間關節可能較窄|從拇趾往外側看|不適用|不適用|不適用|教科書轉載|待第二來源|
|骨小樑與骨緣銳利，看得到第一蹠骨頭的種子骨|放大看蹠骨頭與蹠骨|多處骨緣有拖影|移動|撐穩足部，請病人別動|教科書轉載、Camosun（未列種子骨）|待第二來源|

- 呼吸：不適用。側標：原片有 Dx。
- **第二蹠骨與中間楔骨的內側緣對齊**：只在 [EMSJ 足部影像評估](https://emsj.ca/wp-content/uploads/2023/08/EMSJ-SBelraouet-An-Approach-to-Foot-Radiographs.pdf)查到，旁白先不教。

來源（2026-12-22 開頁讀過，重點改寫）：[Camosun v5](https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf) PDF 第 36 頁 · [教科書擺位內容轉載 · AP](http://www.radtechonduty.com/2012/07/ap-projection-foot_24.html)（網頁未註明書名與版次） · [Clark's 下肢章](https://doctorlib.org/medical/clarks-positioning/4.html)（網路版，未標版次） 的 Foot 一節

### 旁白與 3D 修正

使用者於 2026-12-22 確認定稿。重錄 12 章，共 58 句、167.02 秒，取代原有 36 句。第 04 章的 3D 從外旋和內旋兩個方向各轉回足底放平，並顯示基底重疊與腳底傾斜。骨模的偏差角度是教學示意，不代表原片的度數。第 04 章由使用者（放射師）2026-12-23 審訂確認，其他章待審訂。

### Criteria 補查（其餘章節）

- **蹠趾關節打開**：Dartmouth 第 15 頁也有這項，已有兩個來源。
- 骨緣銳利和種子骨，仍待第二來源。
- 清晰度、曝光、標記的通則同 [ankle_ap](#ankle_ap)。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

## foot_oblique

**足部斜位**

- GPT／Codex 登記為網頁與教學圖層主筆，負責課程、原片標註、同例對照及離線驗收。
- 示意，未校正，待院內放射師審訂。

- [開啟新版導讀](../../index.html#foot_oblique)。
- 01–04 核對 Dx、照野、中心區及旋轉。05–08 觀察第五蹠骨基底、骰骨、外側跗蹠及舟狀骨與楔骨。09–12 局部追蹤外側骨緣、骨紋及軟組織、移動示意與[同例 AP](#foot_ap)。
- 原片為 Mikael Häggström 於 2017 年公開的 [CC0 右足斜位原檔](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_right_foot_by_oblique_projection.jpg)，1077 × 2029 px，保留完整 JPEG 及 Dx。原片未註明精確旋轉角度及是否負重，近端截切限制跟骨評估。
- [BOFAS 投照參考](https://www.bofas.org.uk/hyperbook/radiology/1-radiographic-views)與[足部影像評估資料](https://emsj.ca/wp-content/uploads/2023/08/EMSJ-SBelraouet-An-Approach-to-Foot-Radiographs.pdf#page=1)。創傷及活動受限時依院內流程調整。
- 同例對照使用獨立的局部放大區。兩張完整原片固定按 AP、斜位排列，手機可逐張放大。骨模、Microsoft 曉臻離線旁白與同步字幕規格同 AP。

- 網頁觀察鏡位已調整足部長軸，使趾端與後足方向更接近本片的顯示。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|從趾尖到跟骨入片，含兩側軟組織|從趾尖往後看|趾尖、兩側或跟骨切邊|不適用|放寬照野|教科書轉載、Camosun|一致。原片的跟骨未完整|
|中心在第三蹠骨基底，射束垂直|沿第三趾往後找基底|照野中央偏離第三蹠骨基底|不適用|中心線移到第三蹠骨基底|教科書轉載、Camosun|一致。Clark's 改用骰骨與舟狀骨之間|
|足底往內轉 30–40°|現場看足底與偵測板的夾角|不適用|不適用|不適用|教科書轉載、Clark's（30–45°）|大致一致。教科書轉載另提足弓一般者可用 40–50°，教材採使用者確認的 30–40°|
|骰骨和周圍間隙露出，第 3–5 蹠骨分開|先看骰骨，再看蹠骨頭|骰骨被擋住，蹠骨頭重疊較多|往內轉太多|小趾側放低，退回一些|標準：教科書轉載、Camosun。偏差：Camosun|修正由使用者（放射師）2026-12-23 審訂確認|
|同上|同上|骰骨被擋住，蹠骨頭重疊較少|往內轉太少|小趾側墊高，再往內轉|同上|修正由使用者（放射師）2026-12-23 審訂確認|
|第五蹠骨粗隆在側邊露出|沿小趾往後找|粗隆被擋住|旋轉不合適|先看蹠骨頭，判斷轉太多或太少|教科書轉載、Camosun|一致|
|跗骨竇打開|看距骨和跟骨中間|不適用|不適用|不適用|教科書轉載、Camosun|標準一致。原片下緣切掉，旁白沒有講，待放射師確認|
|骨小樑與骨緣銳利|放大看蹠骨與粗隆|多處骨緣有拖影|移動|撐穩足部，請病人別動|教科書轉載|待第二來源|

- 呼吸：不適用。側標：原片有 Dx。原片沒寫旋轉度數，不從片子推算。

來源（2026-12-22 開頁讀過，重點改寫）：[Camosun v5](https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf) PDF 第 36 頁 · [教科書擺位內容轉載 · 斜位](http://www.radtechonduty.com/2012/09/ap-oblique-projection-medial-rotation.html)（網頁未註明書名與版次） · [Clark's 下肢章](https://doctorlib.org/medical/clarks-positioning/4.html)（網路版，未標版次） 的 Foot 一節

### 旁白與 3D 修正

使用者於 2026-12-22 確認定稿。重錄 12 章，共 49 句、143.48 秒，取代原有 36 句。第 04 章的 3D 從轉太多和轉太少兩個方向各轉回標準斜位，並顯示蹠骨頭重疊與腳底傾斜。「轉太少」時蹠骨頭重疊只少一點，差別比「轉太多」小。第 04 章由使用者（放射師）2026-12-23 審訂確認，其他章待審訂。

### Criteria 補查（其餘章節）

- **第五蹠骨粗隆露出、跟骰關節看得到**：Dartmouth 第 15 頁也有這兩項。
- 骨緣銳利仍待第二來源。
- 清晰度、曝光、標記的通則同 [ankle_ap](#ankle_ap)。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

## flat_foot_lateral

Codex v1，足部側位，站立負重為示範條件。使用者確認 12 章、中心依院規、先核對現場再調整。圖 5、6 各片負重及側別未明，僅教地標。配音稿已確認，待放射師審訂。
[圖 5](../assets/flat_foot/fig5.jpg) · [圖 6](../assets/flat_foot/fig6.jpg) · [Polichetti 等，圖 5–6](https://doi.org/10.3390/diagnostics13020225) CC BY 4.0。
A [BOFAS，Lateral view foot](https://www.bofas.org.uk/hyperbook/radiology/1-radiographic-views)，B [Guide，Standing lateral radiographs](https://doi.org/10.1007/s00256-026-05188-1)，皆網頁無固定頁碼。

|項目|標準與偏差|現場調整及複核（推得，待審）|
|---|---|---|
|負重與標記 B|雙側均衡，核對側別及負重|偏健側先扶穩，能耐受才回到兩側均衡|
|涵蓋|趾尖至足跟、足底及踝區|缺哪端就往該端調整接收範圍，再看另一端|
|中心 A/B|第五蹠骨基底與舟骨粗隆高度兩種描述|依院規對準，勿從 JPEG 回推|
|旋轉 B|距骨滑車雙緣重疊，蹠骨近重疊，第五基底例外|現場確認朝內或外，卸重後整腳反向重擺|
|傾斜、高低 B|足跟前掌自然支撐|排除墊物，不強壓自然足弓|
|射束 B|站立水平，避免斜射|向上則調低，向下則調高，複核中心|
|清晰、曝光|骨皮質與骨紋可辨|先排移動，查原始影像與曝光指標|
|屈伸、呼吸|不指定踝角及呼吸時相|不強扳|

### flat_foot_lateral 補查（2026-12-23）

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源|狀態|
|---|---|---|---|---|---|---|
|範圍|趾尖、足跟、小腿遠端約 1 吋|缺一端|照野偏向另一端|往缺的那端移|Camosun 第 37 頁|待審訂|
|中心|遠端跗骨|關節面歪斜|中心偏掉|依院規對準。三種寫法並列|Camosun 第 37 頁，另見上表 A、B|待審訂|
|旋轉：標準|腓骨遠端疊在脛骨後半部，滑車雙緣重疊|—|—|—|Camosun 第 37 頁|待審訂|
|旋轉：外旋|腓骨與脛骨|腓骨移到脛骨後方，滑車前後分開|整腿外旋|整腿往內轉|Camosun 第 37 頁|待審訂|
|旋轉：內旋|腓骨與脛骨|腓骨疊在脛骨前半部，滑車前後分開|整腿內旋|整腿往外轉|Camosun 第 37 頁|待審訂|
|滑車高低|滑車上下緣|上下錯開|膝部過高或過低，也可能是束角|先查射束與膝部高低，不先轉腳|Camosun 第 37 頁|待審訂|
|蹠骨重疊|蹠骨排列|重疊較多或較少|隨足弓高低改變，不等於旋轉|不單獨當證據|Dartmouth 第 15 頁|待審訂|
|負重與標記|STANDING 標記與紀錄|缺漏|無法推定|可耐受時負重拍攝並標記|Dartmouth 第 15 頁|待審訂|

來源全名與網址見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-23 查閱，重點改寫。

- 引線：「第五蹠骨基底」原本落在骰骨，已移到第五蹠骨基底。其他引線重新核對後不變。
- 補充說明寫在工作台。旁白沒有改。
- 圖 5b、6b 右緣被裁切的「sott…」字樣（可能是義大利文 sotto carico，負重），依使用者（放射師）2026-12-23 指示遮蔽。論文圖說沒寫負重，教材仍寫「未註明」。原檔保留在 [docs/assets/flat_foot/](../assets/flat_foot/)，遮蔽方法見 [mask_flat_foot_text.py](../../tools/mask_flat_foot_text.py)。
