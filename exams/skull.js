// Skull PA and lateral. Film coordinates are pixels of the original JPEGs.
(function (App) {
  const camosun = 'https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=';
  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const films = {
    skull_pa:{label:'PA',file:'Medical_X-Ray_imaging_GZO04_nevit.jpg',width:1974,height:2486,by:'Nevit Dilmen',license:'CC BY-SA 3.0'},
    skull_lateral:{label:'側位',file:'Lat_lebka.jpg',width:1616,height:1760,by:'Tomáš Vendiš',license:'CC BY 3.0'},
  };
  // A second PA film for the petrous ridge chapter only.
  const high = {label:'岩骨嵴較高的片',file:'Medical_X-Ray_imaging_CWW03_nevit.jpg',width:1974,height:2486};
  const references = {
    skull_pa_high:['Nevit Dilmen · 岩骨嵴較高的頭顱正面片',commons+high.file],
    skull_pa:['Nevit Dilmen · 頭顱正面片',commons+films.skull_pa.file],
    skull_lateral:['Tomáš Vendiš · 頭顱側位',commons+films.skull_lateral.file],
    skull_pa_license:['CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'],
    skull_lateral_license:['CC BY 3.0','https://creativecommons.org/licenses/by/3.0/'],
    pa:['Camosun College · 頭顱 PA 影像評估，第 49 頁',camosun+'49'],
    caldwell:['Camosun College · 15° Caldwell 影像評估，第 50 頁',camosun+'50'],
    lateral:['Camosun College · 頭顱側位影像評估，第 52 頁',camosun+'52'],
    clark:["Clark's Positioning · 頭顱",'https://doctorlib.org/medical/clarks-positioning/8.html'],
    gate:['Clinical Gate · 頭顱擺位與影像標準','https://clinicalgate.com/2015/05/03/skull-facial-bones-and-paranasal-sinuses/'],
    protocol:['Dartmouth Health · 頭顱投照，第 38 頁','https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=38'],
    model:['BodyParts3D · 頭骨','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };

  // Every leader line: name, landmark x/y, label x/y, close-up width.
  const pa = {
    vertex:['頭頂',1040,125,1400,330,240],
    base:['乳突區',1560,1290,1480,1650,480],
    skin:['側邊皮膚緣',1706,800,1380,600,280],
    glabella:['眉間投影區',1020,1120,1020,760,560],
    crista:['雞冠與中線',1020,1165,1020,1560,440],
    rightRim:['眼眶外緣',651,1195,560,800,440],
    leftRim:['眼眶外緣',1408,1195,1460,800,440],
    roof:['眼眶上緣',760,1113,620,820,480],
    ridge:['岩骨嵴',790,1190,620,1560,440],
    petrous:['眼眶內的岩骨',1270,1250,1330,1580,520],
    frontal:['額骨',1030,780,1400,600,620],
    sinus:['額竇',890,1085,560,900,560],
    outer:['顱骨外緣',1655,700,1300,520,340],
    tooth:['牙齒',1027,1840,1400,1960,560],
    chin:['下顎',1000,2210,1400,2050,360],
  };
  const highMarks = {
    roof:['眼眶上緣',1240,1503,1150,1370,360],
    ridge:['岩骨嵴',1240,1541,1140,1690,360],
    petrous:['眼眶內的岩骨',1250,1590,1200,1740,360],
  };
  const lat = {
    side:['側標 L',1501,1566,1300,1400,200],
    vertex:['頭頂',810,188,1130,330,360],
    front:['額部',279,516,560,380,380],
    back:['枕部',1395,751,1140,751,380],
    base:['顱底',1009,1174,1250,1340,400],
    center:['中心點',808,697,1060,560,400],
    ear:['外耳道',808,1010,1090,1010,360],
    sinus:['額竇',275,590,540,440,380],
    roof:['眼眶頂',470,690,620,480,380],
    wing:['蝶骨大翼',525,830,300,1010,340],
    ramus:['下顎枝後緣',715,1174,1010,1330,340],
    sella:['蝶鞍',665,845,930,740,300],
    clinoid:['後床突',708,815,960,930,260],
    atlas:['C1 後弓上方的孔',930,1195,1130,1400,320],
    outer:['外板',1345,470,1100,330,300],
    inner:['內板',1327,500,1050,620,300],
    tooth:['補牙金屬',352,1285,700,1500,360],
    orbit:['眶下緣參考區',330,917,330,1180,360],
  };

  const faults = {
    skull_pa_rotation:['兩側等距','臉轉向右，右側較窄 → 往左轉回','臉轉向左，左側較窄 → 往右轉回'],
    skull_pa_chin:['岩骨嵴靠近眼眶上緣','下巴太高，岩骨嵴太低 → 收下巴','下巴太低，岩骨嵴太高 → 抬下巴'],
    skull_pa_beam:['射束 0°','太偏尾側，岩骨嵴太低 → 減少尾側角','太偏頭側，岩骨嵴太高 → 減少頭側角'],
    skull_lateral_rotation:['左右前後重疊','臉朝向板 → 轉離板','臉離開板 → 轉向板'],
    skull_lateral_tilt:['眼眶頂上下重疊','頭頂歪向板 → 扶離板','頭頂歪離板 → 扶向板'],
    skull_lateral_tell:['左右都重疊','前後分開是旋轉 → 把臉轉正','上下分開是側傾 → 把頭扶正'],
    skull_lateral_chin:['IOML 平行板的上下緣','下巴太高 → 收下巴','下巴太低 → 抬下巴'],
  };
  const single = {
    skull_pa_oml:['下巴還沒收','OML 垂直於板'],
    skull_pa_caldwell:['0° PA','尾側 15° Caldwell'],
  };

  // [slug, name, English, group, view, marks, question, check, action, note, refs, captions]
  const lessons = {
    skull_pa:[
      ['marker','PA 方向與中線','PA direction and midline','position','side',['frontal','crista','chin'],
        '射束從哪一面進去？','病人面向板。射束從後腦進，從臉部出，所以叫 PA。','先看額骨，再沿中線往下，從雞冠看到下顎。',
        '原片的檔案頁沒有寫 PA 或 AP。骨模從側面看，左邊是臉。',['skull_pa','clark'],
        ['先看額骨。','再找中線的雞冠。','沿中線看到下顎。']],
      ['coverage','頭頂、顱底與兩側','Coverage','position','front',['vertex','skin','base'],
        '整個頭顱都有入片嗎？','上面要有頭頂，下面要到顱底。兩側皮膚緣也要入片。','由上往下看，再比兩側。有切邊就重新對中心，再調整照野。',
        '這張片的下顎也入片。頭顱 PA 的下界以顱底為準。',['pa','clark','protocol'],
        ['先看頭頂有沒有切到。','再看兩側皮膚緣。','最後看顱底。']],
      ['center','中心：眉間','Centring at the glabella','position','side',['glabella','vertex','base'],
        '射束要從哪裡出來？','射束垂直於板，從眉間出來。頭頂和顱底要同時入片。','中心太高，顱底會被切。中心太低，頭頂會被切。把中心移回眉間。',
        '頭頂或顱底被切的方向為推得，已由放射師確認。骨模從側面看，左邊是臉。',['pa','gate','clark'],
        ['射束從眉間出來。','中心太低會切到頭頂。','中心太高會切到顱底。']],
      ['oml','OML 垂直於板','Orbitomeatal line','position','side',['roof','ridge','petrous'],
        '額頭和鼻子靠板就夠了嗎？','OML 是外眼角到外耳道的連線。它要垂直於板。','額頭和鼻子靠板後，從側面看 OML。前端偏高，就收下巴，直到 OML 放平。',
        '從片上看不到 OML，要在現場確認。骨模角度為示意。',['gate','clark'],
        ['OML 是外眼角到外耳道的連線。','前端偏高，就要收下巴。','收到 OML 垂直於板。']],
      ['rotation','旋轉：比兩側寬度','Rotation','fault','front',['crista','rightRim','leftRim'],
        '兩側眼眶外緣到顱骨外緣一樣寬嗎？','標準是左右等距。右側較窄，是臉轉向病人右側。左側較窄，是臉轉向病人左側。','臉轉向右，就往左轉回。臉轉向左，就往右轉回。轉到兩側一樣寬。',
        '這張片畫面左側比右側寬約一成，不是完全等距。單看片子要兩側都量，不要只看一邊。',['pa','gate','clark']],
      ['chin','下巴：看岩骨嵴高低','Chin position','fault','side',['roof','ridge','petrous'],
        '岩骨嵴在眼眶的哪個高度？','標準是岩骨疊在眼眶內，岩骨嵴上緣靠近眼眶上緣。岩骨嵴太低，是下巴太高。岩骨嵴太高，是下巴太低。','下巴太高就收下巴。下巴太低就抬下巴。調到 OML 垂直於板。',
        '射束角也會改變岩骨嵴高度。先查 OML，再查管球角度。各來源對岩骨嵴高度的寫法略有不同。這張片的岩骨嵴約在眼眶中段，比標準低。',['pa','clark','gate','protocol']],
      ['beam','射束角：頭不動，查管球','Beam angle','fault','side',['ridge','roof','petrous'],
        'OML 已經放平，岩骨嵴還是不對？','標準是射束 0°，垂直於板。太偏尾側，岩骨嵴會太低。太偏頭側，岩骨嵴會太高。','頭不要動。太偏尾側就減少尾側角。太偏頭側就減少頭側角。調回 0°。',
        '下巴和射束角會造成同一個樣子。單看片子分不出來，要回現場查。',['pa','clark']],
      ['caldwell','0° PA 和 15° Caldwell','PA and Caldwell','fault','side',['roof','ridge','petrous'],
        '兩種投照差在哪裡？','0° 時，岩骨嵴靠近眼眶上緣。尾側 15° 時，岩骨嵴落在眼眶下三分之一。','頭的位置不變，OML 一樣垂直於板。只把射束往尾側轉 15°。',
        '本課的標準是 0°。Caldwell 只作比較，不是擺位錯誤。',['caldwell','clark','gate'],
        ['0° 時，岩骨嵴靠近眼眶上緣。','頭不動，只轉射束。','尾側 15°，岩骨嵴落在下三分之一。']],
      ['frontal','額骨、額竇與雞冠','Frontal bone and crista galli','anatomy','front',['frontal','sinus','crista'],
        '額骨看得清楚嗎？','額骨是 PA 的重點。額竇邊緣要清楚。雞冠在中線附近。','從額骨往下看到額竇，再找中線的雞冠。',
        '額竇的大小和形狀因人而異，左右不對稱很常見。',['gate'],
        ['先看額骨。','再看額竇邊緣。','最後找中線的雞冠。']],
      ['ridge','眼眶與岩骨嵴','Orbits and petrous ridges','anatomy','front',['roof','ridge','petrous'],
        '怎麼找到岩骨嵴？','先找眼眶上緣，再往下找岩骨嵴。岩骨是眼眶內較白的一塊。右窗的岩骨嵴約在眼眶中段，比標準低。左窗引線這一側的較高，另一側差不多。','左右各看一次，比較兩側的高度。',
        '兩張片的來源都沒有寫角度，不能判斷高低不同是下巴還是射束造成。左窗的岩骨嵴位置已由放射師確認。',['skull_pa_high','pa','protocol'],
        ['先找眼眶上緣。','往下找岩骨嵴。','岩骨是眼眶內較白的一塊。'],{high:['roof','ridge','petrous']}],
      ['detail','清晰度與金屬異物','Sharpness and artefacts','anatomy','front',['outer','sinus','tooth'],
        '骨緣清楚嗎？有沒有金屬？','顱骨外緣和額竇邊緣要銳利。髮夾和活動假牙要先取下。','邊緣都模糊，先想到移動。固定頭部，暫停呼吸，再曝光。',
        '補牙無法取下，照實記錄。公開 JPEG 不能判斷曝光指標。',['clark','gate'],
        ['先看顱骨外緣。','再看額竇邊緣。','補牙拿不掉，照實記錄。']],
      ['review','和側位對照','Compare with the lateral','anatomy','front',['sinus','vertex','tooth'],
        '同一個地標在側位的哪裡？','額竇、頭頂和牙齒，在兩張片都找得到。','先在 PA 找到地標，再切到局部放大看側位。',
        '兩張片來自不同作者，不是同一組影像。',['skull_pa','skull_lateral'],
        ['先找額竇。','再找頭頂。','最後看牙齒。'],['sinus','vertex','tooth']],
    ],
    skull_lateral:[
      ['marker','側位方向與側標','Lateral direction and marker','position','side',['side','front','back'],
        '哪一側靠板？','側標標靠板的那一側。這張片有「L」。臉朝向畫面左邊。','曝光前先放好側標，不要蓋到骨頭。',
        '來源沒有寫哪一側靠板。本課的骨模以左側靠板示範。',['skull_lateral','clark'],
        ['先找側標。','臉朝畫面左邊。','另一頭是枕部。']],
      ['coverage','四個邊都要入片','Coverage','position','side',['vertex','back','base'],
        '整個頭顱都有入片嗎？','頭頂、額部、枕部和顱底都要入片。','繞著顱骨外緣看一圈。有切邊就重新對中心，再調整照野。',
        'Clark’s 還要求 C1 入片。',['lateral','protocol','clark'],
        ['先看頭頂。','再看枕部。','最後看顱底。']],
      ['center','中心：外耳道上方 5 公分','Centring','position','side',['ear','center','vertex'],
        '中心要對哪裡？','射束垂直於板，中心在外耳道上方約 5 公分。','先摸到外耳道，再往上量約 5 公分。',
        '原片上的中心點依片上刻度推估，只作示意。',['lateral','clark','gate'],
        ['先找外耳道。','往上約 5 公分就是中心。','這樣頭頂和顱底都能入片。']],
      ['planes','兩條基準線','Midsagittal plane and interpupillary line','position','front',['roof','wing','sella'],
        '頭有擺正嗎？','正中矢狀面要平行於板。瞳孔連線要垂直於板。','從正面看兩條線。先調正中矢狀面，再看瞳孔連線。',
        '這兩條線要在現場看。片上只能看左右構造有沒有重疊。',['gate','clark'],
        ['正中矢狀面平行於板。','瞳孔連線垂直於板。','擺正了，左右構造會重疊。']],
      ['rotation','旋轉：前後分開','Rotation','fault','side',['sella','wing','ramus'],
        '蝶骨大翼有前後分開嗎？','標準是蝶鞍呈側影，兩側蝶骨大翼和下顎枝前後重疊。前後分開就是旋轉。','到現場看病人的臉。臉朝向板，就轉離板。臉離開板，就轉向板。轉到正中矢狀面平行於板。',
        '單看片子，不能判斷往哪一邊轉。方向一定要看病人。',['lateral','gate']],
      ['tilt','側傾：上下分開','Tilt','fault','side',['roof','atlas','atlas'],
        '兩側眼眶頂是一條線嗎？','標準是兩側眼眶頂重疊。上下分開就是側傾。C1 的孔關閉，是頭頂歪向板。C1 的孔打開，是頭頂歪離板。','歪向板就把頭頂扶離板。歪離板就扶向板。扶到瞳孔連線垂直於板。',
        '用 C1 判斷方向只有一個來源。骨模沒有 C1，要在原片上看。',['lateral','gate']],
      ['tell','先分清楚旋轉和側傾','Rotation or tilt','fault','side',['roof','wing','roof'],
        '左右沒有重疊，是哪一種偏差？','前後分開是旋轉。上下分開是側傾。兩種可能同時出現。','先看蝶骨大翼和下顎枝，再看眼眶頂。旋轉就把臉轉正。側傾就把頭扶正。',
        '每次只調一個方向，調完再看另一個。',['lateral','gate','clark']],
      ['chin','下巴與 IOML','Chin and infraorbitomeatal line','fault','side',['orbit','ear','ear'],
        '下巴要抬多高？','IOML 是眶下緣到外耳道的連線。它要和板的上下緣平行。','從側面看 IOML。前端太高就收下巴。前端太低就抬下巴。',
        '這是現場的擺位標準。來源沒有寫下巴偏差在片上的樣子，所以不從片子判斷。',['gate']],
      ['sella','蝶鞍與床突','Sella turcica and clinoid processes','anatomy','side',['sella','clinoid','roof'],
        '蝶鞍呈側影嗎？','蝶鞍要完整，鞍底是一條清楚的弧線。後床突在蝶鞍後方，兩側要重疊。','先找蝶鞍的弧線，再往後上方找後床突。',
        '蝶鞍在頭骨內部，骨模只標出位置。',['lateral','gate','clark'],
        ['先找蝶鞍的弧線。','再往後找後床突。','往前接到眼眶頂。']],
      ['roofs','眼眶頂、大翼與下顎枝','Paired landmarks','anatomy','side',['roof','wing','ramus'],
        '三組成對構造都重疊嗎？','眼眶頂看上下。蝶骨大翼和下顎枝看前後。','依序看三組構造，每一組都要接近一條線。',
        '離板側會放大一點，邊緣不會完全重合。',['lateral','gate'],
        ['眼眶頂看上下。','蝶骨大翼看前後。','下顎枝也看前後。']],
      ['detail','內外板與金屬異物','Tables and artefacts','anatomy','side',['outer','inner','tooth'],
        '內板和外板分得開嗎？','顱骨有內板和外板，兩條線都要清楚。髮夾和活動假牙要先取下。','邊緣都模糊，先想到移動。固定頭部，暫停呼吸，再曝光。',
        '補牙無法取下，照實記錄。公開 JPEG 不能判斷曝光指標。',['clark','gate'],
        ['先看外板。','再看內板。','補牙拿不掉，照實記錄。']],
      ['review','和 PA 對照','Compare with the PA','anatomy','side',['sinus','vertex','tooth'],
        '同一個地標在 PA 的哪裡？','額竇、頭頂和牙齒，在兩張片都找得到。','先在側位找到地標，再切到局部放大看 PA。',
        '兩張片來自不同作者，不是同一組影像。',['skull_lateral','skull_pa'],
        ['先找額竇。','再找頭頂。','最後看牙齒。'],['sinus','vertex','tooth']],
    ],
  };

  const marks = {skull_pa:pa,skull_lateral:lat};
  const groups = [
    {id:'position',label:'擺位與照野'},
    {id:'fault',label:'Criteria｜偏差與修正'},
    {id:'anatomy',label:'骨性地標與細節'},
  ];

  function drawLandmark({t,choice,W,stroke,circle,drawLabel,mint,navy}) {
    const [x,y,,name] = t.roi[choice], [tx,ty] = t.roiLandmarks[choice];
    const weight = W/400, color = choice === 1 ? '#ffbf59' : mint;
    stroke('M'+x+' '+y+'L'+tx+' '+ty,color,2.5*weight);
    circle(x,y,5*weight,navy,2*weight,color);
    drawLabel(tx,ty,name,color,navy,20*weight);
    // The status chip names the step. Caldwell is a comparison, not a fault.
    if (t.corrections) return {kind:'inspect',label:['看標準','修正第一種偏差','修正第二種偏差'][choice]};
    if (t.to) return {kind:'inspect',label:[t.from,'調整中',t.to][choice]};
  }

  // The second PA film fills the left window with its own leader line, in its own scale.
  function drawHigh(keys) {
    return (ctx,choice,images) => {
      const [name,x,y,tx,ty,span] = highMarks[keys[choice]], size = span*2, k = 600/size;
      const left = x-size/2, top = y-size/2, color = choice === 1 ? '#ffbf59' : '#38d6b2';
      ctx.save();
      ctx.fillStyle = '#02050a';
      ctx.fillRect(0,0,600,600);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 30px system-ui, sans-serif';
      if (!images.extra) {
        ctx.fillStyle = '#ffbf59';
        ctx.fillText(high.label+' 未載入',300,300);
        return ctx.restore();
      }
      ctx.drawImage(images.extra,left,top,size,size,0,0,600,600);
      const at = [(x-left)*k,(y-top)*k], to = [(tx-left)*k,(ty-top)*k];
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(...at);
      ctx.lineTo(...to);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(...at,8,0,7);
      ctx.fillStyle = '#07141f';
      ctx.fill();
      ctx.stroke();
      for (const [text,cx,cy] of [[name,...to],[high.label,300,28]]) {
        const half = ctx.measureText(text).width/2+14;
        ctx.fillStyle = 'rgba(7,20,31,.88)';
        ctx.fillRect(cx-half,cy-22,2*half,44);
        ctx.fillStyle = text === name ? color : '#dfeaf3';
        ctx.fillText(text,cx,cy);
      }
      ctx.restore();
    };
  }

  function topic(exam,[slug,name,en,group,view,keys,question,check,action,note,refs,lines,pairKeys]) {
    const id = exam+'_'+slug, corrections = faults[id], ends = single[id];
    const list = keys.map(key => marks[exam][key]);
    const other = exam === 'skull_pa' ? 'skull_lateral' : 'skull_pa';
    const spoken = lines || corrections.map(text => text.replace(' → ','，')+'。');
    return {
      id,group,name,en,question,check,action,note,refs,view,layer:0,
      lines:spoken,label:corrections || ends ? '修正步驟' : '解剖地標',
      key:[...new Set(list.map(m => m[0]))].join(' → '),
      roi:list.map(([label,x,y,,,span]) => [x,y,span,label]),
      roiLandmarks:list.map(([,,,tx,ty]) => [tx,ty]),
      left:pairKeys ? '左窗放大另一張片的相同地標。' : '左窗放大右側引線指向的地標。',
      ...(pairKeys && {pairRoi:(pairKeys.high || pairKeys).map(key => { const [,x,y,,,span] = (pairKeys.high ? highMarks : marks[other])[key]; return [x,y,span]; })}),
      ...(pairKeys?.high && {drawDetail:drawHigh(pairKeys.high),detailTitle:high.label}),
      ...(corrections || ends ? {motionSec:1.6} : {mode:'inspect'}),
      ...(corrections && {corrections,from:corrections[1].split(' → ')[0],to:corrections[2].split(' → ')[0]}),
      ...(ends && {from:ends[0],to:ends[1]}),
      motionView:'頭骨模型 · '+(view === 'front' ? '從正面看' : '從側面看')+(corrections || ends ? '，示意，未校正' : ''),
    };
  }

  for (const [id,film] of Object.entries(films)) {
    const {title,en} = App.getItem(id), pair = id === 'skull_pa' ? 'skull_lateral' : 'skull_pa', isPa = id === 'skull_pa';
    App.registerExam(id,{
      id,title,en,model:'skull',position:isPa ? '直立 PA 0°' : '直立側位',
      overview:isPa ? '先確認擺位與照野，再用眼眶寬度和岩骨嵴判斷偏差，最後看骨性地標。' : '先確認擺位與照野，再用左右構造的重疊判斷旋轉和側傾，最後看骨性地標。',
      modelCaption:isPa ? '頭骨模型 · PA 正面' : '頭骨模型 · 側面',
      viewLabels:{front:'正面',back:'背面',side:'側面',angle:'斜前方',high:'上方'},
      filmTitle:'頭顱 '+film.label+' · 公開原片',filmSrc:'assets/'+id+'_film.jpg',filmWidth:film.width,filmHeight:film.height,
      filmAlt:'頭顱'+film.label+' X 光影像',
      rawNote:film.by+' · Wikimedia Commons · '+film.license+' · 公開 JPEG',
      refFilm:(isPa ? '來源只寫「Medical X-rays」，沒有寫 PA 或 AP。年份 2011。' : '來源以捷克文註明為側向頭顱攝影。日期 2011-02-01。')+'射束角、中心與體位沒有紀錄。PA 與側位來自不同作者，不是同一組影像。',
      refModel:'BodyParts3D 頭骨 15 個網格，下顎沒有牙齒。與原片未配準，偏差角度只供示意。',
      reviewNote:'標準、修正方向與引線位置已由放射師確認。教材內容待放射師審訂。',
      references,sourceLinks:[id,id+'_license',...(isPa ? ['skull_pa_high'] : []),pair,pair+'_license','model'],allRefKeys:Object.keys(references),
      comparison:{
        src:'assets/'+pair+'_film.jpg',width:films[pair].width,height:films[pair].height,
        other:films[pair].label,current:film.label,order:isPa ? ['current','extra','other'] : ['other','current'],
        ...(isPa && {extra:{src:'assets/skull_pa_high_film.jpg',width:high.width,height:high.height,label:high.label},partialTitle:'頭顱 PA 與側位對照'}),
        button:'PA／側位對照',title:isPa ? '頭顱 PA 兩張片與側位對照' : '頭顱 PA 與側位對照',
        note:'PA 與側位來自不同作者，不是同一組影像。各片顯示倍率獨立。',
      },
      groups,topics:lessons[id].map(row => topic(id,row)),drawProjection:drawLandmark,
    });
  }
})(window.XrayApp);
