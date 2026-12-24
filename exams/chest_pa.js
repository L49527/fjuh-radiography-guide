// 胸部後前位（Chest PA）12 項完整影像評估模組
// 移植自 outputs/Chest_PA_影像評估.html，保留全部 12 項模擬、3D 動作與文獻依據。
(function () {
  const references = {
    camosun: ['Camosun College · 胸部影像分析', 'https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=58'],
    rcr: ['RCR · PA erect chest radiography', 'https://www.rcr.ac.uk/career-development/audit-quality-improvement/auditlive-radiology-templates/adapted-anatomical-image-criteria-for-pa-chest-radiography/'],
    iaea: ['IAEA · TECDOC 1423 §3.1.4.1', 'https://www-pub.iaea.org/MTCD/Publications/PDF/te_1423_web.pdf#page=15'],
    sor: ['SoR · Anatomical side markers', 'https://www.sor.org/learning-advice/professional-body-guidance-and-publications/documents-and-publications/policy-guidance-document-library/use-of-anatomical-side-markers'],
    pos: ['USAID IDDS · Chest radiography, vol. 1', 'https://iddsproject.org/wp-content/uploads/2022/11/Good-Practices-Guide_Volume-1-Final_508.pdf#page=67'],
    quality: ['UCSF · Radiographic Manifestations of Tuberculosis', 'https://www.currytbcenter.ucsf.edu/sites/default/files/2025-12/radiographic_complete_3rded_lores.pdf#page=39'],
    aapm: ['AAPM · TG 116', 'https://www.aapm.org/pubs/reports/detail.asp?docid=111'],
    di: ['AAPM · TG 232', 'https://www.aapm.org/pubs/reports/detail.asp?docid=176'],
    film: ['NCBI Bookshelf · Chest radiographic analysis', 'https://www.ncbi.nlm.nih.gov/books/NBK553874/'],
    caseFilm: ['Case courtesy of Usman Bashir, Radiopaedia.org · rID 18394', 'https://radiopaedia.org/cases/18394'],
    cc: ['CC BY-NC-SA 3.0', 'https://creativecommons.org/licenses/by-nc-sa/3.0/'],
    iom: ['IOM · Chest X-ray interpretations §3.2', 'https://publications.iom.int/system/files/pdf/screening_chest_xray_interpretations.pdf#page=32'],
  };

  const groups = [
    { id: 'positioning', label: '擺位與幾何' },
    { id: 'quality', label: '影像品質' },
  ];

  const topics = [
    {
      id: 'id', group: 'positioning', mode: 'criteria', name: '投照與側別', en: 'Projection & markers', view: 'side', layer: 0,
      question: '這張片的投照方向與側別能核對嗎？',
      check: '先對照病人、日期、部位與站立 PA 紀錄。側別標記應清楚，文字要避開肺野。',
      action: '攝影前核對實體側標。若標記不完整，回查原始資料，勿依心影猜測左右。',
      note: 'PA 射線由背向胸前。原圖右上角的 L 靠近邊界，這張截圖無法完成身分與側別核對。',
      from: '註記遮擋', to: '移開註記', label: '示範註記位置',
      key: '琥珀色為模擬註記，青框提示原片邊角', left: '觀察射線由背部指向胸前的接收器',
      badLabel: '註記遮擋肺野', passLabel: '標記移至邊角',
      refs: ['rcr', 'sor', 'iom'],
    },
    {
      id: 'apices', group: 'positioning', mode: 'criteria', name: '肺尖與下巴', en: 'Apices & chin', view: 'side', layer: 0,
      question: '兩側肺尖有完整露出來嗎？',
      check: '從鎖骨上方往上追到兩側肺尖，再看下顎有沒有遮住上肺野。',
      action: '在病人能配合的範圍抬高下巴，再核對接收器與照野上緣，避免切掉肺尖。',
      note: '下顎重疊和照野切掉肺尖，原因不同。若上緣已截斷，只抬下巴無法補回影像。',
      from: '下巴偏低', to: '下巴抬高', label: '下巴高度',
      key: '青弧提示雙肺尖，琥珀色為遮擋示意', left: '從側面看下巴和接收器上緣',
      badLabel: '下巴遮擋肺尖', passLabel: '下巴遮擋已解除',
      refs: ['pos', 'rcr'],
    },
    {
      id: 'field', group: 'positioning', mode: 'criteria', name: '照野與肋膈角', en: 'Coverage & collimation', view: 'back', layer: 90,
      question: '從肺尖到兩側肋膈角，都收進來了嗎？',
      check: '沿兩側胸壁往下，確認橫膈以上的完整胸廓和兩個外側肋膈角都在影像內。',
      action: '依體型重新核對中心、接收器高度與四邊照野。也要避免涵蓋過多無關區域。',
      note: '畫面只示範缺失的範圍。數位裁切不能還原未攝入的組織，也不能證明當時的實際照野。',
      from: '下緣截切', to: '完整涵蓋', label: '照野下緣',
      key: '圓圈提示肋膈角，虛線為模擬照野', left: '觀察胸廓和照野下緣的相對位置',
      badLabel: '切邊／漏肋膈角', passLabel: '涵蓋範圍完整',
      refs: ['rcr', 'iaea'],
    },
    {
      id: 'rotation', group: 'positioning', mode: 'inspect', name: '身體旋轉', en: 'Rotation', view: 'high', layer: 0,
      question: '兩側鎖骨內端，離棘突一樣遠嗎？',
      check: '兩側鎖骨內端到棘突要等距。右鎖骨離得較遠，表示身體轉向右；左鎖骨離得較遠，表示身體轉向左。',
      action: '轉向右就往左轉回，轉向左就往右轉回。肩膀和骨盆一起轉，兩側都平行接收器。別把轉頭或畫面歪斜當成軀幹旋轉。',
      note: '兩段線長是投影幾何示意，沒有量測原片。脊柱側彎或胸廓差異也可能造成不對稱。',
      from: '右鎖骨較遠：轉向右', to: '左鎖骨較遠：轉向左', label: '修正步驟', motionSec: 1.6,
      corrections: ['兩側等距', '右鎖骨較遠：轉向右 → 往左轉回', '左鎖骨較遠：轉向左 → 往右轉回'],
      key: '虛線為示意棘突線，兩段線比較相對距離', left: '從上方看，雙肩要和接收器平行',
      refs: ['camosun', 'iaea', 'iom'],
    },
    {
      id: 'tilt', group: 'positioning', mode: 'inspect', name: '傾斜與鎖骨', en: 'Angulation', view: 'side', layer: 0,
      question: '鎖骨偏高還是偏低？肺尖露出多少？',
      check: '站直時，鎖骨內端約在第 4 肋，鎖骨上方約露出 2.5 公分肺尖。鎖骨偏高、肺尖露得少是後仰；鎖骨偏低、肺尖露得多是前傾。',
      action: '後仰時，胸口往前貼板。前傾時，上身往後站直。不要把前後傾斜和左右旋轉混在一起。',
      note: '鎖骨高度受體型與肩部位置影響。弧線只示範投影趨勢，無法用來反推實際角度。',
      from: '鎖骨偏高：後仰', to: '鎖骨偏低：前傾', label: '修正步驟', motionSec: 1.6,
      corrections: ['站直貼板', '鎖骨偏高：後仰 → 胸口往前貼板', '鎖骨偏低：前傾 → 上身往後站直'],
      key: '弧線示範鎖骨投影高度變化', left: '從側面看上身和接收器的距離',
      refs: ['camosun', 'quality', 'pos', 'iom'],
    },
    {
      id: 'shoulder', group: 'positioning', mode: 'criteria', name: '肩胛骨與肺野', en: 'Scapular clearance', view: 'back', layer: 100,
      question: '肩胛骨內緣還壓在肺野上嗎？',
      check: '沿雙側肩胛骨內緣往下追，觀察外上肺野。理想情況下，內緣投影移到肺野外。',
      action: '在可活動範圍內，讓手背靠腰、手肘向前，雙肩放鬆往前帶。留意軀幹不要跟著旋轉。',
      note: '原胸片本身仍有骨影。彩色區只示範模型的移動趨勢，無法量測這張片的真實重疊面積。',
      from: '肩膀放鬆', to: '雙肩前移', label: '肩膀前移',
      key: '橘色為肩胛骨，紅色為模擬重疊區', left: '觀察橘色肩胛骨相對於青色肺部的位置',
      badLabel: '肩胛骨重疊肺野', passLabel: '肩胛骨重疊減少',
      refs: ['iaea', 'film', 'rcr'],
    },
    {
      id: 'breath', trackRibs: true, group: 'positioning', mode: 'criteria', name: '吸氣與後肋', en: 'Inspiration', view: 'back', layer: 100,
      question: '橫膈頂上方能追到幾根後肋？',
      check: '成人常以右側鎖骨中線附近的橫膈頂對照約第 10 後肋或第 6 前肋。前後肋分開數。',
      action: '先練習深吸氣、停住，再依病人狀況配合曝光時機。肋骨數只供參考，需考量體型與肺容積。',
      note: '播放時左圖依模型命名逐對亮起第 1 至 10 肋。右圖虛線示範膈頂高低，沒有替原片自動數肋骨。',
      from: '吸氣較淺', to: '深吸氣', label: '吸氣幅度',
      key: '虛線為示意膈頂，實線提示原片橫膈', left: '金色為模型肋骨，序號與吸氣幅度分開調整',
      badLabel: '吸氣不足／肺野偏短', passLabel: '深吸氣示範',
      refs: ['iaea', 'film'],
    },
    {
      id: 'motion', filter: 'motion', group: 'quality', mode: 'criteria', name: '移動與銳利度', en: 'Motion & sharpness',
      roi: [[162, 449, 208, '橫膈與肺底'], [408, 395, 193, '心緣與肺紋理']],
      question: '橫膈、心緣和肺血管邊界清楚嗎？',
      check: '先看膈頂和心緣，再追蹤肺底血管有沒有拖影、重影或細節消失。',
      action: '先解釋屏息口令、確認站穩，評估病人能維持的時間。若仍不清楚，再檢查設備與影像處理。',
      note: '模糊效果由同一張圖做方向性平均。實際銳利度還受焦點、幾何與取樣影響。',
      from: '移動模糊', to: '回到原片', label: '穩定程度',
      key: '青框為左側放大區，模糊為教學模擬', left: '切換放大區比較輪廓與細節',
      badLabel: '移動模糊', passLabel: '已移除模擬拖影',
      refs: ['iaea', 'iom'],
    },
    {
      id: 'detail', group: 'quality', mode: 'inspect', name: '氣道與肺紋理', en: 'Airways & vessels',
      roi: [[292, 157, 206, '氣管與近端支氣管'], [153, 253, 206, '肺門至周邊'], [455, 314, 170, '外側肺紋理']],
      question: '中央氣道和周邊肺紋理都能辨認嗎？',
      check: '先找氣管與近端支氣管，再由兩側肺門向外追蹤分支，尤其要看周邊較細的血管影。',
      action: '若細節難辨，回到原始影像比較顯示設定、雜訊及動作模糊。放大截圖無法補回解析度。',
      note: '這裡示範視線順序。參考截圖的細節有限，無法用它認定臨床影像的空間解析度。',
      from: '中央氣道', to: '周邊肺野', label: '依序查看',
      key: '青框依序提示氣道、肺門及外側肺野', left: '對照原片局部，留意血管分支的連續性',
      refs: ['iaea', 'iom'],
    },
    {
      id: 'heart', group: 'quality', mode: 'inspect', name: '心影與縱膈', en: 'Mediastinum & penetration',
      roi: [[335, 215, 173, '主動脈與縱膈'], [382, 411, 217, '心影邊界'], [295, 395, 189, '心後區與胸椎']],
      question: '心影後方還能看到胸椎與肺部細節嗎？',
      check: '沿主動脈與心影邊緣往下看，再檢查縱膈、心後肺野和透過心影隱約可辨的胸椎。',
      action: '回到原始影像調整顯示窗位並查看雜訊。若關鍵構造仍不清楚，再核對擺位與攝影條件。',
      note: '這張截圖沒有原始灰階資料。心後區是否足以判讀，仍須檢視原始影像。',
      from: '主動脈弓', to: '心後胸椎', label: '依序查看',
      key: '青框由上縱膈移至心緣及心後區', left: '查看放大區，區分輪廓與重疊的結構',
      refs: ['iaea', 'iom'],
    },
    {
      id: 'noise', filter: 'noise', group: 'quality', mode: 'criteria', name: '曝光與雜訊', en: 'Exposure & noise',
      roi: [[156, 290, 185, '肺紋理'], [307, 393, 199, '心後區']],
      question: '影像亮度正常，細節就一定足夠嗎？',
      check: '比較肺紋理與心後區的顆粒感。數位後處理會調整明暗，亮度無法單獨判斷曝光。',
      action: '核對原始影像、曝光指數 EI、偏差指數 DI 及院內目標。EI 反映偵測器曝光，不能當作病人劑量。',
      note: '這裡只加入模擬雜訊，沒有改變實際曝光，也沒有讀取 EI 或 DI。不可據此決定增減劑量。',
      from: '加入雜訊', to: '回到原片', label: '細節可見度',
      key: '青框為放大區，顆粒為模擬效果', left: '觀察顆粒對低對比細節的影響',
      badLabel: '雜訊顆粒干擾', passLabel: '已移除模擬雜訊',
      refs: ['aapm', 'di', 'iaea'],
    },
    {
      id: 'artifact', group: 'quality', mode: 'criteria', name: '外物與偽影', en: 'Artifacts', view: 'back', layer: 100,
      question: '有沒有外物或標記遮住要看的構造？',
      check: '檢視頸胸部、兩側肺野及邊緣，留意項鍊、衣物、頭髮、貼片或文字造成的遮擋。',
      action: '攝影前處理可安全移除的物品。必要醫療管線依院內流程處理，不自行拔除。最後確認影像能否回答臨床問題。',
      note: '項鍊是額外的教學圖層。是否需重照要依臨床需求與院內流程判斷，單一指標偏離不等於必須重照。',
      from: '項鍊遮擋', to: '移除外物', label: '外物示範',
      key: '琥珀色為額外畫出的項鍊', left: '虛擬項鍊在胸前，隔著身體看它的位置',
      badLabel: '外物項鍊遮擋', passLabel: '已移除外物',
      refs: ['pos', 'iom', 'rcr'],
    },
  ];

  const lungPath = new Path2D(
    'M208 74 Q145 76 90 173 Q35 268 44 417 L49 546 Q92 413 209 476 L232 479 Q215 390 244 286 L257 166 Q250 82 208 74 Z ' +
    'M338 79 Q361 61 398 77 Q504 122 531 267 Q539 397 518 560 Q494 492 423 506 Q442 429 365 312 L340 211 L320 186 Q316 115 338 79 Z'
  );
  const apicesPath = 'M128 106 Q174 58 233 76 M334 77 Q389 57 443 107';

  function drawProjection({ t, u, atEnd, motion, ink, W, H, stroke, circle, rect, drawLabel, mint, amber, red, navy, white }) {
    const f = 1 - u;
    // Correction chapters: +1 is the first fault, -1 the second, 0 the standard pose.
    const m0 = motion ?? 0;
    const fault = (u < .25 ? 0 : u < .75 ? 1 : -1) * (1 - m0 * m0 * (3 - 2 * m0));
    switch (t.id) {
      case 'id':
        stroke('M546 6V38H585', mint, 3);
        drawLabel(160 - 101 * u, 154 - 134 * u, '註記示意', navy, amber, 19);
        break;
      case 'apices': {
        stroke(apicesPath, mint, 3.5);
        const y = 147 - 138 * u;
        ink.save();
        ink.globalAlpha = Math.min(1, f * 2);
        stroke(
          'M180 0 Q175 ' + (y - 36) + ' 248 ' + (y - 6) + ' Q294 ' + (y + 17) + ' 342 ' + (y - 6) + ' Q415 ' + (y - 36) + ' 409 0',
          amber, 3, [9, 5], '#f8ac4055'
        );
        ink.restore();
        break;
      }
      case 'field': {
        const low = 480 + 106 * u;
        ink.fillStyle = '#081924df';
        ink.fillRect(0, low, W, H - low);
        rect(22, 39, 548, low - 39, mint, 2.5, [8, 6]);
        stroke(apicesPath, mint, 2.5);
        for (const [x, y] of [[48, 551], [519, 560]]) {
          circle(x, y, 23, low < y + 6 ? red : mint);
        }
        if (low < 563) drawLabel(295, 606, '下緣遮罩示意', amber, navy, 18);
        break;
      }
      case 'rotation': {
        // Displayed as the film: the patient's right is on the left of the picture.
        const x = 294 + 31 * fault;
        const lo = 246;
        const hi = 342;
        const y = 99;
        const good = Math.abs(fault) < .02;
        stroke('M' + x + ' 32 V167', white, 2.8, [8, 6]);
        stroke('M' + lo + ' ' + y + ' H' + x, fault > .02 ? amber : mint, 4);
        stroke('M' + x + ' ' + y + ' H' + hi, fault < -.02 ? amber : mint, 4);
        for (const px of [lo, hi]) circle(px, y, 6, white, 2, navy);
        circle(x, y, 4, white, 2, white);
        const text = good ? '兩側近似等距' : fault > 0 ? '右側較遠' : '左側較遠';
        drawLabel(294, 596, text + '示意', good ? mint : amber, navy, 19);
        return { kind: good ? 'pass' : 'bad', label: text + '示意' };
      }
      case 'tilt': {
        const good = Math.abs(fault) < .02;
        const m = 104 - 52 * fault;
        const end = 49 - 13 * fault;
        stroke(apicesPath, mint, 2.5, [6, 5]);
        stroke(
          'M63 ' + end + ' Q128 ' + (end - 12) + ' 177 ' + ((m + end) / 2) + ' T251 ' + m +
          ' M338 ' + m + ' Q406 ' + ((m + end) / 2) + ' 439 ' + (end + 13) + ' T532 ' + end,
          good ? mint : amber, 4
        );
        const text = good ? '鎖骨高度正常' : fault > 0 ? '鎖骨偏高' : '鎖骨偏低';
        drawLabel(294, 596, text + '示意', good ? mint : amber, navy, 19);
        return { kind: good ? 'pass' : 'bad', label: text + '示意' };
      }
      case 'shoulder': {
        ink.save();
        if (!window.XrayApp.drawBladeMask?.(ink, u, W, H)) {
          ink.restore();
          return { kind: 'inspect', label: '肩胛資料未載入，請查看原片' };
        }
        ink.globalCompositeOperation = 'source-in';
        ink.fillStyle = '#ffb64295';
        ink.fillRect(0, 0, W, H);
        ink.globalCompositeOperation = 'source-atop';
        ink.fillStyle = '#ff3528';
        ink.fill(lungPath);
        ink.restore();
        stroke(lungPath, mint, 1.6, [7, 6]);
        // Only the simulated overlay is inspected. Never sample the reference film.
        if (atEnd) {
          const px = ink.getImageData(0, 0, W, H).data;
          for (let i = 0; i < px.length; i += 4) {
            if (px[i] > 180 && px[i + 1] < 110 && px[i + 2] < 110 && px[i + 3] > 40) {
              return { kind: 'inspect', label: '重疊減少，仍有紅色重疊區' };
            }
          }
          return { kind: 'pass', label: '示意圖未見紅色重疊區' };
        }
        break;
      }
      case 'breath': {
        const y = 70 * f;
        stroke('M55 535 Q107 413 222 480 M363 515 Q466 480 514 552', mint, 2.5);
        stroke(
          'M55 ' + (535 - y) + ' Q107 ' + (413 - y) + ' 222 ' + (480 - y) +
          ' M363 ' + (515 - y) + ' Q466 ' + (480 - y) + ' 514 ' + (552 - y),
          amber, 3, [9, 5]
        );
        stroke('M151 358 V486', white, 2, [4, 7]);
        break;
      }
      case 'artifact':
        ink.save();
        ink.globalAlpha = f;
        stroke('M188 0 C184 126 250 197 298 232 C358 178 393 124 402 0', amber, 5, [3, 5]);
        circle(298, 246, 13, amber, 4, '#ffc75499');
        ink.restore();
        break;
    }
  }

  window.XrayApp.registerExam('chest_pa', window.XrayApp.reviewTorso({
    id: 'chest_pa',
    title: '胸部後前位',
    en: 'Chest PA',
    subtitle: '成人站立 · 男性白模 · 未校正',
    model: 'chest-pa',
    drawProjection,
    filmSrc: window.XRAY_DATA?.chestPaFilmDataUrl || 'assets/chest_pa_film.png',
    filmAlt: '成人胸部後前位參考片',
    filmTitle: '胸片對照 · PA',
    reviewNote: '手背接觸、解剖對位及投影軌跡待審訂。',
    refFilm: '60 歲女性，正常胸部 X 光。採用 591 × 630 的 Radiopaedia 網頁版影像，右上角標記靠邊，原始檢查資料不完整。教學標記及模糊效果獨立顯示。影像與其改作依 CC BY-NC-SA 3.0 限非商業使用。',
    refModel: '白模與解剖模型各自獨立，肌肉供靜態觀察。橫膈、鎖骨、肩胛、遮擋、雜訊與移動皆為示意，未重建放射密度或量測病人。',
    filmWidth: 591,
    filmHeight: 630,
    rawNote: 'Radiopaedia · Usman Bashir · rID 18394',
    sourceLinks: ['caseFilm', 'cc'],
    references,
    groups,
    topics,
    allRefKeys: ['camosun', 'rcr', 'iaea', 'sor', 'pos', 'quality', 'film', 'aapm', 'di', 'iom'],
  }));
})();
