# 肩關節工作單

一個部位一份。每套課程各有一節，待審項目與驗收勾選直接改在該節。製作規則見[製作手冊](../../MANUAL.md)，整體進度見[製作進度](../progress.md)。

|課程|教材|配音稿|
|---|---|---|
|[shoulder_external](#shoulder_external)|[開啟](../../index.html#shoulder_external)|已合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json)|
|[shoulder_internal](#shoulder_internal)|[開啟](../../index.html#shoulder_internal)|已合成，全文在 [guided_scripts.json](../../tools/guided_scripts.json)|

## shoulder_external

**Shoulder AP external rotation · GPT／Codex 登記網頁與教學圖層主筆，待院內放射師審訂。**

[網站](../../index.html#shoulder_external) · [教材程式](../../exams/shoulder_rotation.js) · [圖源](https://pmc.ncbi.nlm.nih.gov/articles/PMC6251069/#F1) · [擺位](https://www.cleveland.edu/wp-content/uploads/2021/10/Imaging-of-the-Shoulder.pdf#page=4)

主圖取圖 1A，保留原方向。圖號不能代替側標。請放射師核對結節、上髁連線及安全口令。模型未配準，正式姿勢由 Claude 維護。網站不提供 PDF 講義。

Microsoft 曉臻旁白共 12 章、36 句。音檔存於 `site_guided/audio/shoulder_external/`，[離線播放紀錄](../../../output/playwright/site_guided/shoulder_external-playback.json)。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|大結節在外側露出，小結節疊在肱骨頭上|先看外側的大結節|兩個結節都疊在肱骨頭上|外旋不足，接近中立位|能轉動時再外旋|標準：教科書轉載、Dartmouth 35、Camosun 30（肱骨 AP）。偏差：教科書轉載（中立位）|標準一致。修正推得，使用者（放射師）2026-12-23 審訂確認|
|兩上髁連線和偵測板平行|現場摸手肘兩側|連線和板約成 45°|停在中立位|從手肘帶動整條手臂外旋|教科書轉載、Clark's|兩個以上來源一致|
|中心在喙突下約 2.5 cm|現場摸喙突|關節偏離中央|不適用|中心線移到喙突下方|教科書轉載|只有一個來源，使用者（放射師）2026-12-23 審訂確認。Camosun 32 的一般肩部 AP 用肩胛骨上段|
|鎖骨內端在脊椎外緣旁|看鎖骨內端，要有拍到才能看|鎖骨內端離脊椎較遠|軀幹轉向患側|往健側轉回|Camosun 32|只有一個來源，待確認|
|同上|同上|鎖骨內端疊到脊椎|軀幹轉離患側|往患側轉回|Camosun 32|只有一個來源，待確認|

教材對照：

- **更正**：原本寫來源 A 沒有肱骨旋轉的評估項目。其實在肱骨 AP 和側位，Camosun 第 30–31 頁。
- **已補（2026-12-22），使用者（放射師）2026-12-23 審訂確認**：第 03 章教外旋不足，有 3D，只有肱骨在轉。第 04 章寫中心點在喙突下約 2.5 cm。兩章旁白已重錄。
- **骨模核對**：上髁連線約 45° 時，兩個結節都疊在肱骨頭上，和來源的中立位一致。
- **沒有做**：軀幹旋轉。只有一個來源，原片也沒拍到鎖骨內端和脊椎。
- **限制**：中心點只有教科書轉載一個來源。
- **查不到**：外旋過度的影像表現。
- **符合**：上髁連線、結節位置，以及疑似骨折、脫臼不轉。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。

## shoulder_internal

**Shoulder AP internal rotation · GPT／Codex 登記網頁與教學圖層主筆，待院內放射師審訂。**

[網站](../../index.html#shoulder_internal) · [教材程式](../../exams/shoulder_rotation.js) · [圖源](https://pmc.ncbi.nlm.nih.gov/articles/PMC6251069/#F1) · [擺位](https://www.cleveland.edu/wp-content/uploads/2021/10/Imaging-of-the-Shoulder.pdf#page=4)

主圖取圖 1B，保留原方向。圖號不能代替側標。請放射師核對結節、上髁連線及安全口令。模型未配準，正式姿勢由 Claude 維護。網站不提供 PDF 講義。

Microsoft 曉臻旁白共 12 章、36 句。音檔存於 `site_guided/audio/shoulder_internal/`，[離線播放紀錄](../../../output/playwright/site_guided/shoulder_internal-playback.json)。

### Criteria 查核

|標準|怎麼看|偏差的樣子|代表往哪邊偏|怎麼修正|來源與頁碼|狀態|
|---|---|---|---|---|---|---|
|小結節在內側露出，大結節疊在肱骨頭上|先看內側的小結節|兩個結節都疊在肱骨頭上|內旋不足，接近中立位|能轉動時再內旋|標準：教科書轉載、Camosun 31（肱骨側位）。偏差：教科書轉載（中立位）|標準一致。修正推得，使用者（放射師）2026-12-23 審訂確認|
|兩上髁連線和偵測板垂直|現場摸手肘兩側|連線和板約成 45°|停在中立位|從手肘帶動整條手臂內旋|教科書轉載、Clark's|兩個以上來源一致|
|中心與軀幹旋轉同外旋課|同外旋課|同外旋課|同外旋課|同外旋課|教科書轉載、Camosun 32|同 [shoulder_external](#shoulder_external)|

教材對照：

- **已補（2026-12-22），使用者（放射師）2026-12-23 審訂確認**：第 03 章教內旋不足，有 3D。第 04 章寫中心點。骨模核對與限制同外旋課。
- **查不到**：內旋過度的影像表現。
- **符合**：上髁連線、結節位置，以及疑似骨折、脫臼不轉。

來源全名、網址與讀取方式見[製作進度](../progress.md#來源與查核限制)。頁碼為 PDF 頁碼。2026-12-22 查閱，重點改寫。只對照教材文字與旁白，沒有重新比對原片。
