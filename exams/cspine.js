(function (App) {
  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const films = {
    cspine_ap: {
      label:'AP', file:'Cervical_Xray_Lower_AP_View.jpg', width:1349, height:1534,
    },
    cspine_lat: {
      label:'中立側位', file:'Cervical_Xray_Lateral_View.jpg', width:1470, height:2008,
    },
    cspine_flex: {
      label:'屈曲側位', file:'Cervical_Xray_Extension_view.jpg', width:1411, height:2003,
    },
    cspine_ext: {
      label:'伸展側位', file:'Cervical_Xray_Extension.jpg', width:1386, height:2008,
    },
  };
  const anatomy = ['Radiopaedia · 頸椎原片解剖', 'https://radiopaedia.org/courses/anatomy-modules/pages/2868'];
  // Landmark and label centers are in original image pixels. Each step
  // highlights one target and keeps its close-up in the left pane.
  function drawLandmark({t, choice, W, stroke, circle, drawLabel, mint, navy}) {
    const [x,y] = t.roi[choice];
    const [tx,ty] = t.roiLandmarks[choice];
    const weight = W / 400;
    const color = choice === 1 ? '#ffbf59' : mint;
    stroke('M' + x + ' ' + y + 'L' + tx + ' ' + ty,color,2.5 * weight);
    circle(x,y,5 * weight,navy,2 * weight,color);
    drawLabel(tx,ty,t.detailSteps?.[choice].filmLabel || t.roi[choice][3],color,navy,24 * weight);
  }

  const modelSource = ['Z-Anatomy / BodyParts3D · C1–T1 中立骨模','https://github.com/Z-Anatomy/Models-of-human-anatomy'];
  const modelOptions = {
    model:'cspine',
    refModel:'C1–T1 沿用 Z-Anatomy / BodyParts3D 中立幾何，與原片未配準。',
    viewLabels:{front:'AP 正面',side:'側位',angle:'RPO 示意',back:'背面',high:'斜上方'},
  };
  const rotationSource = ['Camosun College · 頸椎斜位影像評估',
    'https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=54'];
  const obliqueViews = {rpo:'RPO · 目標斜位',lpo:'LPO · 目標斜位'};

  const chinSteps = [
    {
      name:'抬太低',filmLabel:'下顎投影緣',
      check:'下巴尖的投影在顱底基準下方，下顎可覆住 C3 椎體。',
      action:'在能安全配合的前提下稍抬下巴，再看 C3 是否露出。',
      line:'下巴太低會擋 C3，稍微抬起。',
      jaw:284,skull:170,target:305,label:'下顎可遮 C3',direction:'↑ 稍抬下巴',
    },
    {
      name:'適中',filmLabel:'上段椎體區',
      check:'下巴尖投影與顱底基準接近，C3 椎體應能與下顎重疊區分開。',
      action:'維持頭位，確認 C3 上下骨緣可辨。',
      line:'下巴與顱底接近，確認 C3 露出。',
      jaw:172,skull:170,target:305,label:'C3 椎體露出',direction:'維持頭位',
    },
    {
      name:'抬太高',filmLabel:'上方重疊區',
      check:'下巴尖投影高於顱底基準，檢查顱底是否與上段椎體重疊。確切節段依原片判讀。',
      action:'稍收下巴，再確認下巴尖與顱底的相對位置及上段可讀範圍。',
      line:'下巴高於顱底，稍微收回來。',
      jaw:108,skull:232,target:224,label:'顱底疊到 C2 區示意',direction:'↓ 稍收下巴',
    },
  ];

  function drawChinProjection(ctx,choice) {
    const step = chinSteps[choice];
    const color = choice === 1 ? '#72f8e0' : '#ffbf59';
    function line(x1,y1,x2,y2,stroke,width=3) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1,y1);
      ctx.lineTo(x2,y2);
      ctx.stroke();
    }
    function label(text,x,y,fill='#f0f4f9',size=24,align='left') {
      ctx.font = 'bold '+size+'px system-ui, sans-serif';
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = fill;
      ctx.fillText(text,x,y);
    }

    ctx.save();
    ctx.fillStyle = '#0a1422';
    ctx.fillRect(0,0,600,600);
    label('AP 頭位投影示意',32,45);
    label(step.name,567,45,color,28,'right');

    for (const [name,y] of [['C2',201],['C3',287],['C4',373]]) {
      ctx.fillStyle = '#ebe2c9';
      ctx.strokeStyle = '#bbaf90';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(196,y,143,62,12);
      ctx.fill();
      ctx.stroke();
      label(name,165,y+31,'#e9edf4',25,'right');
    }

    // Abstract projected outlines. Their relative heights convey the
    // positioning cue with the beam held fixed, not a measured projection.
    ctx.fillStyle = '#adc8ec8c';
    ctx.fillRect(111,step.skull-33,277,42);
    line(114,step.skull+9,391,step.skull+9,'#a3c5ef');
    label('顱底',405,step.skull-8,'#c5defc');

    ctx.strokeStyle = '#ffc175';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(110,step.jaw-46);
    ctx.quadraticCurveTo(263,step.jaw+50,408,step.jaw-46);
    ctx.stroke();
    label('下顎',432,step.jaw-35,'#ffce95');

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(263,step.target,5,0,2*Math.PI);
    ctx.fill();
    line(263,step.target,385,481,color);
    label(step.label,385,481,color,24,'center');
    label(step.direction,300,532,color,28,'center');
    label('射束固定',300,571,'#b3c1d3',19,'center');
    ctx.restore();
  }

  function dynamicDemo(flexion) {
    const name = flexion ? '屈曲' : '伸展';
    const opposite = flexion ? '伸展' : '屈曲';
    const steps = [
      {name:'中立基準',filmLabel:'下顎角參考',slot:'other',check:'先辨認中立側位的下顎與頸椎排列。',
        action:'由中立位確認同一層級，再比較'+name+'。',line:'先用中立側位建立基準。'},
      {name:name+'方向',filmLabel:'椎體後緣參考',slot:'current',check:flexion?'屈曲時下巴朝胸前，比較附近棘突間距是否展開。':'伸展時下巴抬起，比較附近棘突間距是否靠近。',
        action:flexion?'從中立位辨認朝胸前的屈曲方向。':'從中立位辨認下巴抬起的伸展方向。',line:flexion?'屈曲時，下巴朝向胸前。':'伸展時，下巴相對中立位抬起。'},
      {name:'反向對照 · '+opposite,filmLabel:'下段椎體參考',slot:'extra',check:'對照相反動作的原片，從下顎、曲線與棘突區辨認方向。',
        action:'若動作方向相反，先回中立位再核對方向。臨床幅度與停止條件依醫囑。',line:'方向相反，先回中立位再核對。'},
    ];
    return {
      detailSteps:steps,detailTitle:'同例動態側位對照',
      drawDetail(ctx,choice,images) {
        const step = steps[choice];
        const img = images[step.slot];
        ctx.save();
        ctx.fillStyle = '#0a1422';
        ctx.fillRect(0,0,600,600);
        if (img) {
          const scale = Math.min(558/img.naturalWidth,490/img.naturalHeight);
          const w = img.naturalWidth*scale, h = img.naturalHeight*scale;
          ctx.drawImage(img,(600-w)/2,52+(490-h)/2,w,h);
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#edf3fd';
        ctx.font = 'bold 24px system-ui, sans-serif';
        ctx.fillText(img ? step.name + ' · 同例原片' : '配對片未載入',300,29);
        ctx.font = 'bold 20px system-ui, sans-serif';
        ctx.fillText('比較方向與骨緣 · 各片倍率獨立',300,568);
        ctx.restore();
      },
    };
  }

  // Criterion first, then the two faults, to match corrections.
  const obliqueSteps = [
    {name:'適中',filmLabel:'椎間孔投影區',mark:[99,204],target:[148,199],check:'核對目標側椎弓根輪廓及連續層級的椎間孔。RPO 看左孔，LPO 看右孔。',
      action:'維持斜位，將孔區與射束角分開核對。',line:'到目標斜位，核對椎弓根與孔隙。'},
    {name:'轉太少',filmLabel:'椎弓根投影區',mark:[94,184],target:[147,171],check:'整體偏 AP，目標側椎弓根輪廓不清，孔隙可能受重疊。',
      action:'沿目前 RPO 或 LPO 的方向再轉一點，回看孔區。',line:'偏正位時，朝目標方向再轉。'},
    {name:'轉太多',filmLabel:'後方骨緣參考',mark:[110,237],target:[156,239],check:'整體偏側位，孔隙仍可能受重疊。可同時檢查椎弓根與椎體的投影關係。',
      action:'朝 AP 正位的方向回轉一些，再核對孔區。',line:'偏側位時，朝正位回轉。'},
  ];

  // Chapters whose bones or beam move from the fault to the criterion.
  const turnFaults = ['目標斜位','轉太少 → 往斜位再轉','轉太多 → 往正位退回'];
  const motions = {
    cspine_ap_rotation:{view:'front',motionView:'頸椎骨模 · 從正面看',
      corrections:['棘突在中線','棘突偏左 → 往左轉回','棘突偏右 → 往右轉回']},
    cspine_ap_beam:{view:'side',motionView:'頸椎骨模 · 從側面看射束',
      corrections:['頭側角 15–20°','頭側角太大 → 減少角度','頭側角不足 → 增加角度']},
    cspine_lat_rotation:{view:'side',motionView:'頸椎骨模 · 從管球側看',
      corrections:['左右關節柱重疊','離板側偏前 → 往後轉回','離板側偏後 → 往前轉回']},
    cspine_lat_tilt:{view:'front',motionView:'頸椎骨模 · 從正面看',
      corrections:['左右關節柱等高','頭歪向板側 → 往離板側扶正','頭歪離板側 → 往板側扶正']},
    cspine_flex_safety:{view:'side',motionView:'頸椎骨模 · 從側面看低頭',from:'中立位',to:'低頭到能忍受'},
    cspine_ext_safety:{view:'side',motionView:'頸椎骨模 · 從側面看抬頭',from:'中立位',to:'抬頭到能忍受'},
    cspine_obl_under:{view:'rpo',motionView:'頸椎骨模 · 沿射束方向看',from:'轉太少',to:'轉回目標斜位'},
    cspine_obl_over:{view:'rpo',motionView:'頸椎骨模 · 沿射束方向看',from:'轉太多',to:'退回目標斜位'},
    cspine_obl_rotation:{view:'rpo',motionView:'頸椎骨模 · 沿射束方向看',corrections:turnFaults},
  };
  for (const [k,m] of Object.entries(motions)) {
    m.motionSec = ({cspine_ap_beam:1.42,cspine_lat_tilt:1.33,cspine_flex_safety:1.24,cspine_ext_safety:1.24})[k] || 1.6;
    m.label = '修正步驟';
    if (!m.corrections) continue;
    [m.from,m.to] = m.corrections.slice(1).map(text => text.split(' → ')[0]);
    // Captions for use without audio, in the same order as the movement.
    m.lines = m.corrections.map(text => text.replace(' → ','，') + '。');
  }

  const flexionDemo = dynamicDemo(true);
  const extensionDemo = dynamicDemo(false);

  function makeTopics(id, filmRef) {
    const baseline = chapters[id];
    const marksByFilm = baseline.flatMap(([, , ,marks]) => marks);
    if (id === 'cspine_ap') marksByFilm.push(...apUpper);
    if (id === 'cspine_lat') marksByFilm.push(...latPosterior);
    const criteriaRef = id === 'cspine_ap' ? 'apCriteria' : id === 'cspine_obl' ? 'rotation' : 'latCriteria';
    return checks[id].map(([slug,name,indices,check,action,lines]) => {
      const original = baseline.find(([key]) => key === slug);
      const pairRoi = original?.[4];
      const marks = indices.map(index => marksByFilm[index]);
      const demo = id === 'cspine_ap' && slug === 'chin'
        ? {detailSteps:chinSteps,drawDetail:drawChinProjection,detailTitle:'仰角投影示意',
          note:'外傷或頸部不能動時，先別動，等醫師評估。左側為投影示意，右側原片只用引線指出參考區域。射束角另見第 4 章。'}
          : slug === 'position' && id === 'cspine_flex' ? flexionDemo
          : slug === 'position' && id === 'cspine_ext' ? extensionDemo
          : null;
      const detailSteps = demo?.detailSteps;
      const labels = detailSteps ? detailSteps.map(step => step.name) : marks.map(([label]) => label);
      return {
        id:id + '_' + slug,group:'film',name,en:original?.[2] || 'Image evaluation',
        question:name + '怎麼看？',check,action,
        lines:detailSteps ? detailSteps.map(step => step.line) : lines || (captions[id] || dynamicCaptions)[slug],
        refs:[filmRef,criteriaRef,'protocol',...(id === 'cspine_ap' ? ['apPosition'] : []),...(slug === 'safety' ? ['safety'] : []),...((id === 'cspine_ap' && slug === 'coverage') || (id === 'cspine_lat' && ['upper','lower','exposure'].includes(slug)) || (id === 'cspine_obl' && ['lower','skull'].includes(slug)) ? ['clark'] : [])],
        view:id === 'cspine_ap' ? 'front' : id === 'cspine_obl' ? 'rpo' : 'side',layer:0,mode:'inspect',
        label:'解剖地標',key:[...new Set(labels)].join(' → '),
        roi:marks.map(([,x,y,,,span],i) => [x,y,span,labels[i]]),
        roiLandmarks:marks.map(([,,,tx,ty]) => [tx,ty]),
        left:pairRoi ? '左窗為同例中立側位的相應區域。' : '左窗放大右側引線依序指向的原片地標。',
        ...(pairRoi && {pairRoi}),
        ...(demo && {...demo,label:'修正步驟',from:labels[0],to:labels[2]}),
        ...motions[id + '_' + slug],
      };
    });
  }

  const chapters = {
    cspine_ap: [
      ["bodies","椎體與椎間隙","Vertebral bodies and disc spaces",[["椎體",661,529,985,465,422],["椎間隙",644,624,1022,651,422],["下段椎體",644,698,300,685,422]]],
      ["midline","中線與棘突投影","Midline and spinous processes",[["棘突投影",651,836,1015,789,422],["下方棘突",656,1055,1008,1000,422],["中線椎體",655,968,300,940,422]]],
      ["lower","下方照野與骨性地標","Inferior field and landmarks",[["畫面左鎖骨",150,1230,300,1060,300],["畫面右鎖骨",1200,1180,1080,1000,298],["上胸椎區",658,1180,1018,1349,422]]],
    ],
    cspine_lat: [
      ["upper","上段與下顎","Upper landmarks and mandible",[["下顎角",662,680,345,922,459],["齒突區",856,430,1147,408,459],["上段椎體",827,632,1143,621,459]]],
      ["alignment","椎體與後方骨緣","Vertebral bodies and posterior margins",[["椎體前緣",737,838,334,922,459],["椎體後緣",871,842,1161,775,459],["棘突區",1029,922,1165,1047,459]]],
      ["lower","椎間隙與肩部重疊","Disc space and shoulder overlap",[["下段椎間隙",785,1187,360,1187,459],["下段椎體",805,1301,345,1477,459],["肩部重疊區",922,1481,1069,1646,459]]],
    ],
    cspine_flex: [
      ["upper","屈曲側位的上段地標","Upper landmarks in flexion",[["下顎角",478,925,250,1080,441],["上段椎體",522,811,850,638,441],["上段棘突區",780,825,1132,783,441]]],
      ["alignment","屈曲時的椎體與棘突","Vertebral bodies and spinous processes in flexion",[["椎體前緣",636,972,275,892,441],["椎體後緣",723,921,1027,882,441],["棘突區",1010,1050,1200,880,441]]],
      ["neutral","與中立側位對照","Compare with neutral lateral",[["中段椎體",631,949,321,769,441],["椎體後緣",723,921,1072,857,441],["下段椎體",890,1295,441,1400,441]],[[794,823,459],[871,842,459],[800,1265,459]]],
    ],
    cspine_ext: [
      ["upper","伸展側位的上段地標","Upper landmarks in extension",[["下顎角",498,565,253,700,433],["齒突區",705,450,1008,364,433],["上段椎體",606,651,970,589,433]]],
      ["alignment","伸展時的椎體與棘突","Vertebral bodies and spinous processes in extension",[["椎體前緣",489,873,260,811,433],["椎體後緣",613,845,988,783,433],["棘突區",787,967,1053,939,433]]],
      ["neutral","與中立側位對照","Compare with neutral lateral",[["中段椎體",560,845,267,832,433],["椎體後緣",613,845,988,832,433],["下段椎體",545,1282,275,1170,433]],[[794,823,459],[871,842,459],[800,1265,459]]],
    ],
    cspine_obl: [
      ["orientation","RPO 投照與骨性地標","RPO orientation and bony landmarks",[["R 側標",28,262,60,286,56],["下顎輪廓",40,176,41,196,63],["中段椎體",76,192,142,185,63]]],
      ["foramina","椎間孔投影區","Neural foraminal region",[["上方孔區",92,174,147,161,63],["中段孔區",99,204,148,199,63],["下方孔區",104,227,151,232,63]]],
      ["lower","椎體與後方骨性輪廓","Vertebral and posterior bony contours",[["下段椎體",78,237,42,222,63],["後方骨緣",110,237,156,239,63],["肩部重疊區",98,277,141,305,63]]],
    ],
  };

  const criteriaSources = {
    apPosition:['Camosun College · AP 下巴位置與投影', 'https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=53'],
    apCriteria:['Radiopaedia · 頸椎 AP 軸位', 'https://radiopaedia.org/articles/cervical-spine-ap-view?lang=us'],
    protocol:['Dartmouth Health · 頸椎投照與影像標準', 'https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=7'],
    clark:['Clark\'s Positioning · 頸椎','https://doctorlib.org/medical/clarks-positioning/6.html'],
    safety:['Clark\'s Positioning · 頸椎屈曲與伸展側位','https://doctorlib.org/medical/clarks-positioning/6.html'],
    latCriteria:['Camosun College · 頸椎側位影像分析', 'https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=55'],
  };
  // Use already reviewed full-film coordinates where the same structure
  // supports more than one criterion.
  const apUpper = [
    ['上方重疊區',662,194,1005,235,360],
    ['下顎投影緣',325,150,300,300,300],
    ['上段椎體區',658,354,968,385,362],
  ];
  // The spinolaminar line runs in front of the spinous processes.
  const latPosterior = [['棘板線',968,815,1190,690,459]];
  const checks = {
    cspine_ap: [
      ['coverage','上界、下界與照野',[11,0,8],'一般 AP 軸位以 C3 以下為主要範圍。檢查上段保留、下段入片和兩側照野。','中心對準甲狀軟骨，約 C4–C5 的高度。從上段往下數。C1–C2 另依專用投照評估。'],
      ['chin','AP 仰角修正：抬太低／適中／抬太高',[10,11,9],'下巴抬不夠時，下顎可能覆住 C3；適度抬下巴是為了露出上段椎體。','外傷或頸部不能動時，先別動，等醫師評估。先沿下顎投影緣辨認遮擋，再看上段椎體能否辨識。', ['下巴太低，下顎可能蓋住 C3。','沿下顎投影緣看遮擋。','確認上段椎體露出。']],
      ['occiput','抬太高與顱底重疊',[9,10,11],'抬太高時，下巴尖投影在顱底上方。回到上段椎體檢查是否被顱底或下顎重疊。','用下顎緣、顱底投影與上段椎體相互定位。這張公開 AP 無法單獨反推出仰角。',['下巴投到顱底上方，可能抬太高。','回頭辨認下顎的投影緣。','只記錄真正看得清的節段。']],
      ['beam','射束頭側角：太大／不足',[1,3,0],'標準是頭側角 15–20°，椎間隙打開，棘突落在下一節椎間隙。棘突落到下一節椎體是角度太大。留在同一節椎體是角度不足。','角度太大就減少頭側角。角度不足就增加。先確認下巴沒有擋住上段，再調射束。這張原片沒有角度紀錄。',['先把下顎遮擋分開看。','再看椎體終板。','用椎間隙檢查投影。']],
      ['rotation','兩側對稱與旋轉',[3,6,7],'標準是棘突在中線，兩側鎖骨內端到脊椎等距。棘突偏病人左側、右鎖骨較遠，是轉向右。相反就是轉向左。','外傷或頸部不能動時，先別動，等醫師評估。轉向右就往左轉回。轉向左就往右轉回。轉到棘突回到中線。這張片的鎖骨內端與肋骨重疊，引線只標鎖骨幹，請沿鎖骨往內找。'],
      ['midline','中線與棘突投影',[3,4,5],'棘突投影應大致在中線，與兩側椎弓根比較。','同時核對兩側鎖骨內端；避免僅依一處判定旋轉。'],
      ['bodies','椎體、終板與椎間隙',[0,1,2],'椎體邊緣、終板與椎間隙要可辨。','沿椎體往下看。若多節椎間隙同時重疊，先核對擺位與射束。'],
      ['disc','間隙重疊與局部差異',[0,1,2],'多節間隙一同變窄先查投照；單節變化要和鄰節及側位對照。','沿相鄰終板追蹤，保留此病例有退化變化的來源背景。'],
      ['lower','頸胸交界與下方照野',[6,7,8],'應看見頸胸交界及上胸椎。Dartmouth AP 影像標準列 C3 至 T2。','從兩側鎖骨往中央看，確認下方椎體輪廓可辨。'],
      ['detail','骨皮質與軟組織層次',[0,5,8],'應能連續追蹤骨緣，重疊區仍要能辨認關鍵結構。','用局部放大查骨緣；公開 JPEG 無法回推曝光指標。'],
      ['motion','移動與原片銳利度',[2,4,6],'檢查骨皮質有無雙邊、拖影，並看模糊是否跨過多處。','分開記錄重疊和模糊。避免由一處模糊推定移動或決定重照。'],
      ['review','AP 評估順序',[11,3,8],'依序核對上段遮擋、中線對稱、椎間隙、下方照野和細節。','若某節不可辨，記下節段及遮擋原因。'],
    ],
    cspine_lat: [
      ['upper','顱底、下顎與上段頸椎',[0,1,2],'應辨認顱底及上段頸椎；下顎避免蓋住 C1–C2 的關鍵輪廓。','下顎疊到上段，是下巴太低，下巴稍微抬高。外傷時先拍水平射束側位，醫師看過才能動頸部。下巴的修正只有一個來源，經放射師審訂（2026-12-23）。',['下顎角疊到上段，是下巴太低。','下巴稍微抬高，齒突才露得出來。','外傷先別動，等醫師看過再調。']],
      ['alignment','椎體前後緣與棘突',[3,4,5],'在側位循椎體前線、後線及後方骨性標誌逐段看。','遇到輪廓不連續，先確認有無旋轉或重疊，再交由臨床判讀。'],
      ['lower','C7–T1 與肩部重疊',[6,7,8],'一般中立側位應能評估至 C7–T1。肩影下仍需辨認交界輪廓。','肩膀擋住時，放鬆肩膀往下沉。沒有外傷時可以拿重物幫忙。還是看不到，再補泳者式。',['先看下段椎間隙，能不能辨認。','沿下段椎體，往下看到頸胸交界。','肩膀擋住，就放鬆，往下沉。','還是看不到，再補泳者式。']],
      ['coverage','全段照野',[1,2,8],'照野要含顱底、整段頸椎、C7–T1 及必要軟組織。','從上界掃到下界，再回頭核對椎前軟組織區。'],
      ['rotation','真側位與旋轉重影',[4,4,4],'標準是左右關節柱、關節突關節和椎體後緣前後重疊。前後分開就是有旋轉。離板側放大較多，可以輔助判斷側別。','外傷或頸部不能動時，先別動，等醫師評估。先確認側別。離板側偏前就往後轉回，偏後就往前轉回，轉到前後重疊。頭部與下段分開檢查。'],
      ['tilt','側傾與上下分離',[2,2,2],'標準是左右關節柱上下重疊。上下分開就是頭部側傾。C2 椎間孔打開是頭歪向板側，關閉是歪離板側。','外傷或頸部不能動時，先別動，等醫師評估。先排除旋轉，再把頭扶正。歪向板側就往離板側扶，歪離板側就往板側扶。'],
      ['spinolaminar','棘板線與後方骨性輪廓',[4,9,7],'在椎體後緣之外另追蹤棘板線與棘突。','分別看每條線，不以棘突尖代替棘板線。'],
      ['disc','終板與椎間隙',[3,6,7],'應辨認椎體終板與椎間隙。下段重疊可能限制可讀性。','由清楚的中段比到下段，標記哪些間隙讀不到。'],
      ['soft','椎前軟組織與氣道',[0,3,7],'照野需保留椎體前方軟組織及相鄰氣道輪廓。','以椎體前緣為起點，往前核對輪廓是否被裁切或遮擋。'],
      ['exposure','曝光可讀性與肩影',[2,7,8],'在肩部重疊較多的下段，仍要能追蹤骨緣與有用細節。','吐氣後停住再曝光，肩膀會比較低。這點只有一個來源，經放射師審訂（2026-12-23）。不用 JPEG 亮度當曝光指標。',['先從上段，看骨緣和細節。','再看下段椎體，能不能辨認。','吐氣後停住再照，肩膀會比較低。']],
      ['motion','移動模糊與重影',[1,4,5],'比較骨緣是否銳利。模糊、動態重影與左右結構分離分開記錄。','從上段到後方骨緣尋找一致的拖影。'],
      ['review','中立側位評估順序',[1,4,8],'從照野和真側位開始，接著檢查排列、軟組織及 C7–T1。','開同例三張側位，先把中立位當作比較基準。'],
    ],
    cspine_obl: [
      ['orientation','RPO／LPO 與原片方向',[0,1,2],'RPO 是右後側近接收器，評估左側孔；LPO 相反。','用來源圖說核對組合與側別，片上 R／L 字樣不能單獨說明射束方向。'],
      ['foramina','椎間孔與椎弓根輪廓',[3,4,5],'應看目標側連續層級的椎間孔，並核對椎弓根是否呈輪廓。','逐節看孔區有無重疊；這張出版圖只標示可辨識的投影區。'],
      ['lower','下段照野及肩部重疊',[6,7,8],'檢查下段孔區和頸胸交界是否可辨；肩影會限制最下段。','肩膀擋住時，放鬆肩膀往下沉，再記下實際可見範圍。',['先辨認下段椎體。','沿後方骨緣，往下看到交界。','肩膀擋住，就放鬆，往下沉。']],
      ['coverage','上界、下界與照野',[1,3,8],'斜位需涵蓋上段至頸胸交界，並留出孔區及必要軟組織。','沿孔列由上往下掃，確認上界及下界沒有被裁切。'],
      ['turn','從 AP 正位轉向 RPO／LPO',[0,2,4],'RPO 右後側靠近板，LPO 左後側靠近板。要追對側椎間孔。','從「模型視角」切 RPO 與 LPO，對照兩張病例原片的方向。',['RPO，右後側靠近接收器。','LPO，左後側靠近接收器。','辨認要看的對側椎間孔。']],
      ['under','轉太少：偏正位',[2,4,5],'標準是目標側椎弓根呈側影，椎間孔打開。整體像正位、孔變窄、椎弓根不清楚，就是轉太少。','往斜位再轉，轉到椎間孔打開。RPO 讓左側再離板遠一些，LPO 讓右側再離板遠一些。疼痛或創傷時不要強迫轉動。',['先看整體是否偏正位。','再看孔區是否重疊。','朝目標斜位方向再轉。']],
      ['over','轉太多：偏側位',[2,4,7],'標準是目標側椎弓根呈側影，椎間孔打開。整體像側位、孔變窄、椎弓根不清楚，就是轉太多。','往正位退回，轉到椎間孔打開。RPO 讓左側靠回板一些，LPO 讓右側靠回板一些。先看整體像不像側位，再看椎弓根。疼痛或創傷時不要強迫轉動。',['先看整體是否偏側位。','再看孔區及後方骨緣。','朝正位回轉一些。']],
      ['beam','旋轉與射束角分開核對',[1,3,5],'斜位旋轉決定投照方向，頭側角也會影響孔隙顯示。病例來源記載水平射束。','先核對 RPO／LPO，再比孔列；不能用孔隙窄就判定一定轉錯。'],
      ['skull','下顎、顱底與上段重疊',[1,3,2],'上段輪廓可能受下顎或顱底投影影響。','下顎疊到上段，是頭沒有轉正。把頭轉到側面，再調下巴。疼痛或創傷時不要強迫轉動。',['先找下顎，有沒有疊到上段。','擋到上方孔區，是頭沒有轉正。','把頭轉到側面，再調下巴。']],
      ['detail','骨緣、對比與出版畫質',[2,4,7],'骨緣需能辨識，孔區不能只靠一個模糊影判讀。','放大看原片，並記錄出版解析度限制。'],
      ['matched','同例 RPO／LPO 對照',[0,4,8],'兩張都是同例，但顯示不同側孔區。先確認投照和側別，再比較對應層級。','開「同例 RPO／LPO」，對照上、下界和較清楚的孔列。'],
    ],
  };

  const captions = {
    cspine_ap: {
      bodies:['看椎體骨緣清不清楚。','確認椎間隙是否開放。','再查下段的終板。'],
      midline:['先看棘突有沒有偏開。','沿棘突一路往下看。','回到椎體確認中線。'],
      lower:['先找到兩側鎖骨。','看鎖骨重疊在哪。','下方要能看到上胸椎。'],
      coverage:['先看上段有沒有露出。','接著看中段椎體。','再確認頸胸交界入片。'],
      disc:['先找清楚的椎體終板。','多節變窄要核對投照。','單節變化再比鄰節。'],
      rotation:['從一側鎖骨內端開始。','跟另一側比較距離。','再看棘突有沒有偏中線。'],
      detail:['先看椎體皮質夠不夠清楚。','中線重疊處再放大。','下段也要看得見骨緣。'],
      motion:['先看骨緣有沒有拖影。','棘突輪廓也一起看。','最後核對鎖骨銳利度。'],
      review:['先查上段有沒有被遮住。','再看中線與對稱。','最後查下界與細節。'],
    },
    cspine_lat: {
      upper:['先看下顎有沒有遮住上段。','找齒突附近的骨緣。','再確認上段椎體可辨。'],
      alignment:['沿椎體前緣往下看。','再追蹤椎體後緣。','最後確認後方骨緣。'],
      lower:['先看下段間隙能否辨認。','沿下段椎體往下追。','肩影可能擋住頸胸交界。'],
      coverage:['上界要看得到顱底附近。','往下掃過整段頸椎。','最後確認頸胸交界。'],
      rotation:['先看兩側下顎支重疊。','再查椎體後緣重影。','最後核對後方骨性輪廓。'],
      tilt:['先看下顎是否上下分離。','再核對上段投影。','前後分離也要查旋轉。'],
      spinolaminar:['先分清椎體後緣。','再找後方的棘板線。','往下看骨性輪廓是否連續。'],
      disc:['先找中段可辨的終板。','再比較下段椎間隙。','重疊處記下辨識限制。'],
      soft:['先確認下顎下方入片。','從椎體前緣往前看。','下段軟組織也要保留。'],
      exposure:['從上段看骨緣與細節。','再看下段是否仍可辨。','肩影下也要能追蹤骨緣。'],
      motion:['先看上段有沒有拖影。','再看椎體後緣是否銳利。','最後核對棘突輪廓。'],
      review:['先查上界和真側位。','沿前後骨緣檢查排列。','最後確認頸胸交界。'],
    },
    cspine_obl: {
      orientation:['先核對片上的側標。','看下顎輪廓的朝向。','依圖說確認 RPO 或 LPO。'],
      foramina:['從上段找椎間孔。','往下看椎弓根輪廓。','最後查孔區是否重疊。'],
      lower:['先辨認下段椎體。','沿後方骨緣往下看。','肩影可能蓋住下段。'],
      coverage:['先看上段有沒有被遮。','沿孔區由上往下掃。','確認下段照野夠不夠。'],
      beam:['先辨認投照方向。','射束角也會影響孔區。','這組原片採水平射束。'],
      skull:['先找下顎的投影緣。','看上方孔區有沒有被擋。','再回到椎體確認位置。'],
      detail:['先看中段的骨緣。','再放大看孔區。','出版圖的細節有限。'],
      matched:['先看側標與圖說。','比較兩片對應的孔區。','再查看哪一段沒入片。'],
    },
  };
  const dynamicCaptions = {
    upper:['先從下顎查頭位。','觀察上段椎體。','再跟同例中立片比較。'],
    alignment:['先追蹤椎體前緣。','再追蹤椎體後緣。','最後看棘突位置。'],
    neutral:['在兩片找到中段椎體。','比對椎體後緣。','再往下看下段輪廓。'],
    coverage:['從上段開始數。','看中段骨緣是否清楚。','再查 C7 有沒有入片。'],
    true_lateral:['先看兩側下顎的重疊。','再看椎體後緣有無分離。','旋轉重影要另記。'],
    alignment_trace:['先沿前緣逐節比較。','再核對後緣連續性。','下段比較時注意重疊。'],
    overlap:['先辨認下顎的投影。','看上段有沒有被遮住。','再查下段肩影。'],
    motion:['看上段骨緣有沒有拖影。','再核對椎體後緣。','最後檢查棘突輪廓。'],
    safety:['先確認有醫師開立。','懷疑頸椎受傷，要有創傷經驗的醫師在場。','病人自己慢慢動。能忍受到哪裡，就停在哪裡。不要推病人的頭。'],
    review:['先查方向和上段照野。','再看真側位與排列。','最後比同例下段輪廓。'],
  };

  function dynamicChecks(flexion) {
    const name = flexion ? '屈曲' : '伸展';
    const gesture = flexion ? '下巴朝胸前' : '下巴抬起';
    return [
      ['upper',name+'側位的上段地標',[0,1,2],'核對'+gesture+'的投影線索，再看上段與下顎重疊。','比對同例中立位，兩片先找同一骨性區域。'],
      ['alignment',name+'時的排列',[3,4,5],'沿椎體前緣、後緣及棘突逐段看姿勢變化。','比較同一節段的連續性，先排除旋轉重疊。'],
      ['neutral','與中立側位對照',[6,7,8],'先找相同的上中下段，再比較角度與位置；顯示倍率各自獨立。','切「局部放大」，左窗看中立位。完整三片從「同例三張側位」開啟。'],
      ['coverage','全段照野與頸胸交界',[1,6,8],'動態側位至少要確認 C1 至 C7 的可見範圍，也要記錄頸胸交界是否可評估。','從上段掃到下段，記錄被肩影遮住的節段。'],
      ['position',name+'動作的位置線索',[0,4,8],flexion?'看下巴是否靠近胸前，並比較中立位和屈曲位的頸椎曲線。':'看下巴抬起與頸椎曲線的變化，並以同例中立位作比較。','從頭位、椎體排列及後方輪廓三處交叉核對。',['先看下巴的朝向。','接著比較頸椎曲線。','再核對下段投影。']],
      ['true_lateral','真側位與旋轉',[0,4,5],'核對下顎及椎體後緣有無前後分離，避免把旋轉重影當動態位移。','若兩張側位的旋轉量不同，保留比較限制。'],
      ['spinous','棘突與後方間距',[2,5,8],flexion?'屈曲時可比較棘突之間是否展開。要先確定兩片取的是同一節。':'伸展時可比較棘突之間是否靠近。要先確定兩片取的是同一節。','從中立位找到對應骨緣，再切換動態側位。',['先找上方棘突。',flexion?'屈曲時看棘突間距展開。':'伸展時看棘突間距靠近。','最後對照中立位。']],
      ['alignment_trace','椎體前後線逐段核對',[3,4,8],'追蹤前後椎體排列，觀察同一節段相對鄰節的關係。','影像未配準，本站不從並排縮放圖量距離或角度。'],
      ['overlap','下顎與下段重疊',[0,1,8],'上段看下顎與顱底重疊，下段留意肩部重疊。','標記各片能清楚追蹤的層級，避免用看不清的邊緣作比較。'],
      ['motion','移動模糊與皮質清晰度',[1,4,5],'姿勢變化與曝光期間的拖影是兩件事，應可沿可見骨緣穩定追蹤。','放大比對皮質細節，記錄模糊的部位。'],
      ['safety','動態片與檢查適用範圍',[0,6,8],'先確認有醫師開立，再做'+name+'。疑似頸椎受傷或追蹤外傷時，要有創傷經驗的醫師在場監督。外傷時先拍水平射束側位，醫師看過、確認頸部能動才做。',
        '由病人自己慢慢'+(flexion?'把下巴往胸前收':'把下巴抬高')+'，可以扶著椅背站穩。做到能忍受的位置就停，不要推病人的頭。幅度不夠就照實記錄，不要硬做。'],
      ['review',name+'側位評估順序',[1,4,8],'先核對方向與照野，再看真側位、椎體排列、棘突以及與中立位的差異。','最後開同例三張側位，逐一辨認可比較的節段及限制。'],
    ];
  }
  checks.cspine_flex = dynamicChecks(true);
  checks.cspine_ext = dynamicChecks(false);

  const sideViews = ['cspine_lat','cspine_flex','cspine_ext'];
  const asset = id => 'assets/' + id + '_film.jpg';
  const references = Object.fromEntries(Object.entries(films).map(([id, film]) =>
    [id, ['Stillwaterising · 頸椎' + film.label, commons + film.file]]));
  Object.assign(references,criteriaSources);
  references.anatomy = anatomy;
  references.model = modelSource;
  references.cc0 = ['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'];

  for (const [id, film] of Object.entries(films)) {
    const {title,en} = App.getItem(id);
    const paired = sideViews.includes(id);
    const [otherId,extraId] = sideViews.filter(key => key !== id);
    const other = films[otherId];
    const extra = films[extraId];
    const overview = paired
      ? '在同例中立、屈曲、伸展三張側位上比較頸椎輪廓。各片呈現倍率獨立。'
      : '從頭部仰角與上段遮擋，依序檢查照野、對稱、椎間隙與頸胸交界。';
    App.registerExam(id, {
      ...modelOptions,id,title,en,position:film.label,
      modelCaption:paired ? '中立骨模 · 同方向側視' : '中立骨模 · AP 正面',
      ...(id === 'cspine_flex' || id === 'cspine_ext' ? {modelCaption:'中立骨模 · 姿勢差異看同例原片'} : {}),
      filmTitle:'頸椎 ' + film.label + ' · 公開原片',
      filmSrc:asset(id),filmWidth:film.width,filmHeight:film.height,filmAlt:'頸椎' + film.label + ' X 光影像',
      overview,
      rawNote:'Stillwaterising · Wikimedia Commons · CC0 1.0 · 公開 JPEG',
      refFilm:'同一病例的公開攝影系列。作者記載 C5–6 退化變化。',
      reviewNote:'原片觀察。'+({cspine_ap:'第 04、05 章的修正經放射師審訂（2026-12-23），其餘',cspine_lat:'第 01、03、05、06、10 章的修正經放射師審訂（2026-12-23），其餘'}[id] || '')+'影像評估與院內投照規範待放射師審訂。',
      references,sourceLinks:[id,...sideViews.filter(key => key !== id),'cc0','model'],
      ...(paired && {comparison:{
        src:asset(otherId),width:other.width,height:other.height,other:other.label,current:film.label,
        extra:{src:asset(extraId),width:extra.width,height:extra.height,label:extra.label},
        order:sideViews.map(key => key === id ? 'current' : key === otherId ? 'other' : 'extra'),
        button:'同例三張側位',title:'同一病例 · 中立、屈曲與伸展',
        note:'保留來源方向，各片顯示倍率獨立。',
      }}),
      groups:[{id:'film',label:'原片觀察'}],
      topics:makeTopics(id,id),drawProjection:drawLandmark,
    });
  }

  const obliqueId = 'cspine_obl';
  const obliqueReferences = {
    ...criteriaSources,anatomy,model:modelSource,rotation:rotationSource,
    film:['Hikmah、Mukmin、Mahanani（2025）· 圖 2c／2d',
      'https://prin.or.id/index.php/JURRIKE/article/download/4997/3829/16371#page=9'],
    article:['病例報告與授權 · DOI 10.55606/jurrike.v4i1.4997',
      'https://doi.org/10.55606/jurrike.v4i1.4997'],
    license:['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],
  };
  const rpo = 'AP 斜位 · RPO';
  const lpo = 'AP 斜位 · LPO';
  const obliqueNote = '同一病例的 RPO 與 LPO。作者記載兩張斜位均採水平射束、無頭側角。'
    + '各圖以出版解析度呈現，保留片上 R／L 標記與原方向。';
  const obliqueItem = App.getItem(obliqueId);
  const obliqueTopics = makeTopics(obliqueId,'film');
  const obliqueLandmarks = obliqueTopics.find(topic => topic.id === 'cspine_obl_foramina');

  App.registerExam(obliqueId, {
    ...modelOptions,id:obliqueId,title:obliqueItem.title,en:obliqueItem.en,position:rpo,
    extraViews:obliqueViews,modelCaption:'中立骨模 · AP 斜位方向示意',
    filmTitle:'頸椎 ' + rpo + ' · 出版病例圖',
    filmSrc:'assets/cspine_obl_rpo_film.png',filmWidth:201,filmHeight:349,
    filmAlt:'病例報告圖 2c，頸椎右後斜位 X 光影像，保留 R 側標',
    overview:'看 RPO 的頸椎輪廓，再開啟同例 LPO 比較相反斜位。',
    rawNote:'Hikmah、Mukmin、Mahanani（2025）圖 2c，CC BY-SA 4.0。擷取出版圖並遮蔽邊緣文字。',
    refFilm:obliqueNote + '圖 2c、2d 取自另一病例。',
    reviewNote:'病例原片觀察。第 03、06、07、09、12 章的修正經放射師審訂（2026-12-23）。作者使用的投照條件與影像評估待放射師審訂。',
    references:obliqueReferences,sourceLinks:['film','article','license','model','rotation'],
    comparison:{
      src:'assets/cspine_obl_lpo_film.jpg',width:180,height:286,
      current:rpo,other:lpo,order:['current','other'],
      button:'同例 RPO／LPO',title:'頸椎 AP 斜位 · 同例 RPO 與 LPO',
      note:obliqueNote + '擷取圖 2c、2d 的影像，RPO 邊緣文字已遮蔽。',
    },
    groups:[{id:'film',label:'原片觀察'}],
    topics:[
      ...obliqueTopics,
      {
        ...obliqueLandmarks,
        id:'cspine_obl_rotation',name:'轉向與旋轉不足／過度',en:'Rotation direction and image criteria',
        question:'怎麼看 AP 斜位轉得太少或太多？',
        check:'偏正位時通常旋轉不足，偏側位時通常旋轉過度。兩者都可能使椎間孔看起來較窄。',
        action:'從 AP 正位朝右後側靠近接收器轉是 RPO，觀察左側椎間孔。朝左後側靠近接收器轉是 LPO，觀察右側椎間孔。疼痛或創傷時不要強迫轉動。',
        note:'疼痛或創傷時不要強迫轉動。轉太少就朝目標斜位方向再轉，轉太多就往正位回轉。角度為模型視角示意。原片為無頭側角的另一設定，孔區外觀也會受射束和個體解剖影響。',
        lines:obliqueSteps.map(step => step.line),
        roi:obliqueSteps.map(step => [...step.mark,63,step.name]),
        roiLandmarks:obliqueSteps.map(step => step.target),
        detailSteps:obliqueSteps,
        refs:['film','rotation'],...motions.cspine_obl_rotation,
      },
    ],drawProjection:drawLandmark,
  });
})(window.XrayApp);
