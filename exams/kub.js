// Jeremy Jones, Radiopaedia rID 34067, image 10859211. The lower edge is incomplete.
(function () {
  const topics = [
    {
      id: 'kub_ap', group: 'position', view: 'angle', demo: 'beam',
      name: '仰臥 AP 與側標', en: 'Supine AP and marker', keywords: ['平躺', '床台', 'KUB', '腎輸尿管膀胱'],
      question: '射線從哪一面進入？原片的 L 在哪裡？',
      check: '核對身分、檢查目的與仰臥 AP 紀錄。畫面右下的 L 對應病人左側，側標本身無法證實體位。',
      action: '病人仰臥，背部靠近接收器，射束由腹側往背側。先確認能否平躺並維持穩定。',
      note: '仰臥 AP 的教科書標準為呼氣末閉氣（end expiration）。第 11 項可練習口令，並比較移動對骨緣的影響。',
      from: '看射束', to: '找側標', label: '核對順序',
      key: '青框圈出原片的 L', left: '背側為接收器，橘箭頭由腹側指向背側', refs: ['acr','rp','side','film'],
    },
    {
      id: 'kub_midline', group: 'position', view: 'front', layer: 100, demo: 'midline',
      name: '正中矢狀面', en: 'Midsagittal alignment', keywords: ['ASIS', '髂前上棘', '偏心'],
      question: '腰椎及薦骨是否大致位於照野中央？',
      check: '沿腰椎向下找到薦骨，檢查左右腹壁保留的範圍。先看整體是否偏向一側，再看有無旋轉。',
      action: '以兩側髂前上棘中點核對正中矢狀面，讓身體中線與接收器中心線對齊。',
      note: '脊柱彎曲或骨盆形狀會影響外觀。線條只示範偏心，沒有自動定位骨點。',
      from: '偏向一側', to: '回到中線', label: '左右位置', badLabel: '偏心示意', passLabel: '中線對齊示意',
      key: '移動直線與腰薦部中線對照', left: '從床面正上方觀察骨盆與中心軸',
    },
    {
      id: 'kub_rotation', group: 'position', view: 'front', layer: 100, demo: 'rotation',
      name: '髂翼與骨盆旋轉', en: 'Pelvic rotation', keywords: ['閉孔', '髂骨', '對稱'],
      question: '兩側髂翼展開的程度相近嗎？',
      check: '棘突要在中線，兩側髂翼寬度相近。右髂翼較寬，表示身體轉向右。左髂翼較寬，表示身體轉向左。本片下緣不足以檢查閉孔。',
      action: '轉向右就墊高右側，轉向左就墊高左側，讓兩側髂前上棘等高。疼痛或外傷者先確認可移動範圍。',
      note: '示意軸在移動，底片保持固定。左右外觀不同也可能來自個體差異。',
      from: '右髂翼較寬：轉向右', to: '左髂翼較寬：轉向左', label: '旋轉程度',
      key: '比較兩側髂嵴與中線的距離', left: '看兩側髂翼的寬度，以及離床面的高度',
      motionSec: 1.6, corrections: ['兩側髂翼等寬', '右髂翼較寬：轉向右 → 墊高右側', '左髂翼較寬：轉向左 → 墊高左側'],
      refs:['camosun','rp','film'],
    },
    {
      id: 'kub_center', group: 'coverage', view: 'angle', layer: 100, demo: 'center',
      name: '髂嵴高度對中心', en: 'Central ray at the iliac crests', keywords: ['CR', '髂脊', '中心線', 'SID'],
      question: 'KUB 中心線應對在哪個高度？',
      check: '先定位髂嵴最高處，再與身體中線交會。向上回查雙腎區，向下回查膀胱及恥骨範圍。',
      action: '參考做法為中心線垂直床面，對準正中矢狀面與髂嵴高度交點。按體型確認接收器上下界。',
      note: '站立腹部 PA 的中心通常更高。示意十字沒有量測實際入射點或影像放大率。',
      from: '中心偏高', to: '髂嵴高度', label: '中心高度', badLabel: '偏高示意', passLabel: '髂嵴高度示意',
      key: '十字移向髂嵴連線與中線交點', left: '金色髂骨旁可觀察中心線從頭側移向足側',
    },
    {
      id: 'kub_upper', group: 'coverage', view: 'front', layer: 50, demo: 'upper',
      name: '上界與雙腎上極', en: 'Both upper renal poles', keywords: ['上腎極', '腎影', '上緣', '橫膈'],
      question: '上界能涵蓋左右腎臟的上極嗎？',
      check: '從下位肋骨往兩旁追到腎區，逐側確認上極涵蓋。KUB 的主要上界目標為雙腎上極，無須強求完整橫膈。',
      action: '依體型與檢查目的估計上極位置，調整上緣時同步保留下腹。腎影不清楚時，回查原始影像。',
      note: '此處僅框選查找區域。腸氣或軟組織重疊會遮住腎影，不能由框線認定腎臟邊界。',
      from: '上界過低', to: '查看兩側', label: '上方照野', badLabel: '上方截切示意', passLabel: '已恢復上方範圍',
      key: '展開上緣後比較左右腎區', left: '青綠色雙腎在脊柱兩側，可轉向背面觀察', refs: ['rp', 'film', 'anatomy'],
    },
    {
      id: 'kub_lower', group: 'coverage', view: 'front', layer: 100, demo: 'lower',
      name: '下界與恥骨聯合', en: 'Pelvis and inferior pubic rami', keywords: ['恥骨下支', '膀胱', '截切', '漏照'],
      question: '這一張能證明恥骨下支完整入片嗎？',
      check: '從薦骨往下追到膀胱區、恥骨聯合及恥骨下支。這張公開片的下緣已截切，無法確認完整涵蓋。',
      action: '先查有無同次下腹或骨盆影像，以及原始顯示範圍。資料仍不足時由臨床團隊依檢查目的決定。',
      note: '拖到最下方只能看到來源原有的邊界。畫面沒有補畫缺少的恥骨，也不會把此例標成合格。',
      from: '看薦骨', to: '看原片下緣', label: '追查下界',
      key: '橘線為影像終點，恥骨下支未完整入片', left: '旋轉觀察膀胱與骨盆下緣，對照原片缺少的範圍',
    },
    {
      id: 'kub_sides', group: 'coverage', view: 'front', layer: 0, demo: 'width',
      name: '雙側腹壁與照野', en: 'Lateral abdominal margins', keywords: ['準直', '皮膚邊緣', '側腹'],
      question: '兩側腹壁都能沿著影像往下追嗎？',
      check: '從肋弓沿側腹往髂翼看。若輪廓消失在影像邊緣，先核對側腹是否受截切。',
      action: '以身體中線對準接收器，左右分別確認腹壁範圍。依體型與科內規範選擇接收器和照野。',
      note: '兩側遮罩用來示範照野過窄。恢復來源全寬後仍須人工檢查。',
      from: '兩側過窄', to: '恢復全寬', label: '照野寬度', badLabel: '側腹截切示意', passLabel: '恢復原片寬度',
      key: '沿兩側腹壁檢查截切', left: '從正上方觀察照野寬度與腹壁的關係',
    },
    {
      id: 'kub_tract', group: 'coverage', view: 'front', layer: 50, demo: 'tract',
      name: '腎區到膀胱區', en: 'Urinary tract survey', keywords: ['輸尿管走向', '鈣化', '不透光', '結石', '對比劑'],
      question: '從腎區往下，觀察順序怎麼安排？',
      check: '先比較雙腎區，再沿腰椎兩旁及骨盆入口掃到膀胱區。注意沿途高密度影與骨骼、腸內容物的重疊。',
      action: '依檢查目的比對先前影像及對比劑使用紀錄。遇到不確定的高密度影，保留原片供判讀。',
      note: '未使用對比劑時，普通平片通常無法直接勾出整條輸尿管。左右框只示範搜尋順序。',
      from: '雙腎區', to: '膀胱區', label: '觀察順序',
      key: '先看脊柱兩側，再看骨盆中央', left: '金色依序提示腎臟、輸尿管和膀胱', refs: ['rp', 'film', 'anatomy'],
    },
    {
      id: 'kub_tissue', group: 'review', name: '腎影與腰大肌', en: 'Renal and psoas shadows',
      roi: [[210,263,173,'右腎區'], [450,232,173,'左腎區'], [274,378,155,'腰椎與腰大肌區']],
      question: '哪些軟組織邊緣可以辨認？',
      check: '先看兩側腎區，再沿腰椎旁觀察腰大肌區。逐區指出能辨認的邊緣及受到腸氣遮蔽的位置。',
      action: '回原始影像調整顯示後再確認。配合移動、重疊、影像雜訊及曝光指標評估細節。',
      note: '同一張平片上，兩側腎影不一定同樣清楚。放大功能不能還原原始灰階。',
      from: '右腎區', to: '腰大肌區', label: '區域比較', key: '青框依序移到兩側腎區與腰椎旁', left: '對照兩側軟組織與腸氣的重疊',
    },
    {
      id: 'kub_clips', group: 'review', name: '骨盆高密度影', en: 'Pelvic clips and opacities', keywords: ['術後夾', '異物', '金屬', '結紮夾'],
      roi: [[247,583,112,'骨盆右側'], [326,640,112,'骨盆中央'], [340,622,248,'骨盆全區']],
      question: '骨盆內的兩條短白影是什麼線索？',
      check: '在骨盆右側與中央各找一條短白影。來源病例註明為手術夾，需與外物及泌尿道投影區的鈣化區分。',
      action: '核對病史、既往影像與衣物。外物先確認可否移除，術後夾或必要管路保留並記錄。',
      note: '先看局部形狀，再回到較大的骨盆範圍。平片上的位置重疊不能證明白影位於輸尿管內。',
      from: '右側短影', to: '看周圍', label: '觀察順序', key: '兩處短白影及其周圍骨盆', left: '切換觀察區，辨認來源病例記載的手術夾',
    },
    {
      id: 'kub_motion', group: 'review', name: '呼氣末閉氣與移動', en: 'End expiration and motion', filter: 'motion',
      keywords: ['呼氣末閉氣', '呼氣末屏息', '吐氣後閉氣', 'end-expiration', '呼吸時機', '呼吸口令', '模糊', '晃動'],
      roi: [[337,312,163,'腰椎終板'], [174,415,184,'右髂嵴']],
      question: 'KUB 仰臥 AP 要在哪個呼吸時機曝光？',
      check: '教科書標準為呼氣末閉氣（end expiration）。比較腰椎終板與髂嵴的銳利度，檢查有無移動拖影。',
      action: '先練習「請把氣吐完，停住，先不要呼吸」。能配合時在呼氣末閉氣曝光，結束後提醒「可以正常呼吸了」。',
      note: '口令依教科書及 ACR 腹部攝影指引。滑桿模擬移動造成的模糊，無法從原片判定實際呼吸時相。',
      refs: ['acr','film'],
      from: '移動模糊', to: '回到原片', label: '模擬穩定度', badLabel: '模擬移動拖影', passLabel: '已移除模擬拖影',
      key: '青框查看椎體或髂嵴邊緣', left: '比較同一區域加上模糊前後的輪廓',
    },
    {
      id: 'kub_detail', group: 'review', name: '骨與軟組織細節', en: 'Bone and soft tissue detail', keywords: ['曝光', '灰階', '雜訊'],
      roi: [[330,232,175,'上腰椎'], [503,339,167,'左側腹部'], [410,526,178,'左薦髂關節']],
      question: '骨緣和腹部軟組織的差異都能看見嗎？',
      check: '看椎體皮質、側腹腸氣與薦髂關節，逐一描述清晰度。留意軟組織細節是否被重疊或雜訊遮住。',
      action: '回查原始影像、顯示設定及院內曝光指標。這張網頁縮圖的明暗無法換算病人劑量。',
      note: 'KUB 主要檢查範圍和站立腹部 PA 不同。完成細節觀察後，再回查上極、腹壁和下界。',
      from: '上腰椎', to: '薦髂關節', label: '區域比較', key: '比較不同厚度區域的細節', left: '觀察骨皮質、腸氣及周圍軟組織',
    },
  ];

  function draw({t, u, f, w, h, line, label, marker, target, rotated, verdict, frame, rect, mint, amber, white, color}) {
    switch (t.id) {
      case 'kub_ap':
        marker(623,647,40,42);
        line(604,646,548,604);
        label(495,593,'原片側標',mint);
        break;
      case 'kub_midline':
        line(335,94,335,730,white);
        line(335+101*f,105,335+101*f,718,color,[],3.6);
        label(335+101*f,60,'中心軸示意',color);
        break;
      case 'kub_rotation':
        rotated(335,155,673,151,519,406,40);
        return verdict(335,110,['兩側髂翼近似等寬','右髂翼較寬','左髂翼較寬']);
      case 'kub_center':
        line(81,406,590,406,white);
        line(335,206,335,586,white);
        target(335,406,0,-115);
        label(510,453,'髂嵴高度',mint);
        break;
      case 'kub_upper':
        frame(12,32+231*f,w-12,h-19);
        for(const x of [130,377]) rect(x,141,160,190,mint,3,[8,6]);
        label(340,82,'雙腎區示意',mint);
        break;
      case 'kub_lower': {
        const y = 497+279*u;
        line(75,y,598,y,amber,[],4);
        line(334,434,334,y,white);
        label(u<0.53?334:165,y-45,u<0.53?'往下追查':'下界未完整顯示',amber);
        break;
      }
      case 'kub_sides':
        frame(8+113*f,27,w-9-113*f,h-22);
        break;
      case 'kub_tract':
        if (u<0.34) {
          for(const x of [128,383]) rect(x,145,155,215,mint,3,[9,5]);
          label(339,84,'雙腎區');
        } else if (u<0.67) {
          for(const x of [193,369]) rect(x,317,109,243,mint,3,[9,5]);
          label(336,271,'腰椎兩旁與骨盆入口');
        } else {
          rect(228,572,214,181,mint,3,[9,5]);
          label(335,529,'膀胱區');
        }
        break;
    }
  }
  window.XrayApp.registerProjection({
    id:'kub', reviewed:'第 03 章', model:'kub', supine:true, position:'成人仰臥', filmTitle:'腹部對照 · KUB',
    article:['Radiopaedia · Abdomen (KUB view) · Andrew Murphy', 'https://radiopaedia.org/articles/abdomen-kub-view?lang=us'],
    film:{key:'kubFilmDataUrl', width:1009, height:1200, author:'Jeremy Jones', rid:34067,
      alt:'KUB 參考片，畫面右下有 L，骨盆下緣未完整顯示',
      note:'Normal abdominal x-ray，影像 10859211。原片下緣未完整包含恥骨聯合及下支。骨盆兩處短白影由來源記為手術夾。'},
    references:{camosun:['Camosun College · 影像分析','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=61'],acr:['ACR–SAR–SPR · Abdominal Radiography § Examination Technique · end expiration','https://gravitas.acr.org/PPTS/DownloadPreviewDocument?DocId=163&ReleaseId=2#page=3']},
    refModel:'KUB 仰臥 AP 依教科書及 ACR–SAR–SPR 採呼氣末閉氣（end expiration）。指定的 Radiopaedia 文章呼吸指示不同，本站僅採其擺位與影像評估要點。院內實作依現行規範。腹部網格未與此病例配準。SID 100 cm、直放 35 × 43 cm 接收器及濾線柵為文章範例。',
    layers:['白模','泌尿','骨盆'], groups:['投照方向與對稱','中心、照野與泌尿道','腹部片局部觀察'], topics, draw,
  });
})();
