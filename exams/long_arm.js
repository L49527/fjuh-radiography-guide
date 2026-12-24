// Shared wrapper for the right forearm and right humerus lessons.
// Points and crops use the pixels of each full 982 x 1200 film.
(function (App) {
  const commons = id => 'https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_' + id + '_nevit.jpg';
  const camosun = 'https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=';
  const reprint = 'https://www.radtechonduty.com/';
  const references = {
    clark:['Clark’s Positioning in Radiography · 上肢','https://doctorlib.org/medical/clarks-positioning/2.html'],
    camForearm:['Camosun College · 影像評估指引 v5 · PDF 第 27 頁（前臂）',camosun + '27'],
    camWrist:['Camosun College · 影像評估指引 v5 · PDF 第 26 頁（手腕側位）',camosun + '26'],
    camElbow:['Camosun College · 影像評估指引 v5 · PDF 第 28–29 頁（手肘）',camosun + '28'],
    camHumerus:['Camosun College · 影像評估指引 v5 · PDF 第 30–31 頁（肱骨）',camosun + '30'],
    rtForearmAp:['RadTechOnDuty · 前臂 AP',reprint + '2011/12/ap-projection-forearm.html'],
    rtForearmLat:['RadTechOnDuty · 前臂側位',reprint + '2011/12/lateral-lateromedial-projection-forearm.html'],
    rtHumerusAp:['RadTechOnDuty · 肱骨 AP',reprint + '2012/01/ap-projection-humerus.html'],
    rtHumerusLat:['RadTechOnDuty · 肱骨側位',reprint + '2018/05/lateral-projection-humerus-lateromedial.html'],
    rtTrauma:['RadTechOnDuty · 肱骨水平射束側位',reprint + '2017/06/lateral-projection-trauma-humerus.html'],
    rtThorax:['RadTechOnDuty · 經胸側位',reprint + '2012/02/transthoracic-lateral-projection.html'],
    PTT06:['右前臂 AP 與側位 · Nevit Dilmen',commons('PTT06')],
    MYD06:['右肱骨 AP · Nevit Dilmen',commons('MYD06')],
    MYC06:['右肱骨側位 · Nevit Dilmen',commons('MYC06')],
    ccbysa:['原片 · CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'],
    anatomy:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };
  const W = 982, H = 1200;
  // The two forearm projections share one film. `panel` is the half of this lesson.
  const forearmFilm = 'assets/forearm_film.jpg', panels = [[0,488],[494,488]];
  let halves;
  async function splitForearm() {
    const img = new Image();
    img.src = App.resolveSrc(forearmFilm);
    await img.decode();
    if (img.naturalWidth !== W || img.naturalHeight !== H) throw Error('Forearm film dimensions');
    return panels.map(([x,w]) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = H;
      c.getContext('2d').drawImage(img,x,0,w,H,0,0,w,H);
      return c.toDataURL('image/png');
    });
  }
  const lessons = {
    forearm_ap: {
      model:'right-forearm', position:'成人右前臂', panel:0, view:'front', rest:'fap_overlap', film:'PTT06', base:['clark','camForearm','rtForearmAp'],
      filmTitle:'右前臂 AP（同片左半）', alt:'右前臂前後位在畫面左半，手在下方，拇指在畫面左側，左下有 R 標記。右半是同一張片上的側位。',
      overview:'先看兩端關節和中心，再用骨頭交叉、橈骨頭重疊、兩上髁和鷹嘴判斷旋轉與彎曲。打石膏的病人可能只能拍 PA，屬於例外。',
      viewLabels:{front:'正面',back:'背面',angle:'外側斜看',side:'內側看',high:'斜上方'},
    },
    forearm_lateral: {
      model:'right-forearm', position:'成人右前臂', panel:1, view:'outside', rest:'fal_wrist', film:'PTT06', base:['clark','camForearm','rtForearmLat'],
      filmTitle:'右前臂側位（同片右半）', alt:'右前臂側位在畫面右半，手肘在上方，手在下方，拇指和掌側在畫面右邊。左半是同一張片上的前後位。',
      overview:'先看兩端關節、彎肘和中心，再用遠端橈尺骨、小頭和滑車判斷旋轉與高低。疑似骨折時，手臂不動，改動射束。',
      viewLabels:{front:'掌側看',back:'背側看',angle:'斜看',side:'內側看',high:'斜上方'},
    },
    humerus_ap: {
      model:'right-humerus', position:'成人右肱骨', view:'front', rest:'hua_overlap', film:'MYD06', src:'assets/humerus_ap_film.jpg', other:'humerus_lateral', base:['clark','camHumerus','rtHumerusAp'],
      filmTitle:'右肱骨 AP', alt:'右肱骨前後位，左上有 R 標記，肩關節在上方，肘關節在下方，右側是胸廓。',
      overview:'先看兩端關節和中心，再用大結節、兩上髁和橈骨頭判斷旋轉，最後看骨幹和移動模糊。',
      viewLabels:{front:'正面',back:'背面',angle:'外側斜看',side:'內側看',high:'斜上方'},
    },
    humerus_lateral: {
      model:'right-humerus', position:'成人右肱骨', view:'front', rest:'hul_roll', film:'MYC06', src:'assets/humerus_lateral_film.jpg', other:'humerus_ap', base:['clark','camHumerus','rtHumerusLat'],
      filmTitle:'右肱骨側位（內旋）', alt:'右肱骨側位，左上有 R 標記，肩關節在上緣附近，手肘彎曲，前臂橫過身體前方。',
      overview:'這一課只教手臂內旋、手肘彎 90 度的拍法。用小結節、小頭和滑車判斷旋轉。疑似骨折時不做這個動作。',
      viewLabels:{front:'正面',back:'背面',angle:'外側斜看',side:'內側看',high:'斜上方'},
    },
  };
  App.registerLongArm = function (id, topics) {
    const lesson = lessons[id], item = App.getItem(id), forearm = lesson.panel !== undefined, lateral = id.endsWith('_lateral');
    const pair = forearm ? {title:lesson.panel ? '前臂 AP' : '前臂側位'} : {title:lessons[lesson.other].filmTitle, src:lessons[lesson.other].src, film:lessons[lesson.other].film};
    const [left,width] = forearm ? panels[lesson.panel] : [0,W];
    const sourceLinks = [lesson.film,...pair.film ? [pair.film] : [],'ccbysa','anatomy'];
    const keys = [...lesson.base,...new Set(topics.flatMap(t=>t.refs || []))].filter((k,i,a)=>a.indexOf(k) === i);
    App.registerExam(id,{
      id, title:item.title, en:item.en, model:lesson.model, position:lesson.position, overview:lesson.overview,
      filmTitle:lesson.filmTitle, filmWidth:W, filmHeight:H, filmSrc:forearm ? forearmFilm : lesson.src, filmAlt:lesson.alt,
      comparison:{
        src:forearm ? forearmFilm : pair.src, width:forearm ? 488 : W, height:H, other:pair.title, current:lesson.filmTitle.replace(/（.*/,''),
        button:lateral ? '對照 AP' : '對照側位', title:item.title.slice(0,2) + ' · 前後位與側位',
        note:(forearm ? '兩個投照在同一張片上，這裡分成左右兩半顯示。' : '兩張原片來自同一作者，作者沒有說明是不是同一個人。') + '比例未校正，請勿直接換算距離。',
      },
      ...forearm ? {async prepareFilm() {
        const views = await (halves ??= splitForearm().catch(e => { halves = null; throw e; }));
        this.comparison.src = views[1-lesson.panel];
        this.comparison.currentFilm = {src:views[lesson.panel], width:488, height:H};
      }} : {},
      rawNote:'Nevit Dilmen · CC BY-SA 3.0 · 2011',
      refFilm:'Nevit Dilmen，Wikimedia Commons，2011 年，' + (forearm ? lesson.film : lesson.film + '、' + pair.film) + '。等比縮成 982 × 1200，保留全幅、方向和 R 標記，另加標註。作者沒有寫投照方向、年齡或診斷，也沒有說是正常片。投照方向依影像判斷，待放射師核對。',
      refModel:'右側肱骨、橈骨、尺骨' + (forearm ? '、腕骨與掌骨' : '、肩胛骨與鎖骨') + '。彎肘軸和前臂旋轉軸由骨面量出，骨模與原片來源不同，未配準。修正章節的角度放大示意。',
      reviewNote:'示意未校正。' + {forearm_ap:'原片選用', forearm_lateral:'第 09 章搜尋區', humerus_ap:'第 05、07、09 章的待判斷項目', humerus_lateral:'第 05 章搜尋區'}[id] + '經放射師確認（2026-12-23），其餘待審訂。', references, sourceLinks, allRefKeys:[...keys,...sourceLinks],
      layers:['骨色','分色','聚焦'], viewLabels:lesson.viewLabels, extraViews:{outside:'外側看',frontOblique:'內側斜看'},
      groups:[{id:'position',label:'方向與照野'},{id:'alignment',label:lateral && forearm ? '旋轉與高低' : '旋轉與關節'},{id:'review',label:'細節與對照'}],
      topics:topics.map((t,i) => ({
        group:i < 4 ? 'position' : i < 8 ? 'alignment' : 'review', mode:t.badLabel ? 'criteria' : 'inspect', layer:75, view:lesson.view, side:lateral, restMove:lesson.rest,
        focus:['all','all','all'], label:t.roi ? '觀察順序' : '示意進度', from:t.roi?.[0][3] || t.marks?.[0][0][0] || '起始', to:t.roi?.at(-1)[3] || t.marks?.[2][0][0] || '複習',
        ...t, refs:[...lesson.base,...(t.refs || []),lesson.film,...t.pairRoi && pair.film ? [pair.film] : []].filter((k,n,a)=>a.indexOf(k) === n),
      })),
      drawProjection(ctx) {
        const {t,u,ink,rect,stroke,circle,mint,amber,navy,drawLabel} = ctx;
        if (forearm) {
          // The other projection stays visible, only darker.
          ink.fillStyle = '#02050a9c';
          ink.fillRect(lesson.panel ? 0 : 491,0,491,H);
        }
        if (t.demo === 'coverage') {
          const [l,top,r,b] = t.crop.map(v => v*(1-u)+9), x = left+l, w = width-l-r;
          ink.fillStyle = '#03101de0';
          ink.fillRect(left,0,width,top);
          ink.fillRect(left,H-b,width,b);
          ink.fillRect(left,top,l,H-top-b);
          ink.fillRect(x+w,top,r,H-top-b);
          rect(x,top,w,H-top-b,u === 1 ? mint : amber,5,[16,9]);
          return;
        }
        if (t.demo === 'midpoint') {
          // The centring point slides along the bone to halfway between the joints.
          const [[ax,ay],[bx,by]] = t.span, k = t.off+(.5-t.off)*u, x = ax+(bx-ax)*k, y = ay+(by-ay)*k, c = u === 1 ? mint : amber;
          stroke('M'+ax+' '+ay+'L'+bx+' '+by,mint,3,[12,10]);
          circle(ax,ay,9,mint,3,navy);
          circle(bx,by,9,mint,3,navy);
          stroke('M'+(x-46)+' '+y+'H'+(x+46)+'M'+x+' '+(y-46)+'V'+(y+46),c,5);
          drawLabel(x+t.shift,y,u === 1 ? '中點' : '中心偏了',c,navy,42);
          return;
        }
        App.drawJointProjection(ctx);
      },
    });
  };
})(window.XrayApp);
