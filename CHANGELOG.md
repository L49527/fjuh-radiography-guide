# 修改紀錄

每次改動只在這裡寫一兩行，新的放最上面。驗收結果寫在 [GUIDED_REPORT.md](tools/GUIDED_REPORT.md)。較早紀錄的路徑以當時為準。

## 專案

- **2026-12-25（全站稽核修正）**　依五組唯讀查核結果修正：調整 38 處 `motionSec`、將骨材 `roughness` 對齊 `0.72`、[LICENSES.md](LICENSES.md) 補齊缺漏尺寸與 SHA-256；配音破音字與邊界長句重錄 24 課 25 章 35 句（32 句「調 → 調整」、3 句邊界長句精簡；總時長 `10483.566 s`，句數維持 4038）；並將 [finger.md](docs/exams/finger.md) 的 `finger_pa`／`finger_oblique`／`finger_lateral` 升級為 `## <exam_id>`、修正 [MANUAL.md](MANUAL.md) 4 處連結顯示文字多餘 `../`、更新 [README.md](README.md) 跨層連結筆數（179 → 207）。
- **2026-12-25（膝 AP、膝側位、股骨 AP 拆句重錄）**　語音體檢發現 13 句的句中停頓超過 0.6 秒。相關 10 章拆句後重錄，共 47 句，文字沒有改。全站現為 990 章、4038 句。
- **2026-12-25（鼻骨側位：左側貼片）**　使用者 2026-12-25 回覆「左側貼片」，`nasal_lateral` 第 01 章與體位文字改成左側貼片。旁白、引線和 3D 沒有改。
- **2026-12-25（新課程：乳突 Schuller、頸部軟組織 AP 與側位，同日定稿）**　新增 `mastoid_schuller`、`neck_soft_ap`、`neck_soft_lateral` 各 12 章，補齊[頭部常規](docs/exams/head_routine.md)的缺課。教材在 [mastoid.js](exams/mastoid.js) 和 [neck.js](exams/neck.js)，10 章 3D 修正動態在 [skull-side.js](skull-side.js) 和 [skull-neck.js](skull-neck.js)。頸部另外打包 13 個網格，只有這兩課會載入。標準、題目與原片依使用者 2026-12-25 的確認製作。引線、3D 方向與配音稿共 149 句依使用者同日的確認製作。目錄現為 82 項，全站 990 章、4025 句。
- **2026-12-24（健檢建議整理：工作單標題與跨層連結說明）**　依健檢報告第 4 節，於 [sinus.md](docs/exams/sinus.md)、[finger.md](docs/exams/finger.md)、[tmj.md](docs/exams/tmj.md) 補上 `sinus_waters`／`caldwell`／`lateral`、`thumb_ap`／`oblique`／`lateral`、`tmj_closed`／`open` 獨立 `## <exam_id>` 標題；於 [README.md](README.md) 註明跨層連結僅供內部開發機追溯。並將孤兒檔、8 份已合成配音稿與重聽檢視頁整組封存至 `../archive/2026-12-24_cleanup/`，清除 `.DS_Store` 與 `tools/__pycache__/`，同步更新引用連結。其中 `assets/body_atlas.jpg` 與 `docs/assets/chest_pa_preview.png` 仍由外層 `index.html` 使用，commit 前已放回。
- **2026-12-24（健檢中度項目修補）**　依專案健檢報告修補：補齊 [progress.md](docs/progress.md) 漏列的 3 課旁白外送授權紀錄並統一待辦狀態詞；[mandible.md](docs/exams/mandible.md) 補註 PA 確認結果；[LICENSES.md](LICENSES.md) 標註封存參考片、補登介面素材待補項與 15 筆早期底片完整檔名；[bundle_site_films.cjs](tools/bundle_site_films.cjs) 補齊 12 筆 SHA-256、納入 9 筆漏列底片並支援雙引號（90/90 `--check` 通過）；縮修 `ankle_ap`、`cspine`、`mandible`、`tmj` 放大框越界；調降 `lspine`（6 課）與 `skull_pa_oml`、`skull_towne_oml`、`skull_smv_ioml`、`skull_stenvers_rotation`、`skull_stenvers_chin` 的 `motionSec`。
- **2026-12-24（新課程：鼻骨側位，同日定稿）**　新增 `nasal_lateral` 12 章，補[頭部常規](docs/exams/head_routine.md)的缺課。教材在 [nasal.js](exams/nasal.js)，4 章 3D 修正動態在 [skull-side.js](skull-side.js)。兩張原片來自 Wikimedia Commons。標準、引線與[配音稿](docs/exams/nasal.md#nasal_lateral_voice) 55 句依使用者 2026-12-24 的確認製作。目錄現為 79 項，全站 954 章、3876 句。
- **2026-12-24（新課程：頭顱 AP，同日定稿）**　新增 `skull_ap` 12 章，照院內常規教 AP 0°，`skull_pa` 沒有改。教材在 [skull_ap.js](exams/skull_ap.js)，6 章 3D 修正動態在 [skull-face.js](skull-face.js)。標準、引線、3D 方向與[配音稿](../archive/2026-12-24_cleanup/voice_md/skull_ap_voice.md) 59 句依使用者 2026-12-24 的確認製作。目錄現為 78 項，全站 942 章、3821 句。
- **2026-12-24（新課程：下顎骨 PA、TMJ 閉口與張口、顴弓 SMV，同日定稿）**　新增 `mandible_pa`、`tmj_closed`、`tmj_open`、`zygoma_smv` 各 12 章，3D 在 [skull-face.js](skull-face.js) 和 [skull-mandible.js](skull-mandible.js)。髁突會邊轉邊往前滑。標準、引線與 4 份配音稿共 237 句，依使用者 2026-12-24 的確認製作。實播測試加上頭骨模型的動作時間核對。目錄現為 77 項，全站 930 章、3762 句。
- **2026-12-24（新課程：下顎骨斜側位，同日定稿）**　新增 `mandible_oblique` 12 章，含公開原片引線與 5 章 3D 修正動態。教材在 [mandible.js](exams/mandible.js)，3D 在 [skull-mandible.js](skull-mandible.js)，其他頭骨調成半透明。標準、引線與[配音稿](../archive/2026-12-24_cleanup/voice_md/mandible_oblique_voice.md) 59 句依使用者 2026-12-24 的確認製作。這課沒有對照片。目錄現為 73 項，全站 882 章、3525 句。
- **2026-12-24（SMV 補來源）**　[SMV](docs/exams/skull.md#skull_smv) 的仰頭與側傾方向補上 Radiopaedia 為第二個來源，改四章備註。旁白與 3D 沒有改。SMV 原片和 rID 98057 比較後決定保留，備註寫明頦部沒有完全重疊。
- **2026-12-24（新課程：頭顱 Stenvers，同日定稿）**　新增 `skull_stenvers` 12 章，含公開原片引線與 5 章 3D 修正動態，教材在 [skull_views.js](exams/skull_views.js)，沿用 [skull-model.js](skull-model.js)。標準依使用者 2026-12-24 的確認製作，[配音稿](../archive/2026-12-24_cleanup/voice_md/skull_stenvers_voice.md) 61 句確認後合成。圖源列在兩位作者並列放不下時折成兩行，目前只有這課第 12 章會用到。目錄現為 72 項，全站 870 章、3466 句。引線與第 05 到 08 章的 3D 動態同日由放射師確認。
- **2026-12-24（新課程：頭顱 Towne 與 SMV，同日定稿）**　新增 `skull_towne`、`skull_smv` 各 12 章，含公開原片引線與 10 章 3D 修正動態，教材在 [skull_views.js](exams/skull_views.js)，沿用 [skull-model.js](skull-model.js)。標準依使用者 2026-12-24 的確認製作，[配音稿](../archive/2026-12-24_cleanup/voice_md/skull_views_voice.md) 114 句確認後合成。目錄現為 71 項，全站 858 章、3405 句。主要引線與教材內容同日由放射師確認。
- **2026-12-24（新課程：髕骨軸位 Merchant 法，同日定稿）**　新增 `knee_merchant` 12 章，含原片引線、雙膝骨模、屈膝／射束／旋轉的修正動態與投影示意。教材內容依使用者 2026-12-24 的確認製作。[配音稿](../archive/2026-12-24_cleanup/voice_md/knee_merchant_voice.md) 41 句經使用者確認後合成 12 段。目錄現為 69 項，全站 834 章、3291 句。外層首頁不再寫課程套數。
- **2026-12-24（手機上重疊的標籤不顯示，髖與骨盆箭頭文字）**　依使用者決定，四肢、髖、骨盆、手指課程在手機影片上，標籤重疊時保留骨性標記，拿掉小圖、體位名稱、修正結果或一般骨名，規則寫在 [arm-moves.js](arm-moves.js) 的 `App.hideOverlaps`。髖 AP 第 4 章、骨盆 AP 第 8 章的箭頭文字改為影片上看得清楚的顏色。寬螢幕的標籤沒有減少。
- **2026-12-24（腰椎、肋骨、尾骨、跟骨、左側臥的手機標籤重疊）**　13 課在手機上的體位名稱移到右上角，320 px 寬的腰椎改放在左上角文字下方。骨名標籤避開左上角的字和「放大 3D」按鈕。左側臥沒有另列體位名稱。大尺寸畫面沒有改。
- **2026-12-24（胸椎手機版標籤重疊）**　[tspine-model.js](tspine-model.js) 在手機上把體位名稱移到右上角，C7 到 L1 的標籤避開左上角的字和「放大 3D」按鈕。電腦版沒有改。
- **2026-12-24（「示意，未校正」減到兩處）**　依使用者決定，只留影片左上角（手機在骨模名稱後面）和工作台頁尾。工作台右上角、部位選單、放大 3D 視窗、七個骨模檔和課程說明裡的重複標籤移除。骨模上的體位名稱、「角度放大示意」和「比例未校正」保留。
- **2026-12-24（刪除一般胸部 AP）**　依使用者決定，從目錄移除還沒製作的「胸部一般前後位 Chest AP」。前凸位與仰臥 AP 保留。目錄現為 68 項，都有教材。待補頁改用測試項目檢查。
- **2026-12-24（影片畫面顯示來源與使用限制）**　影片畫面底部固定顯示目前影像的作者與授權，以及「僅供輔大醫院影像醫學科內部使用，不得作商業用途」，點開可看完整來源。部位選單、頁尾與「依據與素材」也加上使用限制。[專案總規則](AI_HANDOFF.md#公開範圍與素材)由「可以公開」改為科內使用。教材、旁白沒有改。
- **2026-12-24（封存用不到的檔案）**　7 份已合成的配音稿、3 張沒用到的扁平足預覽圖，以及 `output/` 裡過期的測試圖和舊預覽，移到 `archive/2026-12-24_unused/`。工作單的連結已改指封存版。網站內容沒有改。
- **2026-12-24（README 補左側臥，封存草稿工具）**　[README.md](README.md) 的呼氣末閉氣說明由腹部兩課改為三課，補上左側臥。`lspine_draft.cjs`、`coccyx_draft.cjs` 的旁白都已合成，工具移到 `archive/2026-12-24_draft_tools/`。教材沒有改。
- **2026-12-24（手部兩課與髖側位拆句核准）**　[手部 PA 與斜位](docs/exams/wrist_hand.md#hand_pa)共 12 章、[髖側位](docs/exams/pelvis_hip.md#hip_lateral)第 08 章拆短的新句子，由使用者（放射師）核准。教材沒有再改。
- **2026-12-24（胸椎檢查可能誤報）**　[check_tspine.cjs](tools/check_tspine.cjs) 改為等動畫停下再讀數。教材與骨模沒有改。
- **2026-12-24（肋骨檢查偶發失敗）**　[check_ribs.cjs](tools/check_ribs.cjs) 改為等動畫停下再讀數。教材與骨模沒有改。
- **2026-12-24（胸部左側位視角，頸椎側位核准）**　[胸部左側位](docs/exams/chest.md#chest_lateral)改從射源側看，偵測板不再擋住身體，板子仍在病人左側。[頸椎側位](docs/exams/cspine.md)第 01、10 章頁面更新為已審訂。兩項都由使用者（放射師）指示。旁白沒有改。前後對照見[重聽紀錄](../archive/2026-12-24_cleanup/reviews/2026-12-24_course_relisten.html#lateral)。
- **2026-12-24（骨盆 AP 名稱統一）**　[骨盆 AP](docs/exams/pelvis_hip.md#pelvis_ap) 第 04 章的「前上髂棘」改成「髂前上棘」，重錄該章。另刪除一筆重複的腰椎審訂紀錄。兩項都由使用者（放射師）決定，見[重聽紀錄](../archive/2026-12-24_cleanup/reviews/2026-12-24_course_relisten.html#pap_rotation)。
- **2026-12-24（68 課從頭重聽，修正 21 章旁白與 9 個網頁問題）**　[calcaneus-model.js](calcaneus-model.js) 的偵測板原本蓋住其他課的骨頭，已改為只在跟骨課出現。3D 背景統一為炭黑 `#0a0b0d` 或淺色 `#e6f0f4`。`RAO`、`LAO`、「著椎體」改正讀音，手部兩課與髖側位的長句拆短。每項的前後對照、聲音與退回方法見[重聽紀錄](../archive/2026-12-24_cleanup/reviews/2026-12-24_course_relisten.html)。
- **2026-12-24（兩份 README 與骨模打包工具合併）**　課程列表和數量只留在 [README.md](README.md)，外層 README 只放簡介和連結。數量更正為 68 套、822 章，補上漏列的腰椎六課。16 支 `bundle_*.py` 合成 [bundle_bones.py](tools/bundle_bones.py)，18 個骨模檔的輸出沒有改變。舊檔封存在 `archive/2026-12-24_readme_and_bundle_tools/`。
- **2026-12-23（未審章節核對，更正 6 項）**　核對 445 個未審章節，更正[骨盆與髖](docs/exams/pelvis_hip.md)、[右腕尺偏](docs/exams/wrist_hand.md#wrist_ulnar_deviation)的四處引線，以及踝 Mortise、髖側位各一句頁面文字。旁白沒有改。
- **2026-12-23（手指與拇指六課）**　新增手指 PA、斜位、側位與拇指 AP、斜位、側位，各 12 章。新增八張 CC BY-SA 原片、[finger-model.js](finger-model.js) 的手指動作，播放器可在一課內換多張片（`exam.films`）。[配音稿](../archive/2026-12-24_unused/site_guided/docs/exams/finger_voice.md) 216 句已確認並合成。合成工具會把 PIP 拆成字母送出，避免唸成一個音。
- **2026-12-23（腹部左側臥 AP）**　新增 [abdomen_lld](docs/exams/abdomen.md#abdomen_lld) 12 章、原片引線、肝臟骨模與 3D 修正，旋轉兩個方向都示範。[配音稿](../archive/2026-12-24_unused/site_guided/docs/exams/abdomen_lld_voice.md) 38 句已確認並合成，引線與教材內容已由放射師確認。
- **2026-12-23（尾骨 AP、側位）**　新增兩課各 12 章、三張原片引線，以及射束角、骨盆旋轉、側臥前後倒與腰墊的 3D 修正。[配音稿](../archive/2026-12-24_unused/site_guided/docs/exams/coccyx_voice.md) 75 句已確認並合成。
- **2026-12-23（肋骨 RAO、LAO）**　新增兩課各 12 章、原片引線、胸骨與橫膈骨模，以及轉太少與轉太多的 3D 修正。[配音稿](../archive/2026-12-24_unused/site_guided/docs/exams/ribs_voice.md) 76 句已確認並合成。原片為 Dalia Ibrahim，Radiopaedia rID 210356。
- **2026-12-23（新增跟骨 Axial、Lateral，2026-12-24 定稿）**　[跟骨](docs/exams/calcaneus.md)兩課各 12 章，含背屈、射束角、旋轉、膝部高低與照野的 3D 修正。沿用踝與足骨模，沒有新增骨模檔。旁白 74 句由使用者確認後合成，骨模在念到修正時才動。
- **2026-12-23（雙膝站立配音，胸椎補句，扁平足遮字）**　依使用者（放射師）審訂結果，[雙膝站立](../archive/2026-12-24_unused/site_guided/docs/exams/standing_knee_voice.md) 115 句與[胸椎](../archive/2026-12-24_unused/site_guided/docs/exams/tspine_voice.md#旁白補句提案)補 4 句已合成。扁平足圖 5b、6b 右緣殘字已遮蔽。
- **2026-12-23（胸椎、扁平足、雙膝站立補完與修正）**　五課引線重新對原片校正，[胸椎](docs/exams/tspine.md#2026-12-23-補完與修正)與[雙膝站立](docs/exams/knee.md#雙膝站立兩課補完與修正2026-12-23)的修正改為兩個方向都示範，並補上查核表、授權和來源。雙膝站立字幕改寫，[配音草稿](../archive/2026-12-24_unused/site_guided/docs/exams/standing_knee_voice.md)待確認。胸椎與扁平足的旁白沒有改。
- **2026-12-23（胸椎）** 加入 AP、Lateral 各 12 章，提供病例對照、三維胸廓回正與照野示範、曉臻旁白及字幕。

- **2026-12-23（導讀播放器與深色工作台統一為中性炭黑）**　[style.css](style.css) 將 `:root[data-theme="dark"]`、`body[data-guided="true"]` 的 `--th-canvas`／`--th-surface`、`.stage-box`（移除徑向漸層光暈）、`.pending-overlay` 與抽屜黏貼列改為中性炭黑 `#0a0b0d`／`#0e1013`／`#121418`，同步更新 [DESIGN.md](DESIGN.md)。3D WebGL 場景背景依製作手冊規則 10 未動。
- **2026-12-23（首頁選單改為 PACS 炭黑灰階＋沉穩冷青）**　`#regionDialog` 改用中性炭黑底（`#0a0b0d`／`#0e1013`／`#121418`），人體底圖加灰階濾鏡對齊右側 X 光縮圖，熱區與引線強調色改為沉穩冷青 `#38bdf8` 並移除 `drop-shadow` 外發光。
- **2026-12-23（移除首頁人體圖背景光暈）**　新增去背透明版 `assets/body_atlas_clean.png`（864 × 1152，保留原檔 `assets/body_atlas.jpg`），更新 `index.html` 引用並將 `.body-atlas-stage` 背景改為透明，消除徑向藍灰光暈與左側色差接縫。
- **2026-12-23（三份文件瘦身）**　[鼻竇工作單](docs/exams/sinus.md)、[驗收紀錄](tools/GUIDED_REPORT.md)和[製作進度](docs/progress.md)移出舊版與已完成的內容，原文封存在 `archive/2026-12-23_doc_slimming/`。教材、旁白和程式沒有改。
- **2026-12-23（`site_guided/` 改為專案根目錄）**　依使用者指示，`docs/`、`tools/`、規則文件和 `.agents/` 都搬進 `site_guided/`，股骨與小腿工作單歸入 [docs/exams/](docs/exams/)。連結和工具路徑已改。較早紀錄裡的文字路徑以當時為準。
- **2026-12-23（股骨與小腿教材內容審訂）**　[股骨](docs/exams/femur.md#待放射師審訂)與[小腿](docs/exams/lower_leg.md#待放射師審訂)四課 48 章的畫面文字，由使用者（放射師）確認。頁面提示改為教材內容已確認。文字、旁白與 3D 沒有改。
- **2026-12-23（小腿兩課引線審訂）**　[小腿 AP 與側位](docs/exams/lower_leg.md#待放射師審訂) 由使用者（放射師）確認引線。AP 改 2 個點，側位改 4 個，其他 30 個維持。股骨與小腿四課的引線都已審訂。旁白與 3D 沒有改。
- **2026-12-23（股骨兩課引線審訂）**　[股骨 AP 與側位](docs/exams/femur.md#待放射師審訂)由使用者（放射師）確認引線。AP 改 5 個點，側位改 4 個，其他 29 個維持。旁白與 3D 沒有改。
- **2026-12-23（新增股骨與小腿 AP、側位，待審訂）**　[股骨](docs/exams/femur.md)、[小腿](docs/exams/lower_leg.md)各兩課，每課 12 章，含 3D 修正、兩端各一張原片與 238 句旁白。講另一端關節的章節會自動換成對照片。實播測試可用 `--rate` 改速度。引線位置待審訂。
- **2026-12-23（腰椎審訂完成，原片角落文字遮蔽）**　[腰椎六課](docs/exams/lspine.md#第二輪)涵蓋統一為 T12 至上薦骨，呼吸統一為吐氣末停止，標準與修正方向由使用者（放射師）確認。五張原片角落的日期、編號與顯示參數改用黑塊遮蔽。旁白沒有改。斜位小面關節圈的新位置同日確認。
- **2026-12-23（兩項內容先不補）**　[KUB](docs/exams/abdomen.md#kub) 的肝臟下緣，以及[腕尺偏](docs/exams/wrist_hand.md#wrist_ulnar_deviation)墊高手部 20° 或射束傾斜的做法，先不放進教材，由使用者（放射師）決定。教材沒有改。
- **2026-12-23（腰椎審訂前三項）**　[腰椎](docs/exams/lspine.md#審訂紀錄) RPO、LPO 的小面關節圈移到 L3–L4 關節，後伸第 01 章註明「後」字左右相反，AP 與中立側位第 04 章寫明大照野對髂嵴、小照野對 L3。側位的來源說法不同，已記在工作單。旁白沒有改，其餘項目仍待審訂。
- **2026-12-23（骨盆 AP 拿掉一句沒有來源的擺位）**　[骨盆 AP](docs/exams/pelvis_hip.md#pelvis_ap) 第 08 章頁面拿掉「雙腳跟略分開、大拇指輕碰」，和旁白一致。
- **2026-12-23（腹部站立 PA 等待時間先不補）**　[腹部站立 PA](docs/exams/abdomen.md#abdomen_pa_erect) 曝光前先站 5–20 分鐘只有一個來源，先不放進教材，由使用者（放射師）決定。教材沒有改。
- **2026-12-23（髖 AP 中心維持 2.5 cm）**　[髖 AP](docs/exams/pelvis_hip.md#hip_ap) 的中心維持中點往遠端約 2.5 cm，由使用者（放射師）決定。教材沒有改。
- **2026-12-23（腰椎六課配旁白，內容待審訂）**　[腰椎六課](docs/exams/lspine.md#配音稿)合成 216 句旁白，合成前改 8 句。3D 修正動作由 1.5 秒縮短為 1.1 秒，配合口令長度。實播檢查加入腰椎動作時間核對。
- **2026-12-23（骨盆 AP、髖 AP 補上中心點）**　[骨盆 AP](docs/exams/pelvis_hip.md#pelvis_ap) 第 02 章與[髖 AP](docs/exams/pelvis_hip.md#hip_ap) 第 03 章頁面加上中心點和出處，髖 AP 的 3D 射束移到同一個位置。旁白沒有改。
- **2026-12-23（頸椎 AP 補上中心點）**　[頸椎 AP](docs/exams/cspine.md#cspine_ap) 第 01 章頁面加上「中心對準甲狀軟骨，約 C4–C5 的高度。」旁白沒有改。
- **2026-12-23（KUB 上緣維持現在寫法）**　[腹部 KUB](docs/exams/abdomen.md#kub) 第 05 章維持「看到兩側腎臟上極，不強求完整橫膈」，由使用者（放射師）決定。教材沒有改。
- **2026-12-23（胸仰臥後肋維持至少 8 根）**　[胸部仰臥 AP](docs/exams/chest.md#chest_supine) 第 07 章的後肋數維持至少 8 根，由使用者（放射師）決定。教材沒有改。
- **2026-12-23（膝側位屈膝維持 20–30°）**　[膝側位](docs/exams/knee.md#knee_lateral)第 02 章的屈膝角度維持 20–30°，由使用者（放射師）決定。教材沒有改。
- **2026-12-23（頸椎斜位下顎枝不放進教材）**　[頸椎斜位](docs/exams/cspine.md#cspine_obl) 兩側下顎枝上下差約 1.3 cm 只留在工作單，由使用者（放射師）決定。教材沒有改。
- **2026-12-23（胸仰臥中心維持 8–10 cm）**　[胸部仰臥 AP](docs/exams/chest.md#chest_supine) 的中心維持胸骨上切跡下 8–10 cm，由使用者（放射師）決定。頁面原本就這樣寫，沒有改。
- **2026-12-23（頸椎 5 章與踝 Mortise 第 07 章審訂完成）**　[頸椎](docs/exams/cspine.md)側位第 01、03、10 章、斜位第 03、09 章，[踝](docs/exams/ankle_foot.md) Mortise 第 07 章由使用者（放射師）審訂，狀態改為完成。教材內容沒有改。
- **2026-12-23（胸、腹 7 章審訂完成）**　[胸](docs/exams/chest.md)仰臥第 03、04 章、前凸位第 02–04 章，[腹](docs/exams/abdomen.md) KUB 與站立 PA 第 03 章由使用者（放射師）審訂，狀態改為完成。教材內容沒有改。
- **2026-12-23（腹部站立 PA 的 3D 改成 PA 方向）**　[腹部站立 PA](docs/exams/abdomen.md#abdomen_pa_erect) 的 3D 從正面改成背面，並標出左側、右側。旁白與原片沒有改。
- **2026-12-23（胸部 PA 的 3D 改成 PA 方向）**　[胸部 PA](docs/exams/chest.md#chest_pa) 的 3D 從正面改成背面，並標出左肩、右肩。下巴章改從側面看，外物章改成透明身體。旁白與胸片沒有改。
- **2026-12-23（腕、肩 8 章審訂完成）**　[腕](docs/exams/wrist_hand.md) PA 第 10、11 章、尺偏與橈偏第 02 章，[肩](docs/exams/shoulder.md)外旋與內旋第 03、04 章由使用者（放射師）審訂，狀態改為完成。教材內容沒有改。
- **2026-12-23（前臂與肱骨六項確認）**　使用者（放射師）確認六個待判斷項目，寫進[前臂](docs/exams/forearm.md#使用者審訂)與[肱骨](docs/exams/humerus.md#使用者審訂)工作單和頁面說明。旁白與 3D 沒有改。
- **2026-12-23（新增前臂與肱骨四課）**　[前臂](docs/exams/forearm.md)與[肱骨](docs/exams/humerus.md)各有 AP 和側位，共 48 章，其中 20 章有 3D 修正。右臂骨模和動作在新檔 `site_guided/long-arm.js`。旁白 199 句已合成。
- **2026-12-23（腕側位 2 章審訂完成）**　[腕側位](docs/exams/wrist_hand.md#wrist_lateral)第 06、07 章的標準與修正方向由使用者（放射師）審訂，狀態改為完成。教材內容沒有改。
- **2026-12-23（腕側位標準定案）**　[腕側位](docs/exams/wrist_hand.md#wrist_lateral)第 06 章維持「豆狀骨在舟狀骨和頭狀骨中間」，由使用者（放射師）決定。修正方向仍待審訂。旁白與 3D 沒有改。
- **2026-12-23（鼻竇三課審訂完成）**　使用者（放射師）逐項確認 [Waters、Caldwell、側位](docs/exams/sinus.md)的引線、側標與 36 章教材文字。改 1 個引線點和幾處文字，旁白與 3D 沒有改。
- **2026-12-23（新增鼻竇三課，待審訂）**　鼻竇拆成 [Waters、Caldwell、側位](docs/exams/sinus.md)，各 12 章，含原片、引線、3D 修正與 177 句旁白，取代原本的三方向頁。舊頁與舊音檔移到封存區。
- **2026-12-23（頭顱兩課引線審訂完成）**　使用者（放射師）逐點確認 [PA、側位](docs/exams/skull.md)的引線。PA 移 3 點，側位移 7 點。PA 第 10 章左窗改放 [CWW03](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_CWW03_nevit.jpg)，對照岩骨嵴高低。旁白與 3D 動作沒有改。教材內容待審訂。
- **2026-12-23（頭顱 PA 換原片，待審訂）**　舊片兩側寬度差較大，使用者改選 [GZO04](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_GZO04_nevit.jpg)。PA 引線全部重做，第 01 章改教中線，三章旁白重錄。側位原片不變。
- **2026-12-23（新增頭顱 PA 與側位，待審訂）**　[頭顱兩課](docs/exams/skull.md)各 12 章，含 3D 修正、同組原片與 120 句旁白。原本目錄的「頭部 AP／側位」拆成這兩課。
- **2026-12-23（尺偏中心點定案）**　[腕尺偏](docs/exams/wrist_hand.md#wrist_ulnar_deviation)第 04 章維持對準腕中區，由使用者（放射師）決定。頁面仍註明部分來源放在舟狀骨。旁白沒有改。
- **2026-12-23（膝、踝、足、頸椎 17 章審訂完成）**　[膝](docs/exams/knee.md) AP 第 07、08 章、側位第 05、06 章，[踝](docs/exams/ankle_foot.md) AP 第 04 章、Mortise 第 04 章、側位第 04、06 章，足 AP 與斜位第 04 章，[頸椎](docs/exams/cspine.md) AP 第 04、05 章、側位第 05、06 章、斜位第 06、07、12 章由使用者（放射師）審訂，狀態改為完成。教材內容沒有改。
- **2026-12-23（頸椎補外傷提醒）**　頸椎 [AP](docs/exams/cspine.md#cspine_ap) 第 02、05 章與[側位](docs/exams/cspine.md#cspine_lat)第 05、06 章的頁面補上「外傷或頸部不能動時，先別動，等醫師評估」。[斜位](docs/exams/cspine.md#cspine_obl)第 12 章補上「疼痛或創傷時不要強迫轉動」。旁白與 3D 沒有改。
- **2026-12-23（鼻竇改回待補）**　鼻竇沒有原片、引線和 3D，不符製作規則。目錄與首頁改為待補，不能點入。頁面、音檔與[工作單](docs/exams/sinus.md)保留。
- **2026-12-23（肘部 4 章審訂完成）**　[肘 AP](docs/exams/elbow.md#elbow_ap)第 03、08 章與[側位](docs/exams/elbow.md#elbow_lateral)第 05、06 章由使用者（放射師）審訂，狀態改為完成。教材內容沒有改，其餘章仍待審訂。
- **2026-12-23（手部兩課審訂完成）**　[手部 PA](docs/exams/wrist_hand.md#hand_pa)與[斜位](docs/exams/wrist_hand.md#hand_oblique)由使用者（放射師）審訂，狀態改為完成。教材內容沒有改，只更新審訂標示。
- **2026-12-23（手部 PA 擺直手指）**　[手部 PA](docs/exams/wrist_hand.md#hand_pa)的骨模手指也改成伸直，做法和手斜位相同。旁白沒有改。
- **2026-12-23（手斜位擺直手指）**　[手斜位](docs/exams/wrist_hand.md#hand_oblique)各章的骨模手指都改成伸直，和第 03 章「手指下垂是偏差」一致。旁白沒有改。
- **2026-12-22（上肢與頸椎補完，待審訂）**　[肘](docs/exams/elbow.md)、[腕與手](docs/exams/wrist_hand.md)、[肩](docs/exams/shoulder.md)加入 12 章 3D 修正，動作集中在新檔 `site_guided/arm-moves.js`。肘側位、腕 PA、腕側位各增一章，手部兩課由 6 章變 10 章。[頸椎側位與斜位](docs/exams/cspine.md)補上放低肩膀、下巴與吐氣。旁白 115 句已合成。
- **2026-12-22（胸部仰臥、前凸位與腹部兩課）**　旋轉寫明轉向哪一邊，[仰臥 AP](docs/exams/chest.md#chest_supine)新增足側角一章，[前凸位](docs/exams/chest.md#chest_ap_lordotic)補上後仰不足與頭側角 15–20°。3D 都從偏差轉回標準，旁白 40 句重錄，待審訂。
- **2026-12-22（胸部 PA 旋轉與前傾）**　第 04 章寫明轉向哪一邊，第 05 章加上前傾。[兩章](docs/exams/chest.md#chest_pa)的 3D 都從兩種偏差轉回標準，旁白 12 句重錄。
- **2026-12-22（骨盆旋轉左右更正）**　骨盆 AP 第 04 章的 3D 左右原本做反，和標籤、旁白不合，[已更正](docs/exams/pelvis_hip.md#pelvis_ap)。導讀和工作台兩個方向都會慢慢轉回標準，旁白 6 句重錄。
- **2026-12-22（髖側位兩種投照）**　髖側位新增六章，[蛙式與水平射束並列](docs/exams/pelvis_hip.md#hip_lateral)，都有 3D 修正。課程由 12 章變 18 章。新章旁白 30 句已合成。
- **2026-12-22（優先三項）**　骨盆與髖的過度內旋、頸椎屈伸的安全條件、胸部左側位的後肋判斷，已改頁面文字和 3D 動作，六章旁白 45 句重錄。合成工具加 `--topic`，可以只合成指定章節。測試指令 `check_guided_corrections.cjs` 可指定課程。
- **2026-12-22（全站標準清查）**　31 課補上或補齊查核表，寫在各部位工作單。結果與建議順序見[製作進度](docs/progress.md#全站清查結果)。只改文件，教材、3D 和旁白沒有動。
- **2026-12-22（頸椎 3D 修正與旁白重錄）**　AP、側位、斜位三課補上[查核表](docs/exams/cspine.md#cspine_ap)，7 章改為從偏差動到標準：射束角、旋轉、側傾與斜位轉動。斜位改成病人轉、鏡頭不動，模型視角選單拿掉「轉太少」與「轉太多」。旁白 38 句重錄。
- **2026-12-22（膝部 3D 修正與旁白重錄）**　兩課補上[查核表](docs/exams/knee.md#knee_ap)。前後位第 7、8 章和側位第 6 章的 3D 改為從偏差動回標準，前後位第 8 章改教射束角度。前後位兩章旁白重錄 15 句。
- **2026-12-22（足部 3D 修正與旁白重錄）**　足部兩課補上[查核表](docs/exams/ankle_foot.md#foot_ap)，第 4 章加入 3D 旋轉修正，24 章旁白改為口語短句。膝部前後位第 11 章拆開過長的句子後重錄。
- **2026-12-22（踝關節 3D 修正與旁白重錄）**　三課各自補上[查核表](docs/exams/ankle_foot.md#ankle_ap)，五章加入 3D 修正：AP 與 Mortise 旋轉、Mortise 背屈、側位旋轉與膝踝高低。36 章旁白改為口語短句。
- **2026-12-22（實播範圍）**　依使用者指示，實播只播改到的部位，不再做全站實播。規則見 [AI_HANDOFF.md](AI_HANDOFF.md#驗收範圍)。
- **2026-12-22（腹部旁白重錄）**　依[重錄計畫](docs/progress.md#旁白重錄)第三批重錄兩課 24 章。站立片的呼吸依教科書改為呼氣末曝光。KUB 第 8 章的圈示改為跟著旁白切換，兩個標籤移離圈示。
- **2026-12-22（合併文件）**　66 份 Markdown 合成 23 份。工作單與配音稿改為[一個部位一份](docs/exams/)，進度與授權紀錄集中到[製作進度](docs/progress.md)，`REBUILD.md` 改名為[製作手冊](MANUAL.md)，`START_HERE.md` 併入[使用說明](README.md)，兩份 `DESIGN.md` 合成一份。原文在 `archive/2026-12-22_docs/`。
- **2026-12-22（手部入口）**　首頁加入手部 PA 與斜位。工作台測試改為讀取各課的實際章數。
- **2026-12-22（評估標準與 3D 修正規則）**　供後續 AI 接手，規則寫在 [製作手冊第 7 節](MANUAL.md#7-影像評估標準與-3d-修正規則)。盤點與待確認章節見[修正計畫](docs/progress.md#影像評估與-3d-修正)，教材尚未修改。
- **2026-12-22（頸椎標註修正）**　重新定位五課原片的標註點，新增棘板線，斜位第 6、7 章的 3D 跟著旋轉步驟切換。首頁加入頸椎五課入口。測試工具改為略過獨立頁面的鼻竇，課程數由資料推算。
- **2026-12-22（課程跟著聲音暫停）**　接上耳機、按媒體鍵或電腦睡眠而暫停聲音時，課程一起停在原處，恢復時一起繼續。胸部 PA 第 6 章的肩胛骨重疊圖改在記憶體處理，字幕不再延遲約 1 秒。
- **2026-12-22（頸椎五課旁白）**　接入核准 v1 的 60 段 Microsoft 曉臻 MP3 與 180 句同步字幕，供離線播放。
- **2026-12-22（鼻竇有聲導讀）**　首頁與頭部目錄接入 Sinus 3 View。12 章提供離線曉臻旁白、同步字幕及逐句跳播。
- **2026-12-22（頸椎其他方向修正）**　中立側位新增真側位旋轉示意，屈伸各加三段同例比較，RPO／LPO 的旋轉模型與評估文字同步。
- **2026-12-22（頸椎 AP 仰角）**　新增三段可切換的頭位修正示意及原片引線，射束角保留獨立章節。
- **2026-12-22（頸椎影像評估）**　五課各擴為 12 章，補上 AP 仰角、下顎／顱底重疊及射束角，保留同例配對與 3D 視角。
- **2026-12-22（封存舊輸出）**　舊 PDF 講義、舊版肩部配音和舊版 `site/` 測試截圖移至 `archive/2026-12-22_output/`，文件連結已改。現行測試輸出仍在 `output/playwright/site_guided/`。
- **2026-12-22（封存舊版肩部 AP）**　網頁沒有用到的 5 個檔案移至 `archive/2026-12-22_shoulder_ap/`，並從打包工具移除兩張原片。舊網址 `#shoulder_ap` 仍導向外旋課程。
- **2026-12-22（播放器自動恢復）**　聲音停住約 3 秒時，從原處重新載入該章。同一章再停住就改用字幕繼續。新增 `tools/check_audio_recovery.cjs` 核對，實播測試會印出觸發次數。
- **2026-12-22（胸部旁白重錄）**　依[重錄計畫](docs/progress.md#旁白重錄)第二批重錄四課 48 章。胸腹部課程的動作改為跟著修正句播放。胸部 PA 第 10 章旁白改依放大順序，前凸位四章的重疊標籤分開。
- **2026-12-22（骨盆與髖旁白重錄）**　依[重錄計畫](docs/progress.md#旁白重錄)第一批重錄 34 章，改為口語短句。播放器改依「拍」切換圈示，一拍可有多句，新增 `tools/check_guided_sync.cjs` 核對。修正骨盆 `Sin` 圈示、「外旋不足」用詞與髖部旋轉動作。
- **2026-12-22（胸部 PA 署名補齊）**　原片作者 Usman Bashir、rID 18394，已開頁核對並加入教材的「依據與素材」。
- **2026-12-22（逐條重訂規則）**　改為按任務分工。題目與原片、配音稿共兩次確認，確認配音稿即同意合成。驗收按修改範圍。既有旁白排入[重錄計畫](docs/progress.md#旁白重錄)，新合成的預設停頓改為 0.32 秒。可本機 commit，push 前要同意。網站可公開，限非商業教學。
- **2026-12-22（取消 PDF 與列印）**　移除「評估總覽」的列印按鈕與列印樣式。講義工具封存至 `archive/2026-12-22_handouts/`。
- **2026-12-22（測試修正）**　`check_guided.cjs` 的 `review` 補上切回膝關節課程的步驟。
- **2026-12-22（規則整理）**　共同規則、分工與旁白外送授權集中到 [AI_HANDOFF.md](AI_HANDOFF.md)，製作規格集中到 [REBUILD.md](MANUAL.md)。各 AI 入口檔只留角色重點，`CODEX_TASKS.md` 併入 `AGENTS.md`。整理前原文在 `archive/2026-12-22_rules/`。
- **2026-12-22（封存舊版 `site/`）**　`site_guided/` 為唯一現行版本，只放網頁用到的檔案與說明。舊版 `site/`、其測試工具與報告移至 `archive/2026-12-22_site/`，首頁預覽圖改放 `docs/assets/`。
- **2026-12-22（調慢內外旋速度＋放大旋轉部位）**　`site_guided/app.js` 將 `pap_rotation`、`pap_femur`、`hip_rotation` 的 3D 轉動過渡由 `0.65s` 調慢至 `2.4s`（不影響膝部）。`site_guided/knee-model.js` 針對三章放大取景：`pap_femur` 聚焦雙側股骨頸與大小轉子（`center y=-0.068, h=0.19`）、`hip_rotation` 聚焦右股骨頭頸與大小轉子（`center (-0.01,-0.042), h=0.155`）、`pap_rotation` 略放大骨盆（`h=0.26`），並微調弧形箭頭高度。
- **2026-12-22（修復骨盆／髖部 3D 旋轉未觸發＋動態箭頭標示）**　修正 `site_guided/knee-model.js` 原先僅 `kind === "knee"` 會呼叫 `correct()` 導致 `pelvis_ap` 與 `hip_ap` 骨模靜止不動的 Bug，同步擴大錨點快取檢查（`previousAngle === angle`），並加大教學旋轉幅度（骨盆 `±0.38 rad`、股骨 `±0.42 rad`）。同時在 3D SVG 層新增 `pap_rotation`（墊高方向箭頭與對稱徽章）、`pap_femur`（雙側內轉弧形箭頭與狀態徽章）、`hip_rotation`（右股骨內轉弧形箭頭與狀態徽章）動態標示。
- **2026-12-22（3D 背景高對比規則）**　依使用者指示比照 Knee 基準，將 3D 場景背景對比（深色 `#162232`／淺色 `#e6f0f4`）、三點打光（含 `#d5edff` 輪廓光）與高對比骨分色寫入 `site_guided/REBUILD.md`（規則 10）、`DESIGN.md` 與 `.agents/rules/xray.md`。
- **2026-12-22（解剖地標引線規則）**　依使用者指示將 Elbow AP／Lateral 的引線標註規格（`drawJointProjection` / `marks` 三拍原片全幅座標）納入專案規則，同步寫入 `site_guided/REBUILD.md`（規則 9）、`DESIGN.md` 與 `.agents/rules/xray.md`。
- **2026-12-22（排除封存與本機參考區）**　於 `.gitignore` 加入 `/archive/`、`/output/`、`/ref/` 避免誤推 4.4GB 封存檔與檢查室參考圖；並將根目錄 `index.html` 原版工作台預覽圖改由 `site/assets/chest_pa_preview.png` 載入，確保不推 `archive/` 時頁面零破圖。
- **2026-12-22（Chest PA 來源補登）**　依使用者提供連結，於 `LICENSES.md` 與 `site_guided/README.md` 補登 `chest_pa_film.png` 來源為 [Normal chest radiograph - female (Radiopaedia)](https://radiopaedia.org/cases/normal-chest-radiograph-female-5)（CC BY-NC-SA 3.0），病例作者與 rID 待補核對。
- **2026-12-22（全畫面 3D 人體圖首頁＋總入口對齊）**　依 `DESIGN.md`（Linear／RunwayML 暗房系統）與 `ui-ux-pro-max`／`awesome-design-md` 規範，將 `site_guided/index.html` 無 `#exam_id` 時的預設入口由彈窗升級為 `100vw × 100dvh` 全畫面 3D 人體圖沉浸式首頁（`data-mode="landing"`），補齊 X 光原片縮圖卡片、英主標／中副標、中英文搜尋提示、空部位空心圓點與「繼續上次學習」捷徑；課程內維持彈窗切換。同步改版根目錄 `index.html`，統一院徽與色票、新增 3D 人體圖直達主按鈕與離線關鍵字篩選，並收合封存舊版工具。
- **2026-12-21（預設選部位＋院徽）**　開啟 `site_guided/index.html`（無 `#exam_id` 時）直接顯示 3D 人體圖選單；視窗標題列加入輔大醫院院徽與科室名稱，並修正 `Upper Limb` 左緣裁切問題。
- **2026-12-21（DESIGN.md）**　新增根目錄 [DESIGN.md](DESIGN.md)，記錄 `site_guided/` 暗房／明亮臨床雙模式色票、字級、圓角與 3D 人體圖元件互動規範，供後續 UI 擴充保持一致。
- **2026-12-21（圖形化人體部位選單）**　`site_guided/` 的「Select Region & Projection」視窗套用 **玻璃透視 3D 醫學風底圖**（`site_guided/assets/body_atlas.jpg`）並疊加 SVG 發光熱區與引線標註＋雙欄第二層子部位分組清單（全英文、不顯示可用總數，附快速搜尋與 `Available only` 篩選；手機版點部位切換第二層並附返回鈕）。待補項目仍維持不可點擊，網址深層連結保留待補提示頁。
- **2026-12-21**　依指定接續 `site_guided/`，補齊胸腹部其餘五套旁白與字幕。新增同例右膝前後位和側位，保留 `site/` 原有六套以及既有胸部 PA 配音。
- **2026-12-20（v4）** 新增 KUB、胸部 AP 前凸位、胸部仰臥 AP 和腹部站立 PA，各 12 項。新增泌尿、消化道及骨盆觀察圖層，兩組同例對照與呼氣末閉氣查核。保留原版 PA 及左側位。
- **2026-12-20 (v3)** 修正工作台七項問題，新增胸部左側位 12 項影像評估和同一個案正側位對照。舊版製作檔仍留在封存區。
- **2026-12-20 (cleanup)**：將 `site/` 未使用的資料夾與舊版檔案全數移入 [archive/2026-12-20_cleanup/](../archive/README.md)（零刪除），更新根目錄 [index.html](../index.html) 連結指向 `site/` 與封存路徑。`ref/` 未更動。
- **2026-12-20 (v2)**：依最新來源 `outputs/Chest_PA_影像評估.html` 重新設計 [site/](../archive/2026-12-22_site/site/README.md)，完整保留全部 12 項影像評估、3D 動作、ROI 局部放大鏡、雜訊／模糊模擬、列印總覽與文獻依據（舊 `clinical_guide/` 未更動）。
- **2026-12-20 (v1)**：新增 [site/](../archive/2026-12-22_site/site/README.md) 互動教學網站初版，並於根目錄 [index.html](../index.html) 新增入口卡片。

## `site_guided/` 早期沿革

- 2026-12-21　從原六套分出獨立導讀版。先建立自動播放、深色播放器、字幕、書籤與工作台，完成胸部 PA 12 段曉臻旁白。
- 2026-12-21　補齊五套胸腹部與右膝兩套，新增 84 段曉臻配音。補上配對放大、切章同步、缺檔提示、手機橫直向版面及離線驗收。
- 2026-12-21　影片模式頂部列與抽屜新增「全部部位」入口，開啟暗房深色版 7 大部位總覽視窗；採用玻璃透視 3D 醫學風底圖（`assets/body_atlas.jpg`，864 × 1152）疊加校正後的 SVG 發光熱區與引線標註，右側提供雙欄第二層子部位分組清單、跨部位搜尋與 `Available only` 篩選（全英文、不顯示可用總數標籤）；待補項目設為不可點擊（網址深層連結仍保留待補提示頁）。
- 2026-12-21　套用 Linear／RunwayML 克制深色系：新增 [DESIGN.md](DESIGN.md#6-導讀播放器theater-video-player) 固化色彩階梯（`#08090a`）、`1px` hairline 邊框與單一強調色（`#38bdf8`）；頂列標籤改低飽和中性膠囊、階段改 `6px` 語意圓點、`CC` 改 YouTube 式底線提示、左右畫布安全區統一對齊，並修復暫停開抽屜時中央播放鍵與閃爍圖示重疊問題。
- 2026-12-21　自由互動工作台同步套用 Linear／RunwayML 視覺 Token（深色 `#08090a`／`#0f1115`＋`1px` hairline，淺色 `#f6f7f9`／`#ffffff`），降噪 `示意，未校正` 標籤與提示橫幅，並於 `exitGuidedMode()` 補上 `refresh()` 確保切回工作台時原片對照即時重繪。
- 2026-12-21　去重整合導覽入口（方案 A）：頂列只保留「全部部位」（唯一選部位／看 7 大部位總覽入口），底列清單圖示作為「章節清單」抽屜唯一開關；移除抽屜內重複的部位切換網格與頂列「課程／章節」按鈕，抽屜專注顯示本部位章節與切換工作台。
- 2026-12-21　膝部 24 章改為短口令。前後位 07 及側位 05、06 可在工作台選取兩種偏差核對修正方向。
- 2026-12-21　膝部兩套改用[口語配音稿](../archive/2026-12-22_docs/docs/exams/knee_voice.md)。前後位第 7 章和側位第 5、6 章的修正口令分段錄音，播放器依音檔時間帶動整腿或射束。自由互動仍可直接點選方向。
- 2026-12-21　補齊 [REBUILD.md](MANUAL.md) 前置環境表、3D 網格與模型工廠介面、DOM／`localStorage`／快捷鍵契約、`actionStart` 分段機制、A4 講義交付白名單與新增部位硬編碼掛勾檢查表。
- 2026-12-21　新增 [START_HERE.md](README.md#交辦新部位不用懂程式) 全新手一頁交接單，含人機分工 Mermaid 流程圖、複製即用 AI 提示詞、4 項人工驗收與 4 條紅線。
- 2026-12-21　於 [REBUILD.md](MANUAL.md) 步驟 6 補入 5 條口語配音腳本規則（聊天語氣、10–15 字短句、去情緒形容詞、粗體與停頓標記、忠於原意）。
- 2026-12-21　於 [REBUILD.md](MANUAL.md) 第 0 節規則 6 明確鎖定正式教材旁白使用 `zh-TW-HsiaoChenNeural`（預設 `rate: "+4%"`）。

## 2026-12-22 手部 PA 與斜位

新增兩張 CC0 原片、離線資料與各四章引線。兩入口 file:// 首畫面及左腕模型載入通過，尚無配音，待審訂。

## Hand Criteria 與 3D 動態修正

PA、斜位各六章。左手 27 骨及四段旋轉示意已取代左腕局部模型。新增共同規則。尚待臨床審訂及配音。

Hand PA 與斜位已加入曉臻旁白及同步字幕，各六章。

- 新增 Flat Foot Lateral 字幕版，含兩張文獻比較圖、12 章導讀與雙向擺位及射束示範。

- Flat Foot Lateral 已加入 Microsoft 曉臻配音、62 句字幕和 6 個修正口令的動作時間點。

- Flat Foot Lateral 改為單片同步顯示與放大骨模，旋轉和射束異向示範時只顯示 3D。
