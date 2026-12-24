// Adult upright left lateral. All coordinates refer to the unmodified 700 × 845 CDC image.
(function () {
  const references = {
    rp: ['Radiopaedia · Chest (lateral view)', 'https://radiopaedia.org/articles/chest-lateral-view-2'],
    pose: ['USAID IDDS · Lateral projection, pp. 26–28', 'https://www.stoptb.org/sites/default/files/imported/document/10_radiographic_positioning_techniques.pptx.pdf#page=26'],
    criteria: ['USAID IDDS · Lateral evaluation, pp. 30–31', 'https://www.stoptb.org/sites/default/files/imported/document/10_radiographic_positioning_techniques.pptx.pdf#page=30'],
    side: ['SoR · Anatomical side markers', 'https://www.sor.org/learning-advice/professional-body-guidance-and-publications/documents-and-publications/policy-guidance-document-library/use-of-anatomical-side-markers'],
    camosun: ['Camosun College · 胸部側位影像分析', 'https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=59'],
    bontrager: ['Bontrager 手冊 · 胸部', 'https://clinicalgate.com/2015/05/03/chest/'],
    review: ['Lateral chest X-ray for physicians · JRSM', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1168914/'],
    spaces: ['Imaging the Chest · Lateral upright view', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8139021/'],
    film: ['左側位原片 · CDC / Phyllis Q. Edwards · PHIL #20123', 'https://wwwn.cdc.gov/phil/Details.aspx?pid=20123'],
    pair: ['同例 PA 原片 · CDC / Phyllis Q. Edwards · PHIL #20122', 'https://wwwn.cdc.gov/phil/Details.aspx?pid=20122'],
  };
  const groups = [
    { id: 'position', label: '投照方向與擺位' },
    { id: 'coverage', label: '中心線、照野與呼吸' },
    { id: 'review', label: '側位片局部觀察' },
  ];
  const topics = [
    {
      id: 'lat_side', group: 'position', mode: 'inspect', view: 'frontOblique', layer: 0,
      name: '左側位與側標', en: 'Left lateral & side marker', keywords: ['LL', '接收器', '左側貼板', '左側胸片'],
      question: '哪一側靠接收器？側標在哪裡？',
      check: '先核對身分、投照紀錄和實體側標。本例來源註明為左側位，原片右上方可見 L 標記。',
      action: '成人站立，左胸與左肩靠接收器，射線由右往左。若有指定觀察側，先確認檢查需求。',
      note: '這張歷史影像來自 CDC。原圖右上方已有黑色遮罩。核對側別時，不可用心影位置猜測。',
      from: '看投照方向', to: '找原片側標', label: '核對順序',
      key: '青框指出原片的 L 標記', left: '橘色箭頭由病人右側指向左側接收器',
      refs: ['rp', 'pose', 'side'],
    },
    {
      id: 'lat_arms', group: 'position', mode: 'criteria', view: 'side', layer: 0,
      name: '雙臂與上肺野', en: 'Arm elevation', keywords: ['抬手', '舉手', '手臂', '肱骨'],
      question: '上臂的影子會蓋住上肺野嗎？',
      check: '從肺尖往下看上肺野。若有大片軟組織或上臂骨影重疊，先回看手臂的位置。',
      action: '在能穩定站立的範圍內，雙臂舉過頭，可利用握把支撐。抬手時留意身體有沒有跟著轉。',
      note: '琥珀色帶僅示範遮擋方向。活動受限時依現場評估調整，避免強行上舉。',
      from: '上臂偏低', to: '雙臂上舉', label: '上臂高度',
      key: '琥珀色帶模擬上臂遮擋', left: '從病人右側看手肘與上胸的相對高度',
      badLabel: '上臂遮擋示意', passLabel: '上臂遮擋已移開', refs: ['rp', 'pose', 'criteria'],
    },
    {
      id: 'lat_chin', group: 'position', mode: 'criteria', view: 'angleFace', layer: 0,
      name: '下巴與肺尖', en: 'Chin & apices', keywords: ['下顎', '抬下巴'],
      question: '下巴有沒有遮住肺尖？',
      check: '先確認肺尖沒有被上緣切掉，再看下顎或頸部軟組織是否重疊在上胸。',
      action: '讓病人維持直立，在可配合的範圍將下巴抬離上胸，同時檢查接收器上緣。',
      note: '下巴遮擋與肺尖截切要分開處理。抬高下巴無法補回未攝入的範圍。',
      from: '下巴偏低', to: '下巴抬高', label: '頭頸位置',
      key: '青弧提示肺尖區，琥珀色為下顎示意', left: '留意下巴抬高時軀幹是否保持直立',
      badLabel: '下巴偏低示意', passLabel: '下顎示意離開上胸', refs: ['rp', 'criteria'],
    },
    {
      id: 'lat_rotation', group: 'position', mode: 'inspect', view: 'high', layer: 0,
      name: '旋轉與胸骨側影', en: 'Rotation & sternum in profile', keywords: ['正側位', '後肋', '前肋', '肋骨重疊', '旋轉'],
      question: '兩側後肋接近重疊嗎？',
      check: '先看後胸壁，左右後肋要接近重疊。右側離接收器較遠，會稍微放大，相差約 1–2 cm 可以接受。右側後肋偏後，是身體往後轉；偏前，是往前轉。再看胸骨側影和前肋，一起確認。',
      action: '偏後就把右肩和右骨盆一起往前轉回，偏前就往後轉回，轉到正中矢狀面與接收器平行。肩與骨盆要同向。胸廓不對稱或脊柱側彎時要個別判斷。',
      note: 'Camosun 容許後肋相差約 1.3 cm，Bontrager 容許 1–2 cm。這張片沒有量測比例，只看是否接近重疊。Radiopaedia 另述椎旁溝法，讓右側略向前轉 5–10°。此為特定技術，不能當作所有病人的固定角度。',
      from: '右側後肋偏後', to: '右側後肋偏前', label: '軀幹方向', motionSec: 1.6,
      corrections: ['左右後肋接近重疊', '右側後肋偏後 → 右側往前轉回', '右側後肋偏前 → 右側往後轉回'],
      key: '實線是左側後肋，虛線是較大的右側後肋', left: '橘線連接雙肩，從上方看它與接收器的夾角',
      refs: ['camosun', 'bontrager', 'rp', 'pose', 'criteria'],
    },
    {
      id: 'lat_center', group: 'coverage', mode: 'criteria', view: 'frontOblique', layer: 100,
      name: '中心線與肺門', en: 'Centering at T7', keywords: ['中冠狀面', '第七胸椎', 'T7', 'CR'],
      question: '肺門區是否大致落在影像中央？',
      check: '找出肺門區，再檢視前胸壁與後胸壁的餘裕。不能只看十字線就認定中心正確。',
      action: '以第七胸椎（T7）高度的中冠狀面為中心，中心線垂直接收器。依體型一起調整管球和接收器。',
      note: '白模金色為 T7。十字是相對位置示意，無法從這張影像反推原始中心線。',
      from: '中心偏低', to: '對準胸中部', label: '中心高度',
      key: '青圈為肺門觀察區，十字為示意中心', left: '看橘色射線與金色 T7 的相對高度',
      badLabel: '中心偏低示意', passLabel: '中心回到 T7 高度示意', refs: ['rp', 'pose', 'criteria'],
    },
    {
      id: 'lat_field', group: 'coverage', mode: 'criteria', view: 'side', layer: 100,
      name: '照野與後肋膈角', en: 'Coverage & posterior costophrenic angle', keywords: ['肋膈竇', '切邊', '截切', '下緣'],
      question: '肺尖到最深的後肋膈角都在片內嗎？',
      check: '先看肺尖，再沿橫膈向後追到最下方的尖角。前方要收到胸骨，後方要包括後肋與胸壁。',
      action: '檢查四邊照野。身形修長或肺過度充氣時，特別留意下緣，同時保留肺尖。',
      note: '遮罩示範下緣截切。影像後處理無法補回沒拍到的部分，虛線也不代表原始照野。',
      from: '截掉後角', to: '保留後角', label: '照野下緣',
      key: '圓圈提示後肋膈角，虛線為照野示意', left: '對照下緣移動時肺底與照野框的位置',
      badLabel: '後肋膈角截切示意', passLabel: '示意照野已含後角', refs: ['rp', 'criteria'],
    },
    {
      id: 'lat_lean', group: 'coverage', mode: 'criteria', view: 'side', layer: 0,
      name: '前傾與前後邊界', en: 'Lean & chest margins', keywords: ['前傾', '後仰', '傾斜', '胸壁'],
      question: '上身前傾時，哪一側容易被切掉？',
      check: '從胸骨沿前胸壁往下看，再核對後肋邊緣。看前後是否都完整，別只留意肺尖和肺底。',
      action: '讓病人站穩、雙腳平均承重，調整握把高度，避免為了抓握而過度前傾或後仰。',
      note: '左側模型示範前傾，右側遮罩只提示可能漏掉的區域。實際截切範圍取決於中心和照野。',
      from: '軀幹前傾', to: '站回直立', label: '軀幹傾斜',
      key: '左線示範前側邊界，右線提示後側', left: '預設白模朝右，胸片的前方在圖左',
      badLabel: '前胸截切風險', passLabel: '軀幹直立示意', refs: ['rp', 'pose', 'criteria'],
    },
    {
      id: 'lat_breath', group: 'coverage', mode: 'criteria', view: 'angle', layer: 100, trackRibs: true,
      name: '吸氣與後肋', en: 'Inspiration & posterior ribs', keywords: ['呼吸', '停氣', '屏息', '橫膈', '數肋骨'],
      question: '吸氣後，肺底與後肋的相對位置如何？',
      check: '沿橫膈觀察肺底展開情形。Radiopaedia 列出橫膈上方至少可見 10 根後肋，須配合體型與病況解讀。',
      action: '事先練習口令「深吸一口氣，停住」。完成後提醒「可以正常呼吸了」。',
      note: '逐肋工具亮起模型的第 1 至 10 對肋骨，沒有替原片數肋骨。單一數字不能決定重照。',
      from: '吸氣較淺', to: '深吸氣', label: '吸氣幅度',
      key: '虛線示範膈面位置變化', left: '金色標出一對肋骨，拖曳到背面看後肋',
      badLabel: '吸氣較淺示意', passLabel: '深吸氣示意', refs: ['rp', 'pose'],
    },
    {
      id: 'lat_posterior', group: 'review', mode: 'inspect',
      name: '後肋與肋膈隱窩', en: 'Posterior ribs & recesses', keywords: ['射束發散', '肋膈竇', '後方肋膈角'],
      roi: [[481, 506, 202, '後肋輪廓'], [435, 669, 192, '後胸壁'], [441, 755, 176, '後肋膈隱窩']],
      question: '兩側後肋稍微錯開，一定是轉偏嗎？',
      check: '比較左右後肋的距離，再看後肋膈隱窩。右側離接收器較遠，影像可能稍大、靠後且邊緣較淡。相差約 1–2 cm 可以接受，差得更多就要查旋轉。',
      action: '綜合前後肋位置、射束發散和胸廓形狀，核對有無旋轉。別為了讓每條肋骨完全重合而反覆轉動病人。',
      note: '這張片的後肋細節有限。框線引導觀察，沒有量測左右肋骨的實際距離。',
      from: '後肋輪廓', to: '後肋膈隱窩', label: '由上往下看',
      key: '青框從後肋移到後肋膈隱窩', left: '沿後胸壁向下追到橫膈與胸壁交會處',
      refs: ['camosun', 'bontrager', 'rp', 'criteria', 'review'],
    },
    {
      id: 'lat_spaces', group: 'review', mode: 'inspect',
      name: '胸骨後與心後區', en: 'Retrosternal & retrocardiac spaces', keywords: ['透明區', '心臟後方', '胸椎', '心後腔', '同例 PA', '同一個案'],
      roi: [[222, 369, 175, '胸骨後區'], [337, 592, 174, '心後區'], [437, 621, 199, '下胸椎與膈面']],
      question: '胸骨後方與心影後方各能看到什麼？',
      check: '先找胸骨後方的透亮區，再移到心影後、橫膈上方，最後往後追到下胸椎。',
      action: '將側位觀察結果與同一次檢查的正面片對照。若局部不清楚，先回看原始影像和顯示設定。',
      note: '點「同例 PA」看 CDC 配對原片，比較正面心影後方在側位如何呈現。主選單的 PA 教材另用其他個案。',
      from: '胸骨後區', to: '下胸椎', label: '由前往後看',
      key: '青框依序提示胸骨後、心後與下胸椎', left: '留意心影與橫膈之間的空間',
      refs: ['rp', 'spaces', 'review'],
    },
    {
      id: 'lat_motion', group: 'review', mode: 'criteria', filter: 'motion',
      name: '移動與橫膈銳利度', en: 'Motion & diaphragm sharpness', keywords: ['模糊', '移動', '晃動', '屏氣'],
      roi: [[299, 673, 205, '橫膈邊緣'], [317, 436, 178, '肺門紋理']],
      question: '橫膈邊緣有沒有拖影？',
      check: '比較橫膈輪廓和肺門附近的細線。若多處邊界沿同一方向變模糊，回看呼吸和移動的影響。',
      action: '檢查站姿穩定度，確認病人了解屏息與恢復呼吸的口令，再核對攝影時機。',
      note: '示意以同一張影像做方向性模糊。「回到原片」只移除添加的效果，原片仍受掃描品質限制。',
      from: '移動模糊', to: '回到原片', label: '模擬穩定度',
      key: '青框為放大區，可對照原片', left: '切換橫膈與肺門區觀察輪廓',
      badLabel: '模擬移動拖影', passLabel: '已移除模擬拖影', refs: ['criteria', 'rp'],
    },
    {
      id: 'lat_detail', group: 'review', mode: 'inspect',
      name: '肺紋理與心影細節', en: 'Lung markings & penetration', keywords: ['穿透', '曝光', '肺血管', '肺門', '心臟'],
      roi: [[281, 416, 175, '肺門與肺紋理'], [231, 556, 172, '心影重疊區'], [386, 295, 183, '上肺野']],
      question: '肺紋理能追進心影重疊區嗎？',
      check: '從肺門向外追蹤血管紋理，再看透過心影的肋骨和肺紋理，最後檢查上肺野的細節。',
      action: '若細節不足，回查原始影像、顯示設定、動作與院內曝光指標。勿單靠這張網頁影像的明暗調整曝光。',
      note: '本例為 1966 年的公開教學片，上胸較白。放大只能查看現有內容，無法恢復原始灰階或曝光資料。',
      from: '肺門紋理', to: '上肺野', label: '區域比較',
      key: '青框依序提示肺門、心影與上肺野', left: '比較不同區域能辨識的細節',
      refs: ['criteria', 'rp'],
    },
  ];

  function drawProjection({ t, u, motion, atEnd, ink, W, H, stroke, circle, rect, drawLabel, mint, amber, white, navy, red }) {
    const f = 1 - u;
    const apex = 'M229 289 Q309 218 407 213';
    switch (t.id) {
      case 'lat_side': {
        // Refer to the physical L in the source image, never synthesize a marker.
        const margin = 8 + 21 * f;
        rect(612 - margin, 62 - margin, 56 + 2 * margin, 42 + 2 * margin, mint, 3);
        stroke('M527 113 L571 87 H' + (612 - margin), mint, 3);
        drawLabel(470, 126, '原片側標', mint, navy, 20);
        if (u < 0.8) {
          ink.save();
          ink.globalAlpha = Math.min(1, (0.8 - u) * 4);
          drawLabel(57, 388, '前方', white, navy, 20);
          drawLabel(636, 388, '後方', white, navy, 20);
          ink.restore();
        }
        break;
      }
      case 'lat_arms': {
        stroke(apex, mint, 3, [9, 6]);
        ink.save();
        ink.translate(0, -u * 286);
        ink.globalAlpha = Math.min(1, f * 3);
        stroke('M30 193 Q196 292 475 255 L478 340 Q223 394 17 268 Z', amber, 3.5, [10, 5], '#ffbd5060');
        ink.restore();
        break;
      }
      case 'lat_chin': {
        stroke(apex, mint, 3);
        ink.save();
        ink.globalAlpha = Math.min(1, 3 * f);
        ink.translate(-90 * u, -235 * u);
        stroke('M71 42 Q82 182 188 278 Q218 305 248 269 L362 126', amber, 4, [11, 6], '#ffbf5948');
        ink.restore();
        break;
      }
      case 'lat_rotation': {
        // Posterior rib margins. The right side is farther from the receptor.
        const x = motion ?? 0, side = u < .25 ? 0 : u < .75 ? 1 : -1;
        const shift = 7 + side * 52 * (1 - x * x * (3 - 2 * x));
        const rib = dx => 'M' + (513 + dx) + ' 490 C' + (520 + dx) + ' 560 ' + (512 + dx) + ' 640 ' + (484 + dx) + ' 735';
        const good = Math.abs(shift - 7) < 1;
        stroke(rib(0), mint, 4);
        stroke(rib(shift), good ? mint : amber, 4, [12, 8]);
        const text = good ? '後肋接近重疊' : side > 0 ? '右側後肋偏後' : '右側後肋偏前';
        drawLabel(360, 115, text + '示意', good ? mint : amber, navy, 21);
        return {kind: good ? 'pass' : 'bad', label: text + '示意'};
      }
      case 'lat_center': {
        const y = 414 + 117 * f;
        circle(347, 414, 50, mint, 3);
        stroke('M347 ' + (y - 28) + ' v56 M319 ' + y + ' h56', atEnd ? mint : amber, 5);
        stroke('M88 ' + y + ' H615', white, 2.4, [8, 8]);
        drawLabel(524, y + 38, atEnd ? '胸中部示意' : '中心示意', white, navy, 20);
        break;
      }
      case 'lat_field': {
        const low = 696 + 132 * u;
        ink.fillStyle = '#03131ff2';
        ink.fillRect(0, low, W, H - low);
        stroke(apex, mint, 3, [8, 6]);
        rect(23, 103, 608, low - 103, mint, 3, [11, 6]);
        circle(446, 789, 27, low >= 816 ? mint : red, 4);
        if (low < 784) drawLabel(289, 760, '後角截切示意', amber, navy, 22);
        break;
      }
      case 'lat_lean': {
        const edge = 20 + 153 * f;
        ink.fillStyle = '#071421e8';
        ink.fillRect(0, 100, edge, 711);
        stroke('M' + edge + ' 100 V811', atEnd ? mint : amber, 4, [11, 6]);
        stroke('M625 100 V811', mint, 3, [11, 6]);
        drawLabel(111, 91, '前方', white, navy);
        drawLabel(580, 745, '後方', white, navy);
        break;
      }
      case 'lat_breath': {
        const diaphragm = 'M91 621 Q132 595 212 641 C305 680 427 723 448 793';
        stroke(diaphragm, mint, 3);
        ink.save();
        ink.translate(0, -91 * f);
        stroke(diaphragm, amber, 3.6, [13, 8]);
        ink.restore();
        break;
      }
    }
  }

  window.XrayApp.registerExam('chest_lateral', window.XrayApp.reviewTorso({
    id: 'chest_lateral', title: '胸部左側位', en: 'Chest Lateral', position: '成人站立',
    model: 'chest-lateral', filmTitle: '胸片對照 · 左側位',
    extraViews: { frontOblique: '斜前方', angleFace: '頭頸斜側' },
    filmSrc: window.XRAY_DATA?.chestLateralFilmDataUrl || 'assets/chest_lateral_film.jpg',
    filmWidth: 700, filmHeight: 845, filmAlt: 'CDC PHIL 20123 成人胸部左側位參考片，前方在圖左',
    comparison: {
      button: '同例 PA', title: '同一個案的 PA 與左側位',
      src: 'assets/chest_lateral_pair_pa.jpg', width: 700, height: 845,
      other: '後前位 PA · PHIL #20122', current: '左側位 Lateral · PHIL #20123',
      note: '先在 PA 找心影，再看側位的心後區與橫膈。兩張原片保留 CDC 掃描方向，PA 的 L 標記在畫面左側。主選單的 PA 教材使用另一個案。',
    },
    reviewNote: '解剖與投影待審訂。',
    rawNote: 'CDC PHIL 20123 · 1966 年左側位參考片',
    refFilm: '1966 年的左側位與「同例 PA」由 CDC 公共影像庫免費提供。兩張公共領域 JPEG 均為 700 × 845，保留原圖，遮罩與模糊效果另層顯示。主選單的 PA 教材使用另一個案。',
    refModel: '白模與解剖網格分開顯示，肌肉與肩帶僅供定位。疊圖沒有重建放射密度或量測實際角度。Radiopaedia 的技術範例採 SID 180 cm、直放 35 × 43 cm 接收器及濾線柵，實作依院內規範。',
    sourceLinks: ['film', 'pair'],
    groups, topics, drawProjection, references,
  }));
})();
