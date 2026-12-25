// Mandible PA and axiolateral oblique. Film coordinates are pixels of the original files.
// App.registerFaceExams is shared with tmj.js and zygoma.js.
(function (App) {
  const references = {
    mandible_oblique:['Ian Bickle · Radiopaedia rID 76412','https://radiopaedia.org/cases/76412'],
    mandible_oblique_license:['CC BY-NC-SA 3.0','https://creativecommons.org/licenses/by-nc-sa/3.0/'],
    clark:["Clark's Positioning · 顏面骨與鼻竇",'https://doctorlib.org/medical/clarks-positioning/9.html'],
    gate:['Clinical Gate · 頭顱與顏面骨擺位','https://clinicalgate.com/2015/05/03/skull-facial-bones-and-paranasal-sinuses/'],
    r101:['Radiography101 · 下顎骨擺位','https://radiography101.org/articles/mandible-xray-positioning'],
    protocol:['Dartmouth Health · 下顎骨，第 23 頁','https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=23'],
    series:['Amanda Er · Radiopaedia rID 150232，病例說明','https://radiopaedia.org/cases/150232'],
    model:['BodyParts3D · 頭骨','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };
  const paReferences = {
    mandible_pa:['Nevit Dilmen · 頭顱正面片','https://commons.wikimedia.org/wiki/File:Medical_X-Ray_imaging_GZO04_nevit.jpg'],
    mandible_pa_license:['CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'],
    fracture:['Andrew Murphy · Radiopaedia rID 54433','https://radiopaedia.org/cases/54433'],
    mandible_oblique:references.mandible_oblique,
    mandible_oblique_license:references.mandible_oblique_license,
    clark:references.clark,gate:references.gate,r101:references.r101,protocol:references.protocol,
    camosun:['Camosun College · 下顎骨，第 49 頁','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=49'],
    model:references.model,
  };

  // Every leader line: name, landmark x/y, label x/y, close-up width.
  const marks = {
    mandible_pa:{
      condR:['髁突',600,1342,860,1250,420],
      condL:['髁突',1444,1368,1180,1250,420],
      ramus:['下顎枝外緣',568,1600,850,1560,440],
      gonR:['下顎角',553,1765,330,1900,420],
      gonL:['下顎角',1448,1805,1680,1930,420],
      body:['體部下緣',735,2075,480,2190,440],
      chin:['頦部',1000,2210,1300,2290,480],
      mastoid:['乳突',530,1395,290,1500,360],
      spine:['重疊的頸椎',925,2160,1260,2060,420],
    },
    mandible_oblique:{
      side:['側標 R',97,85,190,170,120],
      chin:['頦部',52,385,34,470,100],
      body:['體部下緣',200,478,130,548,170],
      gonion:['下顎角',395,508,424,574,170],
      ramus:['下顎枝後緣',442,408,414,470,170],
      condyle:['髁突大概區域',484,322,376,262,150],
      canal:['下顎管',215,461,212,414,150],
      far:['對側下顎下緣',170,362,96,300,170],
    },
  };
  const faults = {
    mandible_pa_rotation:['兩側間距相等','右側較窄，臉轉向右 → 往左轉回','左側較窄，臉轉向左 → 往右轉回'],
    mandible_pa_tilt:['兩側下顎角同高','右側較高，頭頂歪向左 → 頭頂扶正','左側較高，頭頂歪向右 → 頭頂扶正'],
    mandible_oblique_tilt:['兩眼連線垂直於板','重疊變多，頭頂歪離板 → 扶向板','分得太開，頭頂歪向板 → 扶離板'],
  };
  const single = {
    mandible_pa_oml:['只有鼻子貼板','額頭也貼板，OML 垂直'],
    mandible_pa_chin:['下巴太高，重疊太多','OML 垂直，重疊減少'],
    mandible_pa_axial:['0°，髁突頸較短','頭側 20–25°，髁突頸拉長'],
    mandible_oblique_neck:['下顎靠近頸椎','下顎離開頸椎'],
    mandible_oblique_beam:['角度不足，兩側重疊','頭側 25°，兩側分開'],
    mandible_oblique_part:['0°，頦部縮短','45°，頦部平行於板'],
    mandible_oblique_away:['臉轉離板，下顎枝被蓋住','臉朝向板 15°'],
  };

  // The oblique film, for the last chapter. The fracture film, for the ramus chapter: crop centre x/y, width.
  const pairs = {mandible_pa_review:[[484,322,150],[395,508,170],[52,385,100]]};
  const extras = {
    mandible_pa_ramus:{title:'骨折對照片，角度不是 0°',width:546,height:630,views:[[273,315,546],[290,330,420],[405,350,190]],ring:[410,360,34]},
  };

  // [slug, name, English, group, view, marks, question, check, action, note, refs, captions]
  const lessons = {
    mandible_pa:[
      ['marker','PA 方向與中線','PA direction and midline','position','front',['chin','gonR','gonL'],
        '射束從哪一面進去？','病人面向板。射束從後腦進，從臉這一側出，所以是 PA。','先看頦部在中線，再比兩側下顎角。曝光前先核對側標。',
        '這是一張頭顱 PA 片，用來教下顎骨。片上沒有側標，不能從片子判斷左右。',['mandible_pa','gate','clark'],
        ['先看頦部，它在中線。','再看一側的下顎角。','比另一側的下顎角。']],
      ['coverage','範圍：髁突到頦部','Coverage','position','front',['condR','gonL','chin'],
        '整個下顎骨都有入片嗎？','上面要有兩側髁突，下面要到頦部。兩側下顎角也要完整。','由上往下看。有切邊就重新對中心，再調整照野。',
        '這張片照的是整個頭顱，範圍比下顎骨 PA 大。',['clark','protocol','camosun'],
        ['先看上面的髁突。','往下看下顎角。','最後看頦部，不能切到。']],
      ['center','中心：下顎角的高度','Centring','position','front',['gonR','gonL','chin'],
        '中心要對哪裡？','中心在兩側下顎角的高度。射束垂直於板，從嘴唇的高度出來。','先摸到兩側下顎角，在中線對中心。',
        'Clark’s 和 Camosun 寫下顎角的高度。Clinical Gate 和 Radiography101 寫從兩唇交界出來。兩種寫法相差不大。',['clark','camosun','gate','r101'],
        ['先摸到一側的下顎角。','再摸另一側，高度要一樣。','在中線對中心，射束垂直。']],
      ['oml','額頭和鼻子貼板，OML 垂直','Orbitomeatal line','position','side',['ramus','mastoid','gonR'],
        '只有鼻子貼板，可以嗎？','OML 是外眼角到外耳道的連線。它要垂直於板。只有鼻子貼板，下巴就太高。','請病人收下巴，額頭和鼻子都貼板。再從側面看 OML。',
        '從片上看不到 OML，要在現場確認。引線標的是 OML 不對時會受影響的地方。',['gate','r101','clark'],
        ['OML 是外眼角到外耳道的連線。','只有鼻子貼板，下巴太高。','收下巴，額頭也要貼板。']],
      ['rotation','旋轉：比兩側的間距','Rotation','fault','front',['ramus','gonR','gonL'],
        '兩側下顎枝到顱骨外緣一樣寬嗎？','標準是兩側間距相等。右側較窄，是臉轉向病人右側。左側較窄，是臉轉向病人左側。','先確認兩側下顎角同高。臉轉向右，就往左轉回。臉轉向左，就往右轉回。',
        '側傾也會讓一側變窄，所以要先看兩側下顎角的高低。偏差方向由骨模推得，放射師同意採用。',['r101','clark','protocol']],
      ['tilt','側傾：比兩側下顎角的高低','Tilt','fault','front',['chin','gonR','gonL'],
        '兩側下顎角一樣高嗎？','標準是兩側下顎角同高。右側較高，是頭頂歪向病人左側。左側較高，是頭頂歪向病人右側。','把頭頂扶正，扶到兩側下顎角同高。',
        '偏差方向由骨模推得，放射師同意採用。由標記計算，這張片兩側下顎角差約 2.6°，頭可能有一點側傾。',['r101','gate']],
      ['chin','下巴太高：和顳骨重疊','Chin too high','fault','side',['ramus','mastoid','condR'],
        '下顎枝上段看得清楚嗎？','標準是下顎枝上段和顳骨的重疊少。重疊變多，是 OML 沒有垂直，下巴太高。','收下巴，讓額頭和鼻子都貼板。調到 OML 垂直於板。',
        '重疊的標準來自 Clark’s。偏差方向由骨模推得，放射師同意採用。下巴太低時，骨模的重疊沒有變多。',['clark'],
        ['先看下顎枝的上段。','和顳骨重疊太多，是下巴太高。','收下巴，重疊就減少。']],
      ['axial','0° 和頭側 20–25°：看髁突頸','PA axial for the condylar necks','fault','side',['condR','ramus','condL'],
        '要看清楚髁突頸，怎麼辦？','0° 時，髁突頸看起來較短。射束往頭側 20–25°，髁突頸會拉長。','頭不要動，把射束轉向頭側 20–25°，從 acanthion（鼻子下方）出來。',
        'Clark’s 寫 10°。0° 是標準照法，不是錯誤。頭側角的樣子只在骨模上看。',['gate','r101','clark'],
        ['0° 時，髁突頸較短。','頭不要動，只轉射束。','頭側 20–25°，髁突頸拉長。']],
      ['ramus','下顎枝與下顎角，骨折對照','Ramus, angle and a fracture','anatomy','front',['condR','ramus','gonR'],
        '下顎枝怎麼順著看？','從髁突往下，沿著下顎枝外緣，走到下顎角。骨緣要連續。','兩側都走一遍。骨緣中斷或錯位，要想到骨折。照實記錄，由醫師判讀。',
        '左窗是另一位病人，25 歲男性，口部被打。骨折在左側下顎角，已由放射師確認。那張片不是 0° PA，只拿來看骨折，不比擺位。',['clark','fracture'],
        ['從髁突開始看。','沿著下顎枝外緣往下。','走到下顎角，左窗圈起來的是骨折。']],
      ['body','體部、頦部，和頸椎重疊','Body, chin and spine overlap','anatomy','front',['body','chin','spine'],
        '頦部為什麼看不清楚？','頦部和頸椎重疊，這是正常的。體部下緣要連續。','先沿體部下緣看，再看頦部。要看清楚頦部，另照 PA 斜位，頭轉 20°。',
        'PA 斜位的做法只有 Clark’s 一個來源。',['clark'],
        ['先沿著體部下緣看。','再看中線的頦部。','它和頸椎重疊，這是正常的。']],
      ['condyle','髁突、清晰度與異物','Condyles, sharpness and artefacts','anatomy','front',['condR','condL','ramus'],
        '兩側髁突都看得到嗎？','髁突在下顎枝的最上端，和顳骨重疊。骨緣要銳利。','耳環、臉部飾品和活動假牙先取下。邊緣都模糊，先想到移動。固定頭部，暫停呼吸，再曝光。',
        '取下金屬物只有 Radiography101 一個來源。',['r101','gate'],
        ['先看一側的髁突。','再比另一側。','沿著下顎枝，看骨緣清不清楚。']],
      ['review','和斜側位對照','Compare with the oblique','anatomy','front',['condR','gonR','chin'],
        '同一個地標在斜側位的哪裡？','PA 看左右兩側對不對稱。斜側位只看一側，從髁突到頦部攤開。','先在 PA 找到地標，再切到局部放大看斜側位。',
        '兩張片來自不同作者，不是同一組影像。',['mandible_pa','mandible_oblique'],
        ['先找髁突。','再找下顎角。','最後看頦部。']],
    ],
    mandible_oblique:[
      ['marker','受檢側貼板與側標','Side and marker','position','front',['side','chin','gonion'],
        '這張片照的是哪一側？','受檢側的臉頰貼板。片上是 R，受檢側就是右側。','曝光前先核對醫囑和側標。左右兩側通常都要照，各放各的側標。',
        '骨模以左側貼板示範，原片是右側。原片沒有翻轉。',['mandible_oblique','gate','r101'],
        ['先看側標，這張是右側。','受檢側的臉頰貼板。','從頦部往後看到下顎角。']],
      ['coverage','範圍：髁突到頦部','Coverage','position','side',['condyle','gonion','chin'],
        '整側下顎骨都有入片嗎？','後面要有髁突，前面要到頦部，下顎角也要完整。','由後往前看。有切邊就重新對中心，再調整照野。耳環和活動假牙先取下。邊緣都模糊，先想到移動。',
        '這張片的髁突和顱底重疊，引線只標大概區域。',['clark','protocol','r101'],
        ['先看後面的髁突。','往下看下顎角。','最後看前面的頦部。']],
      ['center','中心：離板側下顎角下方 5 公分','Centring','position','side',['far','body','gonion'],
        '射束要從哪裡進去？','射束往頭側 25°。中心在離板側下顎角下方約 5 公分。','先摸到離板側的下顎角，往下量約 5 公分，再對中心。',
        '中心點在片上看不出來，要在現場確認。引線標的是對側下顎，不是中心點。中心太高，兩側體部會重疊，這點只有 Clark’s 一個來源。',['gate','clark'],
        ['先摸到離板側的下顎角。','往下量約 5 公分。','射束往頭側 25°。']],
      ['neck','先排除頸椎外傷，再抬下巴','Neck safety and extension','position','side',['ramus','gonion','condyle'],
        '頸椎擋住下顎枝了嗎？','標準是頸椎不擋住髁突和下顎枝。下巴收太多，下顎枝就靠近頸椎。','先問外傷史，看醫囑。頸椎沒排除，不可移動脖子。確認可以動，再請病人把下巴往前抬。',
        'Clark’s 的做法是稍微低頭。本課依放射師確認，用下巴往前抬。骨模的頸椎是示意線。',['r101','gate','protocol','clark'],
        ['頸椎沒排除，不可移動脖子。','下巴收太多，會靠近頸椎。','下巴往前抬，離開頸椎。']],
      ['beam','兩側重疊：頭側角不足','Beam angle','fault','front',['far','body','gonion'],
        '兩側下顎有分開嗎？','標準是受檢側體部沒有被對側蓋住。兩側重疊，是頭側角不足。','頭不要動。查管球角度，加到頭側 25°。',
        'Clark’s 用 30°。頭頂歪離板也會造成同一個樣子，先看兩眼連線，再查管球。',['gate','r101','clark'],
        ['兩側重疊，是角度不足。','頭不要動，去看管球。','加到頭側 25°，兩側分開。']],
      ['tilt','側傾：看兩眼連線','Tilt','fault','front',['far','body','ramus'],
        '頭有沒有歪？','標準是兩眼連線垂直於板。對側下顎太低、重疊變多，是頭頂歪離板。對側太高、分得太開，是頭頂歪向板。','歪離板，就把頭頂扶向板。歪向板，就把頭頂扶離板。扶到兩眼連線垂直於板。',
        '偏差的樣子由骨模推得，放射師同意採用。rID 150232 的病例說明寫，也可以故意把頭歪向板，讓兩側分開。本課已經用頭側 25°，所以頭不側傾。',['gate','clark','series']],
      ['part','頭要轉幾度','Head rotation for each part','fault','high',['body','ramus','chin'],
        '這次要看哪個部位？','看下顎枝，頭轉 0°。看體部，轉向板 30°。看頦部，轉 45°。看整側，轉 10–15°。','先問要看哪裡，再決定轉幾度。頦部縮短，就把頭再轉向板。',
        '本課的標準示範是總覽，轉向板 15°。這張片的頭轉了幾度，病例頁沒有紀錄。',['gate','r101'],
        ['先問要看哪個部位。','頭轉 0°，主要看下顎枝。','轉向板 45°，主要看頦部。']],
      ['away','臉轉離板：下顎枝被蓋住','Face turned away','fault','side',['ramus','gonion','far'],
        '下顎枝被對側蓋住了嗎？','標準是受檢側下顎枝完整露出。被對側蓋住，是臉轉離板。','把臉轉回來，朝向板 15°。',
        '偏差方向由骨模推得，放射師同意採用。來源只寫對側遮住時，要回到指定的角度。',['r101'],
        ['下顎枝被對側蓋住。','這是臉轉離板。','把臉轉回，朝向板 15°。']],
      ['ramus','髁突、下顎枝與下顎角','Condyle, ramus and angle','anatomy','side',['condyle','ramus','gonion'],
        '下顎枝怎麼順著看？','從髁突往下，沿著下顎枝後緣，走到下顎角。骨緣要連續。','先找髁突，再沿後緣往下看，最後看下顎角。',
        '髁突和顱底重疊，只標大概區域。冠突和上顎重疊，這張片認不清楚，所以沒有標，在骨模上看。',['clark','protocol'],
        ['先找髁突的區域。','沿著下顎枝後緣往下看。','走到下顎角，骨緣要連續。']],
      ['body','下顎角、體部與下顎管','Angle, body and mandibular canal','anatomy','side',['body','canal','gonion'],
        '體部裡的細長暗帶是什麼？','那是下顎管，是正常構造，不是骨折。','先沿著體部下緣看骨緣有沒有中斷，再找裡面的下顎管，最後看下顎角。',
        '下顎管的說明只有 Clark’s 一個來源，骨模看不到它。下顎角旁邊的環形影，放射師判讀是甲狀軟骨，屬於正常構造。',['clark','mandible_oblique'],
        ['先沿著體部下緣看。','裡面的細長暗帶是下顎管。','再往後看到下顎角。']],
      ['supine','不能動的病人：仰臥水平射束','Supine horizontal beam','anatomy','front',['far','body','gonion'],
        '病人不能轉頭怎麼辦？','病人仰臥，板直立貼著受檢側的臉。射束水平，往頭側 30°。','不要移動脖子。肩膀擋住，就把肩膀放低，射束再往後 5–10°。',
        '這張片的體位沒有紀錄，不能說它是仰臥照的。骨模只示意射束和板的方向。',['gate','clark'],
        ['病人仰臥，不要移動脖子。','板直立，貼著受檢側的臉。','射束水平，往頭側 30°。']],
      ['review','整張再核對一次','Final check','anatomy','side',['far','ramus','chin'],
        '這張片可以用嗎？','兩側下顎要分開，頸椎不擋住下顎枝，髁突到頦部都要入片。','三項依序看。有一項不對，就回到那一章找原因。',
        '這張片的髁突和顱底重疊，要仔細找。',['clark','protocol','gate'],
        ['先看兩側下顎有沒有分開。','再看頸椎有沒有擋住下顎枝。','最後看髁突到頦部都有入片。']],
    ],
  };

  const groups = [
    {id:'position',label:'擺位與照野'},
    {id:'fault',label:'Criteria｜偏差與修正'},
    {id:'anatomy',label:'骨性地標與細節'},
  ];

  function drawLandmark({t,choice,W,H,stroke,circle,drawLabel,mint,navy}) {
    const [x,y,,name] = t.roi[choice], [tx,ty] = t.roiLandmarks[choice];
    const weight = Math.min(W,H)/400, color = choice === 1 ? '#ffbf59' : mint;
    stroke('M'+x+' '+y+'L'+tx+' '+ty,color,2.5*weight);
    circle(x,y,5*weight,navy,2*weight,color);
    drawLabel(tx,ty,name,color,navy,20*weight);
    if (t.corrections) return {kind:'inspect',label:['看標準','修正第一種偏差','修正第二種偏差'][choice]};
    if (t.to) return {kind:'inspect',label:[t.from,'調整中',t.to][choice]};
  }

  // A third film in the left window, cropped to its view. It never runs past the edge of the film.
  function drawExtra({title,width,height,views,ring}) {
    return (ctx,choice,images) => {
      const [cx,cy,size] = views[choice], k = 600/size, x = cx-size/2, y = cy-size/2;
      ctx.save();
      ctx.fillStyle = '#02050a';
      ctx.fillRect(0,0,600,600);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 28px system-ui, sans-serif';
      if (images.extra) {
        const x0 = Math.max(0,x), y0 = Math.max(0,y), x1 = Math.min(width,x+size), y1 = Math.min(height,y+size);
        ctx.drawImage(images.extra,x0,y0,x1-x0,y1-y0,(x0-x)*k,(y0-y)*k,(x1-x0)*k,(y1-y0)*k);
        if (ring && choice) {
          ctx.strokeStyle = '#ffbf59';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc((ring[0]-x)*k,(ring[1]-y)*k,ring[2]*k,0,7);
          ctx.stroke();
        }
      }
      const text = images.extra ? title : title+' 未載入', half = ctx.measureText(text).width/2+14, ty = images.extra ? 572 : 300;
      ctx.fillStyle = 'rgba(7,20,31,.88)';
      ctx.fillRect(300-half,ty-22,2*half,44);
      ctx.fillStyle = images.extra ? '#dfeaf3' : '#ffbf59';
      ctx.fillText(text,300,ty);
      ctx.restore();
    };
  }

  App.registerFaceExams = function ({setup,lessons,marks,faults = {},single = {},pairs = {},extras = {},references}) {
    function topic(exam,[slug,name,en,group,view,keys,question,check,action,note,refs,lines]) {
      const id = exam+'_'+slug, corrections = faults[id], ends = single[id], extra = extras[id];
      const list = keys.map(key => marks[exam][key]);
      const spoken = lines || corrections.map(text => text.replace(' → ','，')+'。');
      return {
        id,group,name,en,question,check,action,note,refs,view,layer:0,
        lines:spoken,label:corrections || ends ? '修正步驟' : '解剖地標',
        key:[...new Set(list.map(m => m[0]))].join(' → '),
        roi:list.map(([label,x,y,,,span]) => [x,y,span,label]),
        roiLandmarks:list.map(([,,,tx,ty]) => [tx,ty]),
        left:pairs[id] ? '左窗放大另一張片的相同地標。' : '左窗放大右側引線指向的地標。',
        ...((pairs[id] || extra) && {pairRoi:pairs[id] || extra.views}),
        ...(extra && {drawDetail:drawExtra(extra),detailTitle:extra.title}),
        ...(corrections || ends ? {motionSec:({mandible_pa_oml:1.4,mandible_pa_tilt:1.3,mandible_pa_chin:1.15,mandible_pa_axial:1.32,nasal_lateral_high:1.3,neck_soft_ap_chin:1.26,neck_soft_lateral_chin:1.27,skull_ap_versus:1.07,tmj_open_rotation:1.14,zygoma_smv_tilt:1.3,zygoma_smv_stiff:1.47})[id] || 1.6} : {mode:'inspect'}),
        ...(corrections && {corrections,from:corrections[1].split(' → ')[0],to:corrections[2].split(' → ')[0]}),
        ...(ends && {from:ends[0],to:ends[1]}),
        motionView:(setup[exam].modelName || '頭骨模型')+' · '+(setup[exam].seen?.[view] || {side:'從側面看',high:'從上往下看'}[view] || '從正面看'),
      };
    }
    for (const [id,s] of Object.entries(setup)) {
      const {title,en} = App.getItem(id), refs = s.refs || references;
      App.registerExam(id,{
        id,title,en,model:'skull',position:s.position,overview:s.overview,modelCaption:(s.modelName || '頭骨模型')+' · '+(s.caption || '其他頭骨調成半透明'),
        viewLabels:{front:'正面',back:'背面',side:'側面',angle:'斜前方',high:'上方',...s.viewLabels},
        filmTitle:s.label+' · 公開原片',filmSrc:s.src || 'assets/'+id+'_film.png',filmWidth:s.width,filmHeight:s.height,
        filmAlt:s.label+' X 光影像',rawNote:s.rawNote,refFilm:s.refFilm,
        refModel:s.modelNote || 'BodyParts3D 頭骨 15 個網格，沒有頸椎和下排牙齒。與原片未配準，偏差角度只供示意。',
        reviewNote:s.review,
        references:refs,sourceLinks:s.links || [id,id+'_license','model'],allRefKeys:Object.keys(refs),
        ...(s.comparison && {comparison:s.comparison}),...(s.data && {data:s.data}),
        groups,topics:lessons[id].map(row => topic(id,row)),drawProjection:drawLandmark,
      });
    }
  };

  const setup = {
    mandible_pa:{
      width:1974,height:2486,src:'assets/skull_pa_film.jpg',label:'下顎骨 PA',position:'PA 0°，額頭和鼻子貼板',refs:paReferences,
      overview:'先確認 OML、範圍和中心，再比兩側的間距和下顎角高低，最後順著下顎枝、體部和頦部看骨緣。',
      rawNote:'Nevit Dilmen · Wikimedia Commons · CC BY-SA 3.0 · 公開 JPEG',
      refFilm:'這是頭顱 PA 課的同一張片，由放射師選用。來源只寫「Medical X-rays」，沒有寫 PA 或 AP。射束角、中心與體位沒有紀錄。',
      review:'標準、題目、修正方向、原片標記與配音稿已由放射師確認（2026-12-24），同日定稿。',
      links:['mandible_pa','mandible_pa_license','fracture','mandible_oblique','mandible_oblique_license','model'],
      comparison:{
        src:'assets/mandible_oblique_film.png',width:564,height:630,other:'斜側位',current:'PA',order:['current','other','extra'],
        extra:{src:'assets/mandible_fracture_film.png',width:546,height:630,label:'骨折對照片，角度不是 0°'},partialTitle:'下顎骨 PA 與斜側位對照',
        button:'三張對照',title:'下顎骨 PA、斜側位與骨折片對照',note:'三張片來自不同作者和不同病人。骨折片只看骨折，不比擺位。各片顯示倍率獨立。',
      },
    },
    mandible_oblique:{
      width:564,height:630,label:'下顎骨斜側位',position:'受檢側貼板，頭轉向板 15°，頭側 25°',
      viewLabels:{side:'板的方向'},seen:{side:'從板的那一側看'},
      overview:'先確認受檢側、頸椎安全、中心和射束角，再看兩側下顎有沒有分開，最後看下顎枝、體部和下顎管。',
      rawNote:'Ian Bickle · Radiopaedia rID 76412 · CC BY-NC-SA 3.0 · 公開 PNG',
      refFilm:'20 歲女性，跌倒，左側下顎壓痛，懷疑髁突下骨折。病例標題是正常下顎骨片。側標是 R。射束角、頭轉的角度、中心與體位沒有紀錄。',
      review:'標準、題目、修正方向、原片標記與配音稿已由放射師確認（2026-12-24）。',
    },
  };
  App.registerFaceExams({setup,lessons,marks,faults,single,pairs,extras,references});
})(window.XrayApp);
