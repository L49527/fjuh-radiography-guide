# 素材與授權紀錄

**僅供輔大醫院影像醫學科內部使用，不得作商業用途。** 各素材的著作權屬原作者，依下列各自的授權使用。這項限制只指本站整體，不改變素材本身的授權。

2026-12-16 依本機檔案整理，供交接核對。

## BodyParts3D

BodyParts3D, © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).

用於 `characters/patient/skeleton3d/`、VRoid 骨骼綁定與 `characters/patient/2.5D/chest_pa/views/{front,back}/bones.png`。模型經擺位、投影及女性比例變形，原始資料為男性。引用時保留署名、授權連結及改作說明。

## VRoid Studio 與 VRM

VRoid Studio 用於基礎角色。另見 [VRoid Studio 使用條款](https://vroid.com/en/studio/terms)。逐檔讀取 `characters/patient/vroid/patient_female_` 下列四個檔名後綴的 VRMC_vrm.meta，設定一致。

- `v01.vrm`、`v02.vrm`、`v03.vrm`、`v03_bun.vrm` 均署名 X-ray sim project，內部名稱均為 patient_female_v01。
- [VRM 1.0](https://vrm.dev/licenses/1.0/) 設為 onlyAuthor、personalNonProfit、creditNotation required、allowRedistribution false、modification prohibited。
- 過度暴力、過度性表現、政治宗教、反社會與仇恨用途均關閉。衍生版的修改權限及院內散布範圍待作者確認。

## Three.js

`web_test/lib/three.module.js` 與 `archive/web/lib/three.module.js` 供 3D 預覽使用。Copyright 2010-2023 Three.js Authors，採 [MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE)，散布時保留著作權及授權全文。

## AI 插畫

[角色交接](AI_HANDOFF.md) 記載 ChatGPT 參與 VRoid 服裝處理（`characters/patient/vroid/wardrobe/`）。側面圖 `characters/patient/2.5D/chest_pa/assets/patient.png` 記載為圖像模型生成。該圖、`characters/patient/ref/Patient_A2_A3_turnaround_v2_1.png` 和 `characters/tech/2.5D/Tech_guide.png` 的確切生成工具與版本待確認。

第一版正背面 `archive/chest_pa_views_v1_20261216/{front,back}/patient.png` 由 OpenAI 內建 image_gen 依各自 pose_ref.png 與側面插畫生成。`registered.png` 經本機薄板樣條及輪廓對位。

第二版正背面由 OpenAI image_gen 依使用者指定的「手機預覽.png」與兩張合成姿勢參考生成 views/preview/sheet_v2.png，經 src/register_v2.py 分離與對位。

## 胸部 PA 評估參考片（歷史封存）

2026-12-17，clinical_guide/assets/chest_pa_reference.jpg 直接解碼自 film_criteria/index.html 內嵌 JPEG，六組標註沿用該頁 SVG。原始影像出處、授權與去識別化待核對。該檔屬封存歷史資料，不屬現行 `site_guided/` 網站。

## 2026-12-17 男性首頁插畫

clinical_guide/assets/chest-poses-male.png 與 patient-views-male.png 為 AI 生成的導覽示意，參照同目錄 chest-poses.png 與 patient-views.png。未使用私人照片。外發前需核對參考圖權利。

## 2026-12-20 工作台側位教材

CDC / Phyllis Q. Edwards，1966 年。兩張影像均由美國 CDC Public Health Image Library 免費提供，CDC 頁面列為公共領域。保留署名、來源連結、原始方向、側標及原有遮罩。投照說明、教學疊圖與模糊示意由本站製作。

|檔案|來源與用途|SHA-256|
|---|---|---|
|`site/assets/chest_lateral_film.jpg`|[PHIL #20123](https://wwwn.cdc.gov/phil/Details.aspx?pid=20123) 左側位，700 × 845，另有等值的離線 JavaScript 副本|`22a11485ebfa9358ee5d080c07ff10096eb970c4bfdeb677f1309f9f015ea0e2`|
|`site/assets/chest_lateral_pair_pa.jpg`|[PHIL #20122](https://wwwn.cdc.gov/phil/Details.aspx?pid=20122) 同一個案的 PA，700 × 845，僅用於側位的配對視窗|`5770f7090367a96cdf45eabb6e797a6c119a0d44c6539db9a81d4b1b606957c2`|

主選單 PA 既有的 `site/assets/chest_pa_film.png` 與 CDC 配對片不同。使用者於 2026-12-22 補提供來源為 Radiopaedia：[Normal chest radiograph - female](https://radiopaedia.org/cases/normal-chest-radiograph-female-5)（依 [Radiopaedia 授權頁](https://radiopaedia.org/licence) 採 [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)，限非商業教學）。署名：Case courtesy of Usman Bashir, Radiopaedia.org · [rID 18394](https://radiopaedia.org/cases/18394)，DOI [10.53347/rID-18394](https://doi.org/10.53347/rID-18394)，影像編號 2089213。2026-12-22 開頁核對作者與 rID，並比對站內影像與來源影像為同一張（591 × 630，SHA-256 `673bcaffa92f9f95bc1f9405691d6cc69aa5b9dd8a5cc14f9c2f85a0ede37b8f`）。

## 2026-12-20 胸、腹部四套教材

四篇指定文章及六張個別選取的病例影像均來自 [Radiopaedia.org](https://radiopaedia.org/)。使用原病例頁的單張下載功能，核對影像編號及署名。依 [Radiopaedia 圖片署名說明](https://radiopaedia.org/articles/using-and-attributing-images-from-radiopaedia)與[授權頁](https://radiopaedia.org/licence)保留作者、病例連結及 [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)。本批影像與其衍生標記圖限非商業教學使用，改作沿用相同授權。其他網格、標誌與程式依各自條款。本站未獲 Radiopaedia 背書，未經院內審訂或對外發布。

|網頁與整理依據|影像署名及選片|
|---|---|
|[Abdomen (KUB view)](https://radiopaedia.org/articles/abdomen-kub-view?lang=us) · Andrew Murphy|Case courtesy of Jeremy Jones, Radiopaedia.org · [rID 34067 · Normal abdominal x-ray](https://radiopaedia.org/cases/34067)。10859211，原片下界不完整。呼吸另依 [ACR–SAR–SPR 腹部攝影指引](https://gravitas.acr.org/PPTS/DownloadPreviewDocument?DocId=163&ReleaseId=2#page=3)。|
|[Chest (AP lordotic view)](https://radiopaedia.org/articles/chest-ap-lordotic-view-1?lang=us) · Mohd Ashyiraff Ilani Bin Ismail|Case courtesy of Ian Bickle, Radiopaedia.org · [rID 56489 · Normal lordotic chest radiograph](https://radiopaedia.org/cases/56489)。33606371，AP ERECT、L。|
|[Chest (supine view)](https://radiopaedia.org/articles/chest-supine-view-1?lang=us) · Andrew Murphy|Case courtesy of Yi-Jin Kuok, Radiopaedia.org · [rID 17910 · Differences in PA versus AP projection on a chest radiograph](https://radiopaedia.org/cases/17910)。1970782 仰臥 AP，1970789 為隔天的 PA。|
|[Abdomen (PA erect view)](https://radiopaedia.org/articles/abdomen-pa-erect-view-1?lang=us) · Andrew Murphy|Case courtesy of Craig Hacking, Radiopaedia.org · [rID 40900 · Normal abdominal radiograph](https://radiopaedia.org/cases/40900)。17225056 為第三張 Erect，17225058 為第二張 Supine。PA 依文章，片上僅標示體位與側別。|

原始下載檔保留不變。使用 [prepare_site_films.cjs](tools/prepare_site_films.cjs) 先核對原始檔的 SHA-256，再按全幅比例縮成長邊 1200 像素的教學副本。未翻轉、裁切、補畫或更改側標。原片按鈕顯示該副本，無額外標記或模糊。所有互動效果在獨立畫布呈現，並無 DICOM 灰階、病人參數或像素校正。四張主片另由 [bundle_site_films.cjs](tools/bundle_site_films.cjs) 打包成等值離線副本。

|檔案（site/assets）|下載尺寸 → 教學尺寸|教學副本 SHA-256|
|---|---|---|
|`kub_film.jpg`|2520 × 2996 → 1009 × 1200|`8b2e27fc75f9e22b2006e9c4c5c292706370efe3947c74a48f54f1586e10d909`|
|`chest_ap_lordotic_film.jpg`|4027 × 3107 → 1200 × 926|`53dc0771e8cec7ef4d3493f537d2320ac70368d600bbf80af58c6849f8ab9eb0`|
|`chest_supine_film.jpg`|3016 × 2544 → 1200 × 1012|`3e83e9888ffa27a5967bbf06f7ce1838a190da814ecb795a946e7b90ba1af406`|
|`chest_supine_pair_pa.jpg`|2907 × 2567 → 1200 × 1059|`1856f6a5d52f91951537a4d832c47f72ba922060563e3515a630e2cd5123a4c2`|
|`abdomen_pa_erect_film.png`|2980 × 2841 → 1200 × 1144|`3e870d078c9bf7c9626334f769f932b5821f30d24bb8fb386d457d799246733d`|
|`abdomen_pa_erect_pair_supine.png`|3000 × 3000 → 1200 × 1200|`10c89a7f99e63390e0f96f15a97f2d942ffc656695661c33c6b30b9fbdfcc62c`|

腹部網格使用 [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。[bundle_bones.py](tools/bundle_bones.py)（`abdomen`） 從專案保留的 v4.0 OBJ ZIP 唯讀選取 38 個網格，座標量化至 0.1 mm，保留來源 ID 及三角面。網頁分色、縮放及動畫僅示範空間關係，與病例未配準，也沒有操作封存的 Blender 檔。

## 2026-12-21 新版導讀與右膝

### 右膝兩張原片

作者 Mikael Häggström, M.D. 於 2018 年公開的同一人右膝，來源頁以 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 釋出。兩張均保留原始 JPEG 位元組、方向、片幅與 Dx，未翻轉、修圖或移動側標。網頁的框線、文字、局部放大與模糊都由獨立畫布顯示。首頁使用這兩份原檔。

| 原片與來源 | 尺寸 | 離線路徑與 SHA-256 |
|---|---|---|
| [右膝 AP](https://commons.wikimedia.org/wiki/File:X-ray_of_a_normal_knee_by_anteroposterior_projection.jpg) | 1067 × 1913 | `site_guided/assets/knee_ap_film.jpg` · `12c6ea7926ce2b064208dfbb3dfa0b32212e3b966eb63b6166f5b4a210106400` |
| [右膝側位](https://commons.wikimedia.org/wiki/File:X-ray_of_a_normal_knee_by_lateral_projection.jpg) | 1133 × 1939 | `site_guided/assets/knee_lateral_film.jpg` · `47d94c6770b3dfe1eef7553e8723e829dfb1b4d7e92b425c366f064d2936d64f` |

作者註明側位髕股關節上緣有極小骨贅。網站只用於影像評估練習。來源未提供此次投照是否負重、實際射束角度及院內條件。第 12 章兩個方向各自取景，比例未校正。

### 右膝骨骼模型

[BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).

取自本機 `partof_BP3D_4.0_obj_99.zip` 的右股骨 FJ3365、右脛骨 FJ3387、右腓骨 FJ3366、右髕骨 FJ3381。以 [bundle_bones.py](tools/bundle_bones.py)（`knee`） 選取四個網格、量化到 0.1 mm、打包供離線使用。網頁統一轉換座標、分色、標名、切換觀察方向。保留原伸膝姿勢。模型和原片來源不同，未作個案配準。

### 台灣華語合成旁白

`site_guided/audio/` 首批 96 段為 Microsoft 曉臻合成音（`zh-TW-HsiaoChenNeural`），[文字腳本](tools/guided_scripts.json)由專案編寫。保留胸部 PA 既有 12 段，本批另產生 84 段。依使用者本次同意，只向 Microsoft 語音服務傳送新增的 252 句教學短句。播放所需音訊與字幕已存本機。對外散布前需另確認語音服務、院徽及各教材素材的使用範圍。原六套的授權與未核對事項繼續適用。

2026-12-21 膝部短口令修訂沿用曉臻，依同意僅傳送新增教學短句。新版 24 段 MP3 與字幕已存本機，取代原膝部旁白。

2026-12-21 口語版重錄前後位、側位共 24 段。依授權只將新旁白短句傳給 Microsoft 曉臻語音服務。[配音稿](../archive/2026-12-22_docs/docs/exams/knee_voice.md)中的重音及停頓符號留在本機。

## 介面素材（院徽與部位圖）

- `assets/fjuh.png`：輔大醫院院徽 · 512 × 512 · SHA-256 `270098fd7801001cee777c89316389bbb34ad1517906e196ff302fbd9991c187`。**待補**：院徽對外使用的院內規定。
- `assets/body_atlas_clean.png`：首頁部位導覽圖（`index.html` 使用）· 864 × 1152 · SHA-256 `dda6caa533c130dfe5e38d0d26c089afd5f383cface2f864feabad2254ad16b4`。**待補**：原始來源連結與授權說明。
- `assets/body_atlas.jpg`：外層 `index.html` 的部位導覽圖仍在使用，不可刪除 · 864 × 1152 · SHA-256 `f89a2b84014c2f3cd99c2adcc2a2eba88442e03303a0f50f3c4471d3b1c07a0a`。**待補**：來源與授權。

## 成人左肘 · 2026-12-21

Mikael Häggström, M.D. 於 2017-10-29 公開同一人的左肘 [AP](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_elbow_by_anteroposterior_projection.jpg)（`assets/elbow_ap_film.jpg`，849 × 1138，SHA-256 `89cd1ca067ecfc2bf52f7b015b563043938b7801194df6cb993279ffae9dee38`）與[側位](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_elbow_by_lateral_projection.jpg)（`assets/elbow_lateral_film.jpg`，1086 × 1103，SHA-256 `00f9e12ee716e59c709bd6beaf1a91ba52c6ea315394256979b65e40e7b35b63`），兩者均為 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。保留 JPEG 全幅及原始方向，疊圖、截切及模糊只在畫布繪製。兩檔 SHA-256 同步固定於 [打包工具](tools/bundle_site_films.cjs)。側位沒有清楚側標，依來源確認左側。

[BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。採既有 v4.0 OBJ 99% 簡化包的左肱骨 FJ3262、橈骨 FJ3277、尺骨 FJ3286，量化至 0.1 mm，轉換座標系、縮放、分色、加註骨名。維持來源姿勢，不與病例配準。

依本次使用者指示，僅送出肘部兩套共 72 句專案自撰短句至 Microsoft 曉臻。24 段最終 MP3 皆為 zh-TW-HsiaoChenNeural。未外送原片、模型或專案檔。Clark’s 僅作定位文獻，沒有收錄書頁或教材插圖。仍限本機教學預覽。

## 右肩前後位 · 2026-12-21

- 主片為 RSatUSZ 的 [Ap CR shoulder.jpg](https://commons.wikimedia.org/wiki/File:Ap_CR_shoulder.jpg)，來源 PACS UniversitätsSpital Zürich，552 × 893。選用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。原始 JPEG 全幅不變，教材的局部放大、引線、遮罩、模糊效果及含主片的合成示意同採 CC BY-SA 4.0。保留原始 R。作者僅標示 AP，沒有指明旋轉或管球角度。
- 比較片為 Mikael Häggström, M.D. 的 [Anteroposterior glenoid (Grashey view) X-ray of a normal shoulder.jpg](https://commons.wikimedia.org/wiki/File:Anteroposterior_glenoid_(Grashey_view)_X-ray_of_a_normal_shoulder.jpg)，1193 × 1800，[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。側別依來源。和主片為不同個案，僅作投影觀察。沒有使用患者個資或私有影像。兩片已於 2026-12-22 停用，封存於 `archive/2026-12-22_shoulder_ap/`。SHA-256：主片 `e5b8f055a608bea35a26d442764cff5400effecce2b980ba88d535e79914b1cc`，比較片 `16927a1303eca61691e1048c3c2545bd4bd44df2060f11fd04b7315658d4c9d4`。
- [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。由既有第 4 版網格選取右肱骨 FJ3368、肩胛骨 FJ3384、鎖骨 FJ3362，量化、轉換座標、分色及加註。維持原始姿勢，未配準。
- Microsoft 曉臻僅接收使用者核准的 36 句自撰肩部教學短句。Clark’s 及其他文獻只供參考，未收錄書頁。站內院徽與音訊之對外利用仍須另行確認。

## 左腕 PA 與側位

Mikael Häggström 於 Wikimedia Commons 公開的同一成人左腕 [正位](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_wrist_by_dorsoplantar_projection.jpg)（`assets/wrist_pa_film.jpg`，690 × 2122，SHA-256 `74b612b1c562c91bfcc375139f1af0c37ceafbcf6ed07fa3497920eb101b4324`）與 [側位](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_wrist_by_lateral_projection.jpg)（`assets/wrist_lateral_film.jpg`，559 × 1756，SHA-256 `41350729d8c3f1bb7c680dce7cba58152cfc6cb4b1c65d38a7bbacad3c594dc0`），均為 CC0 1.0。兩張 JPEG 保留原方向與原尺寸，圈示及放大窗由網頁另繪。雜湊同步見 tools/bundle_site_films.cjs。

BodyParts3D, © The Database Center for Life Science, [CC BY 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)。tools/bundle_bones.py（`wrist`）選取 15 個左側骨面並量化，顏色和標籤由網頁加入。

## 右腕尺偏、橈偏

Mikael Häggström, M.D. [X-ray of dynamic scapholunate instability](https://commons.wikimedia.org/wiki/File:X-ray_of_dynamic_scapholunate_instability.jpg)（`assets/wrist_deviation_film.jpg`，SHA-256 `61e4ed9f3d822ea9b7babecf5b580baf96b7bb8006c52a4d94b50438bfc30a67`），[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。原圖 847 × 690，網站載入後按原始左右兩窗分開顯示，未翻轉。左窗 x=0–428 為尺偏，右窗 x=434–846 為橈偏。原圖雜湊同步見 tools/bundle_site_films.cjs。

BodyParts3D, © The Database Center for Life Science, [CC BY 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)。tools/bundle_bones.py（`right_wrist`）自右側原始網格選取 15 塊骨骼並量化。網站加入顏色、標籤與觀察視角。

## 肩關節 AP 外旋與內旋

Kadi R, Milants A, Shahabpour M. [Shoulder Anatomy and Normal Variants](https://doi.org/10.5334/jbr-btr.1467), Figure 1 A–B，2017（`assets/shoulder_rotation_film.jpg`，640 × 433，SHA-256 `228937c670fca6e16ea28116b83eaf5923f65ead12f8a1f275abe8d78b7131ca`），[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。保留期刊圖一原檔，網頁將上排 A（外旋）、B（內旋）分窗，另繪圈示與局部放大，不推定同一個案。骨模沿用原右肩 BodyParts3D。

### 新版踝關節 AP／側位

- 底片由 Mikael Häggström 於 2017 年公開，依 CC0 1.0 收錄原始 JPEG。原片方向與全幅保留，教學框與移動示意由網頁另行繪製。[正面](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_ankle_-_frontal.jpg)（`assets/ankle_ap_film.jpg`，728 × 1631，SHA-256 `c386843f8d030d49c2d56f4f748dda97286293888bbff15a03fbc245e60a4fac`）· [側位](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_ankle_-_lateral.jpg)（`assets/ankle_lateral_film.jpg`，932 × 1678，SHA-256 `21fe7a5e39ad71e37593d4b9ef522d844748bfde1ee55128b3db05aaae5336e0`）
- BodyParts3D, © The Database Center for Life Science, [CC BY 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)。從第 4 版選取右脛骨、腓骨、距骨及跟骨，保留原座標、量化並在網頁分色與加註。
- 同一案例的 [Mortise 原始 JPEG](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_ankle_-_15_degrees_internal_rotation.jpg)（`assets/ankle_mortise_film.jpg`，775 × 1515，SHA-256 `f613645118488cf4e0c91bc9e280c9552c418101fa8e3c9f66ceda91c7c76e8e`）亦由 Mikael Häggström 於 2017 年公開，採 CC0 1.0。來源標示為內旋 15 度，三方向對照保持各張原圖的方向與片幅。

### 新版足部 AP 與斜位

- 同一人右足兩張 2017 年影像由 Mikael Häggström 公開，依 CC0 1.0 收錄原始 JPEG。[足背至足底](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_right_foot_by_dorsoplantar_projection.jpg)（`assets/foot_ap_film.jpg`，1061 × 2431，SHA-256 `51b2160fe2b827d1e96b63baaf87ee51f892926da1a9ac725ffa86dd1c372801`）· [斜位](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_right_foot_by_oblique_projection.jpg)（`assets/foot_oblique_film.jpg`，1077 × 2029，SHA-256 `fad6242e57c74133c4915601d3eb12c1fc6ad0e9a58c38ca8901d24de6c38d56`）
- BodyParts3D, © The Database Center for Life Science, [CC BY 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)。從第 4 版選取右足 26 骨，量化座標，於網頁分色並加註。

## 右髖 AP

- Mikael Häggström, M.D.，[X-ray of a normal hip.jpg](https://commons.wikimedia.org/wiki/File:X-ray_of_a_normal_hip.jpg)（`assets/hip_ap_film.jpg`，SHA-256 `c2a06c9fc97eaf8043478cd78dbf31b1585260efb0a3899a372f9168b0c6b013`），[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。作者註明取得書面出版同意。教學採對側右髖裁片的公開 JPEG 全幅（1263 × 1071），另加網頁標註；無可見側標。
- [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。選取第 4 版右髖骨 FJ3152 和右股骨 FJ3365，座標量化至 0.1 mm，於網頁分色、加入標籤與觀察鏡位。
- Hip AP 的 36 句原創教學文字使用 Microsoft `zh-TW-HsiaoChenNeural` 合成 12 段旁白，音檔與同步字幕供本機離線播放。

## 左髖 AP 與側位

- Mikael Häggström, M.D.，[術前左髖 AP](https://commons.wikimedia.org/wiki/File:X-ray_of_idiopathic_avascular_necrosis_of_the_femoral_head_-_Anteroposterior.jpg)（`assets/hip_left_ap_film.jpg`，1151 × 1085，SHA-256 `99d9ced44cef8824ae44b12749737ff3ab0f34291bf186212c0dca11deb9f98e`）及[術前左髖側位](https://commons.wikimedia.org/wiki/File:X-ray_of_idiopathic_avascular_necrosis_of_the_femoral_head_-_Lateral.jpg)（`assets/hip_lateral_film.jpg`，983 × 1087，SHA-256 `40530e04a5cf0cb21774f3dc259535ae05c1c3936c5942b2c80c2cc9c11e3b16`），[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。作者記載已取得書面出版同意。照原公開 JPEG 保存，另加網頁標註。
- [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。第 4 版左髖骨 FJ3288 和左股骨 FJ3259，座標量化至 0.1 mm，再於網頁分色及加入觀察標籤。
- Hip Lateral 的 36 句原創教學文字使用 Microsoft `zh-TW-HsiaoChenNeural` 合成旁白，音檔與同步字幕供本機離線播放。

## 骨盆 AP

- Mikael Häggström, M.D.，[術前骨盆 AP](https://commons.wikimedia.org/wiki/File:X-ray_of_pelvis_with_idiopathic_avascular_necrosis_of_the_femoral_head.jpg)（`assets/pelvis_ap_film.jpg`，SHA-256 `de6888b41adb6cfb9928141afc81c388a7e2b276816a312ac2443aa6e9dfd9fb`），[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。作者記載取得書面出版同意。保留公開 JPEG 1283 × 1051 和原方向，網頁另加標註。上緣切到髂翼。對照使用已登錄的同例術前左髖 AP 局部。
- [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。第 4 版右髖骨 FJ3152、左髖骨 FJ3288、薦骨 FJ3393、右股骨 FJ3365、左股骨 FJ3259。座標量化至 0.1 mm，並於網頁分色和標註。
- 36 句原創教學文字由 Microsoft `zh-TW-HsiaoChenNeural` 合成離線旁白。

## 鼻竇 Waters、Caldwell 與側位

- `site_guided/assets/sinus_waters_film.jpg` · Ptrump16 · [原檔與授權](https://commons.wikimedia.org/wiki/File:Paranasal_sinuses_radiograph_occipitomental_projection.jpg) · 1096 × 870 · CC BY-SA 4.0 · SHA-256 `26bc2bbc7fe0c83bd2a3f8a912086744de0ef127757bcdea7d6d446243ae857a`
- `site_guided/assets/sinus_caldwell_film.jpg` · Ptrump16 · [原檔與授權](https://commons.wikimedia.org/wiki/File:Paranasal_sinuses_radiograph_occipitofrontal.jpg) · 1028 × 1137 · CC BY-SA 4.0 · SHA-256 `84ea566f133eb35ed824f64cc0422f8af0397dcce88c58a83b9d5f50a3821bce`
- `site_guided/assets/sinus_caldwell_low_film.jpg` · Ptrump16 · [原檔與授權](https://commons.wikimedia.org/wiki/File:Paranasal_sinuses_radiograph_%28occipitofrontal%29.jpg) · 987 × 943 · CC BY-SA 4.0 · SHA-256 `9957ae238e1876942f51231086321cb064e84e62b13bdadf1e1d6c1c6304c2f3`
- `site_guided/assets/sinus_lateral_film.jpg` · Ptrump16 · [原檔與授權](https://commons.wikimedia.org/wiki/File:Paranasal_sinuses_radiograph_lateral_projection.jpg) · 1231 × 1049 · CC BY-SA 4.0 · SHA-256 `ca85f733e371db0e3f7d0759c2f8f3bcfcb74cefe661a151e742125bb091d95b`
- `site_guided/assets/sinus_waters_open_film.jpg` · © Nevit Dilmen · [原檔與授權](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_CUK03_nevit.jpg) · 1784 × 2384 · CC BY-SA 3.0 · SHA-256 `8e07e943bc473d8da8aef4d902d93fac250c5ab70203c22595f13fdc4768c6fb`

[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。保留公開 JPEG 的原始像素與方向，引線由網頁另加，加註後的畫面沿用各片的授權。Ptrump16 的四張沒有寫是同一位病人，教材只稱「同一位作者」。張口 Waters 是另一位病人。骨模與頭顱兩課相同。

## 頭顱 PA 與側位

- `site_guided/assets/skull_pa_film.jpg` · © Nevit Dilmen · [原檔與授權](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_GZO04_nevit.jpg) · 1974 × 2486 · CC BY-SA 3.0 · SHA-256 `b813035abc1410ea25e021770271417fbafa43dffeb0bc612f952868c08e02e1`
- `site_guided/assets/skull_pa_high_film.jpg` · © Nevit Dilmen · [原檔與授權](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_CWW03_nevit.jpg) · 1974 × 2486 · CC BY-SA 3.0 · SHA-256 `8be5a6fcbc1cbf4591962d22f1635f243146ed53e193f58d084523be06920981`
- `site_guided/assets/skull_lateral_film.jpg` · Tomáš Vendiš · [原檔與授權](https://commons.wikimedia.org/wiki/File:Lat_lebka.jpg) · 1616 × 1760 · CC BY 3.0 · SHA-256 `0002971bd3e700d5254ddc9040c83971b99c7c3339d2a3e786ee2d6bdb7a9117`

[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。保留公開 JPEG 的原始像素與方向，引線由網頁另加，加註後的畫面沿用各片的授權。PA 與側位來自不同作者，不是同一組影像。兩張 PA 片是同一位作者，檔案頁沒有寫 PA 或 AP，也沒有寫是同一位病人。

- [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。`tools/bundle_bones.py`（`skull`） 選取頭骨 15 個網格，座標量化至 0.1 mm，網頁分色、整顆轉動並加註。

## 頭顱 Towne 與 SMV

- `site_guided/assets/skull_towne_film.jpg` · Hellerhoff · [原檔與授權](https://commons.wikimedia.org/wiki/File:Foramina_parietalia_in_Schaedelaufnahme_nach_Town_-_53jw.jpg) · 916 × 1098 · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) · SHA-256 94b0859728315b42f803f9fd0a566d745a7af0b38994949275361859c83f1afb
- `site_guided/assets/skull_smv_film.jpg` · Badki SD, Lohe V, Bhowate R, Kadu RP, Sune R, Wanjari MB. Conventional Radiology in Deep Seated Facial Hemangioma: A Case Report. Cureus 2023;15(2):e35186，圖 5 · [原文](https://pmc.ncbi.nlm.nih.gov/articles/PMC10030065/) · DOI 10.7759/cureus.35186 · 750 × 703 · Creative Commons Attribution License（文章頁未寫版本）· SHA-256 403053c545eedfee75acd6618b896259981d24f03b710dd24757bd65e0217f94

兩張都保留公開 JPEG 的原始位元組與方向，引線由網頁另加，加註後的畫面沿用各片的授權。SMV 片的黑色箭頭是原圖就有的。骨模與頭顱 PA、側位相同。

## 頭顱 Stenvers

- `site_guided/assets/skull_stenvers_film.png` · Case courtesy of Andrew Murphy, [Radiopaedia.org](https://radiopaedia.org/cases/55516), rID 55516，Stenvers view，DOI [10.53347/rID-55516](https://doi.org/10.53347/rID-55516) · 629 × 630 · [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)，限非商業教學 · SHA-256 c9bb4c4a5e2b9e1f62f1f540426ab4eb1eeead6cf82d8b72dbf211156f945ace

圖檔由使用者於 2026-12-24 提供，沒有附病例編號。病例編號先由 Claude 依尺寸與病例頁說明推定，使用者 2026-12-24 開病例頁核對，對「頁面上的那張 Stenvers，和你給我的是同一張嗎？」回覆「對」。保留原始位元組與方向，引線由網頁另加，加註後的畫面沿用相同授權。片上沒有側標，病例頁寫左側外耳道。骨模與頭顱 PA、側位相同。

## 下顎骨斜側位

- `site_guided/assets/mandible_oblique_film.png` · Case courtesy of Ian Bickle, [Radiopaedia.org](https://radiopaedia.org/cases/76412), rID 76412，DOI [10.53347/rID-76412](https://doi.org/10.53347/rID-76412) · 564 × 630 · [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)，限非商業教學 · SHA-256 ef32e2a82bba31fdcafe6e3ae157d2cdb3db7cf1149997b82d968baa7526c358

圖檔和病例編號由使用者於 2026-12-24 提供。方向沒有改，引線由網頁另加，加註後的畫面沿用相同授權。側標是 R。骨模與頭顱 PA、側位相同。

## 頭顱 AP

- `site_guided/assets/skull_ap_film.png` · Case courtesy of Amanda Er, [Radiopaedia.org](https://radiopaedia.org/cases/165713), rID 165713，DOI [10.53347/rID-165713](https://doi.org/10.53347/rID-165713)，2023-03-31 發布 · [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)，限非商業教學 · 627 × 630 · SHA-256 604eb481b6b06b2af37d6503442513e65cfaaa6c5502f8b73d2d41de576ab3a9

圖檔和病例編號由使用者於 2026-12-24 提供。方向沒有改，引線由網頁另加，加註後的畫面沿用相同授權。側標是 R。第 12 章對照的是頭顱 PA 課的 `skull_pa_film.jpg`（Nevit Dilmen，CC BY-SA 3.0）。

## 鼻骨側位

兩張都是 © Nevit Dilmen，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)，2026-12-24 經使用者同意後從 Wikimedia Commons 下載。

- `site_guided/assets/nasal_lateral_film.jpg` · [原檔與授權](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_JKM05_nevit.jpg) · 2384 × 1784 · SHA-256 3552101b92c8ca683f24ebddd17e22fdad71b8a00c0208f4ac3f5a35a7f60b9d
- `site_guided/assets/nasal_fracture_film.jpg` · [原檔與授權](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_NJR06_nevit.jpg) · 1157 × 1543 · SHA-256 8fc79d89f18fbbaed37659db691a0a0a0b1fba780411148e9e024329be93f923

保留原始位元組與方向，引線由網頁另加，加註後的畫面沿用相同授權。主片沒有側標。對照片的「Nasal bone fracture」是作者在檔案頁的註記。骨模與頭顱 PA、側位相同。

## 乳突 Schuller

三張都來自 Popescu 等，2024，J Clin Med 13(22):6791，[PMC11594670](https://pmc.ncbi.nlm.nih.gov/articles/PMC11594670/)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。2026-12-25 經使用者同意後下載。

- `site_guided/assets/mastoid_schuller_film.jpg` · 圖 1 · 690 × 532 · SHA-256 69bb4d793625bcfff00e1f800f6d7b11094332017ef3fd62966fd08324013171
- `site_guided/assets/mastoid_other_film.jpg` · 圖 2 · 715 × 597 · SHA-256 0c7d4a95455808cd84882560ba7c447240c9c25ac96111608ee8528a8397a0c8
- `site_guided/assets/mastoid_split_film.jpg` · 圖 9 · 730 × 733 · SHA-256 ec6cd63c325504555cdceec369f81c08b2c91c889c557d95e68168c5e021f7e1

保留原始位元組與方向，引線由網頁另加。三張都沒有側標，不是正常片。骨模與頭顱 PA、側位相同。

## 頸部軟組織 AP、側位

三張都是 © Nevit Dilmen，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)，2026-12-25 經使用者同意後從 Wikimedia Commons 下載，各 1974 × 2486。

- `site_guided/assets/neck_soft_ap_film.jpg` · [原檔與授權](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_HYZ05_nevit.jpg) · SHA-256 fafda3475c470e01e05a95f6e56a301b91705082a31a9d27f8e9b201c59bb6ec
- `site_guided/assets/neck_soft_lateral_film.jpg` · [原檔與授權](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_HZA05_nevit.jpg) · SHA-256 b68c0a0192e2fdf34020ab8a4ba6dd7c7dbdfe30c892c7d5a9151b893e8fdc70
- `site_guided/assets/neck_calcium_film.jpg` · [原檔與授權](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_GVI04_nevit.jpg) · 喉部白點的對照片 · SHA-256 c62e01cbdc2fd8fd544ad8c7409c8e033158d0092ba212fb7a325b157b9b9060

保留原始位元組與方向，引線與黃圈由網頁另加，加註後的畫面沿用相同授權。骨模 `data/neck_anatomy.js` 來自 BodyParts3D，授權與頭骨模型相同：C1–C7、T1、舌骨（FJ3201）、氣管、胸骨柄、左右鎖骨，共 13 個網格。

## 下顎骨 PA、TMJ、顴弓

下顎骨 PA 的主片是頭顱 PA 課的 `skull_pa_film.jpg`（Nevit Dilmen，CC BY-SA 3.0），見頭顱一節。其他原片如下，授權都是 [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)，限非商業教學。

- `site_guided/assets/mandible_fracture_film.png` · Case courtesy of Andrew Murphy, [Radiopaedia.org](https://radiopaedia.org/cases/54433), rID 54433 · 546 × 630 · SHA-256 62b1c9cdfa501e9324382d1c6e29c686dfb49d1994d7ef3b18604a2fcd2fdd13
- `site_guided/assets/tmj_closed_film.png` · Case courtesy of Gni Liew, [Radiopaedia.org](https://radiopaedia.org/cases/165961), rID 165961 · 408 × 645 · SHA-256 9a4d13699f8c1b6af665c9ae854792341c3b038e1a63fcd9936815e940c520ab
- `site_guided/assets/tmj_open_film.png` · 同上 · 403 × 641 · SHA-256 f55fb50cf5badded7095270876f9063b395c70efbf04149a51b7aca2215be1a5
- `site_guided/assets/tmj_left_open_film.png` · 同上，左側 · 412 × 643 · SHA-256 15c38889a1f01930277dd8f08042136eb2ab141930708a5e8e3a570468fd5be8
- `site_guided/assets/zygoma_smv_film.png` · Case courtesy of Andrew Murphy, [Radiopaedia.org](https://radiopaedia.org/cases/48597), rID 48597 · 630 × 374 · SHA-256 0f2b84500f7d2f4117ac9070cfaf2c2352519f64207100b41e0b788c83eb550f

圖檔和病例編號由使用者於 2026-12-24 提供。方向沒有改，引線由網頁另加，加註後的畫面沿用相同授權。骨模與頭顱 PA、側位相同。

## 頸椎公開原片

四張同例公開 JPEG 採 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)，以 Commons 公開版本接入。

- `site_guided/assets/cspine_ap_film.jpg` · Stillwaterising · [原檔與授權](https://commons.wikimedia.org/wiki/File:Cervical_Xray_Lower_AP_View.jpg) · 1349 × 1534 · SHA-256 `106859c8fd7ae886a929aeb68a1cfdcda4e1d59a6ab5cc009772440114a85342`
- `site_guided/assets/cspine_lat_film.jpg` · Stillwaterising · [原檔與授權](https://commons.wikimedia.org/wiki/File:Cervical_Xray_Lateral_View.jpg) · 1470 × 2008 · SHA-256 `cbdf31446d58873a7cd0060991708c376222977413069b4cf9a90bcbbde49d9f`
- `site_guided/assets/cspine_flex_film.jpg` · Stillwaterising · [原檔與授權](https://commons.wikimedia.org/wiki/File:Cervical_Xray_Extension_view.jpg) · 1411 × 2003 · SHA-256 `e4138417cd664731ce15c82e207e84fea41a077029d0a415e6744ca9ed743e52`
- `site_guided/assets/cspine_ext_film.jpg` · Stillwaterising · [原檔與授權](https://commons.wikimedia.org/wiki/File:Cervical_Xray_Extension.jpg) · 1386 × 2008 · SHA-256 `942a5017510a0c8776aabfdbb587ebdd78b69da37e3d8845457a09d6b4f6e433`

### 頸椎 AP 斜位

- `site_guided/assets/cspine_obl_rpo_film.png`（201 × 349，SHA-256 `de096429e4d9bdf7948feceda94ea8b77f919b6f1bbf2abd5cb9c6dcd3338657`）與 `site_guided/assets/cspine_obl_lpo_film.jpg`（180 × 286，SHA-256 `c43884f05f040990341e476e3b18a73b2cd79ed9ef386f3e2fe6d7dd0bdb8f1a`）取自 Sefiana Nurul Hikmah、Amril Mukmin、Ayu Mahanani（2025），*Prosedur Pemeriksaan Radiografi Vertebrae Cervical pada Kasus Phlegmon di Instalasi Radiologi RSUD Kota Yogyakarta*，JURRIKE 4(1)，294–307，正文第 302 頁圖 2c、2d。原圖圖說署名為 RSUD Kota Yogyakarta 放射科。[文章與授權](https://doi.org/10.55606/jurrike.v4i1.4997) · [圖 2](https://prin.or.id/index.php/JURRIKE/article/download/4997/3829/16371#page=9)
- 改作及擷取檔沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。從出版 PDF 分離兩格影像，保留像素大小、方向與側標。RPO 另遮蔽片緣文字並轉存 PNG。LPO 為 PDF 內嵌 JPEG，圖說與頁面上的箭頭留在來源 PDF。

- `site_guided/data/cspine_anatomy.js` 選取專案內既有 Z-Anatomy / BodyParts3D C1–T1 網格。保留原始頂點、索引及相對姿勢，網頁僅換算單位、置中及切換相機。骨模衍生資料採 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。[Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) · [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)

- hand_pa_film.jpg 及內嵌副本 · Mikael Häggström · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_hand_by_dorsoplantar_projection.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · 1466 × 2082 · SHA-256 `fc625315086c915ab0170a6bcb1fc93ffc58ab1cd2bdf331ec2710ee03192b35` · 原片未改。

- hand_oblique_film.jpg 及內嵌副本 · Mikael Häggström · [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:X-ray_of_normal_hand_by_oblique_projection.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · 1003 × 2098 · SHA-256 `c9f8c5a86b6567bc87345bca089708ed667429e857d3e03d39d1d663ec1135a5` · 原片未改。

- 手指與拇指六課另用下列 Wikimedia Commons 原片，2026-12-23 下載，經使用者同意使用與裁切。保留方向與側標，沒有鏡射、修圖或改比例。裁切檔只切出單格，轉存灰階 PNG，沿用原授權。內嵌副本在 `data/` 同名檔。
  - `finger_index_lateral_film.jpg` · Hellerhoff · [Ausriss der volaren Platte des Mittelgliedes D2](https://commons.wikimedia.org/wiki/File:Ausriss_der_volaren_Platte_des_Mittelgliedes_D2_27M_-_CR_seitlich_-_001.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) · 1209 × 1965 · 原始位元組未改 · SHA-256 9ea619ca9b4e3de6e8461f579b1aeddf21372b4a2bd2a77f6fd2d0690a0e8d89
  - `finger_middle_lateral_film.png`、`finger_middle_pa_film.png` · Hellerhoff · [Finger luxation pre and post](https://commons.wikimedia.org/wiki/File:Finger_luxation_pre_and_post.png) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) · 269 × 1016、254 × 1016 · 由四格圖切出復位後兩格（x 524–793、808–1062，全高）· SHA-256 1fe19c94f3bf79dfd0a64b39e81c213c59e38b3a32f44a6c9ab05a311797dec3、66107698707ca721ff14bea2497eb596f1518591fd2081b4a9fb34e713a138d4
  - `finger_fan_lateral_film.jpg` · © Nevit Dilmen · [Medical X-Ray imaging PTL06](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_PTL06_nevit.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) · 1974 × 2486 · 原始位元組未改 · SHA-256 552396d49f6e5a6c245a6416b29bc8c333649887ca0a50385f6e640a82b67e6c
  - `finger_little_pa_film.png`、`finger_little_oblique_film.png` · Hellerhoff · [Nutritialkanal Grundphalanx D5](https://commons.wikimedia.org/wiki/File:Nutritialkanal_Grundphalanx_D5_33M_-_CR_-_001.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) · 651 × 1419、543 × 1419 · 由兩格圖切開（x 0–651、651–1194，全高）· SHA-256 4f2336b4272430b9519f353ff274f286ec113e5f59c2e827f92d6d4339b1face、40e4f564d08155092757c7b6fd27c72b6bb0a0920eeb29c643067d05f55526f3
  - `thumb_ap_film.png`、`thumb_lateral_film.png` · Hellerhoff · [Verletzung Daumengrundglied](https://commons.wikimedia.org/wiki/File:Verletzung_Daumengrundglied_mit_Flex_57M_-_CR_-_001.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) · 537 × 1420、571 × 1420 · 由兩格圖切開（x 0–537、540–1111，全高）· SHA-256 d175ad7fe6685fd0adb067f961662d9734bbb3289381936d8f95de1cfd227ad4、02589a4567def83dcda8b9609cba852140b4f5f61f5fb2238eeccafc51332405

- hand_anatomy.js · 左手 27 骨，重新打包自 [BodyParts3D, © DBCLS](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · CC BY 4.0。

### L-Spine 候選片（僅本機審稿，尚未上站）

FitBro，Wikimedia Commons，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。預覽僅等比縮小，同授權。以下為原始尺寸與 SHA-256。

- [AP lumbar xray.jpg](https://commons.wikimedia.org/wiki/File:AP_lumbar_xray.jpg) 1947 × 2315，6df946bc99b27df3710f999a09629967afc63c44f6d33c2c0be2bb3e64dec4f6
- [Lateral lumbar x ray.jpg](https://commons.wikimedia.org/wiki/File:Lateral_lumbar_x_ray.jpg) 2212 × 2536，6e5558ae3d327472b5fa827bb7c602b7baeaf91aeb611a8bd70ecf158566bd65

### L-Spine 第二組候選片（僅本機審稿）

Couraco，Wikimedia Commons，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)，原圖未修改。SHA-256 如下。

- [LWS ap.jpg](https://commons.wikimedia.org/wiki/File:LWS_ap.jpg) 521 × 924，fe6dacbd427f8ed11e2f910426fbab76461ae8076d4bc4a200168d308f376005
- [LWS seitlich.jpg](https://commons.wikimedia.org/wiki/File:LWS_seitlich.jpg) 540 × 919，a2d1bb1d2bf0be71c3bbf5865becf62adea63540cf7d2b54c111141d78c48498

### L-Spine 站立屈伸圖（已撤選，僅留來源紀錄）

Shih-Hsiang Chou、Sung-Yen Lin、Po-Chih Shen、Hung-Pin Tu、Hsuan-Ti Huang、Chia-Lung Shih、Cheng-Chang Lu（2021），[J. Clin. Med. 10, 3984，Figure 2](https://www.mdpi.com/2077-0383/10/17/3984#fig2-jcm-10-03984)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。[原圖](https://mdpi-res.com/jcm/jcm-10-03984/article_deploy/html/images/jcm-10-03984-g002.png) 3180 × 1687，SHA-256 68697e4c692ec8c41c0e5c6be50decb9e815c083675a1a6b6beb22f219fdede7。預覽等比縮小，標線為原作者所加。

### L-Spine 側臥候選圖（本機審稿）

E. S. Mills、J. C. Wang、M. K. Richardson 等，European Spine Journal 34, 148–155 (2025)，[Figure 1，僅 C 為側臥](https://link.springer.com/article/10.1007/s00586-024-08493-2/figures/1)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。[原始組圖](https://media.springernature.com/full/springer-static/image/art%3A10.1007%2Fs00586-024-08493-2/MediaObjects/586_2024_8493_Fig1_HTML.png) 3047 × 1576，SHA-256 89d172693d817fd7ef0ff410bc4b7e107d5a0ab9457b8a36af23180c47df00fb。原檔不變，本機預覽只顯示 C 區，可切換全圖。

### 腰椎側臥屈伸局部圖（僅供查核，未選為原片）

Rungthip Puntumetakul、Pongsatorn Saiklang、Weerasak Tapanya、Thiwaphon Chatprem、Jaturat Kanpittaya、Preeda Arayawichanon、Rose Boucaut（2021），[IJERPH 18, 7811，圖 2](https://www.mdpi.com/1660-4601/18/15/7811#fig2-ijerph-18-07811)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。[公開研究組圖](https://mdpi-res.com/ijerph/ijerph-18-07811/article_deploy/html/images/ijerph-18-07811-g002.png) 3295 × 1676，SHA-256 bc882d3f2f04fbbfc41569f20fc7e7dc430214f17d0027da0a18dd0bb888d9a7。預覽等比縮小，原作者已加測量線與擺位示範。

### 腰椎六方向同例候選（本機審閱）

Tetsu Arai、Koichi Sairyo、Isao Shibuya、Ko Kato、Akira Dezawa，2013，[Multilevel Direct Repair Surgery for Three-Level Lumbar Spondylolysis](https://doi.org/10.1155/2013/472968)，Case Reports in Orthopedics 472968，第 2 頁圖 1、2。原文第 1 頁載 Creative Commons Attribution（CC BY）。[PMC 出版原檔](https://pmc-oa-opendata.s3.amazonaws.com/PMC3625543.1/PMC3625543.1.pdf) SHA-256 fa308af0024895cb8c0be5bbf86569244b0b47fbefc0a56140c4e4ac2341178d。按原圖邊界以 600 dpi 分格轉 PNG，未鏡射。非 DICOM。下表是分格原檔。

2026-12-23 依使用者（放射師）指示，網站用副本把角落的日期、疑似檢查編號、頁碼與顯示參數用黑塊遮蔽，其餘像素不變。Rt、L3、反寫的「後」字、箭頭與比例尺保留。後伸片沒有這類文字，沒有修改。教材頁已註明遮蔽。發行前仍須核對素材授權，以及 Git 歷史裡遮蔽前的圖片。

|圖號|檔名|尺寸|SHA-256|
|---|---|---|---|
|1a|ap.png|1098 × 1421|e4da6fd06c40e21469db7d69aa7303de982110ce27dcd8417bb86dd4722eec5e|
|1b|right.png|938 × 1423|12a3026098e8b4533441ca3845cb1270424fab251d5ae8669ed0a7c6ee57517a|
|1c|left.png|841 × 1423|b8ccb7f0f5aa8ba06917d7d67a4658a980eee1d303b4e6000ea184091ead0edf|
|2a|flex.png|1125 × 1423|ccb4a764259e352eeb448dbbd355b83b8f1af1ac7d0701983aaf5c9eef892f9c|
|2b|lat.png|1029 × 1423|d451529d59ac3193df4222563d7a8387dda8a3e5bc8199b3004c2b8da8143c77|
|2c|ext.png|949 × 1423|d3b68fddb79a5b930ebde6a7da9caa6839a326f4c2eebe1b0115314ad2732d04|

網站用副本：

|圖號|檔名|SHA-256|
|---|---|---|
|1a|lspine_ap_film.png|5754672e4216503a4c89e258431c1f8f4c0cfc710e63b592a12cd2e6c296f284|
|1b|lspine_rpo_film.png|1f4de4ca62d55ed0de8133f12a599b8fe810f7a37109ff5cfd7a83eb1ef2e639|
|1c|lspine_lpo_film.png|ea3f31e536807792161185d5badd934a3b19e00947799e947d2e73b372988b0e|
|2a|lspine_flexion_film.png|dfc3c9a734a4708bfbfd72667aab8100f5e0d4c05482004cd5d6f0c8c5745462|
|2b|lspine_lat_film.png|cd67863f95ec07ac4364ddd3e11519357faa97ed972c8394a4992a62989500ad|
|2c|lspine_extension_film.png|d3b68fddb79a5b930ebde6a7da9caa6839a326f4c2eebe1b0115314ad2732d04|

## 股骨與小腿 AP、側位

八張原片作者都是 Nevit Dilmen，Wikimedia Commons，2011 年，採 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。以 `sips -Z 1200` 全幅等比縮小，沒有翻轉、裁切、拼接或更改側標。引線由網頁另加，含引線的改作圖同樣採 CC BY-SA 3.0。

|檔案|內容|原檔|尺寸|原檔 SHA-256|教學副本 SHA-256|
|---|---|---|---|---|---|
|`femur_ap_film.jpg`|左股骨 AP 膝端|[MMH05](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_MMH05_nevit.jpg)|2035 × 2486 → 982 × 1200|`df987a4578623243b4ee84a0d2a984cbfd849931140f3600d70a07c77fb3183f`|`35bc79b3a00834556d30e36b8ad20275c861d9a3738f95a7c7a7adb9246abd0d`|
|`femur_ap_hip_film.jpg`|左股骨 AP 髖端|[EPD04](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_EPD04_nevit.jpg)|2035 × 2486 → 982 × 1200|`441715929bb8d9f30a78991e62abd1fb39df5fdba1b91d9934759746e79d6e2d`|`5a087cf7ac31dd8f8f697cd6750c44ddf402d1c0a5cef9a036fb0292f74a120e`|
|`femur_lateral_film.jpg`|左股骨側位膝端|[KXL05](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_KXL05_nevit.jpg)|1974 × 2486 → 953 × 1200|`95fc4c842a141a1d3a1cb835c5555fb78cbecd520db9e8b43e5eb4608871879a`|`6d13ede502481de50a205d812102ec3347b522e44bc7847eb4293c92b74b21d2`|
|`femur_lateral_shaft_film.jpg`|左股骨側位骨幹|[EPE04](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_EPE04_nevit.jpg)|2035 × 2486 → 982 × 1200|`eacfe60dc399213dc7b0512cc7fd1bc61203bc1cb8865b14ef3a3fb3a369e715`|`8cf98351993fae40a975deb815fb26a24270eec37dbeff8911324a84ea5dc7f3`|
|`leg_ap_film.jpg`|右小腿 AP 膝端|[OOJ06](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_OOJ06_nevit.jpg)|2035 × 2486 → 982 × 1200|`4a0ca82bb6e7528a5d0196729b30e1ab1ab127ad4adeaf2a0bc42e050b698808`|`5a593fbcf3f68c6025d7a7a0b05a6fa3023cf250577722bf6bbf36c5ffdfd3d1`|
|`leg_ap_ankle_film.jpg`|右小腿 AP 踝端|[PWW06](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_PWW06_nevit.jpg)|2035 × 2486 → 982 × 1200|`a09de1c69fabb97f2806efbb7735870711a85c8a5135eb392a63ca5cdf880de8`|`810061e2ceaf7877a2b08b68089cba84f27a1af0f768961f837f6cbda05da815`|
|`leg_lateral_film.jpg`|右小腿側位膝端|[OOK06](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_OOK06_nevit.jpg)|2035 × 2486 → 982 × 1200|`88949c07acfc7fadd3b6787e12b517ddcae8d6b23efc873e29050c6e0c509262`|`73f2cef17d3854d1c5c5f943655d4a87d7c2faa283bb915880155f536eecfc62`|
|`leg_lateral_ankle_film.jpg`|右小腿側位踝端|[PWX06](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_PWX06_nevit.jpg)|2035 × 2486 → 982 × 1200|`f2241f4907b3017869c6e958f1e7c459c8f1587d2d4fde0125ef1dc2eaec24d4`|`b80bfe1c14553e41d437a17b72556635391bc54d75f2f8aabb825c68a0fca073`|

- 作者沒有寫投照方向、年齡、診斷，也沒有寫是同一位病人。`KXL05` 上緣的字和條碼是影像板序號，不是病人資料。
- [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。`tools/bundle_bones.py`（`femur`、`leg`） 選取左股骨組 9 個、右小腿組 6 個網格，座標量化至 0.1 mm，網頁分色、轉動並加註。

### 前臂與肱骨

Nevit Dilmen 於 2011 年自行拍攝，上傳 Wikimedia Commons，採 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。原檔 2035 × 2486，2026-12-23 下載。教學版等比縮成 982 × 1200，保留全幅、方向和 R 標記，沒有鏡射或裁切。網頁上的標線是另加的，標註後的畫面同樣採 CC BY-SA 3.0。作者沒有寫投照方向、年齡或診斷。

|檔案（JPEG 與內嵌 JS）|內容|來源|原檔 SHA-256|教學版 SHA-256|
|---|---|---|---|---|
|`site_guided/assets/forearm_film.jpg`|前臂 AP 與側位，同一張|[PTT06](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_PTT06_nevit.jpg)|`9b57e0d409dc108dc8e172c5e924e41f44e86a7ade8c961bdea2d43a1f0cca9f`|`a6e9dee357e02ab2704549114e877a19b63e5812de343d12d7ffb77a4ac1c3c9`|
|`site_guided/assets/humerus_ap_film.jpg`|肱骨 AP|[MYD06](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_MYD06_nevit.jpg)|`a9534f8507febe08741f5ed492f99fb9607c42f33d6835aa8dcf0d00e38271c4`|`2bc95d6568bd48449462e321b5198fed8311fbcf63e39d03622fcaafe819e610`|
|`site_guided/assets/humerus_lateral_film.jpg`|肱骨側位|[MYC06](https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_MYC06_nevit.jpg)|`27727cfe842542d1fcee553dc27f42b77f3855efc09cfcafcfacec99cf78feaa`|`56d2d019e4e481d540c3eb293724ef5b77f07fc633af297d0e482678d429b09d`|

- `site_guided/data/forearm_anatomy.js`、`humerus_anatomy.js` · 右側上肢骨，由 `tools/bundle_bones.py`（`forearm`、`humerus`） 重新打包自 [BodyParts3D, © DBCLS](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · CC BY 4.0。沒有鏡射，骨面形狀沒有改。
- 前臂與肱骨四課的旁白為 199 句自撰教學短句，使用者於 2026-12-23 同意後送 Microsoft `zh-TW-HsiaoChenNeural` 合成 48 段。沒有外送原片、骨模或專案檔。

### T-spine 側彎已撤選預覽（未納入播放器）
Ebrahim Ameri, Hamid Behtash, Bahram Mobini, Farzad Omidi-Kashani (2008). [Radiographic outcome of surgical treatment of adolescent idiopathic scoliosis in males versus females, Figure 1](https://doi.org/10.1186/1748-7161-3-12). [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). PMC2538499，1748-7161-3-12-1.jpg，600 × 793，未改圖。SHA-256 739100b2da7a258bb62a7c33f47490a02e629cc1797749864cad26645daa2571。

### 胸椎審閱稿 · 站立雙平面對照
Nicolas Comte, Sergi Pujades, Aurélien Courvoisier, Olivier Daniel, Jean-Sébastien Franco, François Faure, Edmond Boyer (2023). [Multi-Modal Data Correspondence for the 4D Analysis of the Spine with Adolescent Idiopathic Scoliosis, Fig. 2](https://doi.org/10.3390/bioengineering10070874). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [bioengineering-10-00874-g002.png](https://mdpi-res.com/bioengineering/bioengineering-10-00874/article_deploy/html/images/bioengineering-10-00874-g002.png)，3320 × 1950，SHA-256 fbf1c8b74f3f6dbd90255eb9ec0aad0692307dff8d494cbc89df95f404bb3140。審閱稿分格顯示圖 2a，未鏡射或加標。

### Flat Foot Lateral
- Polichetti C et al., [Adult Acquired Flatfoot Deformity: A Narrative Review about Imaging Findings](https://doi.org/10.3390/diagnostics13020225), Diagnostics 2023, 13, 225, Figs. 5–6. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). PMC9857373.1 diagnostics-13-00225-g005/g006.jpg，原圖未鏡射，紅線原有，另疊導讀引線。2026-12-23 依使用者（放射師）指示，網站用副本遮蔽 b 圖右緣被裁切的「sott…」字樣，並重新存成 JPEG。`assets/flat_fig5_film.jpg`（657 × 839，SHA-256 `3cbf2e3aa9c50952dd44542cbc5ecefa2616fc22b427dc3d2df42df65cca08bc`）、`assets/flat_fig6_film.jpg`（656 × 872，SHA-256 `f3608bf6fd0030d17c181de7b979bfb80d0ab0eb04d6e534f8f3e2ddd959406f`）及其內嵌副本與工作單預覽。
- BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. [來源](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)，沿用右足模型。
- [Xu 等，圖 1](https://doi.org/10.1111/os.14054) 為 CC BY-NC-ND 4.0，僅連結，未收錄圖檔。

### 胸椎 AP 與 Lateral 正式播放器選片
IanWhyte，Wikimedia Commons，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。原始 PNG 未改動，保留原側標。兩張均為 DISH 病例，無同例依據。舊審閱稿的研究定位點影像未納入播放器。

- [Thoracic spine AP.png](https://commons.wikimedia.org/wiki/File:Thoracic_spine_AP.png) · 453 × 943 · assets/tspine_ap_film.png · SHA-256 c0848abc962aa20b8cd36404986725f4410986e215ebfc8d81b3abea1b55e2ec
- [Thoracic spine Lat.png](https://commons.wikimedia.org/wiki/File:Thoracic_spine_Lat.png) · 722 × 929 · assets/tspine_lat_film.png · SHA-256 d4dac196ed9efb21592488148355e054f0f5ca0d78b07d2407313d958a31dc6b

骨模取自 [BodyParts3D © DBCLS](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)，CC BY 4.0。tools/bundle_bones.py（`tspine`）選取 C7、T1–T12、L1 及 12 對肋骨，轉為離線網格並加入位置示範。

胸椎側位候選，未納入播放器。Jmarchn，[Forestier's disease, X-ray of thoracic column.jpg](https://commons.wikimedia.org/wiki/File:Forestier%27s_disease,_X-ray_of_thoracic_column.jpg)，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)，1315 × 2271，原檔未改。SHA-256 如下。
c3f4d3ebd499a015e565730a1333d5b0bb0d1eb8f02bdb2ffa7e9c00fc5a133c

### 雙膝站立 AP 與側位

- Jamal & Shaqroon (2025), Cureus 17, [Figure 1 A–C](https://pmc.ncbi.nlm.nih.gov/articles/PMC12067497/#FIG1)，PMC12067497。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。重度雙膝退化病例。`assets/standing_knee_film.png`，750 × 750，SHA-256 ac08bc077f897c97dbfa8e556ac5ddd0cd3b485b1deca218f9915796387fd794。由使用者提供，沒有和期刊原檔逐位元比對。播放時分成三幅，未鏡射、未改側標，另疊導讀引線。
- 左膝骨模 `data/standing_left.js` 與右膝骨模：BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International。[來源](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)。由 `tools/bundle_bones.py`（`standing_knee`） 量化打包。

### 尾骨 AP 與 Lateral

- 主片：Case courtesy of Daniel J Bell, [Radiopaedia.org](https://radiopaedia.org/cases/coccygeal-fracture), rID 66293，DOI [10.53347/rID-66293](https://doi.org/10.53347/rID-66293)。[CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)，限非商業教學。使用者於 2026-12-23 提供圖檔，同日開頁核對畫面、尺寸與授權頁。作者判讀第一尾椎骨折。
- `assets/coccyx_ap_film.png` · 630 × 427 · 影像編號 46559070 · 無側標 · SHA-256 1c4351b7c6a95ee89e498871d220b4c6ce8d68d5088ecacf3a3c151ea1d5d253
- `assets/coccyx_lat_film.png` · 494 × 630 · 影像編號 46559069 · 無側標 · SHA-256 0dd98e053098ca1010528f9e1c08f0c4a47bfd5664e5ae97da685bcde76d29e0
- 範圍片：Jmarchn，[X-ray of coccyx fracture](https://commons.wikimedia.org/wiki/File:X-ray_of_coccyx_fracture.jpg)，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)，另一位病人。`assets/coccyx_range_film.jpg` · 891 × 820 · 無側標 · SHA-256 561b6f5a8becaf3adfa3bd3a0ca5fdd77920441793cee8e7733005a11584d7b6
- 三張都沒有鏡射、裁切或補側標，播放時另疊導讀引線。`data/coccyx_*_film.js` 是同一檔案的離線內嵌版。
- 骨模沿用 `data/lspine_anatomy.js`：BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International。[來源](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)。
- 兩課旁白為 75 句自撰教學短句，使用者於 2026-12-23 確認後送 Microsoft `zh-TW-HsiaoChenNeural` 合成 24 段。沒有外送原片、骨模或專案檔。

### 肋骨 RAO 與 LAO

- Case courtesy of Dalia Ibrahim, [Radiopaedia.org](https://radiopaedia.org/cases/210356), rID 210356, [Normal ribs series](https://doi.org/10.53347/rID-210356)，2025-04-27 發布。使用者於 2026-12-23 提供兩張 PNG、來源網址與病例頁引用資訊。
- **待核對：兩張片在頁面上的投照標題與影像編號。** 病例頁拒絕自動讀取，沒有核對影像是否與來源頁相同，也沒有核對授權頁。依專案既有紀錄，Radiopaedia 影像為 [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)，限非商業教學。
- `assets/ribs_rao_film.png` · 577 × 630 · 側標 L · SHA-256 ba57e5b602d2736d66bb31eca7ab3430d167f523fa94046e816bf317371a1d70
- `assets/ribs_lao_film.png` · 595 × 630 · 側標 R · SHA-256 cae9027392ca18ede2a277f7914ed32d4f850fc3ba6138d3acc4c5e8ed4dc6f0
- 兩張都沒有鏡射、裁切或改側標，播放時另疊導讀引線。
- 骨模 `data/sternum_anatomy.js`：BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International。[來源](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)。由 `tools/bundle_bones.py`（`sternum`） 打包胸骨、第 1–7 肋軟骨與橫膈。脊椎與肋骨沿用 `data/tspine_anatomy.js`。
- 兩課旁白為 76 句自撰教學短句，使用者於 2026-12-23 確認後送 Microsoft `zh-TW-HsiaoChenNeural` 合成 24 段。沒有外送原片、骨模或專案檔。

### 腹部左側臥 AP

- `assets/abdomen_lld_film.png` · Hellerhoff · [Perforation bei Coloskopie LSL.png](https://commons.wikimedia.org/wiki/File:Perforation_bei_Coloskopie_LSL.png) · 1198 × 984 · CC BY-SA 3.0 · SHA-256 `6e3b240d87178e2f1bd17a311aa228fec715cf943301e7950a113897c38c10c8`
- `assets/abdomen_lld_supine_film.png` · Hellerhoff · [Perforation bei Coloskopie.png](https://commons.wikimedia.org/wiki/File:Perforation_bei_Coloskopie.png) · 1186 × 1274 · CC BY-SA 3.0 · SHA-256 `073f93280252a74c1e22c1976ecdea8554f1a1013031e0972c00a5ed88177149`
- [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。使用者 2026-12-23 同意下載。保留原始像素、方向與片上字樣，引線由網頁另加，加註後的畫面沿用同一授權。兩個檔案頁互列為同一病例。
- 骨模 `data/liver_anatomy.js`：[BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), © The Database Center for Life Science licensed under CC Attribution 4.0 International。[bundle_decubitus.py](tools/bundle_decubitus.py) 選取八個肝臟分段，簡化至 3 mm 格點。其餘骨骼與臟器沿用 `data/abdominal_anatomy.js`。

### 髕骨軸位 Merchant 法

- 主片：Na, Yang, Seo, Lee, Seon (2022), Knee Surgery & Related Research, [Figure 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC9590198/)，[DOI](https://doi.org/10.1186/s43019-022-00170-2)，PMC9590198。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。`assets/knee_merchant_film.jpg` · 1592 × 560 · SHA-256 `da0dad41563f56404a297de1f6d92c4ef6906923dbaa721bddd6405aa1cb4634`。保存整張圖 4，沒有改像素。播放時只取 A 格（起點 1, 1，782 × 558），沒有縮放或鏡射。沒有側標，原文沒註明左右側。
- 對照片：Linscheid, Willard, Schoofs, Few, Jones (2026), Ochsner Journal, [Figure 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC13271186/)，[DOI](https://doi.org/10.31486/toj.25.0066)，PMC13271186。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。`assets/knee_merchant_pair_film.jpg` · 700 × 233 · SHA-256 `3ccbde5a3165016d7444fc2929ee0d5015fed862d0886108ace04b970f595b81`。另一位病人，沒有側標。
- 兩張片由使用者 2026-12-24 同意採用。播放時另疊導讀引線。`data/knee_merchant*_film.js` 是同一檔案的離線內嵌版。
- 骨模沿用 `data/knee_anatomy.js` 與 `data/standing_left.js`：BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International。[來源](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)。
- 旁白為 41 句自撰教學短句，使用者於 2026-12-24 確認後送 Microsoft `zh-TW-HsiaoChenNeural` 合成 12 段。沒有外送原片、骨模或專案檔。

### 跟骨 Axial 與 Lateral

- Case courtesy of Craig Hacking, [Radiopaedia.org](https://radiopaedia.org/cases/69095), rID 69095, [Normal calcaneum radiographs](https://doi.org/10.53347/rID-69095)，2019-06-27 發布。圖檔由使用者於 2026-12-23 提供，病例編號於 2026-12-24 告知。作者、標題與日期依 Crossref 的 DOI 登記資料。
- [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)，限非商業教學。使用者於 2026-12-24 開病例頁核對，影像與授權都相符。影像編號沒有記錄。
- 兩張都保留原方向與 R 側標，檔案未改，播放時另疊導讀引線。

- `assets/calcaneus_axial_film.png` · 386 × 630 · SHA-256 c7b892e2a9a9df8af99ccc77584d7b9d183ce5ca2dc9d02d9148b7c019f65ec8
- `assets/calcaneus_lateral_film.png` · 630 × 533 · SHA-256 5301470455165f29083fc78b3f40b3ce8deedf85650cd5e2629a60e7d3370b65
- 骨模沿用 `data/ankle_anatomy.js` 與 `data/foot_anatomy.js`。BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International。
- 旁白為 74 句自撰教學短句，使用者於 2026-12-23 與 12-24 同意後送 Microsoft `zh-TW-HsiaoChenNeural` 合成 24 段。沒有外送原片、骨模或專案檔。
