// Supine Merchant view. Main film: panel A of a two-panel figure, cropped in the browser.
// Landmarks use the native pixels of the cropped panel and of the bilateral film.
(function(App){
  const sourceFigure='assets/knee_merchant_film.jpg',CROP=[1,1,782,558];
  let panel;
  const readPanel=()=>panel||=(async()=>{
    const image=new Image();
    image.src=App.resolveSrc(sourceFigure);
    await image.decode();
    if(image.naturalWidth!==1592||image.naturalHeight!==560)throw Error('Unexpected Merchant figure');
    const [x,y,w,h]=CROP,c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    c.getContext('2d').drawImage(image,x,y,w,h,0,0,w,h);
    return c.toDataURL();
  })();
  const references={
    radtech:['RadTechOnDuty · Merchant 雙側法（教科書轉載）','http://www.radtechonduty.com/2015/02/tangential-patella-sunrise-skyline.html'],
    ce4rt:['CE4RT · 髕骨投照','https://ce4rt.com/rad-tech-talk/resources/radiographic-positioning-of-the-knee-patella-views/'],
    r101:['Radiography 101 · 膝部擺位','https://radiography101.org/articles/knee-xray-positioning-guide'],
    clark:['Clark’s Positioning · 下肢章 Skyline','https://doctorlib.org/medical/clarks-positioning/4.html'],
    phantom:['髕骨軸位幻像研究 2022 · 屈膝角度','https://pmc.ncbi.nlm.nih.gov/articles/PMC9581617/'],
    kim:['Kim 等 2014 · 仰臥與站立 Merchant','https://doi.org/10.5792/ksrr.2014.26.1.20'],
    nakata:['Nakata 等 2026 · Skyline 與 Merchant','https://doi.org/10.1016/j.asmart.2026.05.005'],
    na:['Na 等 2022 · 圖 4A · CC BY 4.0','https://pmc.ncbi.nlm.nih.gov/articles/PMC9590198/'],
    linscheid:['Linscheid 等 2026 · 圖 3 · CC BY 4.0','https://pmc.ncbi.nlm.nih.gov/articles/PMC13271186/'],
    model:['BodyParts3D · DBCLS · CC BY 4.0','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html']
  };
  // [name, question, check, action, note, lines, marks, options]
  // lines: one entry per phase (bad, fix, pass), each a sentence or a list of sentences.
  const rows=[
    ['投照方向與標記','射束從哪裡來？',
     '射束由大腿側往足側走，穿過髕股關節，打到小腿前方的偵測板。',
     '左右側核對片上標記和投照紀錄。沒有標記時查原始紀錄，不憑外觀補標。','本片沒有側標，原文也沒註明左右側。',
     ['這張片沒有左右標記。','先查原始紀錄，不能用猜的。','射束從大腿側，往足側走。'],
     'none none gap',{view:'side',move:'shine',startPhase:2,beam:1,focus:'femur patella tibia',tags:[['髕骨','patella'],['股骨','femur'],['脛骨','tibia']]}],
    ['仰臥與支撐','病人怎麼擺？',
     '病人仰臥，膝部在床尾外屈曲 45°。股骨遠端墊高，和床面平行。',
     '雙膝雙足併攏，小腿用帶子固定。偵測板靠在小腿前方，膝下約 30 cm，和射束垂直。','懷疑急性髕骨骨折或脫位時，不強迫屈膝。支架與 SID 依院規。',
     ['病人仰臥，膝蓋彎在床尾外。','膝下墊高，大腿和床面平行。','兩腳併攏，小腿用帶子固定。'],
     'patella groove gap',{view:'side',beam:1,focus:'femur patella tibia fibula',tags:[['髕骨','patella'],['股骨','femur'],['脛骨','tibia']]}],
    ['照野與中心','中心點對在哪裡？',
     '雙膝同片時，中心在兩髕骨中間，高度對準髕股關節。分開拍時，中心在該側的髕股關節。',
     '同片偏向一側，就移回兩膝中間。分開拍偏離，就移回該側關節。','兩種拍法院內都有。',
     [['兩膝一起拍，中心在兩膝中間。','高度對準髕股關節。'],'中心偏一邊，就移回中間。','分開拍，中心移回那一側關節。'],
     'gap patella+groove gap',{view:'front',pair:1,field:1,move:'offMiddle',fault:'同片：偏一側 → 移回兩膝中間',pass:'中心在兩膝中間',move2:'offJoint',fault2:'分開拍：偏離 → 移回該側關節',pass2:'中心在該側髕股關節',focus:'femur patella tibia',tags:[]}],
    ['放鬆股四頭肌','大腿用力會怎樣？',
     '股四頭肌用力時，髕骨會被拉回滑車溝，外移看起來變少。',
     '墊好頭和背，腿靠支架撐住，請病人放鬆。現場摸大腿前方確認。','影像本身看不出病人有沒有用力。骨模沒有肌肉，這一章不做動態。',
     ['大腿一用力，髕骨會被拉回去。','墊好頭和背，請病人放鬆。','摸摸大腿前面，確定是軟的。'],
     'patella groove patella',{view:'side',close:1,focus:'femur patella',tags:[['髕骨','patella'],['股骨','femur']]}],
    ['髕骨與滑車溝','這三個構造在哪裡？',
     '上方是髕骨，下方凹陷處是股骨滑車溝，兩邊凸起的是內外髁前緣。',
     '外髁前緣通常比內髁高，外側關節面也比較長。','本片未註明左右側。外髁依較高的前緣和較長的關節面辨認。',
     ['上面這塊，是髕骨。','下面凹進去的，是滑車溝。','兩邊凸起，外髁通常比較高。'],
     'patella groove lat+med',{view:'front',focus:'femur patella',tags:[['髕骨','patella'],['滑車溝','groove'],['外髁','lat'],['內髁','med']]}],
    ['髕股關節間隙','間隙有沒有打開？',
     '沿著髕骨後緣，再看滑車的骨緣。中間的間隙要打開，裡面沒有脛骨粗隆。',
     '間隙被擋住時，先查屈膝角度，再查射束角度。','',
     ['先看髕骨的後緣。','再看下面滑車的骨緣。','中間這條縫，要完全打開。'],
     'ridge groove gap',{view:'front',focus:'femur patella tibia',tags:[['髕骨','patella'],['滑車溝','groove'],['脛骨粗隆','shin']]}],
    ['屈膝不足與過度','膝蓋彎太少或太多，會怎樣？',
     '標準是屈膝 45°，間隙打開。屈膝不足，脛骨粗隆進到間隙。屈膝過度，髕骨陷進滑車，間隙變小。',
     '不足就增加屈膝，過度就減少屈膝，都回到 45°。','標準角度與兩個修正方向由放射師確認（2026-12-24）。各來源的屈膝角度為 40° 到 45°。',
     ['標準是膝蓋彎四十五度。',['彎太少，脛骨粗隆擋住間隙。','再彎一點，回到四十五度。'],['彎太多，髕骨陷進滑車溝。','伸直一點，回到四十五度。']],
     'gap gap patella+groove',{view:'side',close:1,beam:1,inset:1,move:'straight',fault:'屈膝不足 → 增加屈膝',pass:'屈膝 45°，間隙打開',move2:'bent',fault2:'屈膝過度 → 減少屈膝',focus:'femur patella tibia',tags:[['髕骨','patella'],['脛骨粗隆','shin']]}],
    ['射束角度','膝蓋角度對了，間隙還是被擋住？',
     '射束和水平面夾 30°，往足側傾斜。射束太陡，脛骨粗隆會擋住間隙。',
     '先確認屈膝是 45°，再減少往足側的角度，回到 30°。','太陡的影像表現由幾何推得，經放射師確認（2026-12-24），沒有文獻來源。射束太平的表現查不到來源，不在這裡教。',
     ['射束太陡，脛骨粗隆擋住間隙。','先確認膝蓋彎四十五度。','射束放平，回到三十度。'],
     'gap gap gap',{view:'side',close:1,beam:1,inset:1,move:'steep',fault:'射束太陡 → 減少往足側的角度',pass:'和水平面夾 30°',startPhase:2,focus:'femur patella tibia',tags:[['髕骨','patella'],['脛骨粗隆','shin']]}],
    ['整腿內旋與外旋','內外髁的高度怎麼看？',
     '標準是髕骨朝正上方。外髁前緣變低、內髁變高，是整腿外旋。外髁前緣比平常更高，是整腿內旋。',
     '外旋就把整腿往內轉，內旋就把整腿往外轉。髕骨朝正上方後，再綁住小腿。','偏差方向由幾何推得，經放射師確認（2026-12-24），沒有文獻來源。滑車發育不良也會讓溝變淺，不要為了對稱硬轉腿。',
     ['標準是髕骨朝正上方。',['外髁變低，內髁變高，是外旋。','整條腿往內轉回來。'],['外髁比平常更高，是內旋。','整條腿往外轉回來。']],
     'lat+med lat+med lat+med',{view:'front',level:1,move:'external',fault:'外旋 → 整腿往內轉',pass:'髕骨朝正上方',move2:'internal',fault2:'內旋 → 整腿往外轉',focus:'femur patella',tags:[['外髁','lat'],['內髁','med'],['髕骨','patella']]}],
    ['骨小樑與移動','細節清不清楚？',
     '髕骨的骨小樑、關節緣和前方軟組織都要看得到。股骨髁偏白屬正常。',
     '骨緣有拖影時，先想到移動。撐好小腿，請病人別動。曝光查原始影像與曝光指標（EI）。','髕骨上有細直線影，原文沒有說明，不在這裡解釋。',
     ['髕骨裡面，要看得到骨小樑。','前面的軟組織，也要看得到。','骨緣有拖影，請病人別動。'],
     'grain skin ridge',{view:'front',focus:'patella',tags:[['髕骨','patella']]}],
    ['髕骨外移與傾斜','髕骨偏一邊，是擺歪了嗎？',
     '這是雙膝對照片，作者註明滑車發育不良，髕骨往外側半脫位。畫面右邊較明顯。',
     '先排除旋轉。髕骨外移或傾斜可能是病變，不當成擺位錯誤，不要硬把腿轉到對稱。','片上沒有側標。原文只寫左膝較明顯，實際左右要查原始紀錄。',
     ['畫面右邊這膝，髕骨往外偏。','外側的間隙，也比較窄。','這可能是病變，別硬轉腿。'],
     'patL gapL+openL patL',{view:'front',film:'other',pair:1,focus:'femur patella',tags:[]}],
    ['左右膝與驗收','兩膝一起看什麼？',
     '比較兩膝的髕骨位置、間隙和滑車溝，再看前緣和兩側有沒有切到。',
     '驗收依序核對標記、屈膝角度、射束角度、中心和旋轉。','這張對照片的下緣較短，本來就沒有側標。',
     ['兩膝一起看，比較髕骨位置。','再看兩邊的間隙有沒有打開。','標記、角度和中心都要核對。'],
     'patR+patL gapR+openL grooveR+grooveL',{view:'front',film:'other',pair:1,focus:'femur patella tibia',tags:[]}]
  ];
  // [label, x, y, label x, label y, rx, ry]
  const marks={
    none:['片上沒有側標',640,90,640,90,0,0],patella:['髕骨',380,215,640,110,196,82],groove:['滑車溝',410,411,600,500,70,20],
    gap:['髕股關節間隙',410,381,190,500,110,22],lat:['外髁前緣',205,294,120,170,46,18],med:['內髁前緣',540,378,660,300,40,18],
    ridge:['髕骨後緣',415,346,640,440,70,16],grain:['骨小樑',420,240,650,120,80,42],skin:['前方軟組織',470,148,650,70,60,24],
    patR:['畫面左側髕骨',175,90,60,30,68,34],patL:['畫面右側髕骨',510,92,640,30,68,34],
    gapL:['外側間隙窄',556,124,632,180,24,12],openL:['內側間隙寬',458,143,350,60,18,26],gapR:['間隙',160,133,60,120,44,16],
    grooveR:['滑車溝',195,157,195,210,34,9],grooveL:['滑車溝',472,173,472,212,28,9]
  };
  const id='knee_merchant',item=App.getItem(id),own=['radtech','ce4rt','r101','clark','phantom','kim','nakata','na','linscheid','model'];
  const topics=rows.map(([name,question,check,action,extra,lines,seen,o],i)=>({
    ...o,id:id+'_'+String(i+1).padStart(2,'0'),name,en:item.en,question,check,action,lines,
    note:extra,focus:o.focus.split(' '),marks:seen.split(' ').map(k=>k.split('+').map(n=>marks[n])),
    posture:o.pair?'雙膝仰臥骨模':'右膝仰臥骨模',layer:50,mode:o.fault?'criteria':'inspect',
    group:['setup','angle','review'][Math.floor(i/4)],motionSec:o.move?1.2:undefined,
    from:'觀察',to:'核對',label:'觀察順序',key:name,left:(o.pair?'雙膝':'右膝')+'仰臥骨模 · 未配準',
    draftSeconds:Math.ceil(lines.flat().join('').length/4)+2,refs:own
  }));
  App.registerExam(id,{id,title:item.title,en:item.en,model:'merchant',captionDraft:!window.XraySubtitles?.[id],position:'仰臥示範',
    overview:'先擺好仰臥、支撐與中心，再用間隙判斷屈膝與射束，最後看內外髁的高度。',
    sourceFigure,filmSrc:sourceFigure,filmWidth:CROP[2],filmHeight:CROP[3],filmTitle:'髕骨軸位 · 側別未註明',
    async prepareFilm(){this.filmSrc=await readPanel()},
    filmAlt:'單膝髕骨軸位。髕骨在上，股骨滑車在下，間隙打開。沒有左右側標。',
    rawNote:'Na 等 · CC BY 4.0 · 圖 4A 分幅',
    refFilm:'Na、Yang、Seo、Lee、Seon，Knee Surg Relat Res 2022，圖 4A，CC BY 4.0。56 歲女性，術前。從原圖分出 A 格，沒有改像素。原文註明 Merchant view，沒寫屈膝角度與側別。對照片為 Linscheid 等，Ochsner Journal 2026，圖 3，CC BY 4.0，雙膝屈曲 45°，另一位病人。兩張片另疊導讀引線。',
    refModel:'BodyParts3D 左右股骨、脛骨、腓骨與髕骨。屈膝與髕骨位置為簡化計算，沒有軟骨與肌肉，與原片未配準。',
    reviewNote:'屈膝 45°、偏差與修正方向、原片、12 章題目、配音稿、引線位置與 3D 已由放射師確認（2026-12-24）。',
    references,sourceLinks:own,allRefKeys:own,layers:['骨色','分色','聚焦'],
    viewLabels:{front:'影像方向',back:'射束方向',angle:'斜看',side:'右側看',high:'上方看'},
    comparison:{src:'assets/knee_merchant_pair_film.jpg',width:700,height:233,filmTitle:'雙膝對照 · 屈膝 45° · 無側標',filmAlt:'雙膝髕骨軸位，兩側髕骨往外側偏，畫面右邊較明顯。沒有側標。',
      current:'主片 · 單膝',other:'對照片 · 雙膝 45°',button:'對照雙膝片',title:'單膝主片與雙膝對照片',note:'兩張片是不同的病人。對照片有滑車發育不良，不當成標準示範。保留各片原方向，不直接量距離。'},
    groups:[{id:'setup',label:'方向與擺位'},{id:'angle',label:'關節與角度'},{id:'review',label:'細節與對照'}],topics,
    drawProjection({t,u,W,ink,stroke,circle,drawLabel,mint,amber,navy}){
      // If the bilateral film failed to load, its landmarks must not land on the main film.
      const small=W===700;
      if(small!==(t.film==='other'))return;
      const step=u<.25?0:u<.75?1:2,color=step===1?amber:mint,line=small?1.8:4;
      for(const [name,x,y,tx,ty,rx,ry] of t.marks[step]){
        if(rx){
          const path=new Path2D();
          path.ellipse(x,y,rx,ry,0,0,2*Math.PI);
          stroke(path,color,line,small?[6,4]:[15,9]);
          const a=Math.atan2((ty-y)/ry,(tx-x)/rx);
          stroke('M'+(x+rx*Math.cos(a))+' '+(y+ry*Math.sin(a))+'L'+tx+' '+ty,color,line*.8);
        }
        drawLabel(tx,ty,name,color,navy,small?17:32);
      }
    }
  });
})(window.XrayApp);
